/* =========================================================
   Fragmentos del Alba · ARTE HD
   Se inserta DENTRO del juego (misma función), antes de arrancar.
   - Lienzo a doble resolución y trazos suaves (curvas, degradados, luz cálida).
   - Suelo repintado por trozos, agua viva, casas y árboles nuevos, personajes de
     proporciones humanas con 8 fases de marcha. Lo que no tiene versión nueva se suaviza.
   Mantiene las mismas medidas, huellas y colisiones del juego original.
   ========================================================= */
const HD=(()=>{
const movil=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||Math.min(screen.width,screen.height)<700;
let pref=null;try{pref=localStorage.getItem('alba_hd');}catch(e){}
const QP=/[?&]dbg/.test(location.search)?new URLSearchParams(location.search):null;
let K=QP&&QP.get('k')?+QP.get('k'):pref==='0'?1:(movil?1.5:2);   // resolución del lienzo respecto a 960×540
const KO=QP&&QP.get('ko')?+QP.get('ko'):movil?1.6:2;   // píxeles por unidad de arte en los objetos

/* ---- todo el juego piensa en 960×540: se escala por dentro ---- */
{const st0=g.setTransform.bind(g);
 g.setTransform=function(a,b,c,d,e,f){if(typeof a==='object')return st0(a);return st0(a*K,b*K,c*K,d*K,e*K,f*K);};
 cv.width=960*K;cv.height=540*K;g.setTransform(3*VZ,0,0,3*VZ,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 cv.style.imageRendering='auto';cv.style.filter='saturate(1.12) contrast(1.03)';
 const fit0=fit;fit=function(){fit0();cv.style.imageRendering='auto';};removeEventListener('resize',fit0);addEventListener('resize',fit);
 const sv=setView;setView=function(v){sv(v);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';};
 const db=drawBloom;drawBloom=function(k){db(k*.8);g.imageSmoothingEnabled=true;};
 drawGrain=function(){};}
/* las imágenes HD conservan las coordenadas de recorte del sprite original */
{const P0=CanvasRenderingContext2D.prototype,di=P0.drawImage;
 P0.drawImage=function(im,a,b,c,d,e,f,h,i){if(im&&im._k&&arguments.length===9){const k=im._k;return di.call(this,im,a*k,b*k,c*k,d*k,e,f,h,i);}return di.apply(this,arguments);};}

/* ---------- utilidades de pintura ---------- */
const TAU=6.28318;
const lg2=(c,x0,y0,x1,y1,...st)=>{const q=c.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>q.addColorStop(i/(st.length-1),s));return q;};
const rg2=(c,x,y,r,...st)=>{const q=c.createRadialGradient(x,y,0,x,y,r);st.forEach((s,i)=>q.addColorStop(i/(st.length-1),s));return q;};
function poly(c,p,f){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(f){c.fillStyle=f;c.fill();}}
function rr(c,x,y,w,h,r,f){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill();}}
function el(c,x,y,rx,ry,f,rot){c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,TAU);if(f){c.fillStyle=f;c.fill();}}
function ln(c,p,col,w){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.strokeStyle=col;c.lineWidth=w;c.stroke();}
const al=(hex,a)=>{const q=hex2rgb(hex);return'rgba('+q[0]+','+q[1]+','+q[2]+','+a+')';};
/* grano de acuarela para que nada se vea plano */
const GRA=(()=>{const[c,x]=mk(256,256),d=x.createImageData(256,256);for(let y=0;y<256;y++)for(let X=0;X<256;X++){const v=vn(X/11,y/11,3)*.5+vn(X/4,y/4,7)*.3+Math.random()*.2,k=(y*256+X)*4;d.data[k]=d.data[k+1]=d.data[k+2]=v>.5?255:20;d.data[k+3]=Math.abs(v-.5)*95;}x.putImageData(d,0,0);return c;})();
function grano(c,x,y,w,h,a){c.save();c.globalAlpha=a;c.fillStyle=c.createPattern(GRA,'repeat');c.fillRect(x,y,w,h);c.restore();}
/* lienzos que se leen con getImageData: en memoria normal (leer de la GPU cuesta 100 veces más) */
let RF=0;const mkG=mk;mk=function(w,h){if(!RF)return mkG(w,h);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;return[c,x];};
const enRam=f=>{RF++;try{return f();}finally{RF--;}};
/* suavizado tipo «scale2x» con tolerancia, para el arte que no se repinta */
function epx(src){
  const w=src.width,h=src.height;if(w*h>420000||!w||!h)return src;
  const s=src.getContext('2d').getImageData(0,0,w,h).data,[o,x]=mk(w*2,h*2),D=x.createImageData(w*2,h*2),d=new Uint32Array(D.data.buffer),q=new Uint32Array(s.buffer);
  const sim=(a,b)=>{if(a===b)return true;const A=q[a],B=q[b];if(A===B)return true;if((A>>>24)<9&&(B>>>24)<9)return true;if(Math.abs((A>>>24)-(B>>>24))>60)return false;
    return Math.abs((A&255)-(B&255))+Math.abs((A>>8&255)-(B>>8&255))+Math.abs((A>>16&255)-(B>>16&255))<54;};
  for(let y=0;y<h;y++)for(let X=0;X<w;X++){const e=y*w+X,b=y?e-w:e,H=y<h-1?e+w:e,D0=X?e-1:e,F=X<w-1?e+1:e;let p0=q[e],p1=p0,p2=p0,p3=p0;
    if(!sim(b,H)&&!sim(D0,F)){if(sim(D0,b))p0=q[D0];if(sim(b,F))p1=q[F];if(sim(D0,H))p2=q[D0];if(sim(H,F))p3=q[F];}
    const k=y*2*w*2+X*2;d[k]=p0;d[k+1]=p1;d[k+w*2]=p2;d[k+w*2+1]=p3;}
  x.putImageData(D,0,0);o._k=(src._k||1)*2;return o;}
{const b0=bake;bake=function(z){enRam(()=>b0(z));};}   // el horneado escribe miles de casillas con putImageData
/* copia final a un lienzo normal, que se dibuja con la GPU */
function gpu(c){const[o,x]=mkG(c.width,c.height);x.drawImage(c,0,0);return o;}

/* =========================================================
   PERSONAJES (vectoriales: sirven igual de 40 px que de 500 px)
   Unidades: 32×52, pies en y=45, centro x=16. po = pose.
   ========================================================= */
function limb(c,p,w0,w1,col,out){
  const seg=(k,f)=>{c.strokeStyle=f;c.lineCap='round';c.lineJoin='round';for(let i=0;i<p.length-1;i++){c.lineWidth=(i?w1:w0)+k;c.beginPath();c.moveTo(p[i][0],p[i][1]);c.lineTo(p[i+1][0],p[i+1][1]);c.stroke();}};
  if(out!==false)seg(.9,sh(col,-.55));seg(0,sh(col,-.12));
  c.save();c.translate(-w0*.13,-w0*.06);c.globalAlpha=.65;seg(-w0*.5,sh(col,.2));c.restore();}
const jt=(x,y,a,l)=>[x+Math.sin(a)*l,y+Math.cos(a)*l];
function humano(c,st,d,po){
  po=po||{};const ph=po.ph,mv=ph!==undefined,sw=mv?Math.sin(ph*TAU):0,cw=mv?Math.cos(ph*TAU):0;
  const kid=!!st.kid,E=kid?.78:1,lado=d===2||d===3,back=d===1;
  c.save();c.translate(16,45);c.scale((d===2?-1:1)*E,E);c.translate(-16,-45);
  const skin=st.skin,hair=st.hair,shirt=st.shirt,sl=st.sleeve||shirt,pants=st.dress?(st.pants||shirt):st.pants,shoe=st.shoes;
  const bob=(mv?-Math.abs(sw)*.9+.4:Math.sin((po.t||0)*2.1)*.18)+(po.bob||0),lean=po.lean||0;
  const metal=st.helm||st.id==='guard'||/guerrero|paladin|guard|sold|roldan|brisa/i.test(st.id||'')&&!st.dress;
  const hipY=30.2+bob,hx=16+(po.hx||0),shY=17.6+bob,sxT=hx+lean*7;
  /* ---- piernas ---- */
  const L=6.6,leg=(side,ang,kn,dk)=>{const x0=hx+(lado?side*.7:side*2.05),k1=jt(x0,hipY,ang,L),f=jt(k1[0],k1[1],ang-kn,L+(po.sq||0));
    if(st.dress&&!po.falda){}limb(c,[[x0,hipY],k1,f],st.dress?2.5:3.7,st.dress?2:3,dk?sh(pants,-.28):pants);
    const bota=[f[0]-(lado?.3:0),f[1]-2.4];limb(c,[bota,f],3.3,3.3,dk?sh(shoe,-.2):shoe);
    if(lado){c.beginPath();c.ellipse(f[0]+1.1,f[1]+.6,2.7,1.35,-(ang-kn)*.4,0,TAU);}else{c.beginPath();c.ellipse(f[0]+side*.35,f[1]+.55,1.95,1.5,0,0,TAU);}
    c.fillStyle=dk?sh(shoe,-.2):shoe;c.fill();c.strokeStyle=sh(shoe,-.6);c.lineWidth=.4;c.stroke();};
  if(po.legs){leg(-1,po.legs[0],po.legs[1],true);leg(1,po.legs[2],po.legs[3],false);}
  else if(lado){leg(-1,-sw*.62,mv?Math.max(0,cw)*.85:0.02,true);leg(1,sw*.62,mv?Math.max(0,-cw)*.85:.02,false);}
  else{leg(-1,-.05,0,false);leg(1,.05,0,false);
    if(mv){/* de frente: la pierna que avanza se acorta y baja */
      const up=sw>0?1:-1;c.save();c.restore();}}
  /* ---- brazo trasero ---- */
  const aw=sw*.55,arm=(side,a,b,dk)=>{const x0=lado?sxT+side*.4:sxT+side*4.5,y0=shY+1.4,e=jt(x0,y0,a,5.1),h=jt(e[0],e[1],a+b,4.9);
    limb(c,[[x0,y0],e,h],3.1,2.6,dk?sh(sl,-.25):sl);el(c,h[0],h[1]+.3,1.25,1.35,dk?sh(skin,-.18):skin);c.strokeStyle=sh(skin,-.5);c.lineWidth=.3;c.stroke();
    if(metal&&!dk){el(c,x0-.1,y0-.4,2.5,1.9,lg2(c,x0-2,y0-2,x0+2,y0+1.5,'#eef2f8','#8d97a8','#4a5262'));c.strokeStyle='#2a303c';c.lineWidth=.35;c.stroke();}
    return h;};
  const ge=po.gest|0,AR=po.armR,AL=po.armL;let hR,hL;
  const G2=[[.1,.12,.1,.12],[1.9,-.9,.12,.15],[1.25,.75,1.25,.75],[.35,1.7,.35,1.7],[2.5,.35,2.5,.35],[.5,-1.9,.5,-1.9]][ge]||[.1,.12,.1,.12];
  if(lado)hL=AL?arm(-1,AL[0],AL[1],true):arm(-1,mv?aw:.08+(ge?G2[2]*.7:0),.25+(ge?G2[3]*.6:0),true);
  /* ---- torso ---- */
  const tw=lado?3.7:5.1,ww=lado?3:3.9,yb=hipY+1.6;
  if(back&&(st.hs==='long'||st.hs==='largo')){}
  const falda=()=>{const f=st.skirt||shirt,s=mv?sw*1.1:0,b=43.6;c.beginPath();c.moveTo(hx-ww+.2,hipY-3.2);c.bezierCurveTo(hx-ww-1.2,hipY+3,hx-6.4+s*.4,38,hx-6.2+s,b);c.quadraticCurveTo(hx+s*.5,b+1.6,hx+6.2+s,b);c.bezierCurveTo(hx+6.4+s*.4,38,hx+ww+1.2,hipY+3,hx+ww-.2,hipY-3.2);c.closePath();
    c.fillStyle=lg2(c,hx-6,0,hx+6,0,sh(f,.16),f,sh(f,-.34));c.fill();c.strokeStyle=sh(f,-.6);c.lineWidth=.5;c.stroke();
    for(let i=-2;i<=2;i++)ln(c,[[hx+i*1.3,hipY-1],[hx+i*2.3+s*.8,b-.3]],al(sh(f,-.5),.35),.42);ln(c,[[hx-5.9+s,b-1.1],[hx+s*.6,b+.3],[hx+5.9+s,b-1.1]],al(st.acc||sh(f,.45),.85),.7);};
  if(st.dress)falda();
  c.beginPath();c.moveTo(sxT-tw+1,shY-.6);c.quadraticCurveTo(sxT,shY-1.9,sxT+tw-1,shY-.6);c.quadraticCurveTo(sxT+tw+.3,shY+.6,sxT+tw-.1,shY+3.4);
  c.bezierCurveTo(sxT+tw-.6,shY+7,hx+ww,hipY-4,hx+ww+.4,yb);c.lineTo(hx-ww-.4,yb);c.bezierCurveTo(hx-ww,hipY-4,sxT-tw+.6,shY+7,sxT-tw+.1,shY+3.4);c.quadraticCurveTo(sxT-tw-.3,shY+.6,sxT-tw+1,shY-.6);c.closePath();
  c.fillStyle=lg2(c,sxT-tw,shY,sxT+tw,yb,sh(shirt,.24),shirt,sh(shirt,-.34));c.fill();c.strokeStyle=sh(shirt,-.62);c.lineWidth=.55;c.stroke();
  c.save();c.clip();
  if(metal){c.fillStyle=lg2(c,sxT-tw,shY,sxT+tw,hipY,'#f1f4fa','#a9b3c4','#5a6474');c.beginPath();c.moveTo(sxT-tw,shY-2);c.lineTo(sxT+tw,shY-2);c.lineTo(sxT+tw,shY+7);c.quadraticCurveTo(sxT,shY+10.5,sxT-tw,shY+7);c.fill();ln(c,[[sxT,shY],[sxT,shY+9]],'rgba(40,48,62,.5)',.4);
    if(st.acc){c.fillStyle=al(st.acc,.95);poly(c,[[sxT-1.6,shY+9],[sxT+1.6,shY+9],[hx+2,yb+1],[hx-2,yb+1]],lg2(c,0,shY+9,0,yb,st.acc,sh(st.acc,-.35)));}}
  if(st.coat&&!back){poly(c,[[sxT-1.7,shY-2],[sxT+1.7,shY-2],[hx+1.3,yb+1],[hx-1.3,yb+1]],lg2(c,0,shY,0,yb,st.inner||'#ddd',sh(st.inner||'#ddd',-.25)));}
  for(let i=0;i<3;i++)ln(c,[[sxT-2+i*2.2,shY+6],[hx-2.6+i*2.6,yb]],al(sh(shirt,-.6),.22),.4);
  c.fillStyle='rgba(255,236,200,.13)';c.fillRect(sxT-tw,shY-2,2,18);
  c.restore();
  if(!st.dress||st.acc){const bc=metal?'#4a3320':sh(pants,-.35);rr(c,hx-ww-.3,hipY-1.7,ww*2+.6,1.6,.4,bc);rr(c,hx-.9+(lado?1.6:0),hipY-1.8,1.8,1.8,.3,'#e0b95a');}
  if(!st.dress){const f=st.coat?shirt:sh(shirt,-.06),s=mv&&lado?sw*1.2:0;poly(c,[[hx-ww-.3,hipY-.2],[hx+ww+.3,hipY-.2],[hx+ww+1+s,hipY+(st.coat?7.5:3.4)],[hx-ww-1+s,hipY+(st.coat?7.5:3.4)]],lg2(c,hx-ww,0,hx+ww,0,sh(f,.12),sh(f,-.32)));c.strokeStyle=sh(f,-.6);c.lineWidth=.4;c.stroke();ln(c,[[hx,hipY],[hx+s*.6,hipY+(st.coat?7.3:3.2)]],al('#000000',.28),.4);}
  if(st.scarf||(!metal&&st.acc&&!st.dress)){const q=st.scarf||st.acc;rr(c,sxT-3,shY-1.9,6,2.2,1,lg2(c,sxT-3,0,sxT+3,0,sh(q,.2),sh(q,-.25)));if(!back)poly(c,[[sxT+.6,shY],[sxT+2.4,shY],[sxT+2.7,shY+4.6],[sxT+.9,shY+4.2]],sh(q,-.1));}
  /* ---- brazos delanteros ---- */
  if(!lado){hL=arm(-1,AL?AL[0]:-(.13+(mv?0:.02))-(ge?G2[2]*.55:0),AL?AL[1]:.1+(ge?-G2[3]*.7:0)*(mv?0:1)+(mv?aw*.25:0),back);hR=arm(1,AR?AR[0]:.13+(ge?G2[0]*.55:0),AR?AR[1]:-.1+(ge?G2[1]*.7:0)-(mv?aw*.25:0),back);}
  /* ---- cabeza ---- */
  const nx=sxT+lean*3,hy=11.6+bob+(ge===3?.7:0),rx=lado?4.05:3.95,ry=4.75;
  rr(c,nx-1.45,hy+3.4,2.9,3.4,1,sh(skin,-.24));
  const largo=st.hs==='long'||st.hs==='largo',mono=st.hs==='bun'||st.hs==='moño',hs2=sh(hair,-.32),hh=sh(hair,.28);
  const HG=lg2(c,nx-4,hy-6,nx+4,hy+5,hh,hair,hs2);
  if(largo&&!back){c.beginPath();c.moveTo(nx-4.6,hy-1);c.bezierCurveTo(nx-6,hy+4,nx-5.4,hy+9,nx-4+(mv?sw*.5:0),hy+11.4);c.lineTo(nx+(lado?.4:4)+(mv?sw*.5:0),hy+11.4);c.bezierCurveTo(nx+(lado?1:5.4),hy+9,nx+(lado?1:6),hy+4,nx+(lado?1:4.6),hy-1);c.closePath();c.fillStyle=sh(hair,-.2);c.fill();}
  if(mono){el(c,nx-(lado?3.9:0),hy-(lado?2.6:6),2.3,2.1,HG);c.strokeStyle=hs2;c.lineWidth=.35;c.stroke();}
  c.beginPath();
  if(lado){c.moveTo(nx-3.6,hy-1);c.bezierCurveTo(nx-3.6,hy-6,nx+3.8,hy-6,nx+3.7,hy-1);c.lineTo(nx+4.75,hy+1);c.lineTo(nx+3.85,hy+1.5);c.lineTo(nx+3.9,hy+2.8);c.bezierCurveTo(nx+3.6,hy+4.9,nx+.6,hy+4.9,nx-1.2,hy+3.9);c.closePath();}
  else c.ellipse(nx,hy,rx,ry,0,0,TAU);
  c.fillStyle=back?skin:rg2(c,nx-1.2,hy-1.4,7,sh(skin,.17),skin,sh(skin,-.22));c.fill();c.strokeStyle=sh(skin,-.55);c.lineWidth=.42;c.stroke();
  if(!back){
    if(!lado){el(c,nx-3.95,hy+.5,.75,1.15,skin);el(c,nx+3.95,hy+.5,.75,1.15,sh(skin,-.15));}
    const mo=po.mood|0,bl=((po.t||0)%4.2)>4.08&&!po.fix,ey=hy+.35,ex=lado?[nx+2.3]:[nx-1.65,nx+1.65];
    ex.forEach((x,i)=>{const s=lado?1:(i?1:-1);
      if(bl||mo===1){ln(c,[[x-.8,ey+.1],[x,ey-(mo===1?.4:-.15)],[x+.8,ey+.1]],'#2a1c18',.42);}
      else{el(c,x,ey,.95,mo===4||mo===5?.95:.7,'#fdfaf4');el(c,x+(lado?.25:0),ey+.03,.52,.62,st.eyes||'#4a3020');el(c,x+(lado?.3:.02),ey+.05,.25,.3,'#0e0a0a');el(c,x-.15,ey-.22,.16,.16,'#fff');ln(c,[[x-1,ey-.35],[x,ey-.8],[x+1,ey-.3]],'#2a1c18',.38);}
      const br=mo===3?.55*s:mo===2||mo===5?-.5*s:0;ln(c,[[x-1.1,ey-1.75+(lado?.3:br)],[x+1.1,ey-1.75-(lado?mo===3?-.5:0:br)]],sh(hair,-.25),.55);});
    ln(c,lado?[[nx+3.4,hy+.4],[nx+4.2,hy+1.2]]:[[nx+.1,hy+.7],[nx-.25,hy+1.65],[nx+.35,hy+1.75]],al(sh(skin,-.5),.6),.36);
    const my=hy+2.95,mxx=lado?nx+2.6:nx;c.beginPath();
    if(po.habla){el(c,mxx,my,.85,.35+.5*Math.abs(Math.sin((po.t||0)*11)),'#6a2a24');}
    else{const q=mo===1||mo===7||mo===8?.65:mo===2||mo===3||mo===5?-.55:.12;c.moveTo(mxx-1.05,my-q*.4);c.quadraticCurveTo(mxx,my+q,mxx+1.05,my-q*.4);c.strokeStyle='#8a4238';c.lineWidth=.42;c.stroke();}
    if(mo===6||mo===7||mo===1)ex.forEach(x=>el(c,x+(lado?.2:0),hy+1.8,.9,.5,'rgba(232,90,80,.28)'));
    if(st.old){ln(c,[[nx-2.6,hy+1.7],[nx-1.9,hy+2.6]],al(sh(skin,-.5),.5),.3);ln(c,[[nx+2.6,hy+1.7],[nx+1.9,hy+2.6]],al(sh(skin,-.5),.5),.3);if(!st.dress){c.beginPath();c.ellipse(nx+(lado?1.4:0),hy+3.7,2.9,2.4,0,0,Math.PI);c.fillStyle=hair;c.fill();}}
    if(st.beard){c.beginPath();c.ellipse(nx+(lado?1.3:0),hy+2.7,3.4,2.9,0,0,Math.PI);c.fillStyle=lg2(c,0,hy+2,0,hy+5.6,hair,hs2);c.fill();}
    if(st.glasses){ex.forEach(x=>{c.beginPath();c.arc(x,ey,1.25,0,TAU);c.strokeStyle='#2a2a34';c.lineWidth=.35;c.stroke();});if(!lado)ln(c,[[nx-.45,ey],[nx+.45,ey]],'#2a2a34',.35);}
  }
  /* pelo */
  c.fillStyle=HG;c.strokeStyle=hs2;c.lineWidth=.35;c.beginPath();
  if(back){c.moveTo(nx-4.3,hy+1);c.bezierCurveTo(nx-5,hy-7,nx+5,hy-7,nx+4.3,hy+1);const b=largo?hy+11:hy+3.8,w=largo?4.9:3.2;c.bezierCurveTo(nx+4.9,hy+4,nx+w,b-2,nx+w-1,b);c.quadraticCurveTo(nx,b+1,nx-w+1,b);c.bezierCurveTo(nx-w,b-2,nx-4.9,hy+4,nx-4.3,hy+1);}
  else if(lado){c.moveTo(nx+3.6,hy-1.3);c.bezierCurveTo(nx+3.6,hy-6.6,nx-4.6,hy-6.8,nx-4.4,hy);c.bezierCurveTo(nx-4.4,hy+2.4,nx-3.4,hy+3.7,nx-1.7,hy+4.1);c.bezierCurveTo(nx-1.9,hy+1.6,nx-.5,hy+.6,nx-.3,hy-1.4);c.bezierCurveTo(nx+1,hy-1.9,nx+2.2,hy-2.4,nx+3.6,hy-1.3);}
  else{c.moveTo(nx-4.35,hy+1.4);c.bezierCurveTo(nx-5.2,hy-7,nx+5.2,hy-7,nx+4.35,hy+1.4);c.bezierCurveTo(nx+4,hy-1,nx+3.3,hy-2.5,nx+2.2,hy-3);c.bezierCurveTo(nx+.6,hy-2.1,nx-1.6,hy-2.2,nx-2.6,hy-2.9);c.bezierCurveTo(nx-3.5,hy-2,nx-4.1,hy-.6,nx-4.35,hy+1.4);}
  c.closePath();c.fill();c.stroke();
  for(let i=0;i<4;i++)ln(c,[[nx-2.6+i*1.5,hy-4.9+Math.abs(i-1.5)*.35],[nx-3+i*1.9,hy-2.9]],al(hh,.5),.32);
  /* sombrero o yelmo */
  if(st.helm||(metal&&st.hat)){const H0='#e9eef6',H1='#98a4b6',H2='#4d5868';c.beginPath();c.moveTo(nx-4.7,hy-.7);c.bezierCurveTo(nx-5,hy-8,nx+5,hy-8,nx+4.7,hy-.7);c.lineTo(nx+(lado?2.6:3.2),hy-1.7);if(!lado&&!back){c.lineTo(nx+.5,hy-1.7);c.lineTo(nx+.4,hy+1.4);c.lineTo(nx-.4,hy+1.4);c.lineTo(nx-.5,hy-1.7);}c.lineTo(nx-3.2,hy-1.7);c.closePath();c.fillStyle=lg2(c,nx-4,hy-7,nx+4,hy,H0,H1,H2);c.fill();c.strokeStyle='#28303c';c.lineWidth=.45;c.stroke();ln(c,[[nx,hy-6.3],[nx,hy-2]],al('#ffffff',.5),.4);
    if(st.plume||st.acc){const q=st.plume||st.acc;c.beginPath();c.moveTo(nx,hy-6);c.bezierCurveTo(nx-1,hy-10,nx-5.5,hy-9.6,nx-6.6,hy-4.5);c.bezierCurveTo(nx-4.4,hy-7,nx-2,hy-6.7,nx,hy-6);c.fillStyle=lg2(c,nx,hy-10,nx-6,hy-4,sh(q,.25),sh(q,-.3));c.fill();}}
  else if(st.hat){const q=st.hat,mago=/mago/.test(st.id||'');el(c,nx,hy-3.1,6.6,1.75,lg2(c,nx-6,0,nx+6,0,sh(q,.2),sh(q,-.35)));c.strokeStyle=sh(q,-.6);c.lineWidth=.4;c.stroke();
    c.beginPath();if(mago){c.moveTo(nx-3.9,hy-3.4);c.quadraticCurveTo(nx-2.2,hy-8,nx-2.9,hy-12.4);c.quadraticCurveTo(nx+1.6,hy-9.4,nx+3.9,hy-3.4);}else{c.moveTo(nx-3.7,hy-3.2);c.bezierCurveTo(nx-3.9,hy-8,nx+3.9,hy-8,nx+3.7,hy-3.2);}c.quadraticCurveTo(nx,hy-2.1,nx-3.8,hy-3.3);c.fillStyle=lg2(c,nx-4,hy-9,nx+4,hy-3,sh(q,.24),q,sh(q,-.32));c.fill();c.stroke();ln(c,[[nx-3.7,hy-3.7],[nx,hy-2.9],[nx+3.7,hy-3.7]],st.acc||sh(q,-.4),.8);}
  /* ---- brazo de delante en vista lateral ---- */
  if(lado)hR=AR?arm(1,AR[0],AR[1],false):arm(1,mv?-aw:.06+(ge?G2[0]*.9:0),.25+(ge?G2[1]*.8:0),false);
  c.restore();
  return{hR:hR,hL:hL,sx:sxT,sy:shY,hy:hy};
}
const KS=QP&&QP.get('ks')?+QP.get('ks'):movil?2.5:3.5;
/* cuánto se puede «fabricar» por fotograma: así entrar en una plaza llena no da tirones */
let cupo=0,cupoT=-1;
{ paintChar=function(st,dir,fr){
  const[c,x]=mk(32*KS,52*KS);x.imageSmoothingEnabled=true;x.scale(KS,KS);
  const po={fix:1};if(fr>=100)po.ph=((fr-100)%8)/8;else if(fr===1)po.ph=.25;else if(fr===2)po.ph=.75;else if(fr>=10){po.gest=(fr-10)%6;po.mood=Math.floor((fr-10)/6);}
  humano(x,st,dir,po);c._k=KS;return{c:c,hy:st.kid?7:0};};
 sprite=function(st,dir,fr){const b=st.id+'|'+dir+'|',s=SPR[b+fr];if(s)return s;
  if(cupoT!==time){cupoT=time;cupo=0;}
  if(cupo>=3&&fr!==0){if(SPR[b+'0'])return SPR[b+'0'];fr=0;}   // sin cupo: la postura de pie mientras tanto
  cupo++;return SPR[b+fr]=paintChar(st,dir,fr);};
 const SOM=(()=>{const[c,x]=mk(96,96);x.fillStyle=rg2(x,48,48,48,'rgba(10,8,24,.46)','rgba(10,8,24,.3)','rgba(10,8,24,0)');x.fillRect(0,0,96,96);return c;})();
 /* siluetas para la sombra del sol: con poca resolución basta */
 silhouette=function(c){let s=silh.get(c);if(s)return s;const f=Math.min(1,150/Math.max(c.width,c.height)),[k,x]=mk(Math.max(1,c.width*f|0),Math.max(1,c.height*f|0));x.imageSmoothingEnabled=true;x.drawImage(c,0,0,k.width,k.height);x.globalCompositeOperation='source-in';x.fillStyle='#0b1022';x.fillRect(0,0,k.width,k.height);silh.set(c,k);return k;};
 for(const k in SPR)delete SPR[k];
 drawChar=function(st,x,y,dir,moving,anim){const s=sprite(st,dir,moving?100+(((anim*1.7)%1)*8|0):0),sx=x-CX,sy=y-CY,br=moving?0:Math.sin(time*2+x)*.22;drawShadow(sx,sy,5.5);g.drawImage(s.c,sx-8,sy-22.5-Math.max(0,br),16,26+Math.max(0,br));};
 drawShadow=function(sx,sy,w){const r=w*1.5;g.drawImage(SOM,sx-r,sy-r*.36,r*2,r*.72);};}
/* monstruos y animales: contorno suavizado */
{const ms0=mobSprite;mobSprite=function(t,f){const s=enRam(()=>ms0(t,f));if(!s._hd){s._hd=1;try{s.c=gpu(enRam(()=>{let c=epx(s.c);return c.width<420?epx(c):c;}));}catch(e){}}return s;};}

/* =========================================================
   SUELO por trozos de 6×6 casillas (se pinta una vez y se guarda)
   ========================================================= */
const TP=movil?44:64,CH=6,chunks=new Map();let chKey='';
/* color medio de toda la zona (3 px por casilla): se lee una sola vez */
let promK='',promD=null,promC=null;
function promedio(z){if(promK===chKey&&promD)return;const b=seasonBaked(z),w=z.w*3,h=z.h*3,[m,mx]=mkG(w,h);mx.imageSmoothingEnabled=true;mx.imageSmoothingQuality='high';mx.drawImage(b,0,0,w,h);promC=m;promD=mx.getImageData(0,0,w,h).data;promK=chKey;}
function trozo(z,cx,cy){
  const base=seasonBaked(z),n=CH*TP,[c,x]=mk(n,n);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  const sx=cx*CH*32,sy=cy*CH*32,W0=CH*32;
  /* base suave: promedio de color + un poco del dibujo original */
  promedio(z);
  x.drawImage(base,sx,sy,W0,W0,0,0,n,n);x.globalAlpha=.72;x.drawImage(promC,cx*CH*3,cy*CH*3,CH*3,CH*3,0,0,n,n);x.globalAlpha=1;
  const px=promD,pw=z.w*3,ph=z.h*3,col=(fx,fy)=>{const i=(clamp(cy*CH*3+(fy*3/TP|0),0,ph-1)*pw+clamp(cx*CH*3+(fx*3/TP|0),0,pw-1))*4;return[px[i],px[i+1],px[i+2]];};
  const S=(q,k,al2)=>'rgba('+(q[0]*k|0)+','+(q[1]*k|0)+','+(q[2]*k|0)+','+(al2===undefined?1:al2)+')';
  const T0=(tx,ty)=>z.tiles[ty]&&z.tiles[ty][tx],R=rng(z.seed*31+cx*977+cy*131),u=TP/32;
  x.lineCap='round';
  for(let j=0;j<CH;j++)for(let i=0;i<CH;i++){const tx=cx*CH+i,ty=cy*CH+j,ch=T0(tx,ty);if(!ch)continue;const ox=i*TP,oy=j*TP;
    if(ch==='w'){continue;}
    if(ch==='p'||ch==='c'){ // piedras redondeadas, cada una con su luz
      const rows=ch==='c'?5:4,h=TP/rows;const q0=col(ox+TP/2,oy+TP/2);x.fillStyle=S(q0,.62,.85);x.fillRect(ox,oy,TP,TP);
      for(let r=0;r<rows;r++){const gr=ty*rows+r,cols=ch==='c'?3:2,w=TP/cols,off=(gr%2)*w/2;for(let k=-1;k<=cols;k++){const gk=tx*cols+k,X=ox+k*w+off,v=hash(gk,gr,z.seed),jx=(hash(gk,gr,5)-.5)*2*u,q=col(clamp(X+w/2,ox,ox+TP-1),oy+r*h+h/2);
        x.save();x.beginPath();x.rect(ox,oy,TP,TP);x.clip();const kk=.93+v*.24;x.beginPath();x.roundRect(X+1.3*u+jx,oy+r*h+1.1*u,w-2.4*u,h-2*u,3.4*u);x.fillStyle=lg2(x,X,oy+r*h,X+w*.4,oy+r*h+h,S(q,kk*1.16),S(q,kk),S(q,kk*.8));x.fill();
        x.strokeStyle=S(q,1.35,.35);x.lineWidth=.7*u;x.beginPath();x.moveTo(X+4*u+jx,oy+r*h+1.8*u);x.lineTo(X+w-5*u+jx,oy+r*h+1.8*u);x.stroke();
        if(v>.8){x.strokeStyle=S(q,.5,.35);x.lineWidth=.5*u;x.beginPath();x.moveTo(X+w*.4,oy+r*h+3*u);x.lineTo(X+w*.5,oy+r*h+h*.6);x.lineTo(X+w*.44,oy+r*h+h-3*u);x.stroke();}
        x.restore();}}
      if(R()>.72&&!z.indoor){const gx0=ox+R()*TP,gy=oy+R()*TP;for(let b=0;b<4;b++){x.strokeStyle='rgba(78,128,58,.8)';x.lineWidth=.9*u;x.beginPath();x.moveTo(gx0+b*1.3*u,gy);x.lineTo(gx0+(b*1.9-2)*u,gy-(2.5+R()*2)*u);x.stroke();}}
    }else if(ch==='d'){for(let b=0;b<7;b++){const X=ox+R()*TP,Y=oy+R()*TP,q=col(X,Y);el(x,X,Y,(3+R()*7)*u,(1+R()*2)*u,S(q,R()>.5?1.09:.88,.35));}
      for(let b=0;b<4;b++){const X=ox+R()*TP,Y=oy+R()*TP,q=col(X,Y),r=(.7+R()*1.2)*u;el(x,X+.4*u,Y+.6*u,r,r*.7,'rgba(40,24,10,.3)');el(x,X,Y,r,r*.75,S(q,1.22));}}
    else if(ch==='s'||ch==='S'){for(let b=0;b<4;b++){const Y=oy+(b+.3)*TP/4,q=col(ox+5,Y);x.strokeStyle=S(q,1.1,.5);x.lineWidth=1.1*u;x.beginPath();for(let k=0;k<=8;k++){const X=ox+k*TP/8,yy=Y+Math.sin((tx*TP+k*TP/8)/(9*u)+b*1.7)*1.6*u;k?x.lineTo(X,yy):x.moveTo(X,yy);}x.stroke();}}
    else if(ch==='n'){for(let b=0;b<3;b++)el(x,ox+R()*TP,oy+R()*TP,(5+R()*8)*u,(2+R()*3)*u,'rgba(255,255,255,.4)');for(let b=0;b<3;b++)el(x,ox+R()*TP,oy+R()*TP,.6*u,.6*u,'#fff');}
    else if(ch==='.'&&z.indoor){grano(x,ox,oy,TP,TP,.1);}
    else if(ch==='q'||ch==='R'||ch==='k'){for(let b=0;b<3;b++){const X=ox+R()*TP,Y=oy+R()*TP,q=col(X,Y);x.beginPath();const r=(3+R()*6)*u;for(let k=0;k<6;k++){const a=k/6*TAU,rr2=r*(.7+R()*.5);k?x.lineTo(X+Math.cos(a)*rr2,Y+Math.sin(a)*rr2*.6):x.moveTo(X+Math.cos(a)*rr2,Y+Math.sin(a)*rr2*.6);}x.closePath();x.fillStyle=S(q,1.12,.5);x.fill();x.strokeStyle=S(q,.6,.4);x.lineWidth=.6*u;x.stroke();}}
  }
  /* hierba al final: briznas que invaden el borde de los caminos */
  for(let j=-1;j<=CH;j++)for(let i=-1;i<=CH;i++){const tx=cx*CH+i,ty=cy*CH+j;if(T0(tx,ty)!==',')continue;const ox=i*TP,oy=j*TP,R2=rng(z.seed*7+tx*613+ty*89);
    const edge=T0(tx,ty+1)!==','||T0(tx+1,ty)!==','||T0(tx-1,ty)!==',';
    for(let b=0,nb=(movil?13:24)+(edge?14:0);b<nb;b++){const X=ox+(R2()*1.12-.06)*TP,Y=oy+(R2()*1.1-.02)*TP,q=col(clamp(X,0,n-1),clamp(Math.min(Y,oy+TP-3),0,n-1)),ho=(2+R2()*3.6)*u,le=(R2()-.5)*3*u;
      x.strokeStyle=S(q,b%3===0?1.28:b%3===1?.78:1.08,.85);x.lineWidth=(.55+R2()*.5)*u;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+le*.2,Y-ho*.6,X+le,Y-ho);x.stroke();}
    if(R2()>.93){const X=ox+R2()*TP,Y=oy+R2()*TP,f=['#ffffff','#ffe27a','#f6a6c8','#b9a4ff'][R2()*4|0];for(let k=0;k<3;k++){const fx=X+(k*3-3)*u,fy=Y-(k%2)*2*u;for(let p=0;p<5;p++)el(x,fx+Math.cos(p*1.257)*1*u,fy+Math.sin(p*1.257)*.9*u,.75*u,.65*u,f);el(x,fx,fy,.5*u,.5*u,'#e8a030');}}}
  if(!z.indoor)grano(x,0,0,n,n,.07);
  return c;}
