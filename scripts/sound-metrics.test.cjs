'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function processor(){
 const messages=[],ctx={Float32Array,Math,sampleRate:48000,currentFrame:0,AudioWorkletProcessor:class{constructor(){this.port={postMessage:m=>messages.push(m)}}},registerProcessor:(name,C)=>ctx.Processor=C};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync('assets/gunshot-impulse-processor.js','utf8'),ctx);
 const p=new ctx.Processor();return {messages,feed(data){for(let i=0;i<data.length;i+=128){const output=new Float32Array(128).fill(1);p.process([[data.slice(i,i+128)]],[[output]]);assert.ok(output.every(v=>v===0));ctx.currentFrame+=128;}}};
}
test('Silence reports metrics only and never plays microphone samples',()=>{const p=processor();p.feed(new Float32Array(2048));assert.ok(p.messages.length>1);assert.ok(p.messages.every(m=>m.rms===0&&m.peak===0));assert.deepEqual(Object.keys(p.messages[0]).sort(),['broadband','peak','rms','time'])});
test('Quiet impulses cannot satisfy new peak and energy gates',()=>{const p=processor(),data=new Float32Array(4096);data[2000]=.2;p.feed(data);assert.ok(p.messages.every(m=>m.peak<.92&&m.rms<.18))});
test('Overlapping windows preserve loud pulse energy at all 128-sample onset phases',()=>{
 for(let offset=0;offset<1024;offset+=128){
  const p=processor(),data=new Float32Array(8192);let seed=19;const start=2048+offset;
  for(let i=0;i<1200;i++){seed=seed*16807%2147483647;data[start+i]=(seed/2147483647*2-1)*Math.exp(-i/(48000*.006));}data[start]=1;p.feed(data);
  assert.ok(p.messages.some(m=>m.peak>=.92&&m.rms>=.18&&m.peak/m.rms>=3.5&&m.broadband>=1),'onset '+offset);
 }
});
