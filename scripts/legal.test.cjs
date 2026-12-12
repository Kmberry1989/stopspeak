'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {build,validate,impacted,hash,packLiteral}=require('./build-legal.cjs');
const registry=JSON.parse(fs.readFileSync('legal/source-registry.json'));
const pack=JSON.parse(fs.readFileSync('legal/packs/IN.json'));
const inventory=JSON.parse(fs.readFileSync('legal/response-inventory.json'));
const clone=v=>JSON.parse(JSON.stringify(v));
test('Generated outputs are reproducible and current',()=>build(true));
test('Extraction preserves shipped Indiana pack exactly',()=>{
 const baseline=JSON.parse(fs.readFileSync('legal/baseline-IN.json'));assert.deepEqual(pack,baseline);
 const html=fs.readFileSync('index.html','utf8'),block=html.match(/var STATE_PACKS = [\s\S]*?;\n\/\* END GENERATED LEGAL PACKS/)[0].split('\n/* END')[0];
 assert.deepEqual(JSON.parse(JSON.stringify(vm.runInNewContext(block+';STATE_PACKS'))),{IN:baseline});
});
test('Duplicate identity rejected',()=>{const r=clone(registry);r.sources.push(r.sources[0]);assert.throws(()=>validate(pack,r,inventory.triggers),/duplicate/)});
test('Unknown trigger dependency rejected',()=>{const r=clone(registry);r.sources[0].triggerIds.push('UNKNOWN');assert.throws(()=>validate(pack,r,inventory.triggers),/Unknown trigger/)});
test('Unsafe link rejected',()=>{const r=clone(registry);r.sources[0].sourceUrl='javascript:alert(1)';assert.throws(()=>validate(pack,r,inventory.triggers),/Unsafe/)});
test('Approval cannot be fabricated by changing status',()=>{const r=clone(registry);r.sources[0].legalReviewStatus='approved';assert.throws(()=>validate(pack,r,inventory.triggers),/unsubstantiated/)});
test('Pack statute without registered authority rejected',()=>{const r=clone(registry);r.sources.shift();assert.throws(()=>validate(pack,r,inventory.triggers),/Unregistered/)});
test('Missing date fields rejected, unknown dates retained',()=>{const r=clone(registry);delete r.sources[0].fetchedAt;assert.throws(()=>validate(pack,r,inventory.triggers),/Missing fetchedAt/);assert.equal(registry.sources[0].fetchedAt,null)});
test('Changed and removed sources retain old and new impacted triggers',()=>{
 const r=clone(registry);r.sources[0].proposition+=' changed';r.sources[0].triggerIds=['A1'];r.sources.splice(1,1);
 const delta=impacted(registry,r);assert.equal(delta.length,2);assert.ok(delta[0].triggerIds.includes('E4'));assert.ok(delta[0].triggerIds.includes('A1'));assert.equal(delta[1].change,'removed');assert.ok(delta.every(d=>d.autoPublish===false));
});
test('No differences generate no review work',()=>assert.deepEqual(impacted(registry,clone(registry)),[]));
test('Integrity hash changes if legal content changes',()=>{const p=clone(pack);p.lines.E4.en+='changed';assert.notEqual(hash(pack),hash(p))});
test('Every trigger and manual reply receives an explicit inventory status',()=>{assert.equal(inventory.triggers.length,45);assert.ok(inventory.triggers.some(t=>!t.sourceIds.length));assert.ok(inventory.customReplies.length>0);assert.ok(inventory.customReplies.every(c=>c.mappingStatus==='individual-review-pending'))});

test('Pack JSON cannot terminate an inline script',()=>{const raw={line:'</script><script>alert(1)</script>'};const literal=packLiteral(raw);assert.ok(!literal.includes('<'));assert.deepEqual(JSON.parse(literal),raw)});
test('Invalid dates and hashes are rejected',()=>{let r=clone(registry);r.sources[0].sourceCurrency='current';assert.throws(()=>validate(pack,r,inventory.triggers),/Invalid date/);r=clone(registry);r.sources[0].sourceHash='trusted';assert.throws(()=>validate(pack,r,inventory.triggers),/Invalid source hash/)});