/* cáusticas del agua */
const CAU=(()=>{const n=192,[c,x]=mk(n,n);x.strokeStyle='#fff';const pts=[];const R=rng(5);for(let i=0;i<34;i++)pts.push([R()*n,R()*n]);const d=x.createImageData(n,n);
  for(let y=0;y<n;y++)for(let X=0;X<n;X++){let a=1e9,b=1e9;for(const p of pts){let dx=Math.abs(X-p[0]),dy=Math.abs(y-p[1]);if(dx>n/2)dx=n-dx;if(dy>n/2)dy=n-dy;const q=dx*dx+dy*dy*2.2;if(q<a){b=a;a=q;}else if(q<b)b=q;}const v=clamp(1-(Math.sqrt(b)-Math.sqrt(a))/5,0,1),k=(y*n+X)*4;d.data[k]=d.data[k+1]=d.data[k+2]=255;d.data[k+3]=v*v*210;}x.putImageData(d,0,0);return c;})();
let gastado=0;
drawWater=function(){
  /* 1) suelo HD encima del original */
  const k=Z.id+'|'+(typeof seasonKey==='function'?seasonKey():'');if(k!==chKey){chKey=k;chunks.clear();}
  const u=CH*T,x0=Math.max(0,Math.floor(CX/u)),x1=Math.min(Math.ceil(Z.w/CH)-1,Math.floor((CX+W)/u)),y0=Math.max(0,Math.floor(CY/u)),y1=Math.min(Math.ceil(Z.h/CH)-1,Math.floor((CY+H)/u));
  let hechos=0;const t0=performance.now();
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const id=x+','+y;let c=chunks.get(id);if(!c){if(hechos&&performance.now()-t0>14)continue;c=trozo(Z,x,y);chunks.set(id,c);hechos++;if(chunks.size>(movil?26:60))chunks.delete(chunks.keys().next().value);}
    g.drawImage(c,x*u-CX,y*u-CY,u+.15,u+.15);}
  /* 2) agua */
  const ax=Math.max(0,Math.floor(CX/T)),bx=Math.min(Z.w-1,Math.floor((CX+W)/T)),ay=Math.max(0,Math.floor(CY/T)),by=Math.min(Z.h-1,Math.floor((CY+H)/T));let hay=0;
  g.save();g.beginPath();for(let ty=ay;ty<=by;ty++)for(let tx=ax;tx<=bx;tx++)if(Z.tiles[ty][tx]==='w'){hay=1;g.rect(tx*T-CX-.1,ty*T-CY-.1,T+.2,T+.2);}
  if(hay){g.clip();const p=Z.palo;g.fillStyle=lg2(g,0,0,0,H,mix(p.w0,p.w1,.35),mix(p.w0,p.w1,.75));g.fillRect(0,0,W,H);
    const pt=g.createPattern(CAU,'repeat');for(let i=0;i<2;i++){g.save();g.globalAlpha=i?.13:.2;const s=.34+i*.22;g.translate(-(CX%(192*s))+Math.sin(time*.25+i)*6+time*(i?2.2:-3)%(192*s),-(CY%(192*s))+Math.cos(time*.3+i)*4);g.scale(s,s*.7);g.fillStyle=pt;g.fillRect(-400,-400,(W+400)/s+800,(H+400)/s+1200);g.restore();}
    for(let i=0;i<18;i++){const X=((hash(i,1,3)*W*1.3+time*(3+i%4)-CX)%(W*1.2)+W*1.2)%(W*1.2)-W*.1,Y=((hash(i,2,3)*H*1.2-CY)%(H*1.2)+H*1.2)%(H*1.2),a=.5+.5*Math.sin(time*1.4+i*2);g.strokeStyle='rgba(235,252,255,'+(.4*a)+')';g.lineWidth=.55;g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+5,Y-1.4*a,X+11,Y);g.stroke();}}
  g.restore();
  if(hay){g.save();g.lineCap='round';for(let ty=ay;ty<=by;ty++)for(let tx=ax;tx<=bx;tx++){if(Z.tiles[ty][tx]!=='w')continue;const X=tx*T-CX,Y=ty*T-CY,f=q=>q&&q!=='w'&&q!=='W',U=f((Z.tiles[ty-1]||[])[tx]),D=f((Z.tiles[ty+1]||[])[tx]),Lf=f(Z.tiles[ty][tx-1]),Rt=f(Z.tiles[ty][tx+1]);if(!(U||D||Lf||Rt))continue;
    const o=Math.sin(time*1.7+tx*.8+ty)*.8;
    if(U){g.fillStyle=lg2(g,0,Y,0,Y+6,'rgba(8,40,60,.5)','rgba(8,40,60,0)');g.fillRect(X,Y,T,6);}
    for(let r=0;r<2;r++){g.strokeStyle='rgba(240,253,255,'+(r?.28:.75)+')';g.lineWidth=r?.6:1;const e=1.3+r*2.6+o*(r+1)*.4;g.beginPath();if(U){g.moveTo(X,Y+e);g.quadraticCurveTo(X+T/2,Y+e+o,X+T,Y+e);}if(D){g.moveTo(X,Y+T-e);g.quadraticCurveTo(X+T/2,Y+T-e-o,X+T,Y+T-e);}if(Lf){g.moveTo(X+e,Y);g.quadraticCurveTo(X+e+o,Y+T/2,X+e,Y+T);}if(Rt){g.moveTo(X+T-e,Y);g.quadraticCurveTo(X+T-e-o,Y+T/2,X+T-e,Y+T);}g.stroke();}}g.restore();}
};

