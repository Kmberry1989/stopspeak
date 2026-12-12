'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const ROOT=path.resolve(__dirname,'..');
const hash=v=>crypto.createHash('sha256').update(typeof v==='string'?v:JSON.stringify(v)).digest('hex');
const packLiteral=v=>JSON.stringify(v,null,2).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const read=p=>JSON.parse(fs.readFileSync(path.join(ROOT,p),'utf8'));
const fail=m=>{throw Error(m)};
function validate(pack,registry,triggers){
 if(pack.code!=='IN'||!Number.isInteger(pack.version)||pack.version<1||!Array.isArray(pack.statutes)||!pack.lines?.E4?.en||!pack.lines?.E4?.es)fail('Invalid Indiana pack');
 if(registry.schemaVersion!==1||!Array.isArray(registry.sources))fail('Invalid registry schema');
 const ids=new Set(),tids=new Set(triggers.map(t=>t.id));
 for(const s of registry.sources){
  if(!s.id||ids.has(s.id))fail('Missing/duplicate source ID');ids.add(s.id);
  if(!['statute','case','order','constitution','regulation'].includes(s.kind))fail('Invalid authority kind');
  if(!['US','US-IN'].includes(s.jurisdiction))fail('Unsupported registry jurisdiction');
  if(!s.citation||!s.proposition||!s.notes)fail('Incomplete source record');
  if(new URL(s.sourceUrl).protocol!=='https:')fail('Unsafe source URL');
  if(!Array.isArray(s.triggerIds)||s.triggerIds.some(id=>!tids.has(id)))fail('Unknown trigger dependency');
  if(!['needs-source-verification','prior-source-review'].includes(s.reviewStatus)||s.legalReviewStatus!=='not-approved')fail('This inventory does not accept an unsubstantiated approval');
  if(!['portal-only','document'].includes(s.locatorStatus)||typeof s.official!=='boolean'||!s.rightsStatus)fail('Incomplete provenance');
  for(const f of ['sourceCurrency','effectiveFrom','fetchedAt','sourceHash'])if(!(f in s))fail('Missing '+f);
  for(const f of ['sourceCurrency','effectiveFrom','fetchedAt'])if(s[f]!==null && (typeof s[f]!=='string'||!/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(s[f])||!Number.isFinite(Date.parse(s[f]))))fail('Invalid date '+f);
  if(s.sourceHash!==null && !/^[a-f0-9]{64}$/.test(s.sourceHash))fail('Invalid source hash');
 }
 for(const statute of pack.statutes)if(!registry.sources.some(s=>s.citation===statute.cite&&statute.rows.every(id=>s.triggerIds.includes(id))))fail('Unregistered pack statute');
 return true;
}
function impacted(before,after){
 const old=new Map(before.sources.map(s=>[s.id,s])),next=new Map(after.sources.map(s=>[s.id,s]));
 return [...new Set([...old.keys(),...next.keys()])].sort().flatMap(id=>{
  const a=old.get(id),b=next.get(id);if(hash(a||null)===hash(b||null))return [];
  return [{sourceId:id,change:!a?'added':!b?'removed':'changed',triggerIds:[...new Set([...(a?.triggerIds||[]),...(b?.triggerIds||[])])].sort(),action:'review-required',autoPublish:false}];
 });
}
const esc=x=>String(x??'Unknown').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function dashboard(manifest,registry,inventory){
 const rows=registry.sources.map(s=>`<tr><td>${esc(s.citation)}<br><small>${esc(s.id)}</small></td><td>${esc(s.jurisdiction)}<br>${esc(s.kind)}</td><td>${esc(s.reviewStatus)}<br>Legal approval: ${esc(s.legalReviewStatus)}<br>Currency: ${esc(s.sourceCurrency)}<br>Snapshot: ${s.sourceHash?'Present':'Not imported'}</td><td>${esc(s.triggerIds.join(', ')||'Manual/context only')}<br>${esc(s.proposition)}<details><summary>Provenance and limitations</summary><p>${esc(s.notes)}</p><p>Locator: ${esc(s.locatorStatus)}. Official host: ${s.official?'yes':'no'}. Rights: ${esc(s.rightsStatus)}.</p></details></td><td><a href="${esc(s.sourceUrl)}" target="_blank" rel="noopener noreferrer">Open source</a></td></tr>`).join('');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>StopSpeak legal sources and review</title><style>body{font:16px/1.5 system-ui;margin:0;color:#102b40;background:#f3f7fa}main{max-width:1100px;margin:auto;padding:24px}a{color:#005b77}h1{line-height:1.2}.notice{background:#fff1d6;padding:16px;border-left:5px solid #a04e00}label{display:block;font-weight:700}input,select{font:inherit;max-width:100%;padding:10px;margin:8px 12px 16px 0}table{border-collapse:collapse;width:100%;background:white}th,td{text-align:left;vertical-align:top;padding:12px;border-bottom:1px solid #cad6dd;overflow-wrap:anywhere}th{background:#dce9f0}small{color:#405366}.table-wrap{overflow:auto}summary{cursor:pointer}code{overflow-wrap:anywhere}@media(max-width:600px){main{padding:16px}table{min-width:760px}}[hidden]{display:none}</style></head><body><main><a href="./">Back to StopSpeak</a><h1>Legal sources and review</h1><p class="notice">Read-only inventory, dated ${esc(registry.inventoryDate)}. These references do not certify current law. Attorney approval is outstanding. Missing dates and source snapshots mean unknown, not current. No automated legal monitoring is running.</p><p>Indiana pack v${manifest.packVersion}; federal authorities below support selected topics only. Other state packs are unavailable. Dashboard works without a network once this page is loaded or saved; external source links require connectivity.</p><p>${registry.sources.length} authorities; ${inventory.triggers.length} trigger rows; ${inventory.triggers.filter(t=>t.sourceIds.length===0).length} rows without an authority mapping. All ${inventory.customReplies.length} manual replies still require individual review records.</p><label for="q">Find citation, topic or trigger</label><input id="q" type="search" placeholder="For example: D5 or chemical"><label for="jurisdiction">Jurisdiction</label><select id="jurisdiction"><option value="">All</option><option>US</option><option>US-IN</option></select><p id="count" role="status">${registry.sources.length} sources shown</p><div class="table-wrap" tabindex="0" role="region" aria-label="Source inventory, scroll horizontally on small screens"><table><thead><tr><th scope="col">Authority</th><th scope="col">Jurisdiction/type</th><th scope="col">Review status</th><th scope="col">Dependencies and scope</th><th scope="col">Source</th></tr></thead><tbody>${rows}</tbody></table></div><details><summary>Unmapped trigger rows</summary><ul>${inventory.triggers.filter(t=>!t.sourceIds.length).map(t=>`<li>${esc(t.id)} — ${esc(t.officer)}: ${esc(t.mappingStatus)}</li>`).join('')}</ul></details><details><summary>Manual reply inventory</summary><ul>${inventory.customReplies.map(t=>`<li>${esc(t.key)} (${esc(t.role)}) — individual authority/review mapping pending</li>`).join('')}</ul></details><details><summary>Pack reproducibility</summary><p>Pack content SHA-256: <code>${manifest.packSha256}</code></p><p>Registry SHA-256: <code>${manifest.registrySha256}</code></p><p>Integrity hashes detect changes; this milestone does not implement signed update distribution or an automatic revocation service. No encounter or profile data is used by this page.</p></details></main><script>const rows=[...document.querySelectorAll('tbody tr')],q=document.getElementById('q'),j=document.getElementById('jurisdiction');function filter(){let n=0;rows.forEach(r=>{r.hidden=!(r.textContent.toLowerCase().includes(q.value.toLowerCase())&&(!j.value||r.cells[1].firstChild.textContent.trim()===j.value));if(!r.hidden)n++});document.getElementById('count').textContent=n+' sources shown'}q.addEventListener('input',filter);j.addEventListener('change',filter);</script></body></html>\n`;
}
function build(check=false){
 const pack=read('legal/packs/IN.json'),registry=read('legal/source-registry.json');
 const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
 const begin=html.indexOf('var TRIGGERS = '),end=html.indexOf('\n];',begin)+3;
 const triggers=vm.runInNewContext(html.slice(begin,end)+';TRIGGERS');
 validate(pack,registry,triggers);
 const customReplies=[];
 for(const [start,finish,role] of [['var CUSTOM = [','var PASSENGER_CUSTOM','driver'],['var PASSENGER_CUSTOM = [','var LADDER','passenger']]){
  const section=html.slice(html.indexOf(start),html.indexOf(finish));
  for(const m of section.matchAll(/\{key:"([^"]+)"/g))customReplies.push({key:m[1],role,mappingStatus:'individual-review-pending'});
 }
 const inventory={schemaVersion:1,triggers:triggers.map(t=>({id:t.id,group:t.group,officer:t.officer,sourceIds:registry.sources.filter(s=>s.triggerIds.includes(t.id)).map(s=>s.id),mappingStatus:registry.sources.some(s=>s.triggerIds.includes(t.id))?'provisional-dependency':'unmapped-needs-triage'})),customReplies};
 const manifest={schemaVersion:1,packCode:'IN',packVersion:pack.version,inventoryDate:registry.inventoryDate,packSha256:hash(pack),registrySha256:hash(registry),legalApproval:'not-approved',currentLawCertified:false,automaticMonitoring:false};
 const replacement='/* BEGIN GENERATED LEGAL PACKS — node scripts/build-legal.cjs */\nvar STATE_PACKS = '+packLiteral({IN:pack})+';\n/* END GENERATED LEGAL PACKS */';
 if(!html.includes('/* BEGIN GENERATED LEGAL PACKS')||!html.includes('/* END GENERATED LEGAL PACKS */'))fail('Missing pack build markers');
 const output={
  'index.html':html.replace(/\/\* BEGIN GENERATED LEGAL PACKS[\s\S]*?\/\* END GENERATED LEGAL PACKS \*\//,()=>replacement),
  'legal/manifest.json':JSON.stringify(manifest,null,2)+'\n',
  'legal/response-inventory.json':JSON.stringify(inventory,null,2)+'\n',
  'legal-sources.html':dashboard(manifest,registry,inventory)
 };
 for(const [name,text] of Object.entries(output)){
  const p=path.join(ROOT,name);if(check){if(!fs.existsSync(p)||fs.readFileSync(p,'utf8')!==text)fail('Generated output is stale: '+name);}else fs.writeFileSync(p,text);
 }
 return {manifest,inventory,registry};
}
module.exports={validate,impacted,build,hash,packLiteral};
if(require.main===module){
 if(process.argv[2]==='--impact'){
  if(!process.argv[3]||!process.argv[4])fail('Usage: --impact before.json after.json');
  console.log(JSON.stringify(impacted(JSON.parse(fs.readFileSync(process.argv[3])),JSON.parse(fs.readFileSync(process.argv[4]))),null,2));
 }else {const r=build(process.argv.includes('--check'));console.log(`Legal inventory validated: ${r.registry.sources.length} sources, ${r.inventory.triggers.length} triggers. Pack ${r.manifest.packSha256}`);}
}
