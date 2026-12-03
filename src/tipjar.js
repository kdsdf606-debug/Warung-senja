// Toples tip di meja tengah (tampilan DEPAN): toples kaca bertutup kuningan, isinya bertambah per tip (0 sampai 100).
// Semua kode dibungkus supaya nama pembantu tidak bentrok dengan skrip lain. Gambar dibuat sekali per jumlah tip lalu disimpan.
// Tiap potong uang di dalam toples mewakili sekitar 4 tip.
const TipJar = (() => {
const px=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const p=hex(a),q=hex(b);return '#'+[0,1,2].map(i=>Math.round(p[i]+(q[i]-p[i])*t).toString(16).padStart(2,'0')).join('')};
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function ell(g,cx,cy,rx,ry,c){g.fillStyle=c;const m=Math.floor(ry);for(let j=-m;j<=m;j++){const s=Math.round(rx*Math.sqrt(Math.max(0,1-(j/(ry+.5))**2)));g.fillRect(Math.round(cx-s),Math.round(cy+j),s*2,1)}}
function crisp(c){const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]>127?255:0;g.putImageData(d,0,0);return c}
function maskOf(pts,W,H){const c=cv(W,H),g=c.getContext('2d');g.fillStyle='#fff';g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();return crisp(c)}
const W=52,H=56;
const OUT=[[9,10],[27,10],[27,14],[32,19],[32,48],[29,51],[7,51],[4,48],[4,19],[9,14]];
const INN=[[11,10],[25,10],[25,14],[30,19],[30,45],[28,48],[8,48],[6,45],[6,19],[11,14]];
const mOut=maskOf(OUT,W,H),mIn=maskOf(INN,W,H);
function clipped(g,mask,fn){const t=cv(W,H),q=t.getContext('2d');fn(q);q.globalCompositeOperation='destination-in';q.drawImage(mask,0,0);g.drawImage(t,0,0)}

// Uang: warna sama dengan Toko Makmur (kasir.js)
const NOTE={1000:['#4f8f86','#a9dcd2'],2000:['#7c8590','#c9d0d8'],5000:['#a8763e','#e8c58e'],10000:['#7a59a6','#c9b2e6']};
const COIN={100:['#e3e7ea','#c6cbd1','#5b6068'],200:['#f2f4f5','#d9dde2','#666b73'],500:['#f3dc8e','#e3bf5c','#7a5a14']};
const IW=24,PILE_K=0.26,TOP_Y=48;
function simulate(count){const r=mul(11),hm=new Array(IW).fill(0),out=[];
  for(let i=0;i<count;i++){const t=r(),u=r();let kind,w,h,key;
    if(t<.34){kind='coin';key=u<.5?100:u<.78?200:500;w=6;h=3}
    else if(t<.40){kind='edge';key=u<.6?100:500;w=2;h=5}
    else{const d=u<.5?1000:u<.78?2000:u<.95?5000:10000;key=d;const q=r();kind=q<.45?'fold':q<.75?'roll':'crum';w=kind==='fold'?8:kind==='roll'?9:7;h=kind==='roll'?3:4}
    let x=0,rest=1e9;for(let k=0;k<6;k++){const cx=Math.round((IW-w)/2+(r()+r()-1)*(IW-w)/2*1.15),xx=Math.max(0,Math.min(IW-w,cx));let rs=0;for(let c=xx;c<xx+w;c++)rs=Math.max(rs,hm[c]);if(rs<rest-1||(rs<=rest&&r()<.3)){rest=rs;x=xx}}
    for(let c=x;c<x+w;c++)hm[c]=rest+h-1;
    out.push({kind,key,x,y:rest,w,h,tilt:Math.round(r()*2-1),flip:r()<.5,s:Math.floor(r()*1e6)})}
  return {out,hm,max:Math.max(...hm)}}
