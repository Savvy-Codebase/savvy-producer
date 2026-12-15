(function(){
  var scriptUrl=document.currentScript.src;
  var homeUrl=new URL('../index.html',scriptUrl);
  var hasChat=!!document.getElementById('chatbox');
  var widget=document.createElement('button');
  widget.type='button';
  widget.className='mobile-live-chat';
  widget.setAttribute('aria-label','Savvy Chat');
  widget.setAttribute('aria-controls','mobile-chat-menu');
  widget.setAttribute('aria-expanded','false');
  widget.innerHTML='<svg class="mobile-chat-shape" viewBox="0 0 94 76" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="savvy-chat-fill" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#176477"/><stop offset="1" stop-color="#091b32"/></linearGradient></defs><path d="M20 2H74Q92 2 92 20V48Q92 65 74 65H29Q20 65 15 72Q11 77 10 70V63Q2 58 2 48V20Q2 2 20 2Z" fill="url(#savvy-chat-fill)" stroke="#8de9df" stroke-width="2"/></svg><i class="chat-status-dot" aria-hidden="true"></i><span class="mobile-chat-label">Savvy <b>Chat</b></span>';

  var menu=document.createElement('div');
  menu.id='mobile-chat-menu';
  menu.className='mobile-chat-menu';
  menu.setAttribute('role','group');
  menu.setAttribute('aria-label','Chat options');
  menu.hidden=true;

  function addOption(label,mode){
    var option=document.createElement(hasChat?'button':'a');
    option.textContent=label;
    if(hasChat){
      option.type='button';
      option.addEventListener('click',function(){
        setMenuOpen(false);
        var choice=document.getElementById(mode==='web'?'choicechat':'choicevoice');
        if(choice)choice.click();
      });
    }else{
      var url=new URL(homeUrl);
      url.searchParams.set('chat',mode);
      url.hash='top';
      option.href=url.href;
    }
    menu.appendChild(option);
  }
  addOption('Web chat','web');
  addOption('Voice chat','voice');
  document.body.appendChild(widget);
  document.body.appendChild(menu);

  function positionMenu(){
    var rect=widget.getBoundingClientRect();
    menu.style.bottom=Math.max(12,Math.round(window.innerHeight-rect.top+8))+'px';
    menu.style.right=Math.max(12,Math.round(window.innerWidth-rect.right))+'px';
  }
  function setMenuOpen(open){
    menu.hidden=!open;
    widget.setAttribute('aria-expanded',String(open));
    if(open)positionMenu();
  }
  widget.addEventListener('click',function(){setMenuOpen(menu.hidden)});
  document.addEventListener('click',function(event){
    if(!menu.hidden&&!widget.contains(event.target)&&!menu.contains(event.target))setMenuOpen(false);
  });
  document.addEventListener('keydown',function(event){
    if(event.key==='Escape'&&!menu.hidden){setMenuOpen(false);widget.focus()}
  });

  if(hasChat){
    var chatMode=new URLSearchParams(window.location.search).get('chat');
    if(chatMode==='choose')setMenuOpen(true);
    if(chatMode==='web'||chatMode==='voice'){
      var incomingChoice=document.getElementById(chatMode==='web'?'choicechat':'choicevoice');
      if(incomingChoice)incomingChoice.click();
    }
    var actions=document.querySelector('.hero .hero-actions');
    if(actions){
      var startingTop=0;
      function placeWidget(){
        if(!window.matchMedia('(max-width:700px)').matches)return;
        if(window.scrollY>40){
          widget.style.top='auto';
          widget.style.bottom='17px';
        }else{
          widget.style.top=Math.round(Math.max(12,Math.min(startingTop,window.innerHeight-widget.offsetHeight-17)))+'px';
          widget.style.bottom='auto';
        }
        if(!menu.hidden)positionMenu();
      }
      function measureWidget(){
        var rect=actions.getBoundingClientRect();
        startingTop=rect.top+window.scrollY+rect.height/2-widget.offsetHeight/2;
        placeWidget();
      }
      window.addEventListener('scroll',placeWidget,{passive:true});
      window.addEventListener('resize',measureWidget);
      window.addEventListener('load',measureWidget);
      measureWidget();
    }
    var chatBox=document.getElementById('chatbox');
    var voiceBox=document.getElementById('voicebox');
    if(chatBox){
      var syncChatState=function(){
        var open=chatBox.classList.contains('show')||(voiceBox&&voiceBox.classList.contains('show'));
        widget.classList.toggle('chat-open',open);
        if(open)setMenuOpen(false);
      };
      new MutationObserver(syncChatState).observe(chatBox,{attributes:true,attributeFilter:['class']});
      if(voiceBox)new MutationObserver(syncChatState).observe(voiceBox,{attributes:true,attributeFilter:['class']});
      syncChatState();
    }
  }
})();
