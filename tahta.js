// Akıllı tahta / dokunmatik mod
(()=>{
let KEY='seyfiTahta',telefon=false;const $=id=>document.getElementById(id);
const css=document.createElement('style');
css.textContent=`
#tahta{position:fixed;inset:0;display:none;touch-action:none;z-index:5}
body.tahta #tahta{display:block}
#menu{z-index:8}
body.tahta #durum{bottom:auto;top:130px}
body.tahta #silah{bottom:auto;top:210px}
.tk{position:absolute;transform:translate(-50%,-50%);border-radius:50%;border:3px solid #ffc233;background:#1d1640aa;color:#fff3d6;display:flex;align-items:center;justify-content:center;font:700 18px sans-serif;touch-action:none}
.tk.acik{background:#d62839cc}
#t_kol i{position:absolute;width:42%;height:42%;border-radius:50%;background:#ffc233cc;pointer-events:none}
body.duzen .tk{border-style:dashed;background:#2a9d8fcc}
#panel{position:absolute;left:50%;top:12px;transform:translateX(-50%);display:none;gap:8px;white-space:nowrap}
body.duzen #panel{display:flex}
#panel button{font-size:18px;padding:12px 16px}
#cevir{display:none;position:fixed;inset:0;z-index:20;background:#1d1640;align-items:center;justify-content:center;font:700 28px sans-serif;color:#ffc233}
@media (orientation:portrait){body.telefon #cevir{display:flex}}
body.telefon #gorev{top:6px;left:6px;max-width:220px;padding:4px 8px;font-size:11px}
body.telefon #gorev b{font-size:13px}
body.telefon #harita{top:6px;right:6px;width:96px;height:96px;border-width:2px}
body.telefon #durum{top:74px;left:6px;width:130px;font-size:11px}
body.telefon #durum .bar{height:9px}
body.telefon #silah{top:6px;right:110px;font-size:12px}
body.telefon #silah b{font-size:20px}
body.telefon #yazi{bottom:42%;font-size:13px;padding:0 230px}
body.telefon #bolum{font-size:30px;top:24%}
body.telefon #bolum small{font-size:12px}
body.telefon #boss{top:52px;font-size:12px}
body.telefon #panel{top:44px}
@media (max-height:500px){#menu{gap:10px;padding:10px}#menu h1{font-size:32px}#menu p{font-size:13px;line-height:1.4}#menu button{font-size:17px;padding:8px 20px}}`;
document.head.appendChild(css);
const kat=document.createElement('div');kat.id='tahta';document.body.appendChild(kat);
// ad: [yazı, x%, y%, çap px]
const VARSAYILAN={kol:['',12,76,190],ates:['ATEŞ',88,72,130],nisan:['Nişan',77,82,90],zipla:['Zıpla',93,52,90],silah:['Silah',76,63,85],sarjor:['Şarjör',66,86,85],bin:['Bin/İn',83,49,85],dans:['Dans',56,91,70],comel:['Çömel',47,91,80],egSol:['◀ Eğil',29,91,75],egSag:['Eğil ▶',38,91,75],ses:['Ses',68,7,65],dur:['Durdur',75,7,65],duzen:['Düzen',61,7,65]};
const TELEFON={kol:['',13,71,130],ates:['ATEŞ',89,65,88],nisan:['Nişan',77,77,62],zipla:['Zıpla',94,40,56],silah:['Silah',80,49,56],sarjor:['Şarjör',67,87,56],bin:['Bin/İn',68,66,56],dans:['Dans',54,88,48],comel:['Çömel',93,87,56],egSol:['◀ Eğil',31,87,52],egSag:['Eğil ▶',41,87,52],ses:['Ses',55,9,42],dur:['Durdur',63,9,42],duzen:['Düzen',47,9,42]};
let yer={},olcek=1,silahNo=1,duzen=false;
const oku=()=>{try{yer=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){yer={}}olcek=yer._olcek||1};
oku();
const el={},O=()=>window.OYUN;
const tus=(code,basili)=>dispatchEvent(new KeyboardEvent(basili?'keydown':'keyup',{code}));
const dokun=code=>{tus(code,true);tus(code,false)};
const kaydet=()=>{yer._olcek=olcek;try{localStorage.setItem(KEY,JSON.stringify(yer))}catch(e){}};
function diz(){
  const oran=telefon?Math.min(1.4,Math.max(.75,Math.min(innerWidth/800,innerHeight/370))):1;
  for(const [ad,[,x,y,cap]] of Object.entries(telefon?TELEFON:VARSAYILAN)){
    const [px,py]=yer[ad]||[x,y],s=el[ad].style;
    s.left=px+'%';s.top=py+'%';s.width=s.height=cap*olcek*oran+'px';s.fontSize=telefon?'13px':'';
  }
}
const yonler={KeyW:false,KeyS:false,KeyA:false,KeyD:false,ShiftLeft:false};
function yon(x,y){
  const g=Math.hypot(x,y),yeni={KeyW:y<-.3,KeyS:y>.3,KeyA:x<-.3,KeyD:x>.3,ShiftLeft:g>.9};
  for(const k in yeni)if(yeni[k]!==yonler[k]){yonler[k]=yeni[k];tus(k,yeni[k])}
  const i=el.kol.firstChild.style,m=Math.max(g,1);i.transform=`translate(${x/m*70}%,${y/m*70}%)`;
}
function birakHepsi(){tus('KeyZ',false);tus('KeyX',false);yon(0,0);O().ates(false);O().nisan(false);el.nisan.classList.remove('acik')}
function duzenle(a){duzen=a;document.body.classList.toggle('duzen',a);birakHepsi();O().duraklat(a)}
const isler={
  ates:[()=>O().ates(true),()=>O().ates(false)],
  nisan:[()=>O().nisan(el.nisan.classList.toggle('acik'))],
  zipla:[()=>tus('Space',true),()=>tus('Space',false)],
  silah:[()=>{silahNo=silahNo%3+1;dokun('Digit'+silahNo)}],
  sarjor:[()=>dokun('KeyR')],bin:[()=>dokun('KeyE')],dans:[()=>dokun('KeyF')],comel:[()=>dokun('KeyC')],egSol:[()=>tus('KeyZ',true),()=>tus('KeyZ',false)],egSag:[()=>tus('KeyX',true),()=>tus('KeyX',false)],ses:[()=>dokun('KeyM')],
  dur:[()=>{birakHepsi();O().menu()}],duzen:[()=>duzenle(!duzen)]};
for(const [ad,[yazi]] of Object.entries(VARSAYILAN)){
  const b=el[ad]=document.createElement('div');b.className='tk';b.id='t_'+ad;b.textContent=yazi;
  if(ad==='kol')b.appendChild(document.createElement('i'));
  kat.appendChild(b);
  let id=null;
  const kolOku=e=>{const r=b.getBoundingClientRect();yon((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1)};
  b.addEventListener('pointerdown',e=>{
    e.preventDefault();e.stopPropagation();if(id!==null)return;
    id=e.pointerId;b.setPointerCapture(id);
    if(duzen&&ad!=='duzen')return;
    if(ad==='kol')kolOku(e);else{if(ad!=='nisan')b.classList.add('acik');isler[ad][0]()}
  });
  b.addEventListener('pointermove',e=>{
    if(e.pointerId!==id)return;
    if(duzen&&ad!=='duzen'){yer[ad]=[Math.min(97,Math.max(3,e.clientX/innerWidth*100)),Math.min(95,Math.max(5,e.clientY/innerHeight*100))];diz()}
    else if(ad==='kol')kolOku(e);
  });
  const bitti=e=>{
    if(e.pointerId!==id)return;id=null;
    if(duzen){kaydet();return}
    if(ad==='kol')yon(0,0);else if(ad!=='nisan'){b.classList.remove('acik');isler[ad][1]&&isler[ad][1]()}
  };
  b.addEventListener('pointerup',bitti);b.addEventListener('pointercancel',bitti);
}
// boş yerde parmak sürükle: etrafa bak
let bak=null;
kat.addEventListener('pointerdown',e=>{if(bak||duzen)return;bak={id:e.pointerId,x:e.clientX,y:e.clientY};kat.setPointerCapture(e.pointerId)});
kat.addEventListener('pointermove',e=>{if(!bak||e.pointerId!==bak.id)return;O().bak(e.clientX-bak.x,e.clientY-bak.y);bak.x=e.clientX;bak.y=e.clientY});
const bakBit=e=>{if(bak&&e.pointerId===bak.id)bak=null};
kat.addEventListener('pointerup',bakBit);kat.addEventListener('pointercancel',bakBit);
const panel=document.createElement('div');panel.id='panel';kat.appendChild(panel);
panel.addEventListener('pointerdown',e=>e.stopPropagation());
for(const [yazi,fn] of [['Küçült',()=>olcek=Math.max(.6,olcek-.1)],['Büyüt',()=>olcek=Math.min(1.8,olcek+.1)],['Sıfırla',()=>{yer={};olcek=1}],['Bitti',()=>duzenle(false)]]){
  const b=document.createElement('button');b.textContent=yazi;b.onclick=()=>{fn();diz();kaydet()};panel.appendChild(b);
}
diz();
function girisYap(tel){
  if($('basla').disabled||!O())return;
  telefon=tel;KEY=tel?'seyfiTelefon':'seyfiTahta';oku();
  document.body.classList.add('tahta');document.body.classList.toggle('telefon',tel);diz();O().tahta(tel);
  if(tel){ // tam ekran + yatay (destekleyen telefonlarda)
    const d=document.documentElement;
    Promise.resolve(d.requestFullscreen&&d.requestFullscreen()).then(()=>screen.orientation.lock('landscape')).catch(()=>{});
  }
}
for(const [yazi,tel] of [['Akıllı tahta modu',false],['Telefon modu',true]]){
  const b=document.createElement('button');b.textContent=yazi;b.onclick=()=>girisYap(tel);$('menu').appendChild(b);
}
const cevir=document.createElement('div');cevir.id='cevir';cevir.textContent='Telefonu yan çevir';document.body.appendChild(cevir);
// telefon dik tutulursa oyun bekler
const dik=matchMedia('(orientation:portrait)');
const yonBak=()=>{diz();if(document.body.classList.contains('telefon')&&getComputedStyle($('menu')).display==='none'){birakHepsi();O().duraklat(dik.matches||duzen)}};
addEventListener('resize',yonBak);
$('basla').addEventListener('click',()=>{if(O()){document.body.classList.remove('tahta','telefon','duzen');duzen=false;telefon=false;O().tahtaKapat()}});
})();
