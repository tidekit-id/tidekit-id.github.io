/* Tidekit: saklar harga produk & salin nomor rekening. */
(function(){
  document.querySelectorAll('[data-saklar]').forEach(function(box){
    var tombol=box.querySelectorAll('[role="tab"]');
    function pilih(t){
      tombol.forEach(function(b){
        var on=b===t;
        b.setAttribute('aria-selected',on?'true':'false');
        b.tabIndex=on?0:-1;
        var p=document.getElementById(b.getAttribute('aria-controls'));
        if(p) p.hidden=!on;
      });
    }
    tombol.forEach(function(b,i){
      b.addEventListener('click',function(){pilih(b)});
      b.addEventListener('keydown',function(e){
        if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
        var n=tombol[(i+(e.key==='ArrowRight'?1:tombol.length-1))%tombol.length];
        pilih(n);n.focus();e.preventDefault();
      });
    });
    if(location.hash){
      var h=box.querySelector('[data-hash="'+location.hash.slice(1)+'"]');
      if(h) pilih(h);
    }
  });
  document.querySelectorAll('[data-salin]').forEach(function(s){
    s.addEventListener('click',function(){
      var nomor=s.getAttribute('data-salin');
      var asli=s.textContent;
      function selesai(t){s.textContent=t;setTimeout(function(){s.textContent=asli},2500)}
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(nomor).then(function(){selesai('Tersalin ✓')},function(){selesai(nomor)});
      }else selesai(nomor);
    });
  });
})();
