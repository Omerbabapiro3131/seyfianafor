// Akıllı tahta / dokunmatik mod
(()=>{
const KEY='seyfiTahta',$=id=>document.getElementById(id);
const css=document.createElement('style');
css.textContent=`
#tahta{position:fixed;inset:0;display:none;touch-action:none;z-index:5}
body.tahta #tahta{display:block}
body.tahta #durum{bottom:auto;top:130px}
body.tahta #silah{bottom:auto;top:210px}
.tk{position:absolute;transform:translate(-50%,-50%);border-radius:50%;border:3px solid #ffc233;background:#1d1640aa;color:#fff3d6;display:flex;align-items:center;justify-content:center;font:700 18px sans-serif;touch-action:none}
.tk.acik{background:#d62839cc}
#kol i{position:absolute;width:42%;height:42%;border-radius:50%;background:#ffc233cc;pointer-events:none}
body.duzen .tk{border-style:dashed;background:#2a9d8fcc}
#panel{position:absolute;left:50%;top:12px;transform:translateX(-50%);display:none;gap:8px;white-space:nowrap}
body.duzen #panel{display:flex}
#panel button{font-size:18px;padding:12px 16px}`;
document.head.appendChild(css);
const kat=document.createElement('div');kat.id='tahta';document.body.appendChild(kat);
// ad: [yazı, x%, y%, çap px]
const VARSAYILAN={kol:['',12,76,190],ates:['ATEŞ',88,72,130],nisan:['Nişan',77,82,90],zipla:['Zıpla',93,52,90],silah:['Silah',76,63,85],sarjor:['Şarjör',66,86,85],bin:['Bin/İn',83,49,85],dans:['Dans',56,91,70],ses:['Ses',68,7,65],dur:['Durdur',75,7,65],duzen:['Düzen',61,7,65]};
let yer={};
try{yer=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
let olcek=yer._olcek||1,silahNo=1,duzen=false;
const el={},O=()=>window.OYUN;
const tus=(code,basili)=>dispatchEvent(new KeyboardEvent(basili?'keydown':'keyup',{code}));
const dokun=code=>{tus(code,true);tus(code,false)};
const kaydet=()=>{yer._olcek=olcek;try{localStorage.setItem(KEY,JSON.stringify(yer))}catch(e){}};
function diz(){
  for(const [ad,[,x,y,cap]] of Object.entries(VARSAYILAN)){
    const [px,py]=yer[ad]||[x,y],s=el[ad].style;
    s.left=px+'%';s.top=py+'%';s.width=s.height=cap*olcek+'px';
  }
}
const yonler={KeyW:false,KeyS:false,KeyA:false,KeyD:false,ShiftLeft:false};
function yon(x,y){
  const g=Math.hypot(x,y),yeni={KeyW:y<-.3,KeyS:y>.3,KeyA:x<-.3,KeyD:x>.3,ShiftLeft:g>.9};
  for(const k in yeni)if(yeni[k]!==yonler[k]){yonler[k]=yeni[k];tus(k,yeni[k])}
  const i=el.kol.firstChild.style,m=Math.max(g,1);i.transform=`translate(${x/m*70}%,${y/m*70}%)`;
}
function birakHepsi(){yon(0,0);O().ates(false);O().nisan(false);el.nisan.classList.remove('acik')}
function duzenle(a){duzen=a;document.body.classList.toggle('duzen',a);birakHepsi();O().duraklat(a)}
const isler={
  ates:[()=>O().ates(true),()=>O().ates(false)],
  nisan:[()=>O().nisan(el.nisan.classList.toggle('acik'))],
  zipla:[()=>tus('Space',true),()=>tus('Space',false)],
  silah:[()=>{silahNo=silahNo%3+1;dokun('Digit'+silahNo)}],
  sarjor:[()=>dokun('KeyR')],bin:[()=>dokun('KeyE')],dans:[()=>dokun('KeyF')],ses:[()=>dokun('KeyM')],
  dur:[()=>{birakHepsi();O().menu()}],duzen:[()=>duzenle(!duzen)]};
for(const [ad,[yazi]] of Object.entries(VARSAYILAN)){
  const b=el[ad]=document.createElement('div');b.className='tk';b.id=ad;b.textContent=yazi;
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
const giris=document.createElement('button');giris.textContent='Akıllı tahta modu';
$('menu').appendChild(giris);
giris.onclick=()=>{
  if($('basla').disabled||!O())return;
  document.body.classList.add('tahta');O().tahta(true);
};
$('basla').addEventListener('click',()=>{if(O()){document.body.classList.remove('tahta','duzen');duzen=false;O().tahtaKapat()}});
})();