/* =========================================================
   OBJETOS HD. d(c,o) pinta en unidades de arte (W=o.w*32, suelo en y=0).
   ========================================================= */
const OBH={},HCA={};
/* tejado con curva, hileras de tejas y luz de izquierda a derecha */
function tejado(c,x0,x1,yb,rise,tx0,tx1,roof,tex,seed){
  const yt=yb-rise,sag=Math.min(5,rise*.08);
  c.save();c.beginPath();c.moveTo(x0,yb);c.quadraticCurveTo((x0+tx0)/2+2,(yb+yt)/2+sag,tx0,yt);c.lineTo(tx1,yt);c.quadraticCurveTo((x1+tx1)/2-2,(yb+yt)/2+sag,x1,yb);c.quadraticCurveTo((x0+x1)/2,yb+3,x0,yb);c.closePath();
  c.fillStyle=lg2(c,x0,yt,x1,yb,sh(roof,.24),roof,sh(roof,-.3));c.fill();c.clip();
  const paso=tex==='thatch'?3.4:6.2;
  if(tex==='thatch'){for(let i=0;i<(x1-x0)*1.7;i++){const X=x0+hash(i,1,seed)*(x1-x0),Y=yt+hash(i,2,seed)*rise,v=hash(i,3,seed);c.strokeStyle=al(sh(roof,v>.5?.35:-.35),.5);c.lineWidth=.8;c.beginPath();c.moveTo(X,Y);c.lineTo(X+(X-(x0+x1)/2)*.03,Y+8+v*6);c.stroke();}
    for(let y=yt+rise*.33;y<yb;y+=rise*.33){c.strokeStyle='rgba(60,36,10,.35)';c.lineWidth=1.6;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();}}
  else{let r=0;for(let y=yb;y>yt-paso;y-=paso,r++){const w=tex==='slate'?8.5:7,off=(r%2)*w/2;for(let X=x0-w+off;X<x1+w;X+=w){const v=hash(Math.round(X),r,seed),q=v>.86?.17:v<.14?-.2:(v-.5)*.16,k=sh(roof,q),lx=(X-x0)/(x1-x0);
      c.beginPath();if(tex==='slate'){c.moveTo(X,y-paso);c.lineTo(X+w,y-paso);c.lineTo(X+w,y-1.4);c.lineTo(X+w/2,y+1);c.lineTo(X,y-1.4);}else{c.moveTo(X,y-paso);c.lineTo(X+w,y-paso);c.lineTo(X+w,y-2);c.quadraticCurveTo(X+w/2,y+2.2,X,y-2);}c.closePath();
      c.fillStyle=lg2(c,X,y-paso,X+w*.5,y+1,sh(k,.14-lx*.2),sh(k,-.1-lx*.2));c.fill();c.strokeStyle='rgba(30,12,10,.33)';c.lineWidth=.55;c.stroke();}}}
  c.fillStyle=lg2(c,0,yt,0,yb,'rgba(255,240,210,.2)','rgba(0,0,0,0)','rgba(20,8,20,.2)');c.fillRect(x0,yt,x1-x0,rise+4);
  c.restore();
  /* cumbrera y alero finos */
  rr(c,tx0-2,yt-2.4,tx1-tx0+4,4,2,lg2(c,0,yt-2.4,0,yt+1.6,sh(roof,.4),sh(roof,-.35)));
  c.strokeStyle=sh(roof,-.55);c.lineWidth=1.8;c.beginPath();c.moveTo(x0,yb);c.quadraticCurveTo((x0+x1)/2,yb+3,x1,yb);c.stroke();}
