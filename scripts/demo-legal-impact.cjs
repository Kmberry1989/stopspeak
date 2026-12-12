'use strict';
const fs=require('node:fs'),{impacted}=require('./build-legal.cjs');
const before=JSON.parse(fs.readFileSync('legal/source-registry.json','utf8'));
const candidate=JSON.parse(JSON.stringify(before));
candidate.sources.find(s=>s.id==='us-rodriguez').notes+=' Hypothetical new treatment requires review.';
console.log(JSON.stringify({simulation:true,registryWritten:false,packPublished:false,reviewQueue:impacted(before,candidate)},null,2));
