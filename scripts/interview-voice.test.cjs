'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),block=html.split('/* BEGIN OPTIONAL INTERVIEW VOICE */')[1].split('/* END OPTIONAL INTERVIEW VOICE */')[0];
function harness(values=['yes','no']){
 const instances=[],events={},timers=new Map();let timerId=0;
 class Recognition{constructor(){instances.push(this)}start(){this.starts=(this.starts||0)+1;this.onstart?.()}abort(){this.aborts=(this.aborts||0)+1}}
 const c={view:{name:'setup',id:'share'},profile:{interviewVoice:'on',microphoneInput:'on',interviewSpeech:'off',language:'en'},stop:null,intakeAudioState:'idle',setTimeout(fn){const id=++timerId;timers.set(id,fn);return id},clearTimeout(id){timers.delete(id)},hfCtor:()=>Recognition,$:()=>null,esc:s=>String(s),window:{addEventListener:(name,fn)=>events[name]=fn},document:{hidden:false,addEventListener:(name,fn)=>events[name]=fn,querySelectorAll:()=>buttons,querySelector:s=>s.includes('next')?next:null},intakeSay(){throw Error('Unexpected speech when guidance Off')}};
 const buttons=values.map(value=>({dataset:{field:'shareLocation',value},textContent:value,click(){this.clicks=(this.clicks||0)+1;c.profile.shareLocation=value}}));
 const next={click(){this.clicks=(this.clicks||0)+1}};
 vm.createContext(c);vm.runInContext(block,c);c.intakeVoice.armed=true;
 const result=(text,final=true,rec=instances.at(-1))=>{const row=[{transcript:text}];row.isFinal=final;rec.onresult({resultIndex:0,results:[row]})};
 return {c,buttons,next,instances,events,timers,result};
}
test('Voice answers default Off and participate in profile persistence',()=>{
 assert.match(html,/interviewVoice:"off"/);assert.ok(html.slice(html.indexOf('var PROFILE_FIELDS'),html.indexOf('var profileLoaded')).includes('"interviewVoice"'));
});
test('Only exact yes/no commands accepted, including Spanish; ambiguous and arbitrary speech rejected',()=>{
 const {c}=harness();for(const [raw,want] of [['YES!','yes'],['sí','yes'],['no thanks','no'],['next question','next'],['siguiente','next'],['yes no',''],['yesterday',''],['do not say yes',''],['maybe','']])assert.equal(c.intakeVoiceCommand(raw),want,raw);
});
test('Multiple-choice and multi-group screens do not become yes/no questions',()=>{
 for(const values of [['precise','approx','off'],['have','no','none'],['yes','no','yes','no'],['local','upload']])assert.equal(harness(values).c.intakeVoiceTarget(),null);
 const {c,buttons}=harness();buttons[1].dataset.field='different';assert.equal(c.intakeVoiceTarget(),null);
});
test('Off, disarmed, hidden, microphone Off, speaking, and active encounter states never start recognition',()=>{
 for(const mutate of [c=>c.profile.interviewVoice='off',c=>c.intakeVoice.armed=false,c=>c.document.hidden=true,c=>c.profile.microphoneInput='off',c=>c.intakeAudioState='reading',c=>c.intakeAudioState='starting',c=>c.stop={endedAt:0},c=>c.view.name='ready']){
  const {c,instances}=harness();mutate(c);c.intakeVoiceListen();assert.equal(instances.length,0);
 }
});
test('Final yes/no uses existing option clicks; interim and late results never change the answer',()=>{
 const {c,buttons,instances,result}=harness();c.intakeVoiceListen();assert.equal(c.intakeVoice.active,true);assert.equal(instances[0].continuous,false);result('yes',false);assert.equal(buttons[0].clicks,undefined);result('yes');assert.equal(buttons[0].clicks,1);assert.equal(c.profile.shareLocation,'yes');assert.equal(c.intakeVoice.answeredKey,'share');assert.equal(instances[0].aborts,1);result('no',true,instances[0]);assert.equal(buttons[1].clicks,undefined);
 c.intakeVoiceListen();result('no');assert.equal(buttons[1].clicks,1);assert.equal(c.profile.shareLocation,'no');
});
test('Next requires an answered question; it dispatches the existing validated navigation control',()=>{
 const {c,instances,result,next}=harness();c.intakeVoiceListen();result('next');assert.equal(next.clicks,undefined);c.intakeVoiceListen();result('yes');c.intakeVoiceListen();result('next');assert.equal(next.clicks,1);
});
test('Permission denial stops and disarms, preventing retry loops',()=>{
 const {c,instances}=harness();c.intakeVoiceListen();instances[0].onerror({error:'not-allowed'});assert.equal(c.intakeVoice.armed,false);assert.equal(c.intakeVoice.rec,null);assert.match(c.intakeVoice.message,/denied/);c.intakeVoiceListen();assert.equal(instances.length,1);
});
test('Unsupported and failing speech services preserve tap-only operation',()=>{
 const {c,instances}=harness();c.hfCtor=()=>null;c.intakeVoiceListen();assert.equal(instances.length,0);
 c.hfCtor=()=>class{start(){throw Error('unavailable')}abort(){}};c.intakeVoiceListen();assert.equal(c.intakeVoice.armed,false);assert.match(c.intakeVoice.message,/could not start/);
});
test('No speech, network errors, and normal end expose retry feedback without unbounded restart',()=>{
 for(const error of ['no-speech','network']){const {c,instances}=harness();c.intakeVoiceListen();instances[0].onerror({error});assert.equal(c.intakeVoice.rec,null);assert.equal(c.intakeVoice.armed,false)}
 const {c,instances}=harness();c.intakeVoiceListen();instances[0].onend();assert.equal(c.intakeVoice.armed,false);assert.equal(c.intakeVoice.active,false);assert.equal(c.intakeVoice.rec,null);assert.match(c.intakeVoice.message,/Listening ended/);
});
test('Hidden page and navigation invalidate callbacks; listening has a finite timeout',()=>{
 const {c,instances,events,result,timers,buttons}=harness();c.intakeVoiceListen();assert.equal(timers.size,1);c.document.hidden=true;events.visibilitychange();assert.equal(c.intakeVoice.armed,false);result('yes',true,instances[0]);assert.equal(buttons[0].clicks,undefined);assert.equal(timers.size,0);
 c.document.hidden=false;c.intakeVoice.armed=true;c.intakeVoiceListen();c.view.id='video';result('yes');assert.equal(buttons[0].clicks,undefined);
 const h=harness();h.c.intakeVoiceListen();[...h.timers.values()][0]();assert.equal(h.c.intakeVoice.armed,false);assert.match(h.c.intakeVoice.message,/15 seconds/);
});
test('Narration cancels recognition and only its completion can queue the next listening window',()=>{
 const source=html.slice(html.indexOf('function cancelIntakeAudio('),html.indexOf('function intakeAudioControls('));assert.match(source,/function cancelIntakeAudio\(message\)\{\s*intakeVoiceStop\(\)/);assert.match(source,/u\.onend=[\s\S]*?intakeVoiceQueue\(\)/);
});

test('Paused saved voice preference never gives a false spoken listening cue',()=>{
 const {c}=harness();c.visibleSteps=()=>[{}];c.stepIndex=()=>0;c.stepTitle=()=>"Share your location?";
 vm.runInContext(html.slice(html.indexOf('function intakeInstructions(){'),html.indexOf('function setScreen(')),c);
 c.intakeVoice.armed=false;assert.ok(!c.intakeInstructions().includes('Say yes or no'));c.intakeVoice.armed=true;assert.ok(c.intakeInstructions().includes('Say yes or no'));
});
