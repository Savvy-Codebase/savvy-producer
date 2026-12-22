(function(){
  var scriptUrl=document.currentScript.src;
  var homeUrl=new URL('../index.html',scriptUrl);
  var chatBox=document.getElementById('chatbox');
  var actions=chatBox&&document.querySelector('.hero .hero-actions');
  var widget=document.createElement('button');
  widget.type='button';
  widget.className='mobile-live-chat';
  widget.setAttribute('aria-label','Open Savvy web chat');
  if(chatBox)widget.setAttribute('aria-controls','chatbox');
  widget.setAttribute('aria-expanded','false');
  widget.innerHTML='<svg class="mobile-chat-shape" viewBox="0 0 94 76" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="savvy-chat-fill" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#176477"/><stop offset="1" stop-color="#091b32"/></linearGradient></defs><path d="M20 2H74Q92 2 92 20V48Q92 65 74 65H29Q20 65 15 72Q11 77 10 70V63Q2 58 2 48V20Q2 2 20 2Z" fill="url(#savvy-chat-fill)" stroke="#8de9df" stroke-width="2"/></svg><i class="chat-status-dot" aria-hidden="true"></i><span class="mobile-chat-label">Savvy <b>Chat</b></span>';

  if(actions){
    widget.classList.add('mobile-live-chat--hero');
    var slot=document.createElement('div');
    slot.className='hero-chat-slot';
    actions.appendChild(slot);
    slot.appendChild(widget);
    var prompt=document.createElement('p');
    prompt.className='mobile-chat-prompt';
    prompt.textContent='Click to Chat Live Anytime 24/7';
    slot.appendChild(prompt);
    function placeWidget(){
      var shouldFloat=window.matchMedia('(max-width:700px)').matches&&slot.getBoundingClientRect().bottom<0;
      if(shouldFloat&&!widget.classList.contains('is-floating')){
        widget.classList.add('is-floating');
        document.body.appendChild(widget);
      }else if(!shouldFloat&&widget.classList.contains('is-floating')){
        widget.classList.remove('is-floating');
        slot.insertBefore(widget,prompt);
      }
    }
    window.addEventListener('scroll',placeWidget,{passive:true});
    window.addEventListener('resize',placeWidget);
    placeWidget();
  }else{
    document.body.appendChild(widget);
  }

  widget.addEventListener('click',function(){
    if(chatBox){
      if(chatBox.classList.contains('show')){
        document.getElementById('chatclose').click();
      }else{
        document.getElementById('choicechat').click();
      }
      return;
    }
    var url=new URL(homeUrl);
    url.searchParams.set('chat','web');
    url.hash='top';
    window.location.href=url.href;
  });

  if(chatBox){
    var syncChatState=function(){
      var open=chatBox.classList.contains('show');
      widget.classList.toggle('chat-open',open);
      widget.setAttribute('aria-expanded',String(open));
    };
    new MutationObserver(syncChatState).observe(chatBox,{attributes:true,attributeFilter:['class']});
    syncChatState();
    if(new URLSearchParams(window.location.search).get('chat')==='web'){
      document.getElementById('choicechat').click();
    }
  }
})();
