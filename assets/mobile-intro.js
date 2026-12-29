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
  video.poster='assets/hero-rocket.webp';
  video.setAttribute('aria-label','Rocket launch');
  var source=document.createElement('source');
  source.src='assets/hero-space-launch.mp4';
  source.type='video/mp4';
  video.appendChild(source);

  var soundtrack=document.createElement('audio');
  soundtrack.src='assets/rocket-launch-ominous.wav';
  soundtrack.preload='auto';
  soundtrack.volume=0.65;

  var startScreen=document.createElement('div');
  startScreen.className='intro-start-screen';
  var startTitle=document.createElement('p');
  startTitle.textContent='Watch the rocket launch';
  var startWithMusic=document.createElement('button');
  startWithMusic.type='button';
  startWithMusic.textContent='Play with sound';
  var startMuted=document.createElement('button');
  startMuted.type='button';
  startMuted.textContent='Continue without sound';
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
    soundToggle.textContent=on?'Sound off':'Sound on';
    soundToggle.setAttribute('aria-pressed',String(on));
  }
  // Buzz pattern timed to the launch sound: faint rumble, ignition at 3s, a long roar, then it dies away.
  var launchBuzz=(function(){
    var p=[];
    function add(times,on,off){for(var i=0;i<times;i++)p.push(on,off)}
    add(5,25,175); add(5,55,145); add(5,100,100); // 0-3s: building
    add(10,370,30);                              // 3-7s: ignition and roar
    add(5,300,60); add(5,120,100); add(4,40,160); // 7-10s: climbing away
    return p;
  })();
  function buzz(pattern){
    if(navigator.vibrate)try{navigator.vibrate(pattern)}catch(e){}
  }
  // Start the buzz at the point the launch has already reached.
  function buzzFrom(seconds){
    var skipMs=seconds*1000, i=0;
    while(i<launchBuzz.length&&skipMs>=launchBuzz[i]){skipMs-=launchBuzz[i];i++}
    var rest=launchBuzz.slice(i);
    if(!rest.length)return;
    rest[0]-=skipMs;
    if(i%2)rest.unshift(0); // the pattern must begin with a buzz length
    buzz(rest);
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
    buzz(0);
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
      // Phones only allow vibration after a tap, so skip it on automatic playback.
      if(!automatic)buzzFrom(0);
      var musicPlayback=soundtrack.play();
      if(musicPlayback&&musicPlayback.catch)musicPlayback.catch(function(){
        if(finished)return;
        if(automatic)resetForChoice();
        else{soundtrack.pause();buzz(0);updateMusic(false)}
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
    buzz(0);
    if(typeof window.savvyStartHeroInterview==='function')window.savvyStartHeroInterview(musicOn);
    intro.classList.add('is-ending');
    document.body.classList.remove('mobile-intro-playing');
    window.setTimeout(function(){intro.remove()},450);
  }

  startWithMusic.addEventListener('click',function(){start(true,false)});
  startMuted.addEventListener('click',function(){start(false,false)});
  soundToggle.addEventListener('click',function(){
    if(musicOn){soundtrack.pause();buzz(0);updateMusic(false);return}
    buzzFrom(video.currentTime);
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