const cnt=n=>n?Math.ceil(n*PILE_K*1):0;
const sprCache={};
function pieceSpr(p){const k=[p.kind,p.key,p.flip,p.s%4].join();if(sprCache[k])return sprCache[k];const c=cv(p.w,p.h),g=c.getContext('2d');
  if(p.kind==='coin'){const [top,face,edge]=COIN[p.key];px(g,1,0,4,1,top);px(g,0,1,6,1,face);px(g,1,2,4,1,edge);px(g,p.flip?1:3,1,2,1,top);px(g,p.flip?4:0,2,1,1,mix(edge,'#000000',.3))}
  else if(p.kind==='edge'){const [top,face,edge]=COIN[p.key];px(g,0,0,2,5,edge);px(g,0,0,1,5,top);px(g,1,1,1,3,face)}
  else{const [c1,c2]=NOTE[p.key],dark=mix(c1,'#000000',.55),mid=mix(c1,'#000000',.2),paper=mix(c2,'#fff8e8',.5);
    if(p.kind==='fold'){px(g,0,0,p.w,p.h,dark);px(g,1,1,p.w-2,p.h-2,mid);px(g,1,0,p.w-2,1,paper);px(g,p.flip?1:2,1,p.w-3,1,c2);px(g,p.w-3,1,2,2,c1);px(g,0,0,1,1,'rgba(0,0,0,0)');g.clearRect(0,p.h-1,1,1);g.clearRect(p.w-1,0,1,1)}
    else if(p.kind==='roll'){px(g,0,0,p.w,p.h,dark);px(g,1,0,p.w-2,1,paper);px(g,1,1,p.w-2,1,mid);px(g,2,1,p.w-5,1,c2);px(g,1,2,p.w-2,1,c1);px(g,p.flip?1:p.w-2,1,1,1,dark);g.clearRect(0,0,1,1);g.clearRect(p.w-1,p.h-1,1,1)}
    else{px(g,0,0,p.w,p.h,dark);px(g,1,1,p.w-2,p.h-2,c1);px(g,1,0,3,1,paper);px(g,4,1,2,1,c2);px(g,p.flip?2:3,2,2,1,mid);px(g,5,3,1,1,c2);g.clearRect(0,0,1,1);g.clearRect(p.w-1,0,1,1);g.clearRect(0,p.h-1,1,1)}}
  return sprCache[k]=c}
function blit(g,spr,x,y,tilt){const w=spr.width,h=spr.height;for(let c=0;c<w;c++){const dy=tilt&&w>2?Math.round(tilt*(c/(w-1)-.5)*2):0;g.drawImage(spr,c,0,1,h,x+c,y+dy,1,h)}}

const BR={top:'#f3dc8e',hi:'#e8c06a',mid:'#c38f35',dk:'#a8782a',edge:'#6b4a14'};
const lidSpr=(()=>{const c=cv(24,9),g=c.getContext('2d');
  px(g,0,3,24,6,BR.mid);for(let x=0;x<24;x+=2)px(g,x,3,1,6,BR.dk);px(g,3,3,3,6,BR.hi);px(g,17,3,2,6,mix(BR.mid,'#000000',.15));
  px(g,0,3,24,1,BR.top);px(g,0,8,24,1,BR.edge);g.clearRect(0,8,1,1);g.clearRect(23,8,1,1);
  ell(g,12,2,12,2.5,BR.edge);ell(g,12,2,11,2.3,'#dca94a');ell(g,12,1,9,1,BR.top);
  px(g,5,1,14,2,'#241606');px(g,5,2,14,1,'#4a3010');px(g,4,1,1,2,BR.edge);px(g,19,1,1,2,BR.edge);return c})();
const FONT={T:['111','010','010','010','010'],I:['111','010','010','010','111'],P:['111','101','111','100','100']};

