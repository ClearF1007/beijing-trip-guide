/* Shared mobile shell: bottom tab bar + in-page fullscreen map + map locate button + pinch guard */
(function(){
  var path=location.pathname.split('/').pop()||'index.html';
  var ICON={
    trip:'<svg viewBox="0 0 24 24"><path d="M4 7h16v13H4z"/><path d="M4 11h16M8 3.5v4M16 3.5v4"/><path d="M8 15h2M14 15h2"/></svg>',
    guide:'<svg viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.6" y="13" width="4.2" height="6.2" rx="1.6"/><rect x="17.2" y="13" width="4.2" height="6.2" rx="1.6"/></svg>',
    photo:'<svg viewBox="0 0 24 24"><path d="M3 8h4l1.6-2.2h6.8L17 8h4v11H3z"/><circle cx="12" cy="13.4" r="3.4"/></svg>',
    food:'<svg viewBox="0 0 24 24"><path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M4 20h16M8 8.5c0-1.6 1-2.2 1-3.3M12 7.5c0-1.6 1-2.2 1-3.3M16 8.5c0-1.6 1-2.2 1-3.3"/></svg>',
    memo:'<svg viewBox="0 0 24 24"><path d="M6 3.5h9l4 4V20.5H6z"/><path d="M15 3.5v4h4M9.2 12.2h5.6M9.2 16h3.8"/></svg>'
  };
  var TABS=[
    {href:'index.html',key:'index.html',label:'行程',icon:ICON.trip},
    {href:'guide.html',key:'guide.html',label:'讲解',icon:ICON.guide},
    {href:'photo.html',key:'photo.html',label:'机位',icon:ICON.photo},
    {href:'food.html',key:'food.html',label:'美食',icon:ICON.food},
    {href:'memo.html',key:'memo.html',label:'备忘',icon:ICON.memo}
  ];
  function buildTabbar(){
    if(document.querySelector('.appTabbar'))return;
    var nav=document.createElement('nav');
    nav.className='appTabbar';
    nav.setAttribute('aria-label','页面切换');
    nav.innerHTML=TABS.map(function(t){
      var on=(t.key===path)||(t.key==='index.html'&&(path===''||path==='index.html'));
      return '<a href="'+t.href+'"'+(on?' class="on" aria-current="page"':'')+'>'+t.icon+'<span>'+t.label+'</span></a>';
    }).join('');
    document.body.appendChild(nav);
  }

  var FS_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  var EXIT_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  var LOC_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="6.4"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/><path d="M12 2.4v3.4M12 18.2v3.4M2.4 12h3.4M18.2 12h3.4"/></svg>';
  var SAT_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 7.4a4.6 4.6 0 1 0 4.6 4.6"/><path d="M17.2 4.4l2.6 2.6M19.8 4.4l-2.6 2.6"/></svg>';
  var fsEl=null,fsScroll=0,fsPushed=false;

  function resizeMap(){
    function fire(){
      try{window.dispatchEvent(new Event('resize'));}catch(e){}
      try{if(window.visualViewport)window.visualViewport.dispatchEvent(new Event('resize'));}catch(e){}
    }
    fire();setTimeout(fire,80);setTimeout(fire,360);
  }
  function setBtn(btn,isFs){
    btn.innerHTML=(isFs?EXIT_ICON:FS_ICON)+'<span>'+(isFs?'退出':'全屏')+'</span>';
    btn.setAttribute('aria-label',isFs?'退出全屏地图':'全屏查看地图');
  }
  function lockPage(lock){
    var m=document.querySelector('main.wrap');
    if(!m)return;
    if(lock){fsScroll=m.scrollTop;m.style.overflowY='hidden';}
    else{m.style.overflowY='';m.scrollTop=fsScroll;}
  }
  function enterFs(el,btn){
    if(fsEl)closeFs(false);
    fsEl=el;
    lockPage(true);
    el.classList.add('mapFs');
    document.body.classList.add('fsOpen');
    setBtn(btn,true);
    try{history.pushState({mapFs:1},'');fsPushed=true;}catch(e){fsPushed=false;}
    resizeMap();
  }
  function closeFs(useHistory){
    if(!fsEl)return;
    var el=fsEl;fsEl=null;
    el.classList.remove('mapFs');
    document.body.classList.remove('fsOpen');
    var b=el.querySelector('.mapFsBtn');if(b)setBtn(b,false);
    lockPage(false);
    resizeMap();
    if(useHistory&&fsPushed){fsPushed=false;try{history.back();}catch(e){}}
    else{fsPushed=false;}
  }
  window.addEventListener('popstate',function(){if(fsEl)closeFs(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&fsEl)closeFs(true);});
  window.addEventListener('orientationchange',function(){if(fsEl)resizeMap();});

  function boxToast(box,msg,bad){
    var t=box.querySelector('.mapToast');
    if(!t){t=document.createElement('div');t.className='mapToast';box.appendChild(t);}
    t.textContent=msg;t.classList.toggle('bad',!!bad);t.classList.add('on');
    clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('on');},2800);
  }
  function doLocate(box,btn){
    if(btn._busy)return;
    if(!navigator.geolocation){boxToast(box,'当前浏览器不支持定位，可换用系统相册或地图 App',true);return;}
    btn._busy=true;btn.classList.add('busy');
    var label=btn.querySelector('span');if(label)label.textContent='定位中';
    var done=false;
    function finish(ok,msg,bad){
      if(done)return;done=true;btn._busy=false;btn.classList.remove('busy');
      if(label)label.textContent='定位';
      boxToast(box,msg,!!bad);
    }
    var timer=setTimeout(function(){finish(false,'定位超时：室内或地下信号弱，可走到窗边/地面后重试',true);},16000);
    navigator.geolocation.getCurrentPosition(function(p){
      clearTimeout(timer);
      var lat=p.coords.latitude,lng=p.coords.longitude,acc=Math.round(p.coords.accuracy||0);
      var ev;
      try{ev=new CustomEvent('app:locate',{detail:{lat:lat,lng:lng,acc:acc,handled:false}});window.dispatchEvent(ev);}catch(e){ev=null;}
      if(ev&&ev.detail&&ev.detail.handled)finish(true,'已定位到你，地图放大到当前位置（精度约 '+acc+' 米）',false);
      else finish(true,'已获取位置，但底图未加载，暂时无法放大显示',true);
    },function(e){
      clearTimeout(timer);
      var why=e.code===1?'未授权定位：请在浏览器/系统设置里允许本站使用定位':e.code===2?'暂时无法获取位置（室内可走到窗边重试）':'定位超时，请重试';
      finish(false,why,true);
    },{enableHighAccuracy:true,timeout:12000,maximumAge:8000});
  }

  function initMapButtons(){
    var boxes=document.querySelectorAll('#tmapBox, .tmapBox');
    for(var i=0;i<boxes.length;i++){
      (function(box){
        if(box.querySelector('.mapBtnBar'))return;
        var bar=document.createElement('div');
        bar.className='mapBtnBar';
        var btn=document.createElement('button');
        btn.type='button';btn.className='mapBtn mapFsBtn';
        setBtn(btn,false);
        btn.addEventListener('click',function(e){
          e.preventDefault();e.stopPropagation();
          if(fsEl===box)closeFs(true);else enterFs(box,btn);
        });
        var loc=document.createElement('button');
        loc.type='button';loc.className='mapBtn mapLocBtn';
        loc.innerHTML=LOC_ICON+'<span>定位</span>';
        loc.setAttribute('aria-label','定位到我的位置并放大');
        loc.addEventListener('click',function(e){
          e.preventDefault();e.stopPropagation();
          doLocate(box,loc);
        });
        var sat=document.createElement('button');
        sat.type='button';sat.className='mapBtn mapSatBtn';
        sat.innerHTML=SAT_ICON+'<span>卫星</span>';
        sat.setAttribute('aria-label','切换卫星影像底图');
        sat.addEventListener('click',function(e){
          e.preventDefault();e.stopPropagation();
          var want=!sat._on,ok=false;
          try{ok=!!(window.AppMap&&typeof window.AppMap.setSatellite==='function'&&window.AppMap.setSatellite(want));}catch(err){ok=false;}
          if(!ok){boxToast(box,'地图底图还没加载好，稍等一下再试',true);return;}
          sat._on=want;sat.classList.toggle('on',want);
          var lb=sat.querySelector('span');if(lb)lb.textContent=want?'街道':'卫星';
          boxToast(box,want?'已切到卫星影像：看清屋顶、树影与湖面，再点一下切回街道':'已切回街道地图');
        });
        bar.appendChild(btn);bar.appendChild(loc);bar.appendChild(sat);
        box.appendChild(bar);
        var hint=document.createElement('div');
        hint.className='mapFsHint';
        hint.textContent='双指缩放 · 拖动地图 · 左上角退出全屏';
        box.appendChild(hint);
      })(boxes[i]);
    }
  }

  // iPhone Safari ignores user-scalable=no; block page-level pinch zoom so only in-map gestures zoom the map.
  function blockGesture(e){e.preventDefault();}
  document.addEventListener('gesturestart',blockGesture,{passive:false});
  document.addEventListener('gesturechange',blockGesture,{passive:false});
  document.addEventListener('dblclick',function(e){
    var t=e.target;
    if(t&&t.closest&&t.closest('input,select,textarea,button,a'))return;
    e.preventDefault();
  },{passive:false});

  // Mobile reading order: status -> map -> guide/photo panel -> pickers, so the map is visible on first screen.
  var mainEl=document.querySelector('main.wrap'),nativeOrder=null;
  function applyMobileOrder(){
    if(!mainEl||fsEl)return;
    if(!nativeOrder)nativeOrder=Array.prototype.slice.call(mainEl.children);
    if(window.matchMedia('(max-width:760px)').matches){
      var map=mainEl.querySelector('.mapCard');
      if(!map)return;
      var anchor=mainEl.querySelector('.statusCard');
      var panel=mainEl.querySelector('#guidePanel,#photoPanel');
      if(anchor&&anchor.parentNode===mainEl&&anchor.nextElementSibling!==map)mainEl.insertBefore(map,anchor.nextElementSibling);
      if(panel&&map.parentNode===mainEl&&map.nextElementSibling!==panel)mainEl.insertBefore(panel,map.nextElementSibling);
    }else{
      nativeOrder.forEach(function(n){mainEl.appendChild(n);});
    }
  }
  applyMobileOrder();
  var orderT;window.addEventListener('resize',function(){clearTimeout(orderT);orderT=setTimeout(applyMobileOrder,160);});

  // Mobile helper: after picking a site or simulating arrival, jump straight to the map / panel instead of long scrolling.
  function mobileScrollTo(sel){
    if(!window.matchMedia('(max-width:760px)').matches)return;
    var m=document.querySelector('main.wrap'),t=document.querySelector(sel);
    if(m&&t){
      var top=m.scrollTop+(t.getBoundingClientRect().top-m.getBoundingClientRect().top)-6;
      m.scrollTo({top:Math.max(0,top),behavior:'smooth'});
    }
  }
  document.addEventListener('click',function(e){
    var t=e.target;
    if(!t||!t.closest)return;
    if(t.closest('#simBtn')){setTimeout(function(){mobileScrollTo('#guidePanel,#photoPanel');},90);}
    else if(t.closest('#siteGrid button')){setTimeout(function(){mobileScrollTo('.mapCard');},140);}
  },true);

  buildTabbar();
  initMapButtons();
  window.AppShell={closeFs:closeFs,resizeMap:resizeMap};
})();
