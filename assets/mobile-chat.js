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
  widget.innerHTML='<i class="chat-status-dot" aria-hidden="true"></i><svg class="mobile-chat-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 7.5h20v14H14l-6 4v-4H6z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M11 14h10m-10 4h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="m22 7-2-4m5 4 2-3" stroke="#6BE4CD" stroke-width="1.6" stroke-linecap="round"/></svg><span class="mobile-chat-label">Savvy <b>Chat</b></span>';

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
    var chatBox=document.getElementById('chatbox');
    var voiceBox=document.getElementById('voicebox');
    if(actions){
      var framePending=false;
      function placeWidget(){
        framePending=false;
        if(!window.matchMedia('(max-width:700px)').matches){
          widget.style.removeProperty('bottom');
          return;
        }
        var rect=actions.getBoundingClientRect();
        if(rect.top<window.innerHeight-90&&rect.bottom>120){
          var bottom=window.innerHeight-(rect.top+rect.height/2+widget.offsetHeight/2);
          widget.style.bottom=Math.max(12,Math.round(bottom))+'px';
        }else{
          widget.style.removeProperty('bottom');
        }
        if(!menu.hidden)positionMenu();
      }
      function schedulePlacement(){
        if(framePending)return;
        framePending=true;
        window.requestAnimationFrame(placeWidget);
      }
      window.addEventListener('scroll',schedulePlacement,{passive:true});
      window.addEventListener('resize',schedulePlacement);
      window.addEventListener('load',schedulePlacement);
      schedulePlacement();
    }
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
