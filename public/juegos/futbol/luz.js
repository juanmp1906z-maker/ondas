/* Mundial Ondas · luz de estadio: gradación de color, reflejo plano del césped húmedo, haces de luz y materiales físicos.
   Todo se calcula dentro de los propios materiales o en una imagen pequeña, para no perder fluidez en equipos modestos */
import * as THREE from '/vendor/three/three.module.min.js';
import { fisico } from './futbolista.js';
const { sin, cos, max, min, hypot } = Math;

/* ---------- gradación de color ----------
   Se reemplaza la curva final de three: primero la respuesta de cine (ACES) y luego el revelado propio de cada hora: contraste en S,
   saturación que respeta lo ya vivo, sombras hacia un tono y luces hacia otro. La hora viaja dentro de la exposición (4 × hora + exposición). */
export const REVELADO = { dia: 0, tarde: 4, noche: 8 };
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping(vec3 color){
  float ho=floor(toneMappingExposure*.25),ex=toneMappingExposure-4.*ho;
  const mat3 IN=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777)),OUT=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));
  vec3 c=sqrt(saturate(OUT*RRTAndODTFit(IN*(color*(ex/.6)))));
  float ta=step(.5,ho)*step(ho,1.5),no=step(1.5,ho),l=dot(c,vec3(.299,.587,.114)),mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));
  c=mix(vec3(l),c,.95+.13*(1.-(mx-mn)));
  c=mix(c,c*c*(3.-2.*c),.18+.05*ta+.02*no);
  vec3 so=mix(mix(vec3(-.006,.0,.014),vec3(.006,-.003,.022),ta),vec3(-.012,.001,.026),no),lu=mix(mix(vec3(.022,.010,-.014),vec3(.030,.010,-.020),ta),vec3(.004,.006,.014),no);
  c+=so*(1.-l)*(1.-l)*min(1.,l*8.)+lu*l*l;
  return saturate(c*c);
}`);

/* ---------- reflejo plano ----------
   Una segunda cámara, espejo de la primera bajo el césped, dibuja en pequeño lo que de verdad se refleja: vallas, focos, porterías, balón y jugadores. */
export const uRe = { uRef: { value: null }, uRM: { value: new THREE.Matrix4() }, uMoj: { value: 0 }, uGr: { value: new THREE.Color() }, uCi: { value: new THREE.Color() }, uRk: { value: 0 } };
export class Reflejo {
  constructor(E) {
    this.E = E; this.c = new THREE.PerspectiveCamera(); this.c.layers.set(1); this.n = 0; this.vale = 1; this.m = new THREE.Matrix4(); this.g = new THREE.Vector3(); this.p = new THREE.Vector4();
    const t = this.t = new THREE.WebGLRenderTarget(384, 192, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 0 }); t.texture.colorSpace = THREE.SRGBColorSpace; t.isXRRenderTarget = true; /* mismo acabado que la pantalla: así no se compilan dos versiones de cada material */ uRe.uRef.value = t.texture;
    for (const l of [E.hemi, E.sol, E.con]) l.layers.enable(1); this.cc = new THREE.Color();
  }
  ve(o) { o.traverse(x => x.layers.enable(1)); return o; }
  dibuja() {
    const E = this.E, r = E.r, c = this.c, k = E.cam, h = k.position; uRe.uRk.value = this.vale && h.y > .3 ? 1 : 0; if (!uRe.uRk.value) return false; if (this.n++ % 2 && E._cm === this.cm) return false; this.cm = E._cm;
    for (const w of E.j) { const m = w.leve ? 1 : 3; w.m.layers.mask = w.c.layers.mask = w.p.layers.mask = m; }
    c.position.set(h.x, -h.y, h.z); c.up.set(0, -1, 0); c.lookAt(E.ct.x, -E.ct.y, E.ct.z); c.near = k.near; c.far = k.far; c.fov = k.fov; c.aspect = k.aspect; c.projectionMatrix.copy(k.projectionMatrix); c.projectionMatrixInverse.copy(k.projectionMatrixInverse); c.updateMatrixWorld();
    /* plano de corte oblicuo: nada que quede por debajo del césped entra en el reflejo */ const q = this.p.set(0, 1, 0, -.01), P = c.projectionMatrix.elements, V = c.matrixWorldInverse; const pl = this.pl = this.pl || new THREE.Plane(); pl.normal.set(0, 1, 0); pl.constant = -.01; pl.applyMatrix4(V); q.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const x = (Math.sign(q.x) + P[8]) / P[0], y = (Math.sign(q.y) + P[9]) / P[5], w = (1 + P[10]) / P[14], d = 2 / (q.x * x + q.y * y - q.z + q.w * w); P[2] = q.x * d; P[6] = q.y * d; P[10] = q.z * d + 1; P[14] = q.w * d;
    uRe.uRM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(k.projectionMatrix).multiply(V);
    const a = r.getClearAlpha(); r.getClearColor(this.cc); r.setRenderTarget(this.t); r.setClearColor(0, 0); r.clear(); r.render(E.s, c); r.setRenderTarget(null); r.setClearColor(this.cc, a); return true;
  }
}
/* lo que el césped le suma a su color: brillo de los focos sobre la hoja húmeda y el reflejo plano, estirado como en una superficie rugosa */
export const GLSL_MOJADO = `uniform sampler2D uRef;uniform float uMoj,uRk;uniform vec3 uGr,uCi;varying vec4 vRe;
float brillo(vec3 n,vec3 v,vec3 l,float a){vec3 h=normalize(v+l);float nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),d=nh*nh*(a*a-1.)+1.,vh=max(dot(v,h),0.);return nl*a*a/(3.1416*d*d)*(.04+.96*pow(1.-vh,5.))*.25/max(.12,nl*max(n.y,.1));}
vec4 espejo(vec2 uv,float b){return texture2D(uRef,uv,b)*.38+texture2D(uRef,uv+vec2(0.,.026),b+.8)*.32+texture2D(uRef,uv-vec2(0.,.034),b+1.2)*.30;}`;

/* ---------- haces de luz ----------
   Cada haz es una cinta que mira a la cámara, con borde suave, polvo en suspensión y desvanecido al llegar al suelo. Una sola llamada de dibujo. */
export class Haces {
  constructor(s) {
    const g = this.g = new THREE.InstancedBufferGeometry(), N = this.N = 18, P = [], I = []; for (let i = 0; i <= 6; i++) { P.push(-1, i / 6, 0, 1, i / 6, 0); if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
    this.a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); g.setAttribute('iA', this.a); g.setAttribute('iB', this.b); g.instanceCount = 0;
    this.u = { uC: { value: new THREE.Color() }, uK: { value: 0 }, uT: { value: 0 } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec4 iA,iB;varying vec2 vU;varying float vK;varying vec3 vP;void main(){float u=position.y;vec3 a=iA.xyz,b=iB.xyz,p=mix(a,b,u),x=normalize(b-a),v=cameraPosition-p;float d=length(v);v/=d;vec3 s=normalize(cross(x,v));p+=s*position.x*mix(iA.w,iB.w,u);vU=vec2(position.x,u);vP=p;vK=(1.-smoothstep(.90,.995,abs(dot(x,v))))*smoothstep(6.,38.,d);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform vec3 uC;uniform float uK,uT;varying vec2 vU;varying float vK;varying vec3 vP;void main(){float e=1.-vU.x*vU.x;e*=e;float po=.84+.16*sin(vP.y*.55+vP.x*.31-uT*.23)*sin(vP.z*.27-vP.y*.19+uT*.17);float k=uK*vK*e*po*mix(1.,.24,sqrt(vU.y))*smoothstep(0.,.03,vU.y)*smoothstep(.2,15.,vP.y);gl_FragColor=vec4(uC*k,1.);}` }));
    this.m.frustumCulled = false; this.m.renderOrder = 7; s.add(this.m);
  }
  /* de noche nacen en los focos del techo; con sol, entran por la abertura siguiendo la dirección de la luz */
  pon(hora, sol, anillo) {
    const A4 = this.a.array, B4 = this.b.array; let n = 0; const mete = (a, b, wa, wb) => { if (n >= this.N) return; A4.set([...a, wa], n * 4); B4.set([...b, wb], n * 4); n++; }, R = anillo(9.6);
    if (hora === 'noche') { for (let i = 0; i < 18; i++) { const [x, z] = R.en((i + .5) / 18 * R.len), f = .34 + .22 * ((i * 7) % 5) / 4; mete([x, 33.4, z], [x * f * .8 + 9 * sin(i * 2.4), 0, z * f * .7 + 6 * cos(i * 1.7)], .45, 4.2 + (i % 3) * 1.6); } this.u.uC.value.set('#cfe0ff'); this.k = .85; }
    else { const t = hora === 'tarde', [dx, dy, dz] = [sol.x / sol.y, 1, sol.z / sol.y]; let k = 0; for (let i = 0; i < 64 && n < 12; i++) { const [x, z] = R.en((i + .5) / 64 * R.len); if (x * dx + z * dz < hypot(x, z) * hypot(dx, dz) * .55 || (i * 5) % 3 === 1) continue; const h = 34.2; mete([x, h, z], [x - dx * h, h * (1 - dy), z - dz * h], 1.6 + (k % 3), 2.4 + (k % 3) * 1.3); k++; } this.u.uC.value.set(t ? '#ffb46a' : '#fff2d8'); this.k = t ? .9 : .42; }
    this.g.instanceCount = n; this.a.needsUpdate = this.b.needsUpdate = true;
  }
}

/* ---------- materiales físicos ---------- */
/* mapa de normales a partir de una altura h(x,y) entre 0 y 1 */
export function relieve(W, H, h, f = 2) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), I = g.createImageData(W, H), v = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) v[y * W + x] = h(x, y); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = (v[y * W + (x + 1) % W] - v[y * W + (x + W - 1) % W]) * f, b = (v[min(H - 1, y + 1) * W + x] - v[max(0, y - 1) * W + x]) * f, l = hypot(a, b, 1); I.data.set([128 - a / l * 127, 128 + b / l * 127, 128 + 127 / l, 255], (y * W + x) * 4); } g.putImageData(I, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
export const metal = (c, o = {}) => fisico(new THREE.MeshStandardMaterial({ color: c, roughness: .32, metalness: .55, envMapIntensity: .9, ...o })), plastico = (c, o = {}) => fisico(new THREE.MeshStandardMaterial({ color: c, roughness: .42, metalness: 0, envMapIntensity: .7, ...o }));
