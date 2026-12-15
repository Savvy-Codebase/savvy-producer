(function(){
  var hasChat=!!document.getElementById('chatbox');
  var widget=document.createElement(hasChat?'button':'a');
  widget.className='mobile-live-chat';
  widget.setAttribute('aria-label','Savvy Chat');
  widget.innerHTML='<i class="chat-status-dot" aria-hidden="true"></i><span>Savvy Chat</span>';
  if(hasChat){
    widget.type='button';
    widget.addEventListener('click',function(){
      var openChat=document.getElementById('choicechat');
      if(openChat)openChat.click();
    });
  }else{
    widget.href=new URL('../index.html?chat=open#top',document.currentScript.src).href;
  }
  document.body.appendChild(widget);
  if(hasChat){
    var actions=document.querySelector('.hero .hero-actions');
    var chatBox=document.getElementById('chatbox');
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
      var syncChatState=function(){widget.classList.toggle('chat-open',chatBox.classList.contains('show'))};
      new MutationObserver(syncChatState).observe(chatBox,{attributes:true,attributeFilter:['class']});
      syncChatState();
    }
  }
})();
