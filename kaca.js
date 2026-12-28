/* Tidekit · lapisan gaya "kaca". Dimuat di <head> sesudah kaca.css, tanpa defer,
   supaya pilihan tersimpan sudah terpasang sebelum halaman tampil (tidak berkedip).
   - Menyimpan pilihan di localStorage "tidekit-kaca-v1".
   - Membuat ombak ASCII statis di belakang pembuka dan pemilih warna di pojok kanan bawah.
   - Di editor tema (html[data-kaca-editor]) tidak membaca/menyimpan dan tidak membuat pemilih;
     editor memanggil window.tidekitKaca.atur({...}). */
(function(){
  'use strict';
  var root=document.documentElement;
  var KUNCI='tidekit-kaca-v1';
  var AKSEN=[
    {id:'matcha',nama:'Matcha',a1:'#C9DB9C',a2:'#8FAE5D'},
    {id:'teal',nama:'Teal',a1:'#A6E3D6',a2:'#45A896'},
    {id:'langit',nama:'Langit',a1:'#B3D7F7',a2:'#5B9BD9'},
    {id:'amber',nama:'Amber',a1:'#F5D88F',a2:'#D9A03A'},
    {id:'mawar',nama:'Mawar',a1:'#F6BCCB',a2:'#DB6F90'},
    {id:'lila',nama:'Lila',a1:'#D3C4F4',a2:'#9479DA'}
  ];
  var editor=root.hasAttribute('data-kaca-editor');
  var diam=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ada(id){for(var i=0;i<AKSEN.length;i++)if(AKSEN[i].id===id)return true;return false}
  function baca(){if(editor)return {};try{return JSON.parse(localStorage.getItem(KUNCI))||{}}catch(e){return {}}}
  var simpan0=baca();
  var st={
    aktif:true,
    aksen:ada(simpan0.aksen)?simpan0.aksen:(ada(root.getAttribute('data-aksen'))?root.getAttribute('data-aksen'):'matcha'),
    gelap:typeof simpan0.gelap==='boolean'?simpan0.gelap:!root.classList.contains('kaca-terang'),
    kaca:typeof simpan0.kaca==='boolean'?simpan0.kaca:!root.classList.contains('kaca-polos'),
    buka:typeof simpan0.buka==='boolean'?simpan0.buka:null
  };
  function simpan(){if(editor)return;try{localStorage.setItem(KUNCI,JSON.stringify({aksen:st.aksen,gelap:st.gelap,kaca:st.kaca,buka:st.buka}))}catch(e){}}
  function pasang(){
    root.classList.toggle('kaca',st.aktif);
    root.classList.toggle('kaca-terang',!st.gelap);
    root.classList.toggle('kaca-polos',!st.kaca);
    root.setAttribute('data-aksen',st.aksen);
    var warna=st.gelap?'#0B1512':'#F3F0E6';
    var meta=document.querySelectorAll('meta[name="theme-color"]');
    for(var i=0;i<meta.length;i++)meta[i].setAttribute('content',warna);
    segarkanPemilih();
  }

  /* ---------- ombak ASCII (sekali dibuat, statis) ---------- */
  var ombakPre=null,benih=1;
  function ombakTeks(b,acak){
    var cols=118,rows=34,out=[],P=[0.9,2.1,3.3,4.6,5.2,6.4];
    for(var y=0;y<rows;y++){
      var baris='';
      for(var x=0;x<cols;x++){
        var d=99;
        for(var k=0;k<6;k++){
          var base=4+k*5.2;
          var h=base+2.2*Math.sin(x*0.085+P[k]*b+k)+1.1*Math.sin(x*0.21-P[(k+2)%6]*b);
          var e=Math.abs(y-h);if(e<d)d=e;
        }
        var c=' ';
        if(acak&&d<2.4&&Math.random()<.5)c='/\\#[]_=+*-:.'.charAt(Math.random()*12|0);
        else if(d<0.45)c='=';else if(d<0.9)c='-';else if(d<1.5)c=':';else if(d<2.2)c=((x+y)%3?'.':' ');
        baris+=c;
      }
      out.push(baris.replace(/\s+$/,''));
    }
    return out.join('\n');
  }
  function buatOmbak(){
    if(document.querySelector('.kaca-ombak'))return;
    var box=document.createElement('div');box.className='kaca-ombak';box.setAttribute('aria-hidden','true');
    ombakPre=document.createElement('pre');ombakPre.textContent=ombakTeks(benih,false);
    box.appendChild(ombakPre);
    document.body.insertBefore(box,document.body.firstChild);
  }
  function kocokOmbak(){
    if(!ombakPre)return;benih=1+Math.random()*3;
    if(diam){ombakPre.textContent=ombakTeks(benih,false);return}
    var n=0;(function langkah(){ombakPre.textContent=ombakTeks(benih,n<3);if(n++<3)setTimeout(langkah,70)})();
  }

  /* ---------- judul: bagian sesudah <br> jadi baris pudar (cadangan bila HTML belum diberi span) ---------- */
  function pucatkanJudul(){
    var h=document.querySelectorAll('h1,h2');
    for(var i=0;i<h.length;i++){
      var el=h[i];if(el.querySelector('.kaca-pucat'))continue;
      var br=null;for(var j=0;j<el.childNodes.length;j++){var n=el.childNodes[j];if(n.nodeName==='BR'&&!n.className){br=n;break}}
      if(!br||!br.nextSibling)continue;
      var sp=document.createElement('span');sp.className='kaca-pucat';
      while(br.nextSibling)sp.appendChild(br.nextSibling);
      el.appendChild(sp);
    }
  }

  /* ---------- pemilih warna ---------- */
  var el={};
  var IKON_PALET='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 100 18c1.1 0 1.6-.8 1.6-1.6 0-1.3-1-1.6-1-2.8 0-.9.7-1.6 1.6-1.6H16a5 5 0 005-5c0-3.9-4-7-9-7z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10.5" cy="7.2" r="1.2" fill="currentColor"/><circle cx="15" cy="7.5" r="1.2" fill="currentColor"/></svg>';
  var IKON_ACAK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>';
  function tombol(teks,kelas){var b=document.createElement('button');b.type='button';if(kelas)b.className=kelas;b.textContent=teks;return b}
  function buatPemilih(){
    if(editor||document.querySelector('.kaca-pemilih'))return;
    var wadah=document.createElement('div');wadah.className='kaca-pemilih';
    wadah.setAttribute('role','region');wadah.setAttribute('aria-label','Pilih gaya tampilan');
    var panel=document.createElement('div');panel.className='kaca-panel';panel.id='kaca-panel';
    var titik=document.createElement('div');titik.className='kaca-titik';titik.setAttribute('role','radiogroup');titik.setAttribute('aria-label','Warna aksen');
    el.titik=[];
    AKSEN.forEach(function(a,i){
      var b=document.createElement('button');b.type='button';b.setAttribute('role','radio');
      b.setAttribute('aria-label',a.nama);b.title=a.nama;b.dataset.aksen=a.id;
      b.style.setProperty('--a1',a.a1);b.style.setProperty('--a2',a.a2);
      b.appendChild(document.createElement('i'));
      b.addEventListener('click',function(){atur({aksen:a.id})});
      b.addEventListener('keydown',function(e){
        var k=e.key,n=null;
        if(k==='ArrowRight'||k==='ArrowDown')n=(i+1)%AKSEN.length;
        else if(k==='ArrowLeft'||k==='ArrowUp')n=(i+AKSEN.length-1)%AKSEN.length;
        else if(k==='Home')n=0;else if(k==='End')n=AKSEN.length-1;
        if(n===null)return;e.preventDefault();atur({aksen:AKSEN[n].id});el.titik[n].focus();
      });
      el.titik.push(b);titik.appendChild(b);
    });
    var alat=document.createElement('div');alat.className='kaca-alat';
    el.gelap=tombol('Gelap');el.gelap.addEventListener('click',function(){atur({gelap:!st.gelap})});
    el.kaca=tombol('Kaca');el.kaca.addEventListener('click',function(){atur({kaca:!st.kaca})});
    el.acak=tombol('Acak');el.acak.insertAdjacentHTML('afterbegin',IKON_ACAK);el.acak.setAttribute('aria-label','Acak warna aksen');
    el.acak.addEventListener('click',acak);
    alat.appendChild(el.gelap);alat.appendChild(el.kaca);alat.appendChild(el.acak);
    panel.appendChild(titik);panel.appendChild(alat);
    el.buka=document.createElement('button');el.buka.type='button';el.buka.className='kaca-buka';
    el.buka.setAttribute('aria-controls','kaca-panel');el.buka.setAttribute('aria-label','Warna tampilan');
    el.buka.innerHTML=IKON_PALET;
    el.buka.addEventListener('click',function(){st.buka=panel.hidden;simpan();segarkanPemilih();if(st.buka&&el.titik[0])pilihTitik().focus()});
    wadah.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){st.buka=false;simpan();segarkanPemilih();el.buka.focus()}});
    el.panel=panel;el.wadah=wadah;
    wadah.appendChild(panel);wadah.appendChild(el.buka);
    document.body.appendChild(wadah);
    segarkanPemilih();
  }
  function pilihTitik(){for(var i=0;i<el.titik.length;i++)if(el.titik[i].dataset.aksen===st.aksen)return el.titik[i];return el.titik[0]}
  function segarkanPemilih(){
    if(!el.panel)return;
    /* di halaman panduan mulai tertutup, supaya tidak menutupi tombol WhatsApp di samping */
    var buka=st.buka===null?!!(window.matchMedia&&matchMedia('(min-width: 1024px)').matches)&&!/\/panduan\//.test(location.pathname):st.buka;
    el.panel.hidden=!buka;el.buka.setAttribute('aria-expanded',buka?'true':'false');
    el.titik.forEach(function(b){var on=b.dataset.aksen===st.aksen;b.setAttribute('aria-checked',on?'true':'false');b.tabIndex=on?0:-1});
    el.gelap.setAttribute('aria-pressed',st.gelap?'true':'false');
    el.kaca.setAttribute('aria-pressed',st.kaca?'true':'false');
  }
  function acak(){
    var lain=AKSEN.filter(function(a){return a.id!==st.aksen});
    atur({aksen:lain[Math.random()*lain.length|0].id});kocokOmbak();
  }
  function atur(o){
    o=o||{};
    if('aktif' in o)st.aktif=!!o.aktif;
    if(o.aksen&&ada(o.aksen))st.aksen=o.aksen;
    if('gelap' in o)st.gelap=!!o.gelap;
    if('kaca' in o)st.kaca=!!o.kaca;
    pasang();simpan();
    return keadaan();
  }
  function keadaan(){return {aktif:st.aktif,aksen:st.aksen,gelap:st.gelap,kaca:st.kaca}}

  pasang();
  function siap(){pucatkanJudul();buatOmbak();buatPemilih();root.setAttribute('data-kaca-siap','1')}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',siap);else siap();
  window.tidekitKaca={atur:atur,keadaan:keadaan,acak:acak,AKSEN:AKSEN.map(function(a){return a.id})};
})();
