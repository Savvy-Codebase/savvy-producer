(function(){
  if(!window.matchMedia('(max-width:700px)').matches)return;
  if(window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  document.querySelectorAll('[data-chaplan]').forEach(function(frame){
    var still=frame.querySelector('img');
    var video=frame.querySelector('video');
    if(!still||!video)return;
    still.src=still.dataset.mobileStill;
    video.src=video.dataset.src;
    video.muted=true;
    video.defaultMuted=true;
    video.playsInline=true;
    var visible=false,played=false,pending=false,visit=0;
    function tryPlayback(){
      if(!visible||played||pending||document.hidden)return;
      pending=true;
      var currentVisit=visit;
      video.play().then(function(){
        if(visible&&currentVisit===visit){played=true;frame.classList.add('is-playing')}
      }).catch(function(){}).finally(function(){pending=false});
    }
    var observer=new IntersectionObserver(function(entries){
      var entry=entries[0];
      visible=entry.isIntersecting&&entry.intersectionRatio>=.35;
      if(!entry.isIntersecting){
        visit++;
        played=false;
        frame.classList.remove('is-playing');
        video.pause();
        if(video.readyState>0)video.currentTime=0;
        return;
      }
      tryPlayback();
    },{threshold:[0,.35]});
    video.addEventListener('loadeddata',tryPlayback);
    video.addEventListener('canplay',tryPlayback);
    document.addEventListener('visibilitychange',tryPlayback);
    document.addEventListener('pointerdown',tryPlayback,{passive:true});
    window.addEventListener('pageshow',tryPlayback);
    observer.observe(frame);
  });
})();