function ventana(c,x,y,w,h,shut,arco,noflor,seed){
  c.fillStyle='rgba(30,18,10,.25)';c.fillRect(x-1.5,y+h,w+5,3);
  const mar='#efe3c8';c.beginPath();if(arco){c.moveTo(x-2.4,y+h+2);c.lineTo(x-2.4,y);c.quadraticCurveTo(x+w/2,y-h*.42,x+w+2.4,y);c.lineTo(x+w+2.4,y+h+2);c.closePath();}else c.rect(x-2.4,y-2.4,w+4.8,h+4.8);c.fillStyle=lg2(c,x,y,x+w,y+h,'#fff8e6',mar,'#bfae88');c.fill();
  c.save();c.beginPath();if(arco){c.moveTo(x,y+h);c.lineTo(x,y+1);c.quadraticCurveTo(x+w/2,y-h*.32,x+w,y+1);c.lineTo(x+w,y+h);c.closePath();}else c.rect(x,y,w,h);c.clip();
  c.fillStyle=lg2(c,x,y-4,x+w,y+h,'#8fb9d6','#4d7698','#e9c983');c.fillRect(x,y-8,w,h+8);
  c.fillStyle='rgba(255,226,160,.3)';c.fillRect(x+1,y+h*.55,w-2,h*.45);
  poly(c,[[x+1,y-6],[x+w*.45,y-6],[x+w*.12,y+h],[x-3,y+h]],'rgba(255,255,255,.26)');poly(c,[[x+w*.6,y-6],[x+w*.75,y-6],[x+w*.42,y+h],[x+w*.27,y+h]],'rgba(255,255,255,.16)');
  c.fillStyle='rgba(20,14,22,.35)';c.fillRect(x,y-8,w,arco?4:2.6);c.restore();
  c.strokeStyle='#f3ead2';c.lineWidth=1.3;c.beginPath();c.moveTo(x+w/2,y-(arco?h*.15:0));c.lineTo(x+w/2,y+h);c.moveTo(x,y+h*.45);c.lineTo(x+w,y+h*.45);c.stroke();
  if(shut)for(const s of[-1,1]){const sw=w*.36,X=s<0?x-3.4-sw:x+w+3.4;c.fillStyle=lg2(c,X,0,X+sw,0,sh(shut,s<0?.28:.1),sh(shut,s<0?0:-.25));c.fillRect(X,y-1.4,sw,h+2.8);c.strokeStyle=sh(shut,-.5);c.lineWidth=.6;c.strokeRect(X,y-1.4,sw,h+2.8);for(let k=1;k<7;k++)ln(c,[[X+1.2,y+k*h/7],[X+sw-1.2,y+k*h/7]],al(sh(shut,-.45),.55),.6);}
  if(!noflor){rr(c,x-4,y+h+2.4,w+8,4.4,1,lg2(c,0,y+h+2,0,y+h+7,'#a9764a','#6a4426'));for(let k=0;k<w/2.1;k++){const X=x-3+hash(k,3,seed)*(w+6),Y=y+h+2-hash(k,4,seed)*4.6;el(c,X,Y,1.9,1.5,k%3?'#4d8a42':'#6fae52');}
    const fc=['#e2574c','#f5c64a','#f08ab8','#ffffff','#a47de0'];for(let k=0;k<w/3;k++){const X=x-3+hash(k,5,seed)*(w+6),Y=y+h+.4-hash(k,6,seed)*4.6;el(c,X,Y,1.35,1.25,fc[(k+seed)%5]);el(c,X-.3,Y-.3,.4,.4,'rgba(255,255,255,.8)');}}}
function piedras(c,x,y,w,h,col,seed,a){let r=0;for(let Y=y;Y<y+h;Y+=7,r++)for(let X=x-(r%2)*7;X<x+w;){const wd=10+hash(Math.round(X),r,seed)*7,x0=Math.max(x,X),x2=Math.min(x+w,X+wd);if(x2-x0>2){const v=hash(Math.round(X),r,seed+3);c.beginPath();c.roundRect(x0+.5,Y+.5,x2-x0-1,Math.min(6.2,y+h-Y-.5),1.7);c.fillStyle=lg2(c,x0,Y,x0+5,Y+7,sh(col,.12+v*.14),sh(col,-.06-v*.14));c.globalAlpha=a||1;c.fill();c.globalAlpha=1;}X+=wd;}}
function matorral(c,x,y,r,seed,flor){el(c,x,y+.5,r*1.15,r*.34,'rgba(12,20,12,.3)');for(let p=0;p<3;p++)for(let i=0;i<13;i++){const a=hash(i,p,seed)*TAU,q=Math.sqrt(hash(i,p+5,seed))*r*(.95-p*.2);el(c,x+Math.cos(a)*q-p,y-r*.62+Math.sin(a)*q*.62-p*1.4,r*.34,r*.28,[['#235c33','#2b6b3a'],['#3a8344','#459450'],['#66b556','#86cd6a']][p][i%2]);}
  if(flor)for(let i=0;i<5;i++)el(c,x+(hash(i,7,seed)-.5)*r*1.5,y-r*.5-hash(i,8,seed)*r*.8,1.4,1.3,flor);}
