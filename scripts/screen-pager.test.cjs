'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const pager=require('../assets/screen-pager.js');
test('Exact viewport boundaries and subpixel rounding do not create blank continuation pages',()=>{
 for(const width of [288,320,393,768,1200]){
  const stride=width+24;
  for(const pages of [1,2,3,10,30])assert.equal(pager.pageCount(pages*width+(pages-1)*24,stride),pages);
  assert.equal(pager.pageCount(width+0.5,stride),1);assert.equal(pager.pageCount(width+24+10,stride),2);
 }
});
test('Page navigation clamps safely at both ends after viewport changes',()=>{
 assert.equal(pager.clampPage(-1,5),0);assert.equal(pager.clampPage(20,5),4);assert.equal(pager.clampPage(3,1),0);assert.equal(pager.clampPage(NaN,4),0);
});
test('Setup, dashboard, live stop and reply lists support paging; media/map views retain their own controls',()=>{
 for(const screen of ['setup','ready','live','settings','groups','triggers','tell','practice'])assert.equal(pager.enabled(screen),true);
 for(const screen of ['signin','drive','dashcam','permissions','unknown'])assert.equal(pager.enabled(screen),false);
});
test('Pager safely declines navigation outside a mounted screen',()=>{
 pager.dispose();assert.equal(pager.state(),null);assert.equal(pager.handle('next'),false);assert.equal(pager.handle('end'),false);
});
test('Standalone pager parses independently of app and legal content',()=>{
 new vm.Script(fs.readFileSync('assets/screen-pager.js','utf8'));
 const html=fs.readFileSync('index.html','utf8');assert.ok(html.includes('assets/screen-pager.js'));assert.ok(html.includes('assets/screen-pager.css'));
});
