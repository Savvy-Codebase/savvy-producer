/* The "Move the Needle" gauge launches on scroll, and START revs it into the red line before opening the booking page. */
(function(){
  var section=document.getElementById('growth-investment');
  if(!section||window.matchMedia('(prefers-reduced-motion:reduce)').matches||!window.IntersectionObserver)return;
  var phone=window.matchMedia('(max-width:700px)').matches;
  var box=section.querySelector('.investment-gauge'), art=box&&box.querySelector('img.gauge-art'),
      row=box&&box.querySelector('.gauge-action-row'), start=box&&box.querySelector('.gauge-cta');
  if(!art||!row||!start)return;

  // Keep the plain picture unless both layers load.
  var waiting=2;
  ['assets/gauge-arc.png','assets/gauge-needle.png'].forEach(function(src){
    var img=new Image(); img.onload=function(){if(!--waiting)build()}; img.src=src;
  });

  function build(){
    var PX=650, PY=611, ART=-30.8, FULL=576, ZERO=-180, MID=-90, PEG=12, REV_MS=1900;
    // Needle length at each angle, so the tip stays just inside the arc.
    var LEN=[[-180,425],[-150,420],[-120,385],[-90,375],[-60,450],[-30,575],[-5,645],[10,660]];
    var NS='http://www.w3.org/2000/svg';
    function el(name,attrs){var n=document.createElementNS(NS,name);for(var k in attrs)n.setAttribute(k,attrs[k]);return n}

    var svg=el('svg',{'class':'gauge-art',viewBox:'0 0 1774 887',role:'img','aria-label':art.alt});
    var defs=el('defs',{}), clip=el('clipPath',{id:'gauge-lit'}), wedge=el('path',{});
    clip.appendChild(wedge); defs.appendChild(clip); svg.appendChild(defs);
    svg.appendChild(el('image',{href:'assets/gauge-arc.png',width:1774,height:887,opacity:.22}));
    svg.appendChild(el('image',{href:'assets/gauge-arc.png',width:1774,height:887,'clip-path':'url(#gauge-lit)'}));
    var needle=el('g',{}); needle.appendChild(el('image',{href:'assets/gauge-needle.png',width:1774,height:887})); svg.appendChild(needle);
    art.replaceWith(svg);

    var style=document.createElement('style');
    style.textContent='#growth-investment .investment-gauge{position:relative}'+
      (phone?'#growth-investment .gauge-streaks{position:absolute;left:calc(50% - 50vw);top:0;width:100vw;height:100%;pointer-events:none;z-index:0}':'')+
      '#growth-investment .investment-gauge svg.gauge-art,#growth-investment .gauge-action-row{position:relative;z-index:1}'+
      '#growth-investment svg.gauge-art.revving{animation:gauge-shake .09s linear infinite}'+
      '@keyframes gauge-shake{50%{translate:2px -1px}}'+
      // A ring and a gentle swell invite the tap; it stops once the engine is revving.
      '#growth-investment .gauge-action-row .gauge-cta{animation:gauge-invite 1.6s ease-out infinite!important}'+
      '#growth-investment .investment-gauge:has(svg.revving) .gauge-cta{animation:none!important}'+
      '@keyframes gauge-invite{0%{scale:1;outline:4px solid rgba(92,240,214,.9);outline-offset:6px}25%{scale:1.1}55%{scale:1}80%,100%{scale:1;outline:4px solid rgba(92,240,214,0);outline-offset:26px}}';
    document.head.appendChild(style);
    var cv=document.createElement('canvas'); cv.className='gauge-streaks'; cv.setAttribute('aria-hidden','true');
    // Phones: behind the gauge. Wider screens: across the whole section.
    var home=phone?box:section; home.insertBefore(cv,home.firstChild);
    var ctx=cv.getContext('2d');

    var angle=ZERO, vel=0, began=0, last=0, lines=[], visible=false, running=false, revving=false, timer=0, rush=0;

    function len(a){
      if(a<=LEN[0][0])return LEN[0][1];
      for(var i=1;i<LEN.length;i++) if(a<=LEN[i][0]){var p=LEN[i-1],q=LEN[i];return p[1]+(q[1]-p[1])*(a-p[0])/(q[0]-p[0])}
      return LEN[LEN.length-1][1];
    }
    function point(t){return (PX+1600*Math.cos(t*Math.PI/180))+' '+(PY+1600*Math.sin(t*Math.PI/180))}
    function draw(a){
      needle.setAttribute('transform','translate('+PX+' '+PY+') rotate('+a+') scale('+(len(a)/FULL)+' 1) rotate('+(-ART)+') translate('+(-PX)+' '+(-PY)+')');
      var d='M'+PX+' '+PY, end=Math.max(a,ZERO)+1; // light the arc up to the needle
      for(var t=-184;t<end;t+=6) d+=' L'+point(t);
      d+=' L'+point(end);
      if(a>-22) d+=' L1774 887 L900 700';
      wedge.setAttribute('d',d+' Z');
    }
    function streaks(dt){
      var w=cv.clientWidth, h=cv.clientHeight;
      if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
      ctx.clearRect(0,0,w,h);
      // A slow drift while waiting; after START they wind up to full speed.
      rush=revving?Math.min(1,rush+dt*2.5):0;
      var max=(revving?80:14)*(phone?1:2), speed=55+1900*rush*rush;
      function add(x){lines.push({x:x,y:Math.random()*h*.8,l:30+Math.random()*90,s:.6+Math.random()*.8})}
      if(!lines.length) for(var i=0;i<max;i++) add(Math.random()*w); // already on screen as the section slides up
      for(var n=(revving?3:1)*(phone?1:2);n>0;n--) if(lines.length<max && Math.random()<(revving?1:.03)) add(w+20);
      lines=lines.filter(function(o){
        o.x-=o.s*speed*dt;
        var long=o.l*(1+1.5*rush), g=ctx.createLinearGradient(o.x,0,o.x+long,0);
        g.addColorStop(0,revving?'rgba(92,240,214,.9)':'rgba(92,240,214,.55)'); g.addColorStop(1,'rgba(92,240,214,0)');
        ctx.fillStyle=g; ctx.fillRect(o.x,o.y,long,revving?2.4:1.6);
        return o.x+long>0;
      });
    }
    function frame(now){
      if(!visible&&!revving){running=false;return}
      var dt=Math.max(0,Math.min((now-last)/1000,.033)); last=now;
      var age=now-began;
      var target=revving?PEG:(!began?ZERO:age<450?ZERO+4*Math.sin(age/35):MID); // short rev, then launch
      vel+=((revving?150:70)*(target-angle)-(revving?11:8.5)*vel)*dt; angle+=vel*dt;
      if(revving&&angle>PEG){angle=PEG; vel*=-.35} // slams into the end stop
      draw(revving&&angle>-8?angle-Math.random()*6:angle);
      streaks(dt);
      requestAnimationFrame(frame);
    }
    function play(){
      if(running)return;
      running=true; last=performance.now();
      requestAnimationFrame(frame);
    }

    draw(angle);
    new IntersectionObserver(function(entries){
      var e=entries[entries.length-1];
      visible=e.isIntersecting;
      if(e.intersectionRatio>=.45&&!began)began=performance.now(); // the needle launches once the gauge is well in view
      if(visible)play();
    },{threshold:[0,.45]}).observe(box);

    start.addEventListener('click',function(e){
      if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      if(revving)return;
      revving=true; svg.classList.add('revving'); play();
      if(navigator.vibrate)navigator.vibrate([40,30,40,30,60,20,80,20,500]);
      timer=setTimeout(function(){window.location.href=start.href},REV_MS);
    });
    // Coming back with the Back button restores a calm gauge.
    window.addEventListener('pagehide',function(){
      clearTimeout(timer); revving=false; svg.classList.remove('revving'); lines=[]; angle=MID; vel=0; draw(angle);
    });
  }
})();