function casa(c,o){
  const W=o.w*32,st=o.style||'',civ=st==='banco'||st==='biblio'||st==='alcaldia',seed=(o.x*131+o.y*17)|0;
  const H=(o.wh||84)*(civ?1.12:1),dx=o.dx===undefined?W/2:o.dx;
  let wall=o.wall||(st==='choza'?'#c4a983':st==='banco'?'#e3ddcf':st==='biblio'?'#b0705a':st==='alcaldia'?'#ddd2bd':'#ecdcbb'),roof=o.roof||(st==='choza'?'#b3924e':st==='biblio'?'#4d6a63':'#a8503c'),beam=o.beam||'#6b4a33',tex=o.tex||(st==='choza'?'thatch':civ||st==='rica'?'slate':'');
  const mamp=o.masonry||civ||st==='rica',cx=W/2;wall=mix(wall,'#f4e4c4',.12);
  /* sombra proyectada, suave */
  c.save();c.filter='blur(3px)';poly(c,[[4,-6],[W+16,-6],[W+26,5],[10,5]],'rgba(14,10,30,.34)');c.restore();
  /* muro */
  c.fillStyle=lg2(c,6,-H,W-6,0,sh(wall,.17),wall,sh(wall,-.2));c.fillRect(6,-H,W-12,H-4);
  if(mamp){piedras(c,6,-H+3,W-12,H-14,wall,seed,.8);}
  grano(c,6,-H,W-12,H-4,.12);
  c.fillStyle=lg2(c,0,-H,0,-H+22,'rgba(30,14,34,.5)','rgba(30,14,34,0)');c.fillRect(6,-H,W-12,22);   // sombra del alero
  c.fillStyle=lg2(c,6,0,26,0,'rgba(255,238,196,.3)','rgba(255,238,196,0)');c.fillRect(6,-H,20,H-10);
  c.fillStyle=lg2(c,W-34,0,W-6,0,'rgba(24,14,40,0)','rgba(24,14,40,.26)');c.fillRect(W-34,-H,28,H-10);
  if(!mamp){for(let i=0;i<W/22;i++){const X=10+hash(i,1,seed)*(W-24),Y=-H+20+hash(i,2,seed)*(H-44);el(c,X,Y,3+hash(i,3,seed)*6,1.6+hash(i,4,seed)*2.4,al(hash(i,5,seed)>.5?'#ffffff':'#7a5a38',.1));}
    /* entramado fino */
    const v=(x,y,x2,y2,w)=>{const a=Math.atan2(y2-y,x2-x),q=w/2,nx=-Math.sin(a)*q,ny=Math.cos(a)*q;poly(c,[[x+nx,y+ny],[x2+nx,y2+ny],[x2-nx,y2-ny],[x-nx,y-ny]],lg2(c,x-nx*2,y-ny*2,x+nx*2,y+ny*2,sh(beam,.22),sh(beam,-.25)));};
    const my=-H*.52;v(6,my,W-6,my,3.6);v(6,-H+3,W-6,-H+3,4);v(6,-15,W-6,-15,3.6);const np=Math.max(2,Math.round((W-12)/46));
    for(let i=0;i<=np;i++){const x=8+i*(W-16)/np;if(Math.abs(x-dx)<20&&i&&i<np)continue;v(x,-H,x,-13,3.6);}
    for(let i=0;i<np;i++){const xa=8+i*(W-16)/np,xb=8+(i+1)*(W-16)/np;if(Math.abs((xa+xb)/2-dx)<34||hash(i,9,seed)<.4)continue;i%2?v(xa,my,xb,-H+4,2.6):v(xa,-H+4,xb,my,2.6);}}
  /* zócalo de piedra */
  const zo=o.stone||'#8c8176';c.fillStyle=sh(zo,-.42);c.fillRect(3,-14,W-6,14);piedras(c,3,-14,W-6,14,zo,seed+5);
  for(let i=0;i<W/16;i++)el(c,5+hash(i,11,seed)*(W-10),-2-hash(i,12,seed)*9,3+hash(i,13,seed)*4,1.6,'rgba(96,142,72,'+(.2+hash(i,14,seed)*.35)+')');
  /* ventanas */
  const shut=o.shut||(civ?null:'#4f7f6a'),vw=civ?15:17,vh=civ?30:22,fil=H>=106?2:1;
  for(let x=20;x+vw<W-16;x+=civ?34:44){if(Math.abs(x+vw/2-dx)<(civ?40:33))continue;for(let f=0;f<fil;f++){const y=fil===2?(f?-H*.44:-H+17):-H*.52-vh*.35+(civ?-4:4);ventana(c,x,y,vw,fil===2?vh*.86:vh,civ?null:shut,civ||st==='rica',civ||f===0&&fil===2,(seed+x*3+f)|0);}}
  if(fil===2&&!civ)ventana(c,dx-vw/2,-H+17,vw,vh*.86,shut,true,false,seed+77);
  /* puerta */
  const pw=civ?19:15,phg=civ?44:38;
  c.beginPath();c.moveTo(dx-pw-4,-6);c.lineTo(dx-pw-4,-phg);c.quadraticCurveTo(dx,-phg-22,dx+pw+4,-phg);c.lineTo(dx+pw+4,-6);c.closePath();c.fillStyle=lg2(c,dx-pw,0,dx+pw,0,'#ece2ca','#c7b996','#8f8264');c.fill();c.strokeStyle='rgba(50,34,20,.5)';c.lineWidth=.8;c.stroke();
  for(let i=0;i<7;i++){const a=Math.PI+i/6*Math.PI;ln(c,[[dx+Math.cos(a)*pw,-phg+Math.sin(a)*11],[dx+Math.cos(a)*(pw+4),-phg+Math.sin(a)*14.6]],'rgba(60,44,28,.45)',.7);}
  c.save();c.beginPath();c.moveTo(dx-pw,-6);c.lineTo(dx-pw,-phg);c.quadraticCurveTo(dx,-phg-17,dx+pw,-phg);c.lineTo(dx+pw,-6);c.closePath();c.clip();c.fillStyle=lg2(c,dx-pw,0,dx+pw,0,'#94623a','#744a2a','#4e3018');c.fillRect(dx-pw,-phg-20,pw*2,phg+20);
  for(let i=1;i<6;i++){const X=dx-pw+i*pw/3;ln(c,[[X,-phg-20],[X,0]],i===3?'#2a180c':'rgba(40,22,8,.5)',i===3?1.3:.7);}for(let i=0;i<16;i++)ln(c,[[dx-pw+hash(i,21,seed)*pw*2,-phg+hash(i,22,seed)*phg],[dx-pw+hash(i,21,seed)*pw*2,-phg+hash(i,22,seed)*phg+7]],'rgba(255,214,160,.12)',.6);
  for(const y of[-phg+5,-15]){rr(c,dx-pw,y,pw*.8,2,1,'#2b2a30');rr(c,dx+pw*.2,y,pw*.8,2,1,'#2b2a30');}c.fillStyle='rgba(20,10,20,.4)';c.fillRect(dx-pw,-phg-20,pw*2,9);c.restore();
  el(c,dx-3,-20,1.3,1.3,'#f0cc74');el(c,dx+3,-20,1.3,1.3,'#d6a848');
  for(let i=0;i<3;i++){const w=pw+7+i*6;rr(c,dx-w,-7+i*3.4,w*2,3.8,1.2,lg2(c,0,-7+i*3.4,0,-3+i*3.4,'#ddd0b8','#9c8e78'));}
  /* pórtico de columnas en edificios cívicos */
  if(civ){const a=Math.min(W-30,150),y0=-H*.66;for(const f of[-.5,-.27,.27,.5]){const X=dx+f*a;rr(c,X-5.4,y0,10.8,-y0-4,1,lg2(c,X-5,0,X+5,0,'#fffaf0','#e2d9c6','#9b917f'));for(let k=-2;k<3;k++)ln(c,[[X+k*2,y0+5],[X+k*2,-8]],'rgba(90,80,64,.28)',.6);rr(c,X-7.6,y0-4,15.2,5,1,'#efe7d4');rr(c,X-7.6,-9,15.2,5,1,'#cfc4ac');}
    rr(c,dx-a/2-12,y0-13,a+24,9.4,1,lg2(c,0,y0-13,0,y0-4,'#fbf4e4','#c9bda4'));poly(c,[[dx-a/2-14,y0-13],[dx,y0-39],[dx+a/2+14,y0-13]],lg2(c,dx-a/2,0,dx+a/2,0,'#fffaf0','#d8cdb6','#a99d86'));poly(c,[[dx-a/2+1,y0-16],[dx,y0-34],[dx+a/2-1,y0-16]],'rgba(90,76,56,.3)');
    if(st==='banco'){el(c,dx,y0-22,6.4,6.4,rg2(c,dx-2,y0-24,8,'#fff0a8','#e0a838','#a06a18'));}else if(st==='alcaldia'){el(c,dx,y0-22,6.8,6.8,'#fbf6ea');c.strokeStyle='#6a5030';c.lineWidth=1.2;c.stroke();ln(c,[[dx,y0-26],[dx,y0-22],[dx+3,y0-20.5]],'#2a1c10',.9);}else{rr(c,dx-7,y0-26,6.6,8,.6,'#c94f42');rr(c,dx+.4,y0-26,6.6,8,.6,'#3f6fae');}}
  /* faroles con halo */
  for(const s of[-1,1]){const X=dx+s*(pw+13);if(X<10||X>W-10||civ)continue;el(c,X,-38,13,13,rg2(c,X,-38,13,'rgba(255,206,120,.5)','rgba(255,190,90,0)'));ln(c,[[X-s*4,-47],[X,-47],[X,-43]],'#26242c',1.1);poly(c,[[X-3,-43],[X+3,-43],[X+2.2,-34],[X-2.2,-34]],lg2(c,0,-43,0,-34,'#fff3c4','#ffb84e'));c.strokeStyle='#26242c';c.lineWidth=.8;c.stroke();}
  /* toldo */
  if(o.awning){const a=mix(o.awning[0],'#ffffff',.06),aw=Math.min(W-16,96),y=-phg-22,n=Math.round(aw/9);for(let i=0;i<n;i++){const X=dx-aw/2+i*aw/n,w=aw/n;c.beginPath();c.moveTo(dx+(X-dx)*.93,y);c.lineTo(dx+(X+w-dx)*.93,y);c.lineTo(X+w,y+14);c.quadraticCurveTo(X+w/2,y+20,X,y+14);c.closePath();const q=i%2?a:o.awning[1];c.fillStyle=lg2(c,0,y,0,y+18,sh(q,.12),q,sh(q,-.22));c.fill();}c.fillStyle='rgba(16,8,30,.22)';c.fillRect(dx-aw/2,y+17,aw,6);}
  /* balcón de las casas ricas */
  if(st==='rica'){const y=-H*.5,a=52;rr(c,dx-a/2,y,a,4,1,'#d9cdb4');for(let k=0;k<=13;k++)ln(c,[[dx-a/2+k*4,y],[dx-a/2+k*4,y-12]],'#22222a',.8);ln(c,[[dx-a/2-1,y-12],[dx+a/2+1,y-12]],'#22222a',1.3);}
  /* tejado */
  const rise=clamp(W*.23,34,58),yb=-H+4,rh=clamp(W*.36,20,W*.42);tejado(c,-9,W+9,yb,rise,cx-rh,cx+rh,roof,tex,seed);let top=yb-rise;
  /* frontón sobre la puerta: rompe la masa del tejado y da profundidad */
  if(!civ&&W>=112&&st!=='choza'){const gw=clamp(W*.27,42,66),gy=yb+1,gh=gw*.62;c.save();c.filter='blur(2px)';poly(c,[[dx+4,gy-gh],[dx+gw/2+12,gy+2],[dx+4,gy+2]],'rgba(20,6,20,.35)');c.restore();
    poly(c,[[dx-gw/2,gy],[dx,gy-gh],[dx+gw/2,gy]],lg2(c,dx-gw/2,0,dx+gw/2,0,sh(wall,.2),sh(wall,-.14)));grano(c,dx-gw/4,gy-gh*.5,gw/2,gh*.45,.1);
    ventana(c,dx-5.5,gy-gh*.52,11,gh*.36,null,true,true,seed+3);
    for(const s of[-1,1]){poly(c,[[dx,gy-gh-5],[dx+s*(gw/2+7),gy+3],[dx+s*(gw/2+1),gy+3],[dx,gy-gh+2.6]],lg2(c,dx,0,dx+s*gw/2,0,sh(roof,s<0?.18:-.05),sh(roof,s<0?.05:-.32)));poly(c,[[dx,gy-gh+2.6],[dx+s*(gw/2+1),gy+3],[dx+s*(gw/2-2),gy+3],[dx,gy-gh+6]],sh(beam,s<0?.25:-.1));}
    top=Math.min(top,gy-gh-5);}
  /* chimenea */
  if(!o.nochim&&!civ){const X=W*(o.chim||.74),y=yb-rise*.72;c.fillStyle='rgba(20,8,20,.28)';c.fillRect(X+4,y+4,15,10);c.fillStyle='#5c4a40';c.fillRect(X,y-20,15,30);piedras(c,X,y-20,15,30,'#a08370',seed+9);rr(c,X-2.4,y-24,19.8,5,1,'#6e5a4c');c.fillStyle='#221a1c';c.fillRect(X+3,y-24,9,2);c.fillStyle='rgba(255,240,210,.2)';c.fillRect(X,y-19,3,28);}
  /* torre del ayuntamiento o aguja del templo */
  if(o.spire||st==='alcaldia'||st==='biblio'){const a=st==='biblio'?25:15,ht=st==='biblio'?24:48,y=top+6;c.fillStyle=lg2(c,cx-a,0,cx+a,0,sh(wall,.25),wall,sh(wall,-.28));c.fillRect(cx-a,y-ht,a*2,ht);piedras(c,cx-a,y-ht,a*2,ht,wall,seed+4,.7);ventana(c,cx-5,y-ht*.66,10,ht*.38,null,true,true,seed);
    if(st==='alcaldia'){el(c,cx,y-ht+11,8,8,'#fff8e6');c.strokeStyle='#caa24a';c.lineWidth=1.6;c.stroke();ln(c,[[cx,y-ht+6],[cx,y-ht+11],[cx+4,y-ht+13]],'#2a1c10',1.1);}
    if(st==='biblio'){c.beginPath();c.ellipse(cx,y-ht,a+3,22,0,Math.PI,TAU);c.fillStyle=lg2(c,cx-a,0,cx+a,0,'#8fb8a8','#5a8a7c','#2f5a50');c.fill();for(let k=-2;k<3;k++){c.strokeStyle='rgba(20,50,44,.4)';c.lineWidth=.7;c.beginPath();c.ellipse(cx,y-ht,Math.abs(k)*(a/2.6)+.1,22,0,Math.PI,TAU);c.stroke();}}
    else tejado(c,cx-a-5,cx+a+5,y-ht+1,34,cx-1,cx+1,roof,'slate',seed);const ty=y-ht-(st==='biblio'?22:34);ln(c,[[cx,ty+2],[cx,ty-13]],'#d9ab42',1.7);if(o.spire)ln(c,[[cx-4,ty-8],[cx+4,ty-8]],'#d9ab42',1.7);else el(c,cx,ty-13,2.2,2.2,'#f4d070');}
  if(o.flag){const X=W*.2;ln(c,[[X,yb-rise*.5],[X,top-26]],'#5a4030',1.6);c.beginPath();c.moveTo(X,top-26);c.bezierCurveTo(X+9,top-30,X+15,top-21,X+25,top-25);c.lineTo(X+24,top-12);c.bezierCurveTo(X+15,top-9,X+9,top-17,X,top-12);c.closePath();c.fillStyle=lg2(c,X,0,X+25,0,sh(o.flag,.2),o.flag,sh(o.flag,-.25),sh(o.flag,.08));c.fill();}
  /* hiedra y setos */
  if(!civ&&hash(seed,5,2)>.35){const s=hash(seed,6,2)>.5,X0=s?9:W-9;for(let i=0;i<64;i++){const q=i/64,X=X0+(s?1:-1)*(hash(i,1,seed+8)*13*(1-q*.6)-2),Y=-8-q*H*(.55+hash(seed,7,2)*.4);el(c,X,Y,2+hash(i,2,seed)*1.6,1.6,['#2f6a38','#478a44','#74b357'][hash(i,3,seed)*3|0],hash(i,4,seed)*3);}}
  if(!civ)[[14,8],[W-14,8.5],[dx-pw-24,6.4],[dx+pw+24,6.4]].forEach((b,i)=>{if(b[0]>8&&b[0]<W-6)matorral(c,b[0],-1,b[1],seed+i*7,['#f3c34a','#ee7f95','#ffffff','#e2574c'][(seed+i)&3]);});
  /* rótulo */
  if(o.sign){const X=o.signx===undefined?dx+(o.awning?0:pw+27):o.signx,y=o.awning?-phg-52:-phg-30;ln(c,[[X-11,y-3],[X+11,y-3]],'#26242c',1.3);ln(c,[[X-8,y-3],[X-8,y+1]],'#26242c',.8);ln(c,[[X+8,y-3],[X+8,y+1]],'#26242c',.8);rr(c,X-15,y+1,30,20,2.4,lg2(c,0,y,0,y+20,'#d9ae6c','#a87a40'));c.strokeStyle='#5a3a1c';c.lineWidth=1.3;c.stroke();
    c.save();c.translate(X,y+19);c.scale(.82,.82);const old=gx;gx=c;c.scale(2,2);try{shopIcon(o.sign,0,0);}catch(e){}gx=old;c.restore();
    if(o.title){c.font='600 8.5px "Cormorant Garamond",Georgia,serif';c.textAlign='center';c.lineWidth=2.4;c.strokeStyle='rgba(40,22,10,.85)';c.strokeText(o.title,X,y-6);c.fillStyle='#ffe9b8';c.fillText(o.title,X,y-6);}}
}
OBH.house={k:o=>null,b:o=>[-26,-(o.wh||84)*1.12-170,o.w*32+34,14],d:casa};
OBH.guildhall={b:o=>[-26,-330,o.w*32+34,14],d:(c,o)=>casa(c,Object.assign({wall:'#e6d3a8',beam:'#5a3a26',roof:'#8f3b34',wh:122,flag:'#c0392b',sign:'shield',title:'GREMIO DE AVENTUREROS',shut:'#7a2f2a',vane:1},o,{awning:null}))};
/* ---------- árboles ---------- */
const EST=()=>{try{return Z&&!Z.noSeason&&!Z.indoor?seasonKey():'verano';}catch(e){return'verano';}};
const HOJ={roble:['#1c4a2c','#2f7038','#4f9a45','#86c65a','#c9ea86'],abedul:['#2a5c38','#458746','#74b24e','#a9d568','#e0f29a'],frutal:['#1f5236','#347a45','#58a653','#90d06b','#ccefa0'],
  otono:['#5e2a18','#a14a1e','#d9782a','#f2ab42','#ffe08a'],otono2:['#5a1f1c','#96302a','#cc5038','#ee8650','#ffc890'],prima:['#8a3f62','#c2688f','#e996b8','#f9c3d8','#fff0f6']};
