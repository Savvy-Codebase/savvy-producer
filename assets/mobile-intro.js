(function(){
  if(!window.matchMedia('(max-width:700px)').matches)return;
  if(window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  if(new URLSearchParams(window.location.search).has('chat'))return;

  var intro=document.createElement('div');
  intro.className='mobile-rocket-intro';
  intro.setAttribute('aria-label','Rocket launch introduction');
  var video=document.createElement('video');
  video.muted=true;
  video.autoplay=true;
  video.playsInline=true;
  video.preload='auto';
  video.poster='hero-rocket.png';
  video.setAttribute('aria-label','Rocket launch');
  var source=document.createElement('source');
  source.src='assets/hero-space-launch.mp4';
  source.type='video/mp4';
  video.appendChild(source);
  var soundtrack=document.createElement('audio');
  soundtrack.src='test-clips/space-oddity-01m50s-02m00s-test.mp3';
  soundtrack.preload='auto';
  soundtrack.volume=0.65;
  var soundToggle=document.createElement('button');
  soundToggle.type='button';
  soundToggle.className='intro-sound-toggle';
  soundToggle.textContent='Sound on';
  soundToggle.setAttribute('aria-pressed','false');
  var skip=document.createElement('button');
  skip.type='button';
  skip.textContent='Skip intro';
  intro.appendChild(video);
  intro.appendChild(soundtrack);
  intro.appendChild(soundToggle);
  intro.appendChild(skip);
  document.body.appendChild(intro);
  document.body.classList.add('mobile-intro-playing');

  var finished=false;
  var timeout;
  var soundOn=false;
  soundToggle.addEventListener('click',function(){
    soundOn=!soundOn;
    soundToggle.textContent=soundOn?'Sound off':'Sound on';
    soundToggle.setAttribute('aria-pressed',String(soundOn));
    if(soundOn){
      soundtrack.currentTime=Math.min(video.currentTime,soundtrack.duration||video.currentTime);
      var audioPlayback=soundtrack.play();
      if(audioPlayback&&audioPlayback.catch)audioPlayback.catch(function(){
        soundOn=false;
        soundToggle.textContent='Sound on';
        soundToggle.setAttribute('aria-pressed','false');
      });
    }else{
      soundtrack.pause();
    }
  });
  function finish(){
    if(finished)return;
    finished=true;
    clearTimeout(timeout);
    video.pause();
    soundtrack.pause();
    if(typeof window.savvyStartHeroInterview==='function')window.savvyStartHeroInterview();
    intro.classList.add('is-ending');
    document.body.classList.remove('mobile-intro-playing');
    window.setTimeout(function(){intro.remove()},450);
  }
  video.addEventListener('ended',finish);
  video.addEventListener('error',finish);
  skip.addEventListener('click',finish);
  video.addEventListener('loadedmetadata',function(){
    var duration=Number.isFinite(video.duration)?video.duration:20;
    clearTimeout(timeout);
    timeout=window.setTimeout(finish,Math.min(60000,(duration+5)*1000));
  });
  timeout=window.setTimeout(finish,30000);
  var playback=video.play();
  if(playback&&playback.catch)playback.catch(finish);
})();
