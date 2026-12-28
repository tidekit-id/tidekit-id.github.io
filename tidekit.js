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
/* Tidekit: contoh simulasi antrean saat sinyal putus (bukan data asli). */
(function(){
  document.querySelectorAll('[data-sinyal]').forEach(function(box){
    var tombol=box.querySelectorAll('[data-mode]');
    var daftar=box.querySelector('[data-antrean]');
    var info=box.querySelector('[data-info]');
    if(!daftar)return;
    function atur(mode){
      tombol.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.mode===mode?'true':'false')});
      var putus=mode==='putus';
      daftar.querySelectorAll('li').forEach(function(li,i){
        var st=li.querySelector('.st'), sm=li.querySelector('.sm');
        var antre=putus&&i<2;
        st.textContent=antre?'Mengantre':'Terkirim';
        st.classList.toggle('q',antre);
        sm.textContent=antre?'menunggu sinyal':li.dataset.waktu;
      });
      if(info)info.textContent=putus?'Sinyal putus: 2 foto menunggu di HP.':'Sinyal kembali: semua foto terkirim ke Drive.';
    }
    tombol.forEach(function(b){b.addEventListener('click',function(){atur(b.dataset.mode)})});
  });
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.querySelectorAll('svg.jalur').forEach(function(s){if(s.pauseAnimations){s.setCurrentTime&&s.setCurrentTime(10);s.pauseAnimations()}});
  }
})();
/* Tautan yang membuka tab harga tertentu. */
document.querySelectorAll('[data-buka-tab]').forEach(function(a){
  a.addEventListener('click',function(){var t=document.getElementById(a.getAttribute('data-buka-tab'));if(t)t.click();});
});