function arbol(c,o){const v=o._v,k=o._k2,s=o._e,seed=v*97+k.length*13,R=rng(seed+3),sz=.92+v*.07;
  let P=HOJ[k];if(s==='otono')P=v%2?HOJ.otono:HOJ.otono2;else if(s==='primavera'&&k==='frutal')P=HOJ.prima;const inv=s==='invierno';
  c.save();c.translate(16,0);c.scale(sz,sz);
  c.save();c.scale(1,.34);el(c,8,2,40,40,rg2(c,8,2,40,'rgba(10,14,26,.5)','rgba(10,14,26,.32)','rgba(10,14,26,0)'));c.restore();
  const bk=k==='abedul'?['#f3efe4','#b9b3a4','#5a554c']:['#8d6547','#5f3f2a','#35210f'],le=(R()-.5)*12;
  c.beginPath();c.moveTo(-10,2);c.quadraticCurveTo(-5,-4,-4.6,-18);c.quadraticCurveTo(-4+le*.3,-40,le-3,-62);c.lineTo(le+3.4,-62);c.quadraticCurveTo(5+le*.3,-40,5,-18);c.quadraticCurveTo(6,-4,12,2);c.quadraticCurveTo(1,-3,-10,2);c.fillStyle=lg2(c,-6,0,7,0,bk[0],bk[1],bk[2]);c.fill();
  for(let i=0;i<14;i++){const y=-6-R()*50,x=-3+R()*6+le*Math.pow(-y/62,2);ln(c,[[x,y],[x+(R()-.5)*1.4,y-(k==='abedul'?1:5+R()*5)]],al(bk[2],k==='abedul'?.75:.4),k==='abedul'?1.4:.8);}
  for(const b of[[-20,-84],[18,-88],[-8,-104],[10,-70]]){c.strokeStyle=bk[1];c.lineWidth=2.8;c.lineCap='round';c.beginPath();c.moveTo(le*.7,-46);c.quadraticCurveTo(le+b[0]*.3,-66,le+b[0],b[1]);c.stroke();if(inv)for(let i=0;i<4;i++){c.lineWidth=1.1;const t=.4+i*.18,x=le*.7+(b[0]+le*.3)*t,y=-46+(b[1]+46)*t;c.beginPath();c.moveTo(x,y);c.lineTo(x+(i%2?9:-9),y-11);c.stroke();}}
  const bl=[];const nb=inv?5:15;for(let i=0;i<nb;i++){const a=i/nb*TAU+R(),q=Math.sqrt(R())*27;bl.push([le+Math.cos(a)*q*1.12,-86+Math.sin(a)*q*.78,11+R()*7]);}if(!inv)bl.push([le,-92,22],[le-14,-82,17],[le+15,-80,16]);
  const cx=le,cy=-87;
  for(let p=0;p<5;p++){const n=inv?26:[150,170,190,170,90][p]*(movil?.6:1);for(let i=0;i<n;i++){const b=bl[R()*bl.length|0],a=R()*TAU,q=Math.sqrt(R())*b[2]*(1.05-p*.07);const x=b[0]+Math.cos(a)*q-p*1.5,y=b[1]+Math.sin(a)*q*.86-p*1.7+(2-p);
      const lz=(-(x-cx)*.6-(y-cy))/36;if(p>2&&lz<(p-3)*.45-.15+R()*.3)continue;if(p===0&&lz>.7)continue;
      c.fillStyle=inv?(p>2?'#ffffff':al(P[1],.35)):P[p];c.globalAlpha=.75+R()*.25;const r=2.3+R()*1.9;c.beginPath();c.ellipse(x,y,r,r*.55,a,0,TAU);c.fill();}}
  c.globalAlpha=1;
  if(k==='frutal'&&s!=='invierno'&&s!=='primavera')for(let i=0;i<11;i++){const b=bl[i%bl.length],x=b[0]+(R()-.5)*18,y=b[1]+R()*9;el(c,x,y,2.2,2.3,rg2(c,x-.7,y-.7,3,'#ff9a80','#e0402f','#8a1c18'));}
  c.restore();}
OBH.tree={key:o=>{const sx=((o.x*7+o.y*13)|0),pk=hash(sx,3,5);o._v=hash(sx,8,1)*4|0;o._k2=o.k==='birch'?'abedul':o.k==='fruit'?'frutal':pk<.2?'abedul':pk<.45?'frutal':'roble';o._e=EST();return'tree'+o._v+o._k2+o._e;},b:()=>[-46,-146,80,18],d:arbol};
OBH.pine={key:o=>{o._v=hash(o.x,o.y,4)*3|0;o._e=(Z&&Z.id==='cumbres')||EST()==='invierno'?1:0;return'pine'+o._v+o._e;},b:()=>[-34,-140,68,14],d:(c,o)=>{const R=rng(o._v*31+7),ht=112+o._v*9;
  c.save();c.translate(16,0);c.save();c.scale(1,.32);el(c,5,2,30,30,rg2(c,5,2,30,'rgba(10,14,26,.5)','rgba(10,14,26,0)'));c.restore();
  poly(c,[[-4,1],[-2.6,-30],[2.6,-30],[5,1]],lg2(c,-4,0,5,0,'#7d5a3c','#3a2412'));
  const N=11;for(let t=0;t<N;t++){const q=t/(N-1),y=-13-q*(ht-24),w=(1-q)*27+4.5;for(let i=0;i<w*3.4;i++){const s=R()*2-1,x=s*w,dp=Math.abs(s),yy=y+dp*7.5+R()*3-1.5,lz=-s*.5+.35+R()*.35;c.strokeStyle=lz>.72?'#8cc77c':lz>.45?'#4c9058':lz>.2?'#2f6d46':'#1a4431';c.lineWidth=1.25;c.beginPath();c.moveTo(x*.72,yy-5.5);c.quadraticCurveTo(x*.9,yy-3,x+(s>0?1.4:-1.4),yy+1.2);c.stroke();}
    if(o._e)for(let i=0;i<w*.8;i++){const s=R()*1.8-.9;el(c,s*w,y+Math.abs(s)*7-3,2.8,1.35,i%4?'#ffffff':'#d8e6f4');}}
  c.restore();}};
OBH.bush={key:o=>{o._v=(o.x*7+o.y*3)&3;o._e=EST();return'bush'+o._v+o._e;},b:()=>[-8,-34,40,10],d:(c,o)=>{const e=o._e;matorral(c,16,-1,14,o._v*17+3,e==='otono'?'#e8862e':e==='invierno'?'#ffffff':['#f3c34a','#ee7f95','#ffffff',null][o._v]);if(e==='invierno')for(let i=0;i<9;i++)el(c,6+i*2.4,-15-hash(i,1,3)*5,3,1.4,'#fff');}};
/* farol de calle */
OBH.lamppost={key:()=>'lamp',b:()=>[-14,-88,46,8],d:c=>{el(c,17,0,9,2.8,'rgba(10,10,24,.4)');rr(c,9,-7,14,7,2,lg2(c,9,0,23,0,'#5a606e','#23262e'));poly(c,[[14.4,-7],[17.6,-7],[17,-62],[15,-62]],lg2(c,14,0,18,0,'#6d7484','#262a33'));for(const y of[-20,-44])rr(c,13,y,6,2.6,1,'#3b404c');
  el(c,16,-70,24,22,rg2(c,16,-70,23,'rgba(255,214,130,.55)','rgba(255,190,90,0)'));poly(c,[[9.6,-62],[22.4,-62],[24.4,-77],[7.6,-77]],lg2(c,0,-77,0,-62,'#fff6cf','#ffc65e'));c.strokeStyle='#20232b';c.lineWidth=1.5;c.stroke();ln(c,[[16,-77],[16,-62]],'#20232b',.9);poly(c,[[5.6,-77],[26.4,-77],[16,-87]],lg2(c,6,0,26,0,'#525868','#1e2128'));}};
/* ---------- mobiliario de la ciudad y del campo ---------- */
const sombra=(c,x,y,rx,ry)=>{c.save();c.translate(x,y);c.scale(1,ry/rx);c.fillStyle=rg2(c,0,0,rx,'rgba(10,8,24,.5)','rgba(10,8,24,.3)','rgba(10,8,24,0)');c.beginPath();c.arc(0,0,rx,0,TAU);c.fill();c.restore();};
const tabla=(c,x,y,w,h,col,sd)=>{rr(c,x,y,w,h,1.2,lg2(c,0,y,0,y+h,sh(col,.22),col,sh(col,-.28)));for(let i=0;i<w/9;i++){const X=x+2+hash(i,sd,3)*(w-10),Y=y+1.4+hash(i,sd,4)*(h-2.6);ln(c,[[X,Y],[X+4+hash(i,sd,5)*6,Y+.3]],al(sh(col,-.45),.4),.5);}c.strokeStyle=al(sh(col,-.6),.8);c.lineWidth=.6;c.beginPath();c.roundRect(x,y,w,h,1.2);c.stroke();};
const PIE='#a39c90';
OBH.fountain={key:()=>'fuente',b:()=>[-10,-116,118,12],d:c=>{sombra(c,50,-6,60,17);
  const cil=(y,rx,ry,h,a,b)=>{c.beginPath();c.ellipse(48,y,rx,ry,0,0,Math.PI);c.lineTo(48-rx,y-h);c.ellipse(48,y-h,rx,ry,0,Math.PI,0,true);c.closePath();c.fillStyle=lg2(c,48-rx,0,48+rx,0,sh(a,.2),a,b);c.fill();el(c,48,y-h,rx,ry,lg2(c,48-rx,0,48+rx,0,sh(a,.4),sh(a,.12)));};
  cil(-19,49,20,4,'#b9b0a0','#7d7466');cil(-23,45,18,10,'#d3cab8','#8f8574');for(let i=0;i<13;i++){const a=i/13*Math.PI;ln(c,[[48+Math.cos(a)*45,-32+Math.sin(a)*18],[48+Math.cos(a)*45,-23+Math.sin(a)*18]],'rgba(70,58,44,.3)',.7);}
  el(c,48,-33,39.5,15,'#6f675a');el(c,48,-31.5,38.5,14,rg2(c,40,-36,42,'#a8e4f2','#4fa9cb','#276f98'));
  c.beginPath();c.moveTo(41,-28);c.bezierCurveTo(45,-46,43,-62,41,-74);c.lineTo(55,-74);c.bezierCurveTo(53,-62,51,-46,55,-28);c.closePath();c.fillStyle=lg2(c,41,0,55,0,'#f0e8d8','#cfc5b2','#857b6a');c.fill();rr(c,40,-54,16,4,1.8,lg2(c,40,0,56,0,'#f6efe0','#93897a'));
  cil(-75,20,6.6,5,'#d8cfbd','#857b6a');el(c,48,-80.5,17,5,rg2(c,45,-82,18,'#c4f0fa','#4fa9cb'));
  c.beginPath();c.moveTo(45,-80);c.quadraticCurveTo(47,-88,45,-95);c.lineTo(51,-95);c.quadraticCurveTo(49,-88,51,-80);c.fillStyle='#cfc5b2';c.fill();el(c,48,-97,4.6,3.4,lg2(c,44,0,52,0,'#fff8ea','#a09684'));}};
