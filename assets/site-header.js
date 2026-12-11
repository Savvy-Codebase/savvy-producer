(function(){
  document.querySelectorAll('.site-header').forEach(function(header){
    var button=header.querySelector('.menu');
    var links=header.querySelector('.links');
    if(!button||!links)return;
    function closeMenu(){links.classList.remove('is-open');button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','Open menu');button.textContent='☰'}
    button.addEventListener('click',function(){
      var open=links.classList.toggle('is-open');
      button.setAttribute('aria-expanded',String(open));
      button.setAttribute('aria-label',open?'Close menu':'Open menu');
      button.textContent=open?'×':'☰';
    });
    links.querySelectorAll('a').forEach(function(link){link.addEventListener('click',closeMenu)});
    document.addEventListener('click',function(event){if(!header.contains(event.target))closeMenu()});
  });
})();
