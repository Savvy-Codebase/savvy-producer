(function(){
  var hasChat=!!document.getElementById('chatbox');
  var widget=document.createElement(hasChat?'button':'a');
  widget.className='mobile-live-chat';
  widget.setAttribute('aria-label','Live Chat');
  widget.innerHTML='<i class="chat-status-dot" aria-hidden="true"></i><span>Live Chat</span>';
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
})();
