(function(){
  if(!window.matchMedia('(max-width:700px)').matches)return;
  if(window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  if(new URLSearchParams(window.location.search).has('chat'))return;

  var intro=document.createElement('div');
  intro.className='mobile-rocket-intro';
  intro.setAttribute('aria-label','Rocket launch introduction');

  var video=document.createElement('video');
  video.muted=true;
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

  var startScreen=document.createElement('div');
  startScreen.className='intro-start-screen';
  var startTitle=document.createElement('p');
  startTitle.textContent='Watch the rocket launch';
  var startWithMusic=document.createElement('button');
  startWithMusic.type='button';
  startWithMusic.textContent='Play with music';
  var startMuted=document.createElement('button');
  startMuted.type='button';
  startMuted.textContent='Continue without music';
  startScreen.appendChild(startTitle);
  startScreen.appendChild(startWithMusic);
  startScreen.appendChild(startMuted);

  var soundToggle=document.createElement('button');
  soundToggle.type='button';
  soundToggle.className='intro-sound-toggle';
  soundToggle.hidden=true;
  var skip=document.createElement('button');
  skip.type='button';
  skip.className='intro-skip';
  skip.textContent='Skip intro';

  intro.appendChild(video);
  intro.appendChild(soundtrack);
  intro.appendChild(startScreen);
  intro.appendChild(soundToggle);
  intro.appendChild(skip);
  document.body.appendChild(intro);
  document.body.classList.add('mobile-intro-playing');

  var finished=false;
  var started=false;
  var musicOn=false;
  var timeout;
  function updateMusic(on){
    musicOn=on;
    soundToggle.textContent=on?'Music off':'Music on';
    soundToggle.setAttribute('aria-pressed',String(on));
  }
  function armTimeout(){
    if(!started)return;
    clearTimeout(timeout);
    var duration=Number.isFinite(video.duration)?video.duration:25;
    timeout=window.setTimeout(finish,Math.min(60000,(duration+5)*1000));
  }
  function resetForChoice(){
    started=false;
    clearTimeout(timeout);
    video.pause();
    soundtrack.pause();
    video.currentTime=0;
    startScreen.hidden=false;
    soundToggle.hidden=true;
    updateMusic(false);
  }
  function start(withMusic,automatic){
    if(started||finished)return;
    started=true;
    startScreen.hidden=true;
    soundToggle.hidden=false;
    video.currentTime=0;
    soundtrack.currentTime=0;
    updateMusic(withMusic);
    if(withMusic){
      var musicPlayback=soundtrack.play();
      if(musicPlayback&&musicPlayback.catch)musicPlayback.catch(function(){
        if(finished)return;
        if(automatic)resetForChoice();
        else{soundtrack.pause();updateMusic(false)}
      });
    }
    var videoPlayback=video.play();
    if(videoPlayback&&videoPlayback.catch)videoPlayback.catch(function(){
      if(automatic)resetForChoice();
      else finish();
    });
    armTimeout();
  }
  function finish(){
    if(finished)return;
    finished=true;
    clearTimeout(timeout);
    video.pause();
    soundtrack.pause();
    if(typeof window.savvyStartHeroInterview==='function')window.savvyStartHeroInterview(musicOn);
    intro.classList.add('is-ending');
    document.body.classList.remove('mobile-intro-playing');
    window.setTimeout(function(){intro.remove()},450);
  }

  startWithMusic.addEventListener('click',function(){start(true,false)});
  startMuted.addEventListener('click',function(){start(false,false)});
  soundToggle.addEventListener('click',function(){
    if(musicOn){soundtrack.pause();updateMusic(false);return}
    soundtrack.currentTime=Math.min(video.currentTime,soundtrack.duration||video.currentTime);
    var playback=soundtrack.play();
    if(playback&&playback.then)playback.then(function(){updateMusic(true)}).catch(function(){updateMusic(false)});
  });
  video.addEventListener('ended',finish);
  video.addEventListener('error',finish);
  video.addEventListener('loadedmetadata',armTimeout);
  skip.addEventListener('click',finish);
  start(true,true);
})();
