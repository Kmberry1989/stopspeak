/* Viewport paging preserves the original controls, nodes, and event handlers. */
(function(root,factory){
  var api=factory();
  if(typeof module==='object' && module.exports)module.exports=api;
  if(root && root.document)root.ScreenPager=api;
})(typeof window!=='undefined'?window:null,function(){
  'use strict';
  var current=null, memory=Object.create(null), GAP=24;
  var SCREENS=['ready','setup','live','settings','checkin-intro','practice','groups','triggers','tell','breakdown','resources']; // 'interview' excluded Dec 16, 2026: setup cards are a swipe/arrow carousel that fits outright, no paging or scrolling
  function pageCount(width,stride){return Math.max(1,Math.ceil((Math.max(0,width)+GAP-2)/Math.max(1,stride)));}
  function clampPage(index,count){return Math.max(0,Math.min(Math.max(1,count)-1,Math.floor(Number(index)||0)));}
  function enabled(screen){return SCREENS.indexOf(screen)>=0;}
  function dispose(){
    if(!current)return;
    memory[current.key]={page:current.page,signature:current.signature};
    if(current.resize)current.resize.disconnect();if(current.mutations)current.mutations.disconnect();
    cancelAnimationFrame(current.raf);current.main.classList.remove('paged-main');
    current=null;
  }
  function mount(options){
    if(!enabled(options.screen))return;
    var main=options.main,footer=options.footer;
    if(!main || !footer || main.clientHeight<140)return; // retain ordinary scrolling at extreme zoom/keyboard sizes
    var remembered=memory[options.key] || {page:0,signature:''};
    var viewport=document.createElement('div'),flow=document.createElement('div'),nav=document.createElement('nav');
    viewport.className='paged-viewport';viewport.setAttribute('aria-label','Screen content');
    flow.className='paged-flow';
    while(main.firstChild)flow.appendChild(main.firstChild);
    viewport.appendChild(flow);main.appendChild(viewport);main.classList.add('paged-main');
    // A floating camera remains outside the page clipping area. Recording is untouched.
    var preview=flow.querySelector('.live-preview-overlay');if(preview)main.appendChild(preview);
    var es=options.language==='es';
    nav.className='screen-page-nav';nav.setAttribute('aria-label',es?'Páginas de esta pantalla':'Pages in this screen');
    nav.innerHTML='<button type="button" data-act="screen-page-prev">'+(es?'Anterior':'Previous')+'</button><span class="screen-page-count" role="status" aria-live="polite"></span>'+
      (options.screen==='live'?'<button type="button" class="page-guidance" data-act="screen-page-guidance" aria-label="'+(es?'Instrucciones actuales':'Current guidance')+'" title="'+(es?'Instrucciones actuales':'Current guidance')+'">↺</button>':'')+
      '<button type="button" data-act="screen-page-next">'+(es?'Siguiente':'Next')+'</button>';
    footer.insertBefore(nav,footer.firstChild);
    var s=current={main:main,footer:footer,viewport:viewport,flow:flow,nav:nav,key:options.key,screen:options.screen,language:options.language,page:remembered.page,count:1,stride:1,signature:options.signature||'',revealMsg:false,urgent:options.screen==='live' && remembered.signature!==(options.signature||''),raf:0};
    // Navigation never replaces End stop, Alert contact, or a pending speech cancel.
    if(options.context){var context=document.createElement('p');context.className='screen-jurisdiction';context.textContent=options.context;main.insertBefore(context,viewport);}
    if(options.screen==='live'){
      var warning=flow.querySelector('.notrec-banner');
      if(warning){var badge=document.createElement('p');badge.className='screen-recording-warning';badge.setAttribute('role','status');badge.textContent=es?'NO SE ESTÁ GRABANDO — controles disponibles':'NOT RECORDING — tap controls still work';main.insertBefore(badge,viewport);}
      var cancel=flow.querySelector('.speak-countdown [data-act="cancel-speak"]');
      if(cancel){var fixed=document.createElement('div');fixed.className='screen-fixed-cancel';fixed.appendChild(cancel.cloneNode(true));footer.insertBefore(fixed,nav);}
    }
    if(options.screen==='setup'){
      nav.classList.add('setup-page-nav');
      nav.querySelector('[data-act="screen-page-next"]').hidden=true;
      // Setup's existing Next handles both continuation pages and the next question.
      s.next=footer.querySelector('[data-act="next"]');
      s.back=footer.querySelector('[data-act="back"], [data-act="skip-setup"]');
      if(s.next)s.nextLabel=s.next.textContent;
      if(s.back)s.backLabel=s.back.textContent;
      if(s.back)nav.querySelector('[data-act="screen-page-prev"]').hidden=true;
    }
    viewport.addEventListener('focusin',function(event){
      if(current!==s)return;
      var r=event.target.getBoundingClientRect(),v=viewport.getBoundingClientRect();
      show(Math.floor((r.left-v.left+viewport.scrollLeft+2)/s.stride),false);
    });
    flow.addEventListener('toggle',queue,true);
    if(typeof ResizeObserver!=='undefined'){s.resize=new ResizeObserver(queue);s.resize.observe(main);s.resize.observe(footer);}
    if(typeof MutationObserver!=='undefined'){
      s.mutations=new MutationObserver(function(records){
        // A validation error written to #msg may sit on an earlier page
        // than the Next button that was pressed; reveal it (setup only).
        if(s.screen==='setup'){
          var msg=s.flow.querySelector('#msg');
          if(msg && msg.textContent.trim()){
            for(var i=0;i<records.length;i++)if(msg.contains(records[i].target)){s.revealMsg=true;break;}
          }
        }
        queue();
      });
      s.mutations.observe(flow,{childList:true,characterData:true,subtree:true});
    }
    measure();
    if(document.fonts && document.fonts.ready)document.fonts.ready.then(function(){if(current===s)queue();});
  }
  function queue(){if(!current)return;cancelAnimationFrame(current.raf);current.raf=requestAnimationFrame(measure);}
  function columnFor(node){
    if(!current || !node)return 0;
    var r=node.getBoundingClientRect(),v=current.viewport.getBoundingClientRect();
    return clampPage(Math.floor((r.left-v.left+current.viewport.scrollLeft+2)/current.stride),current.count);
  }
  function guidanceNode(){
    if(!current)return null;
    var flow=current.flow;
    var decision=flow.querySelector('[data-act="e3-crash"], [data-act="amb-opt"]');
    return decision ? decision.closest('.watch-box,.amb-box,.opts') || decision : flow.querySelector('.says-box');
  }
  function measure(){
    var s=current;if(!s || !s.viewport.isConnected)return;
    s.stride=s.viewport.clientWidth+GAP;
    s.flow.style.setProperty('--screen-page-width',s.viewport.clientWidth+'px');
    s.count=pageCount(s.flow.scrollWidth,s.stride);
    var hide=s.count===1 && s.screen!=='live';
    if(s.nav.hidden!==hide){s.nav.hidden=hide;s.count=pageCount(s.flow.scrollWidth,s.stride);}
    var destination=s.page,reveal=false;
    if(s.urgent){destination=columnFor(guidanceNode());s.urgent=false;}
    else if(s.revealMsg){var msg=s.flow.querySelector('#msg');if(msg){destination=columnFor(msg);reveal=true;}s.revealMsg=false;}
    else if(document.activeElement && s.flow.contains(document.activeElement) && /^(INPUT|TEXTAREA|SELECT|SUMMARY|BUTTON|A)$/.test(document.activeElement.tagName))destination=columnFor(document.activeElement);
    show(destination,false);
    if(reveal){
      // The error can also sit below the fold inside its own column.
      var err=s.flow.querySelector('#msg');
      if(err){
        var r=err.getBoundingClientRect(),v=s.viewport.getBoundingClientRect();
        if(r.bottom>v.bottom)s.viewport.scrollTop+=r.bottom-v.bottom;
        else if(r.top<v.top)s.viewport.scrollTop-=v.top-r.top;
      }
    }
  }
  function show(index,focus){
    var s=current;if(!s)return;
    var page=clampPage(index,s.count);
    // Background remeasurement (stopwatch every second, speech countdown
    // every 100 ms) must not snap an overflowing page back to the top.
    // Only an actual page change or explicit navigation resets the
    // vertical offset.
    if(page!==s.page || focus)s.viewport.scrollTop=0;
    s.page=page;s.viewport.scrollLeft=s.page*s.stride;
    memory[s.key]={page:s.page,signature:s.signature};
    var prev=s.nav.querySelector('[data-act="screen-page-prev"]'),next=s.nav.querySelector('[data-act="screen-page-next"]');
    prev.disabled=s.page===0;next.disabled=s.page===s.count-1;
    s.nav.querySelector('.screen-page-count').textContent=(s.language==='es'?'Página ':'Page ')+(s.page+1)+' / '+s.count;
    if(s.next)s.next.textContent=s.page<s.count-1?(s.language==='es'?'Siguiente':'Next'):s.nextLabel;
    if(s.back)s.back.textContent=s.page>0 || s.back.dataset.act==='back'?(s.language==='es'?'Anterior':'Previous'):s.backLabel;
    if(focus){s.viewport.setAttribute('tabindex','-1');s.viewport.focus({preventScroll:true});}
  }
  function handle(action){
    var s=current;if(!s)return false;
    if(action==='screen-page-prev'){show(s.page-1,true);return true;}
    if(action==='screen-page-next'){show(s.page+1,true);return true;}
    if(action==='screen-page-guidance'){show(columnFor(guidanceNode()),true);return true;}
    if(s.screen==='setup'){
      if(action==='next' && s.page<s.count-1){show(s.page+1,true);return true;}
      if((action==='back' || action==='skip-setup') && s.page>0){show(s.page-1,true);return true;}
    }
    return false;
  }
  if(typeof document!=='undefined'){
    document.addEventListener('click',function(event){var b=event.target.closest && event.target.closest('[data-act]');if(b && handle(b.dataset.act)){event.preventDefault();event.stopImmediatePropagation();}},true);
    window.addEventListener('resize',queue);
    if(window.visualViewport)window.visualViewport.addEventListener('resize',queue);
  }
  return {mount:mount,dispose:dispose,refresh:queue,handle:handle,pageCount:pageCount,clampPage:clampPage,enabled:enabled,state:function(){return current?{page:current.page,count:current.count,screen:current.screen}:null;}};
});