function jar(n){const c=cv(W,H+6),g=c.getContext('2d');g.translate(0,6);
  ell(g,18,52,19,3,'rgba(25,12,5,.22)');ell(g,18,52,16,2,'rgba(25,12,5,.42)');
  // belakang kaca + isi
  clipped(g,mIn,q=>{px(q,0,0,W,H,'rgba(170,215,210,.14)')});
  const {out,hm}=simulate(cnt(n));
  const hs=(a,b)=>{const t=Math.sin(a*127.1+b*311.7)*43758.5453;return t-Math.floor(t)};
  const FILL=['#2e5a54','#4f8f86','#7c8590','#a8763e','#c9d0d8','#e3bf5c','#3a3f48','#6f4a22'];
  clipped(g,mIn,q=>{for(let c=0;c<IW;c++)for(let y=0;y<hm[c]-1;y++){const band=Math.floor((y+c%3)/2),k=Math.floor(hs(band,c>>1)*FILL.length);
      px(q,6+c,TOP_Y-1-y,1,1,mix(FILL[k],'#000000',.38+(hs(c,y)<.2?.12:0)))}});
  clipped(g,mIn,q=>{out.forEach(p=>blit(q,pieceSpr(p),6+p.x,TOP_Y-p.y-p.h,p.tilt));
    px(q,0,0,W,H,'rgba(120,175,170,.15)');px(q,6,0,2,H,'rgba(10,30,30,.2)');px(q,28,0,2,H,'rgba(10,30,30,.24)');px(q,6,44,24,4,'rgba(10,25,25,.22)')});
  // dinding kaca
  const wall=cv(W,H),wg=wall.getContext('2d');wg.drawImage(mOut,0,0);wg.globalCompositeOperation='source-in';px(wg,0,0,W,H,'rgba(140,195,190,.5)');wg.globalCompositeOperation='destination-out';wg.drawImage(mIn,0,0);g.drawImage(wall,0,0);
  const od=mOut.getContext('2d').getImageData(0,0,W,H).data,A=(x,y)=>x<0||y<0||x>=W||y>=H?0:od[(y*W+x)*4+3];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(A(x,y)&&(!A(x-1,y)||!A(x+1,y)||!A(x,y-1)||!A(x,y+1)))px(g,x,y,1,1,'rgba(24,52,50,.92)');
  px(g,8,48,21,3,'rgba(150,210,205,.4)');px(g,8,48,21,1,'rgba(235,250,247,.55)');px(g,9,50,19,1,'rgba(20,45,45,.35)');
  px(g,5,21,1,24,'rgba(255,255,255,.5)');px(g,8,22,1,22,'rgba(255,255,255,.4)');px(g,9,26,1,10,'rgba(255,255,255,.2)');px(g,29,27,1,10,'rgba(255,255,255,.26)');
  px(g,10,15,3,1,'rgba(255,255,255,.5)');px(g,7,17,2,1,'rgba(255,255,255,.4)');px(g,12,11,1,2,'rgba(255,255,255,.45)');
  px(g,9,12,1,1,'rgba(20,45,45,.4)');px(g,26,12,1,1,'rgba(20,45,45,.4)');
  // cincin leher + label gantung TIP
  px(g,9,12,18,1,BR.edge);px(g,9,11,18,1,'#d4a143');px(g,9,11,18,1,BR.top);px(g,9,13,18,1,'rgba(36,22,6,.45)');
  px(g,17,13,2,3,'#6a5236');
  px(g,11,15,15,9,BR.edge);px(g,12,16,13,7,'#d4a143');px(g,12,16,13,1,BR.top);px(g,12,22,13,1,'#a8782a');
  [[12,17],[24,17],[12,21],[24,21]].forEach(([x,y])=>px(g,x,y,1,1,'#8a6a22'));
  px(g,18,15,1,1,'#14100a');
  'TIP'.split('').forEach((ch,i)=>FONT[ch].forEach((row,j)=>row.split('').forEach((b,k)=>{if(b==='1')px(g,13+i*4+k,17+j,1,1,'#3b2a10')})));
  px(g,11,24,15,1,'rgba(20,12,4,.3)');
  // tutup
  const lift=n<80?[0,0]:n<90?[1,1]:n<100?[1,2]:[1,4];
  const lf=cx=>lift[0]+(lift[1]-lift[0])*cx/23;
  const rr=mul(5);
  if(lift[1]>0){for(let x=9;x<27;x++){const l=Math.round(lf(x-6));for(let y=11-l;y<=10;y++){const q=rr();px(g,x,y,1,1,n<100&&q<.75?'#1b1410':q<.5?'#1b1410':q<.65?'#4f8f86':q<.8?'#a8763e':q<.9?'#e3bf5c':'#c9d0d8')}}}
  for(let cx=0;cx<24;cx++)g.drawImage(lidSpr,cx,0,1,9,6+cx,2-Math.round(lf(cx)),1,9);
  // uang mencuat dari celah
  if(n>=92){const ph=Math.min(4,1+Math.floor((n-92)/2.5)),by=3-Math.round(lf(11));
    px(g,16,by-ph,5,ph+1,'#2e5a54');px(g,16,by-ph,5,1,'#a9dcd2');px(g,17,by-ph+1,3,1,'#4f8f86');px(g,16,by-ph,1,ph+1,'#2e5a54');
    if(n>=97){px(g,21,by-ph+1,3,ph,'#6f4a22');px(g,21,by-ph+1,3,1,'#e8c58e')}
    px(g,15,by+1,10,1,'#241606');px(g,15,by,10,1,'rgba(36,22,6,.0)')}
  // koin jatuh ke meja
  if(n>=100){ell(g,40,53,5,1.5,'rgba(25,12,5,.4)');blit(g,pieceSpr({kind:'coin',key:500,w:6,h:3,flip:false,s:0}),37,50,0);ell(g,47,54,4,1.5,'rgba(25,12,5,.35)');blit(g,pieceSpr({kind:'coin',key:200,w:6,h:3,flip:true,s:1}),44,51,0)}
  return c}
  const MAX = 100, X = 434, Y = 149;
  const cache = {};
  const sprite = n => { n = Math.max(0, Math.min(MAX, Math.round(n) || 0)); return cache[n] || (cache[n] = jar(n)); };
  return {
    MAX, X, Y,
    // Daerah ketuk: badan dan tutup toples (di meja tengah, di depan, dekat piring pelanggan kanan agak tengah).
    HIT: { x: 435, y: 154, w: 34, h: 55 },
    sprite,
    draw(g, n, dy = 0) { g.imageSmoothingEnabled = false; g.drawImage(sprite(n), X, Y + dy); },
  };
})();
