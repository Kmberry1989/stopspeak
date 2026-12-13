'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
for(const file of ['index.html','local-prototype/index.html']){
 const html=fs.readFileSync(file,'utf8');
 function context(jurisdiction='Indiana',jurisdictionOther=''){
  const start=html.indexOf('/* ---------- all-state traffic-stop selection');
  const end=html.indexOf('/* E4 advisory:',start);
  const c={profile:{jurisdiction,jurisdictionOther},document:{addEventListener(){}},STATE_PACKS:{IN:JSON.parse(fs.readFileSync('legal/packs/IN.json'))}};
  vm.createContext(c);vm.runInContext(html.slice(start,end),c);return c;
 }
 test(file+': 50 unique states resolve by exact code or name, only Indiana has a pack',()=>{
  const c=context();assert.equal(c.US_STATES.length,50);assert.equal(new Set(c.US_STATES.map(s=>s[0])).size,50);
  for(const [code,name] of c.US_STATES){
   for(const raw of [code,name,' '+name.toLowerCase()+' ']){
    c.profile={jurisdiction:'Another state',jurisdictionOther:raw};
    assert.equal(c.selectedDrivingState().code,code);assert.equal(c.drivingStateLabel(),name);assert.equal(c.isCoreOnly(),code!=='IN');
   }
   c.profile={jurisdiction:code,jurisdictionOther:''};assert.equal(c.selectedDrivingState().code,code);
  }
 });
 test(file+': legacy Indiana ignores stale other-state text; unknowns never enable Indiana',()=>{
  const c=context('Indiana','Ohio');assert.equal(c.statePackFor().code,'IN');assert.equal(c.drivingStateLabel(),'Indiana');
  for(const raw of ['','Indinaa','District of Columbia','Puerto Rico','<img src=x>']){
   c.profile={jurisdiction:'Another state',jurisdictionOther:raw};assert.equal(c.selectedDrivingState(),null);assert.equal(c.statePackFor(),null);
  }
 });
 test(file+': all inline scripts parse',()=>{
  for(const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))if(m[1].trim())new vm.Script(m[1]);
 });
}