OBH.well={key:()=>'pozo',b:()=>[-12,-108,88,12],d:c=>{sombra(c,34,-5,38,12);
  c.beginPath();c.ellipse(32,-14,27,12,0,0,Math.PI);c.lineTo(5,-27);c.lineTo(59,-27);c.closePath();c.fillStyle='#4e463e';c.fill();for(let f=0;f<3;f++)for(let i=0;i<7;i++){const a=Math.PI*(i+(f%2)*.5)/7.2+.07,X=32+Math.cos(a)*26,Y=-24+f*5+Math.sin(a)*11.5;rr(c,X-4.4,Y-2.4,8.8*Math.max(.35,Math.sin(a)),4.6,1.5,lg2(c,X-4,Y-2,X+4,Y+2,sh(PIE,.2+hash(i,f,2)*.15),sh(PIE,-.2)));}
  el(c,32,-27,28,12.4,lg2(c,4,0,60,0,'#d0c8ba','#8f8678'));el(c,32,-27,21,8.6,'#17120f');el(c,32,-25,19,6.6,rg2(c,28,-26,20,'#5da7cf','#12364f'));el(c,26,-26,6,1.2,'rgba(255,255,255,.35)');
  tabla(c,6,-76,5,54,'#7d5636',1);tabla(c,53,-76,5,54,'#6b482c',2);tabla(c,5,-74,54,4.6,'#7d5636',3);el(c,32,-71.7,4.4,3.6,'#5a3c24');ln(c,[[32,-70],[32,-46]],'#c4a878',1.4);poly(c,[[27,-46],[37,-46],[35.4,-36],[28.6,-36]],lg2(c,27,0,37,0,'#a5764a','#5e3f26'));rr(c,27,-44,10,1.6,.5,'#40444e');
  tejado(c,-6,70,-74,24,14,50,'#a34f3b','',5);}};
OBH.statue={key:()=>'estatua',b:()=>[-8,-100,82,12],d:c=>{sombra(c,34,-3,36,10);rr(c,6,-13,52,12,1.5,lg2(c,6,0,58,0,'#d6cfc2','#8b8375'));rr(c,11,-35,42,23,1,lg2(c,11,0,53,0,'#c9c2b4','#7e7668'));grano(c,11,-35,42,23,.3);rr(c,8,-39,48,5,1.5,lg2(c,8,0,56,0,'#e4ddd0','#9a9284'));rr(c,22,-30,20,10,1,lg2(c,22,-30,42,-20,'#dcb25a','#8a6424'));for(let i=0;i<3;i++)ln(c,[[25,-27.5+i*2.4],[39,-27.5+i*2.4]],'rgba(60,36,10,.55)',.6);
  c.save();c.translate(16,-83);const p='#b9b2a6';humano(c,{skin:'#cbc4b7',hair:'#a49c8f',shirt:p,sleeve:p,pants:'#a8a194',shoes:'#8f887b',coat:p,inner:'#c6bfb2',eyes:'#8b8478',id:'estatua'},0,{fix:1,armR:[2.75,.15]});c.restore();
  poly(c,[[37.4,-66],[38.8,-66],[38.8,-95],[38.1,-98],[37.4,-95]],lg2(c,37,0,39,0,'#f2efe8','#9d968a'));rr(c,34.6,-67,7,1.6,.6,'#c9a64a');}};
OBH.shrine={key:()=>'santuario',b:()=>[-14,-104,92,14],d:c=>{sombra(c,33,-3,40,11);[[31,9,-7],[25,7.4,-12],[19,6,-17]].forEach(q=>{el(c,32,q[2]+3,q[0],q[1],'#8d867a');el(c,32,q[2],q[0],q[1],lg2(c,32-q[0],0,32+q[0],0,'#f1ece2','#b0a89a'));});
  c.beginPath();c.moveTo(20,-18);c.bezierCurveTo(24,-32,25,-46,26,-54);c.lineTo(38,-54);c.bezierCurveTo(39,-46,40,-32,44,-18);c.quadraticCurveTo(32,-13,20,-18);c.fillStyle=lg2(c,20,0,44,0,'#ffffff','#e4dfd6','#a29b90');c.fill();for(let i=0;i<5;i++)ln(c,[[28+i*2,-50],[24+i*4,-18]],'rgba(110,100,90,.28)',.8);
  c.beginPath();c.moveTo(24.5,-63);c.bezierCurveTo(20,-50,22,-40,25,-36);c.lineTo(39,-36);c.bezierCurveTo(42,-40,44,-50,39.5,-63);c.fillStyle='#8fb8ea';c.fill();el(c,32,-61,6.6,8,rg2(c,30,-63,10,'#fff2e0','#d8c4ac'));c.beginPath();c.ellipse(32,-64,8,7,0,Math.PI,TAU);c.quadraticCurveTo(36,-66,32,-66.4);c.quadraticCurveTo(28,-66,24,-64);c.fillStyle=lg2(c,24,0,40,0,'#bcdcff','#6f9fdc');c.fill();ln(c,[[28.6,-60.4],[30.6,-60]],'#5a5060',.7);ln(c,[[33.6,-60],[35.6,-60.4]],'#5a5060',.7);
  limb(c,[[39,-50],[45,-58],[51,-68]],3,2.4,'#efe4d2',false);[6,54].forEach((x,i)=>matorral(c,x,0,8,i+4,i?'#f2c94c':'#f2a6c0'));}};
OBH.bench={key:()=>'banco',b:()=>[-6,-52,78,10],d:c=>{sombra(c,34,-2,38,6);for(const x of[6,54]){rr(c,x,-46,3.6,44,1.4,lg2(c,x,0,x+4,0,'#5d6270','#23252d'));rr(c,x-1.4,-4,7,4,1.4,'#2c2e37');}[-46,-37].forEach((y,i)=>tabla(c,0,y,64,6.6,'#96653c',i));tabla(c,-1,-24,66,5.4,'#a87446',4);tabla(c,-2,-19,68,5,'#8c5c36',5);}};
OBH.barrel={key:()=>'barril',b:()=>[-4,-42,42,9],d:c=>{sombra(c,17,-3,16,5);c.beginPath();c.moveTo(5.5,-31);c.quadraticCurveTo(1.5,-16,6,-3);c.quadraticCurveTo(16,2,26,-3);c.quadraticCurveTo(30.5,-16,26.5,-31);c.closePath();c.fillStyle=lg2(c,3,0,29,0,'#7d5130','#b98250','#8e5d36','#4a2d18');c.fill();for(let i=1;i<6;i++){c.strokeStyle='rgba(40,20,8,.45)';c.lineWidth=.7;c.beginPath();c.moveTo(6+i*3.6,-31);c.quadraticCurveTo(3.4+i*4.3,-16,6+i*3.5,-1.5);c.stroke();}
  for(const q of[[-25,11.8],[-9,12]]){c.strokeStyle=lg2(c,3,0,29,0,'#4b505c','#b4bac6','#343842');c.lineWidth=2.8;c.beginPath();c.moveTo(16-q[1]-.6,q[0]);c.quadraticCurveTo(16,q[0]+5,16+q[1]+.6,q[0]);c.stroke();}
  el(c,16,-31.5,10.8,3.8,'#5a3a20');el(c,16,-31.8,9.2,3,lg2(c,7,0,25,0,'#c08c58','#8a5c36'));}};
OBH.crate={key:()=>'caja',b:()=>[-3,-36,40,9],d:c=>{sombra(c,17,-2,18,5);c.fillStyle='#5d3e24';c.fillRect(2,-28,28,27);for(let i=0;i<4;i++)tabla(c,3,-27.5+i*6.6,26,6,'#b0804c',i);poly(c,[[4,-5],[7.4,-2],[28,-24],[25,-27]],lg2(c,4,0,28,0,'#c99a62','#8d6238'));for(const x of[1.4,26])tabla(c,x,-29,4.6,28.4,'#a2723f',x|0);tabla(c,1,-30,30,4.4,'#bd8c56',7);tabla(c,1,-5,30,4.6,'#94673a',8);for(const x of[3.7,28.3])for(const y of[-27.8,-2.8])el(c,x,y,.7,.7,'#33363e');}};
OBH.stump={key:()=>'tocon',b:()=>[-6,-24,44,10],d:c=>{sombra(c,17,-2,18,6);poly(c,[[7,-14],[25,-14],[29,0],[20,-1],[14,2],[3,0]],lg2(c,4,0,28,0,'#9a7048','#5a3a20'));for(let i=0;i<7;i++)ln(c,[[8+i*2.6,-12],[7+i*2.9,-2]],'rgba(40,22,8,.4)',.7);el(c,16,-14.5,9.6,4.6,'#7d5836');for(let i=4;i>0;i--)el(c,16,-14.7,i*2.1,i*1,i%2?'#dcb884':'#bd9360');}};
OBH.rocks={key:o=>{o._v=(o.x*3+o.y)&3;return'rocas'+o._v;},b:()=>[-14,-44,96,12],d:(c,o)=>{sombra(c,32,-2,42,9);const R=rng(o._v*19+5);[[18,-3,18,26],[42,-2,17,18],[57,0,9,10],[5,0,9,9]].forEach(q=>{const x=q[0],y=q[1],r=q[2]*(.9+R()*.2),h=q[3]*(.9+R()*.25),P=[[x-r,y],[x-r*.82,y-h*.55],[x-r*.3,y-h],[x+r*.35,y-h*.9],[x+r*.85,y-h*.45],[x+r,y]];poly(c,P,lg2(c,x-r,y-h,x+r,y,'#c3c6cc','#8b9099','#50555f'));poly(c,[P[1],P[2],P[3],[x+r*.05,y-h*.55],[x-r*.4,y-h*.42]],'rgba(255,255,255,.2)');poly(c,[P[3],P[4],P[5],[x+r*.25,y],[x+r*.05,y-h*.55]],'rgba(20,22,34,.24)');grano(c,x-r*.7,y-h*.7,r*1.4,h*.7,.1);for(let i=0;i<5;i++)el(c,x-r*.4+R()*r*.7,y-h*(.75+R()*.2),2.4,1.1,'rgba(104,150,74,.55)');});for(let i=0;i<14;i++){const x=R()*66;ln(c,[[x,1],[x+R()*4-2,-5-R()*4]],R()>.5?'#5c9a48':'#417a3a',1);}}};
OBH.flowers={key:o=>{o._v=(o.x*5+o.y*3)&7;return'flores'+o._v;},b:()=>[-5,-30,42,8],d:(c,o)=>{const R=rng(o._v*41+9),C=[['#f5c84a','#fff1b8'],['#ef7f9c','#ffd0dc'],['#ffffff','#fff2c0'],['#a98af0','#e2d6ff'],['#e8574a','#ffb09a']];for(let i=0;i<22;i++){const x=1+R()*30,h=4+R()*8;c.strokeStyle=R()>.5?'#58994a':'#3c7a3c';c.lineWidth=.9;c.beginPath();c.moveTo(x,1);c.quadraticCurveTo(x,-h*.6,x+R()*5-2.5,-h);c.stroke();}
  for(let i=0;i<11;i++){const x=3+R()*26,y=-6-R()*13,q=C[(o._v+(R()*3|0))%5],r=1.5+R()*.7;ln(c,[[x+R()*2-1,1],[x,y]],'#4a8a42',.8);for(let p=0;p<6;p++)el(c,x+Math.cos(p*1.047)*r,y+Math.sin(p*1.047)*r*.8,r*.72,r*.56,p<3?sh(q[0],-.1):q[0],p*1.047);el(c,x,y,r*.55,r*.5,'#e8a432');}}};
