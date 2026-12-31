// Arka plan müziği ve ayarı
(()=>{
const KEY='seyfiMuzik';
let ayar={acik:true,ses:.5};
try{Object.assign(ayar,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const a=new Audio('muzik/uzi.mp3');a.loop=true;a.preload='auto';
let basladi=false,kisik=1;
// "herkes toplu" sesi çalarken müzik kısılır
window.muzikKis=v=>{kisik=v;a.volume=ayar.ses*kisik};
const uygula=()=>{
  a.volume=ayar.ses*kisik;
  if(basladi&&ayar.acik)a.play().catch(()=>{});else a.pause();
  try{localStorage.setItem(KEY,JSON.stringify(ayar))}catch(e){}
};
const kutu=document.createElement('div');
kutu.style.cssText='display:flex;gap:18px;align-items:center;flex-wrap:wrap;justify-content:center;border:2px solid #ffc233;padding:12px 20px;font-size:20px';
kutu.innerHTML='<b>Ayarlar</b><label><input type="checkbox" id="muzikAcik" style="width:22px;height:22px;vertical-align:middle"> Müzik</label><label>Ses düzeyi <input type="range" id="muzikSes" min="0" max="1" step="0.05" style="vertical-align:middle"></label>';
document.getElementById('menu').appendChild(kutu);
const c=kutu.querySelector('#muzikAcik'),s=kutu.querySelector('#muzikSes');
c.checked=ayar.acik;s.value=ayar.ses;
c.onchange=()=>{ayar.acik=c.checked;uygula()};
s.oninput=()=>{ayar.ses=+s.value;uygula()};
// tarayıcı izin versin diye müzik ilk butona basınca başlar
document.getElementById('menu').addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b&&!b.disabled){basladi=true;uygula()}
});
addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat&&basladi)a.muted=!a.muted});
})();