OBH.fern={key:o=>{o._v=(o.x+o.y*3)&3;return'helecho'+o._v;},b:()=>[-12,-30,56,8],d:(c,o)=>{const R=rng(o._v*13+3);sombra(c,16,-1,14,4);for(let i=0;i<9;i++){const a=-2.75+i*.31+R()*.12,l=16+R()*7;for(let k=1;k<11;k++){const q=k/11,x=16+Math.cos(a)*l*q,y=-1+Math.sin(a)*l*q*1.15+q*q*7,s=(1-q)*4.4+.9;for(const m of[-1,1])ln(c,[[x,y],[x+Math.cos(a+m*1.1)*s,y+Math.sin(a+m*1.1)*s+1]],i%3===0?'#3a7d3e':i%3===1?'#57a04c':'#86c668',1.2);}}}};
OBH.sign={key:()=>'letrero',b:()=>[-5,-54,42,9],d:c=>{sombra(c,17,-1,11,3.4);tabla(c,13.6,-40,4.8,40,'#7d5636',1);c.save();c.translate(16,-40);c.rotate(-.03);tabla(c,-15,-9,30,17,'#b58a58',3);for(let i=0;i<3;i++)ln(c,[[-10,-4+i*3.6],[9-i*4,-4+i*3.6]],'rgba(56,30,12,.75)',1.1);for(const x of[-12.6,12.6])el(c,x,-6,.8,.8,'#2f323a');c.restore();}};
OBH.deadtree={key:o=>{o._v=(o.x*7+o.y*13)&3;return'seco'+o._v;},b:()=>[-40,-128,78,14],d:(c,o)=>{const R=rng(o._v*23+1);sombra(c,18,-2,24,7);const ra=(x,y,a,l,w)=>{const X=x+Math.sin(a)*l,Y=y-Math.cos(a)*l;c.lineCap='round';c.strokeStyle='#2b211f';c.lineWidth=w+1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.sin(a)*l*.5+R()*4-2,y-Math.cos(a)*l*.5,X,Y);c.stroke();c.strokeStyle='#6b5850';c.lineWidth=w*.6;c.stroke();if(w>1.1){ra(X,Y,a-.35-R()*.4,l*.74,w*.62);ra(X,Y,a+.3+R()*.45,l*.7,w*.58);}};poly(c,[[6,1],[12,-20],[20,-20],[28,1],[17,-3]],lg2(c,6,0,28,0,'#6b5850','#2b211f'));ra(16,-16,-.05,32,8);}};
OBH.stall={b:o=>[-10,-104,o.w*32+22,12],d:(c,o)=>{const W=o.w*32,c1=o.c1||'#d9533b',c2=o.c2||'#f4ecd4',ge=o.goods||'fruta',R=rng((o.x*13+o.y)|0);sombra(c,W/2+4,-2,W/2+10,8);
  c.fillStyle='rgba(26,14,22,.5)';c.fillRect(8,-66,W-16,34);tabla(c,4,-74,4.6,74,'#7d5636',1);tabla(c,W-8.6,-74,4.6,74,'#6b482c',2);
  for(let i=0;i<W/12;i++)tabla(c,3+i*(W-6)/(W/12),-31,(W-6)/(W/12),30,'#9a6c42',i);tabla(c,0,-36,W,6.4,'#c0905a',9);
  const C={fruta:['#e0483c','#f2b83c','#8fc24a','#ea8a2c'],pan:['#d9954a','#c47f38'],queso:['#efcf66','#e2b948'],carne:['#b8433a','#9c342e'],pasteles:['#f09ab4','#f4dcae','#b5713f'],hierbas:['#5fa54f','#8fcf4a','#8a6ab4'],flores:['#e8584a','#f2c94c','#e88ac0','#ffffff','#9a7ae0'],sopa:['#e8a84a'],guisos:['#a8602a'],pescado:['#a9bccd'],tela:['#3f72b4','#c94a8a','#4fa35a','#e6bd45'],armas:['#cfd6e0']}[ge]||['#e0483c'];
  if(ge==='tela')for(let i=0;i<W/13;i++){const X=4+i*13;rr(c,X,-52,11,17,2,lg2(c,X,0,X+11,0,sh(C[i%4],.25),sh(C[i%4],-.25)));el(c,X+5.5,-52,5.4,1.8,sh(C[i%4],.35));}
  else if(ge==='armas')for(let i=0;i<W/17;i++){const X=10+i*17;poly(c,[[X-1.6,-40],[X+1.6,-40],[X+1.2,-62],[X,-65],[X-1.2,-62]],lg2(c,X-2,0,X+2,0,'#fff','#8f99a8'));rr(c,X-5,-41,10,2.2,1,'#d0a648');rr(c,X-1,-39,2,5,.6,'#5a3a22');}
  else if(ge==='sopa'||ge==='guisos')for(let i=0;i<W/24;i++){const X=14+i*24;rr(c,X-9,-47,18,12,4,lg2(c,X-9,0,X+9,0,'#6d7280','#26282f'));el(c,X,-47,9,3,'#1c1d22');el(c,X,-47,7.6,2.3,C[0]);}
  else if(ge==='pescado')for(let i=0;i<W/13;i++){const X=9+i*13,Y=-39-(i%2)*3;poly(c,[[X+5,Y],[X+10,Y-3],[X+10,Y+3]],'#8398ab');el(c,X,Y,7,2.7,lg2(c,0,Y-3,0,Y+3,'#eaf3fa','#7f95a9'));el(c,X-4.4,Y-.5,.6,.6,'#111');}
  else{for(let k=0;k*24<W-14;k++){const X=5+k*24;rr(c,X,-42,21,7,1.4,'#8a5e36');for(let r=0;r<3;r++)for(let i=0;i<5-r;i++){const q=C[(k+(ge==='flores'?i:0))%C.length],x=X+3+i*3.9+r*1.9,y=-42-r*2.7;el(c,x,y,ge==='pan'?3:2.3,ge==='queso'?1.8:2.1,rg2(c,x-.8,y-.8,3,sh(q,.4),q,sh(q,-.3)));}}}
  const n=Math.max(4,Math.round(W/11)),w=(W+12)/n;for(let i=0;i<n;i++){const X=-6+i*w,q=i%2?c1:c2;c.beginPath();c.moveTo(6+(X+6)*(W-12)/(W+12),-94);c.lineTo(6+(X+w+6)*(W-12)/(W+12),-94);c.lineTo(X+w,-68);c.quadraticCurveTo(X+w/2,-60,X,-68);c.closePath();c.fillStyle=lg2(c,0,-94,0,-62,sh(q,.2),q,sh(q,-.26));c.fill();}
  c.fillStyle='rgba(20,8,24,.2)';c.fillRect(6,-61,W-12,5);}};
OBH.laundry={b:o=>[-6,-70,o.w*32+14,8],d:(c,o)=>{const W=o.w*32;for(const x of[2,W-6]){sombra(c,x+2,0,7,2.4);tabla(c,x,-62,4,62,'#7d5636',x|0);}c.strokeStyle='#e8dfcc';c.lineWidth=.9;c.beginPath();c.moveTo(4,-57);c.quadraticCurveTo(W/2,-37,W-4,-57);c.stroke();}};
OBH.smoke={key:()=>'humo',b:()=>[0,0,1,1],d:()=>{}};
/* partes vivas: se pintan cada fotograma con muy pocos trazos (c ya viene en unidades de arte) */
const HUMO=(()=>{const[c,x]=mk(48,48);x.fillStyle=rg2(x,24,24,24,'rgba(236,236,244,.75)','rgba(222,224,236,.3)','rgba(220,220,235,0)');x.fillRect(0,0,48,48);return c;})();
const OBA={
 smoke:(c,o,t)=>{for(let i=0;i<4;i++){const a=(t*.22+i*.25+hash(o.x,o.y,2))%1,r=5+a*13;c.globalAlpha=Math.sin(a*Math.PI)*.75;c.drawImage(HUMO,10+Math.sin(t*.7+i*2)*4*a+a*12-r,-a*48-r,r*2,r*2);}c.globalAlpha=1;},
 fountain:(c,o,t)=>{c.lineCap='round';for(let i=0;i<3;i++){const a=(t*.55+i/3)%1;c.strokeStyle='rgba(255,255,255,'+(.5*(1-a))+')';c.lineWidth=1;c.beginPath();c.ellipse(48,-31,12+a*25,4+a*9.4,0,0,TAU);c.stroke();}
   c.strokeStyle='rgba(226,247,255,.62)';c.lineWidth=1.5;c.setLineDash([5,3]);c.lineDashOffset=-t*34;c.beginPath();for(let i=0;i<7;i++){const a=i/7*TAU+.3,x=Math.cos(a);c.moveTo(48,-99);c.quadraticCurveTo(48+x*9,-112+Math.sin(a)*2,48+x*14,-82+Math.sin(a)*3);c.moveTo(48+x*19,-79+Math.sin(a)*5);c.quadraticCurveTo(48+x*27,-76+Math.sin(a)*6,48+x*29,-32+Math.sin(a)*9);}c.stroke();c.setLineDash([]);},
 laundry:(c,o,t)=>{const W=o.w*32;[[.16,'#f3ecdf',17,23],[.4,'#d9705a',14,17],[.6,'#4a7cba',19,24],[.82,'#eec45a',12,15]].forEach((q,i)=>{const u=q[0],x=u*W,y=-57+20*2*u*(1-u),s=Math.sin(t*1.5+i)*2.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+q[2],y);c.quadraticCurveTo(x+q[2]+s*.3,y+q[3]*.5,x+q[2]+s,y+q[3]);c.quadraticCurveTo(x+q[2]/2+s,y+q[3]+2+s*.6,x+s,y+q[3]);c.quadraticCurveTo(x+s*.3,y+q[3]*.5,x,y);c.fillStyle=q[1];c.fill();c.fillStyle='rgba(30,20,50,.14)';c.fillRect(x+q[2]*.6,y,2.4,q[3]-1);});},
 shrine:(c,o,t)=>{const p=.6+Math.sin(t*2)*.4;c.globalCompositeOperation='lighter';c.globalAlpha=.5+p*.4;c.drawImage(HUMO,52-13,-74-13,26,26);c.globalAlpha=1;el(c,52,-74,2.6,2.6,'#eaf6ff');for(let i=0;i<6;i++){const a=t*.8+i*1.05;el(c,32+Math.cos(a)*24,-42+Math.sin(a)*13-i*3,1,1,'rgba(205,232,255,.85)');}c.globalCompositeOperation='source-over';}
};
OB.pennants=(o,t)=>{const c=gx,x0=o.pts[0][0],x1=o.pts[1][0],y0=o.pts[0][1],y1=o.pts[1][1],n=Math.round((x1-x0)/11),cols=['#d95a4a','#f0c24a','#4fb0ae','#f6ecd8','#e08f9c'],Y=u=>y0+(y1-y0)*u+Math.sin(u*Math.PI)*o.sag;
  if(c===g&&(y0-CY>H+30||y0-CY<-40))return;
  c.strokeStyle='#4a3626';c.lineWidth=.45;c.beginPath();for(let i=0;i<=24;i++)c.lineTo(x0+(x1-x0)*i/24,Y(i/24));c.stroke();
  for(let q=0;q<5;q++){c.fillStyle=cols[q];c.beginPath();for(let i=q;i<=n;i+=5){const u=i/n,x=x0+(x1-x0)*u;if(c===g&&(x-CX<-10||x-CX>W+10))continue;const y=Y(u),s=Math.sin(t*2+i*.9)*1.1;c.moveTo(x-3,y);c.lineTo(x+3,y);c.quadraticCurveTo(x+1.8+s*.5,y+4,x+s,y+8);c.quadraticCurveTo(x-1.6+s*.3,y+4,x-3,y);}c.fill();}};
{const do0=drawObj;drawObj=function(o){do0(o);const f=OBA[o.type];if(!f||!o._c)return;const x=o.x*T-CX,y=(o.y+o.h)*T-CY;if(x>W+30||x+o.w*T<-30||y<-40||y>H+80)return;g.save();g.translate(x,y);g.scale(.5,.5);f(g,o,time);g.restore();};}
/* nada que no se vea: ni personaje ni sombra */
{const fuera=(x,y)=>x-CX<-14||x-CX>W+14||y-CY<-6||y-CY>H+32;
 const a=drawChar,b=shadowChar,c=drawCharPose;drawChar=function(st,x,y){if(!fuera(x,y))a.apply(this,arguments);};drawCharPose=function(st,x,y){if(!fuera(x,y))c.apply(this,arguments);};
 shadowChar=function(st,x,y,mv,an,dir,fr0){if(fuera(x,y))return;const s=sprite(st,dir,fr0!==undefined?fr0:mv?100+(((an*1.7)%1)*8|0):0);shadowSprite(s.c,x-CX,y-CY,-8,-22.5,16,26);};}
/* ---- caché: arte nuevo si existe; si no, el original suavizado ---- */
{const co0=cacheObj;
 cacheObj=function(o){
  const h=OBH[o.type];
  if(h&&!(o.type==='house'&&o.old)){const key=h.key?h.key(o):null;if(key&&HCA[key])return HCA[key];
    const b=h.b(o),[c,x]=mk(Math.ceil((b[2]-b[0])*KO),Math.ceil((b[3]-b[1])*KO));x.imageSmoothingEnabled=true;x.scale(KO,KO);x.translate(-b[0],-b[1]);
    try{h.d(x,o);const r={c:c,ox:b[0]/2,oy:b[1]/2,w:(b[2]-b[0])/2,h:(b[3]-b[1])/2};if(key)HCA[key]=r;return r;}catch(e){console.warn('[HD]',o.type,e);}}
  const sg=o.type==='cwall'?null:sigOf(o)+'|'+((o.x*7+o.y*3)&1);if(sg&&HCA[sg]!==undefined)return HCA[sg];
  const r=enRam(()=>co0(o));if(r&&r.c&&!r._s){r._s=1;try{r.c=gpu(enRam(()=>epx(r.c)));}catch(e){}}if(sg)HCA[sg]=r;return r;};}
/* lo que ya se hubiera cacheado con el arte viejo se rehace */
for(const id in zoneCache)for(const o of zoneCache[id].objs)o._c=undefined;
/* cielo vivo: partículas de luz de día, luciérnagas de noche */
{const da=drawAmb,LUZ=['214,255,140','255,240,190'].map(q=>{const[c,x]=mk(32,32);x.fillStyle=rg2(x,16,16,16,'rgba('+q+',1)','rgba(255,220,120,0)');x.fillRect(0,0,32,32);return c;});const MO=Array.from({length:movil?14:30},(_,i)=>({a:hash(i,1,9)*999,b:hash(i,2,9)*999,s:.4+hash(i,3,9)}));
 drawAmb=function(){da();if(!Z||Z.indoor)return;const e=Math.sin(worldT/DAYLEN*TAU),n=e<0;g.save();g.globalCompositeOperation='lighter';
  for(const m of MO){const x=((m.a*3-CX*.9+Math.sin(time*.3+m.b)*16+time*3*m.s)%(W+30)+W+30)%(W+30)-15,y=((m.b*3-CY*.9+Math.cos(time*.4+m.a)*10)%(H+30)+H+30)%(H+30)-15,a=(.35+.35*Math.sin(time*(n?2.4:1)+m.a))*(n?1:.5),r=n?2.6:1.5;g.globalAlpha=Math.max(0,a);g.drawImage(LUZ[n?0:1],x-r,y-r,r*2,r*2);}g.restore();};}
if(/[?&]dbg/.test(location.search))window.__hd=x=>eval(x);
/* si el equipo no llega, baja la resolución del lienzo por escalones (nunca por debajo de la original) */
{let n=0,ac=0,ul=0;const u0=update;update=function(dt){u0(dt);const t=performance.now(),d=t-ul;ul=t;if(S.mode!=='play'||S.warp||d>400||document.hidden){return;}n++;ac+=d;if(n>=90){const m=ac/n;n=0;ac=0;if(m>45&&K>1){K=K>1.5?1.5:1;cv.width=960*K;cv.height=540*K;setView(VZ);}}};}
return{K:K,humano:humano,epx:epx,casa:casa,arbol:arbol,OBH:OBH,lg2:lg2,rg2:rg2,poly:poly,rr:rr,el:el,ln:ln,al:al,grano:grano,limb:limb,movil:movil,sprite:sprite,HOJ:HOJ,pine:OBH.pine.d};
})();
