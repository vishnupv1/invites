// @ts-nocheck -- Direct port of the original Santa's cabin Three.js walk.
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { createWalkRenderer, releaseWalkRenderer, showWalkStill } from "../lib/walk-gl";
import comforterFace from "../../public/fonts/comforter.typeface.json";

export type CabinStop = {
  at: number;
  pos: [number, number, number];
  look: [number, number, number];
  stop?: [string, string, string?];
};

export type CabinEls = {
  scroller: HTMLElement;
  walk: HTMLElement;
  canvas: HTMLCanvasElement;
  cap: HTMLElement;
  bar: HTMLElement;
};

export function cabinPath(greeting: string, wish: string, scroll = "Scroll", hint = "Tap Santa or a gift."): CabinStop[] {
  return [
    { at: 0, pos: [-7.5, 4.6, 27], look: [0, 4.3, 0], stop: [scroll, "", ""] },
    { at: 0.085, pos: [-0.6, 1.9, 15.5], look: [4.2, 0.9, 7.4] },
    { at: 0.11, pos: [-0.2, 1.75, 13.8], look: [4, 0.9, 7.4] },
    { at: 0.165, pos: [0, 1.6, 7.6], look: [0, 2.5, 0] },
    { at: 0.215, pos: [0, 1.68, 3.2], look: [0, 1.8, -6] },
    { at: 0.27, pos: [0, 1.65, -1.1], look: [0, 2.1, -9] },
    { at: 0.345, pos: [-0.2, 1.6, -3.7], look: [-5, 1.15, -5] },
    { at: 0.375, pos: [-0.5, 1.6, -4], look: [-5, 1.15, -5.1] },
    { at: 0.455, pos: [-0.4, 1.5, -4.2], look: [3.9, 0.65, -6.2] },
    { at: 0.485, pos: [-0.1, 1.45, -4.4], look: [3.9, 0.6, -6.2] },
    { at: 0.565, pos: [0.9, 1.6, -6], look: [1.6, 1.65, -10.9] },
    { at: 0.6, pos: [0.8, 1.6, -6.4], look: [1.55, 1.65, -10.9] },
    { at: 0.68, pos: [-1.3, 1.65, -8.6], look: [-4.3, 0.85, -10.3] },
    { at: 0.71, pos: [-1.4, 1.6, -8.9], look: [-4.3, 0.85, -10.35] },
    { at: 0.8, pos: [-2, 1.6, -12.2], look: [-3, 2.8, -19.8] },
    { at: 0.83, pos: [-2, 1.6, -12.4], look: [-2.9, 2.8, -19.8] },
    { at: 0.93, pos: [-2.95, 1.85, -12.3], look: [1.7, 1.85, -16.4], stop: [greeting, wish, hint] },
    { at: 1, pos: [-2.6, 1.8, -12.5], look: [1.7, 1.75, -16.3] },
  ];
}

export function mountCabin(els: CabinEls, path: CabinStop[], quiet: boolean, talk?: { santaHo?: string; santaWish?: string; failTitle?: string; failBody?: string }) {

/* ---------- The walk: edit text, timing and camera here ----------
   at   = how far down the page (0 to 1)
   pos  = where the camera stands, look = the point it faces
   stop = the words shown there (entries without one are just turns in the path) */
const PATH = path;

const canvas = els.canvas;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const renderer=createWalkRenderer(canvas);
if(!renderer){ const end=[...PATH].reverse().find(step=>step.stop)?.stop; showWalkStill(els,end?.[0]||talk?.failTitle||'Santa’s cabin',end?.[1]||talk?.failBody||'This walk could not start. Quit Chrome completely, open it again, then reload this page.'); }
else{
const T=THREE, scene=new T.Scene(), cam=new T.PerspectiveCamera(50,1,.05,300);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.08;
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate=false;
scene.fog=new T.Fog('#4f86a6',45,230);

/* ---------- Helpers ---------- */
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647, rr=(a,b)=>a+(b-a)*rnd(), pick=a=>a[Math.floor(rnd()*a.length)];
const mat=(color,rough=.75,o={})=>new T.MeshStandardMaterial({color,roughness:rough,envMapIntensity:.45,...o});
const glow=(color,k=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(k)});
const add=(geo,m,x=0,y=0,z=0,to=scene)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;to.add(o);return o};
const box=(w,h,d,m,x,y,z,to)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,to);
const cyl=(a,b,h,m,x,y,z,to,n=28)=>add(new T.CylinderGeometry(a,b,h,n),m,x,y,z,to);
const ball=(r,m,x,y,z,to)=>add(new T.SphereGeometry(r,28,20),m,x,y,z,to);
const group=(x=0,y=0,z=0,ry=0,to=scene)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;to.add(g);return g};
const soft=(w,h,d,r,m,x,y,z,to)=>{ // box with rounded edges
  const s=new T.Shape(),a=w/2-r,b=h/2-r,c=Math.min(a,b,r);
  s.moveTo(-a+c,-b);s.lineTo(a-c,-b);s.quadraticCurveTo(a,-b,a,-b+c);s.lineTo(a,b-c);s.quadraticCurveTo(a,b,a-c,b);s.lineTo(-a+c,b);s.quadraticCurveTo(-a,b,-a,b-c);s.lineTo(-a,-b+c);s.quadraticCurveTo(-a,-b,-a+c,-b);
  const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelSize:r,bevelThickness:r,bevelSegments:4,curveSegments:5});g.translate(0,0,-d/2+r);
  return add(g,m,x,y,z,to)};
const paint=(w,h,fn,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
const shift=(hex,l)=>'#'+new T.Color(hex).offsetHSL(0,0,l).getHexString();
const wall=(w,h,holes,depth,m,g)=>{ // holes: [x,y,w,h,arched]
  const s=new T.Shape([[0,0],[w,0],[w,h],[0,h]].map(p=>new T.Vector2(...p)));
  for(const [x,y,a,b,arch] of holes){const p=new T.Path();p.moveTo(x,y);p.lineTo(x+a,y);p.lineTo(x+a,y+b);if(arch)p.absarc(x+a/2,y+b,a/2,0,Math.PI,false);else p.lineTo(x,y+b);p.lineTo(x,y);s.holes.push(p)}
  return add(new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:24}),m,0,0,0,g)};

/* ---------- Materials ---------- */
const planks=(base,n,line)=>paint(1024,1024,(c,w,h)=>{const s=w/n;for(let i=0;i<n;i++){c.fillStyle=shift(base,rr(-.04,.04));c.fillRect(i*s,0,s,h);c.globalAlpha=.12;for(let k=0;k<14;k++){c.fillStyle=k%2?'#3a1c0c':'#ffd9a8';c.fillRect(i*s+rr(0,s-4),0,rr(1,4),h)}c.globalAlpha=.35;for(let k=0;k<2;k++){c.fillStyle='#5a2f16';c.beginPath();c.ellipse(i*s+rr(20,s-20),rr(0,h),7,14,0,0,7);c.fill()}c.globalAlpha=1;c.fillStyle=line;c.fillRect(i*s,0,5,h)}});
const pine=planks('#c58a54',6,'#7a4a28'),logT=planks('#8a5230',7,'#3f2212'),floorT=planks('#8d5a37',7,'#4a2a18');
const tex=(t,x,y,r=0)=>{const u=t.clone();u.repeat.set(x,y);u.rotation=r;u.needsUpdate=true;return u};
const stoneT=paint(512,512,(c,w,h)=>{c.fillStyle='#5d5560';c.fillRect(0,0,w,h);for(let r=0;r<8;r++){let x=-rr(0,50);while(x<w){const l=rr(60,130);c.fillStyle=shift('#a2969a',rr(-.12,.08));c.beginPath();c.roundRect(x+3,r*64+3,l-6,58,16);c.fill();x+=l}}});
const M={
  snow:mat('#eaf2ff',.85), snow2:mat('#ffffff',.7), log:mat('#fff',.85,{map:tex(logT,.35,.35)}), pine:mat('#fff',.75,{map:pine}), floor:mat('#fff',.5,{map:tex(floorT,2.2,2.5)}), beam:mat('#6b3f24',.7), oak:mat('#b27b4a',.6), dark:mat('#3c2219',.55),
  stone:mat('#fff',.95,{map:tex(stoneT,.45,.45)}), slab:mat('#8f8790',.8), blue:mat('#5f93ab',.6), cream:mat('#fbeedb',.9), white:mat('#fffaf2',.35), red:mat('#b81526',.8), deep:mat('#8e1524',.85), green:mat('#1f6b4a',.8), needle:mat('#23714f',.85,{side:T.DoubleSide}), needle2:mat('#1c4f52',.95,{side:T.DoubleSide}),
  gold:mat('#e8b04a',.25,{metalness:.85,envMapIntensity:1.6}), black:mat('#17131a',.3), iron:mat('#2b2630',.5,{metalness:.5}), skin:mat('#f2b594',.6), fur:mat('#fdf8f0',1), ginger:mat('#b06a34',.9), wool:mat('#e7dccb',1), cat:mat('#e08a3a',.95), deer:mat('#9a6238',.9), pot:mat('#d8694f',.8),
  bulb:glow('#ffd9a0',2.4), glass:new T.MeshStandardMaterial({color:'#ffe6cf',transparent:true,opacity:.08,roughness:.05,depthWrite:false}), shade:new T.MeshStandardMaterial({color:'#ffe2b8',emissive:'#ffb765',emissiveIntensity:1.1,side:T.DoubleSide,roughness:1})
};
const haloTex=paint(128,128,(c)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,220,170,1)');g.addColorStop(.25,'rgba(255,180,110,.4)');g.addColorStop(1,'rgba(255,150,90,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
const halo=(s,x,y,z,to=scene,o=.6)=>{const p=new T.Sprite(new T.SpriteMaterial({map:haloTex,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:o,fog:false}));p.scale.setScalar(s);p.position.set(x,y,z);to.add(p);return p};
const blobTex=paint(128,128,c=>{const g=c.createRadialGradient(64,64,10,64,64,64);g.addColorStop(0,'rgba(25,8,14,.75)');g.addColorStop(1,'rgba(25,8,14,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
const blobMat=new T.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false});
let blobN=0;
const ground=(x,z,w,d,ry=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),blobMat);m.rotation.set(-Math.PI/2,0,ry);m.position.set(x,.026+.0004*blobN++,z);m.renderOrder=1;scene.add(m)};
const tube=(pts,r,m,to=scene,n=40)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,10),m,0,0,0,to);

/* ---------- Night sky, moonlight ---------- */
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const skyTex=paint(2048,1024,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h*.54);[[0,'#081434'],[.5,'#12315f'],[.82,'#2c6690'],[1,'#7db4c4']].forEach(s=>g.addColorStop(...s));c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff';for(let i=0;i<900;i++){const y=rr(0,h*.42);c.globalAlpha=rr(.25,1)*(1-y/h*1.9);c.beginPath();c.arc(rr(0,w),y,rr(.5,1.7),0,7);c.fill()}c.globalAlpha=1});
scene.add(new T.Mesh(new T.SphereGeometry(140,32,24),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,toneMapped:false})));
{const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(20,16,12),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide})));for(const [x,y,z] of [[6,7,4],[-7,5,-5],[0,9,-2]]){const b=new T.Mesh(new T.BoxGeometry(4,.6,4),glow('#ffd2a0',5));b.position.set(x,y,z);e.add(b)}scene.environment=new T.PMREMGenerator(renderer).fromScene(e,.04).texture}
const moonAt=new T.Vector3(-40,46,-90);{const m=new T.Mesh(new T.CircleGeometry(5,48),new T.MeshBasicMaterial({color:'#fff6df',fog:false,toneMapped:false}));m.position.copy(moonAt);m.lookAt(0,2,20);scene.add(m);const h=halo(38,...moonAt.toArray(),scene,.3);h.material.color.set('#bfe0ff')}
const aurora=[];{const t=paint(1024,256,(c,w,h)=>{for(let x=0;x<w;x+=2){const k=.5+.3*Math.sin(x*.0184)+.2*Math.sin(x*.061+1),g=c.createLinearGradient(0,0,0,h);const a=(.25+.75*k)*Math.min(1,x/120,(w-x)/120);g.addColorStop(0,'rgba(190,90,220,0)');g.addColorStop(.35,`rgba(150,90,225,${a*.3})`);g.addColorStop(.75,`rgba(60,235,120,${a*.85})`);g.addColorStop(1,'rgba(90,255,190,0)');c.fillStyle=g;c.fillRect(x,h*(.12*(1-k)),2,h*(.88+.0*k))}});
 for(const [r,y,ht,a0,a1,o] of [[112,46,34,2.35,4.1,.42],[106,60,30,2.7,3.75,.26],[118,42,26,-.6,.9,.3]]){const g=new T.CylinderGeometry(r,r*.98,ht,90,1,true,a0,a1-a0),q=g.attributes.position;for(let i=0;i<q.count;i++){const a=Math.atan2(q.getX(i),q.getZ(i)),w=Math.sin(a*9)*5+Math.sin(a*21)*2;q.setY(i,q.getY(i)+w);const s=1+Math.sin(a*14)*.03;q.setX(i,q.getX(i)*s);q.setZ(i,q.getZ(i)*s)}
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:t,transparent:true,opacity:o,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,fog:false,toneMapped:false}));m.position.y=y;m.userData=o;scene.add(m);aurora.push(m)}}
scene.add(new T.HemisphereLight('#b9d6ff','#8a7a86',.62));
const sun=new T.DirectionalLight('#c4dcff',1.9);sun.position.set(-17,19,20);sun.target.position.set(0,0,2);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-24,right:24,top:20,bottom:-20,near:1,far:80});sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
const lamp=(x,y,z,k,dist=9,c='#ffb36b')=>{const l=new T.PointLight(c,k,dist,1.7);l.position.set(x,y,z);scene.add(l);return l};
const spot=(x,y,z,tx,ty,tz,k,ang=.9)=>{const l=new T.SpotLight('#ffcf9c',k,18,ang,.8,1.5);l.position.set(x,y,z);l.target.position.set(tx,ty,tz);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0008;l.shadow.normalBias=.03;l.shadow.camera.near=.3;scene.add(l,l.target);return l};

/* ---------- Snow, lake, mountains, forest ---------- */
const G=-.5, LAKE=[-21,-1,9.5];
const land=(x,z)=>{const side=smooth(8.5,20,Math.abs(x)),back=smooth(-23,-34,z),k=Math.max(side,back)*smooth(LAKE[2],LAKE[2]+7,Math.hypot(x-LAKE[0],(z-LAKE[1])*1.3));return G+k*(1.3+1.1*Math.sin(x*.21+z*.13)+.8*Math.sin(z*.27-x*.08)+Math.max(0,Math.hypot(x,z)-34)*.09)+.035*Math.sin(x*1.3+z*.7)*Math.sin(z*1.1)};
{const g=new T.PlaneGeometry(170,170,170,170);g.rotateX(-Math.PI/2);const q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i);q.setY(i,Math.abs(x)<6.2&&z<-.5&&z>-19.6?G-.1:land(x,z))}g.computeVertexNormals();add(g,M.snow).castShadow=false;
 const l=add(new T.CircleGeometry(LAKE[2]*.96,60),mat('#6fb2cc',.12,{metalness:.35,envMapIntensity:1.3}),LAKE[0],G+.05,LAKE[1]);l.rotation.x=-Math.PI/2;l.scale.y=.77;l.castShadow=false;
 // mountains: jagged ridges, snow above, rock below
 const ridge=(r,a0,a1,n,hh,c1,c2)=>{const P=[],C=[],A=new T.Color(c1),B=new T.Color(c2),rows=7,pt=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,H=hh*(.45+.35*Math.abs(Math.sin(i*.43))+.3*rnd());pt.push(Array.from({length:rows+1},(_,j)=>{const t=j/rows,jr=j&&j<rows?rr(-3,3):0;return[Math.sin(a+jr*.004)*(r-(1-t)*16+jr*.6),H*Math.pow(t,1.25)+(j&&j<rows?rr(-1,1):0)-2,Math.cos(a+jr*.004)*(r-(1-t)*16+jr*.6),t]}))}
  const tri=(...v)=>{const t=(v[0][3]+v[1][3]+v[2][3])/3,c=t>.42+rr(-.16,.16)?A:B;v.forEach(p=>{P.push(p[0],p[1],p[2]);C.push(c.r,c.g,c.b)})};for(let i=0;i<n;i++)for(let j=0;j<rows;j++){tri(pt[i][j],pt[i+1][j],pt[i][j+1]);tri(pt[i+1][j],pt[i+1][j+1],pt[i][j+1])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,side:T.DoubleSide,envMapIntensity:.5}));scene.add(m)};
 ridge(104,1.5,4.8,64,44,'#7fa4cb','#355880');ridge(84,1.2,5.1,60,22,'#a5c3e2','#2f5478');ridge(98,-1.6,1.6,50,30,'#7fa4cb','#355880');
}
const frond=(r,h,n=30)=>{const g=new T.ConeGeometry(r,h,n,1,true),q=g.attributes.position;for(let i=0;i<q.count;i++)if(q.getY(i)<0){const k=i%(n+1)%2;q.setX(i,q.getX(i)*(k?1:.82));q.setZ(i,q.getZ(i)*(k?1:.82));q.setY(i,q.getY(i)-(k?h*.12:0))}g.computeVertexNormals();return g};
{const spots=[];let guard=0;while(spots.length<190&&guard++<4000){const x=rr(-62,62),z=rr(-62,30),d=Math.hypot(x-LAKE[0],(z-LAKE[1])*1.2);if((Math.abs(x)<10.5&&z>-26)||d<LAKE[2]+1.5||(z>6&&Math.abs(x)<17)||(x<-3&&x>-15&&z>-3)||spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<2.4))continue;spots.push([x,z,rr(.75,1.6)])}
 [[10.5,1,1.25],[12.8,5.5,1],[-10.8,-7,1.2],[11.5,-6,1.5],[-12.5,-14,1.5],[14.5,9.5,.9]].forEach(s=>spots.push(s));
 const m=new T.Matrix4(),e=new T.Euler(),qn=new T.Quaternion();[[1.75,2.1,1.6],[1.4,1.9,2.75],[1.02,1.7,3.8],[.62,1.4,4.75]].forEach(([r,h,y],t)=>{const a=new T.InstancedMesh(frond(r,h,22),M.needle2,spots.length),b=new T.InstancedMesh(frond(r*.8,h*.74,22),M.snow2,spots.length);spots.forEach(([x,z,s],i)=>{qn.setFromEuler(e.set(0,i+t,0));const p=new T.Vector3(x,land(x,z)+y*s,z),k=new T.Vector3(s,s,s);a.setMatrixAt(i,m.compose(p,qn,k));p.y+=h*.15*s;b.setMatrixAt(i,m.compose(p,qn,k))});for(const o of [a,b]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;scene.add(o)}});
 const tr=new T.InstancedMesh(new T.CylinderGeometry(.16,.22,1.4,8),M.dark,spots.length);spots.forEach(([x,z,s],i)=>tr.setMatrixAt(i,m.compose(new T.Vector3(x,land(x,z)+.4*s,z),qn,new T.Vector3(s,s,s))));tr.frustumCulled=false;scene.add(tr)}
// footprints to the door, and lanterns beside them
{const f=mat('#a9c0e4',1),g=new T.CircleGeometry(.13,14);for(let i=0;i<26;i++){const z=22-i*.72,x=Math.sin(z*.22)*1.1*smooth(3,12,z)+(i%2?.17:-.17),o=add(g,f,x,G+.045,z);o.rotation.x=-Math.PI/2;o.scale.y=1.7;o.castShadow=false}
 for(const [x,z] of [[-1.9,5.2],[1.9,5.2],[-2.3,9.6],[2.5,9.6]]){const l=group(x,G,z);ball(.42,M.snow2,0,.02,0,l).scale.y=.45;box(.22,.32,.22,M.bulb,0,.4,0,l).castShadow=false;box(.3,.05,.3,M.iron,0,.22,0,l);const r=add(new T.ConeGeometry(.24,.18,4),M.iron,0,.65,0,l);r.rotation.y=Math.PI/4;halo(1.9,0,.42,0,l,.6)}lamp(0,.6,7.5,10,8,'#ffb060')}

/* ---------- Snowman, sleigh, reindeer ---------- */
{const s=group(-4.1,G,5.6,.5);ball(.62,M.snow2,0,.5,0,s);ball(.45,M.snow2,0,1.3,0,s);ball(.32,M.snow2,0,1.92,0,s);const n=add(new T.ConeGeometry(.055,.36,12),mat('#ef7a2a',.8),0,1.92,.45,s);n.rotation.x=Math.PI/2;for(const k of [-1,1]){ball(.035,M.black,k*.11,2.02,.285,s);tube([[k*.38,1.4,0],[k*.75,1.65,.05],[k*1.02,1.95,.05]],.025,M.dark,s,12)}for(let i=0;i<5;i++)ball(.022,M.black,-.12+i*.06,1.8-Math.sin(i/4*Math.PI)*.04,.3,s);for(let i=0;i<3;i++)ball(.04,M.black,0,1.12+i*.17,.41+(i==1?.035:-.01),s);
 add(new T.TorusGeometry(.33,.085,12,30),M.red,0,1.64,0,s).rotation.x=Math.PI/2;const t=soft(.17,.55,.07,.03,M.red,.18,1.34,.42,s);t.rotation.z=.12;cyl(.34,.34,.04,M.black,0,2.17,0,s);cyl(.22,.22,.36,M.black,0,2.36,0,s);cyl(.225,.225,.07,M.red,0,2.23,0,s)}
{const g=group(5.9,G,7.6,.12);// nose of the sleigh points along -x, towards the path
 const s=new T.Shape();s.moveTo(-1.35,.55);s.bezierCurveTo(-1.75,.6,-1.95,1.05,-1.6,1.3);s.bezierCurveTo(-1.5,1.05,-1.2,1.0,-.75,.98);s.bezierCurveTo(-.2,.95,.1,.95,.4,1.15);s.bezierCurveTo(.7,1.4,.85,1.85,1.3,1.85);s.bezierCurveTo(1.6,1.8,1.35,1.3,1.25,.95);s.bezierCurveTo(1.2,.7,1.1,.5,.8,.48);s.lineTo(-1.35,.55);
 for(const z of [-.62,.54]){add(new T.ExtrudeGeometry(s,{depth:.08,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),M.red,0,0,z,g);const f=z>0?.68:-.7;tube([[-1.35,.6,f],[-.8,.68,f],[0,.68,f],[.6,.8,f],[1.05,1.25,f]],.018,M.gold,g);tube([[-1.5,.62,f*.85],[-2.05,.4,f*.85],[-2.1,.12,f*.85],[-1.6,.05,f*.85],[0,.05,f*.85],[1.4,.05,f*.85]],.035,M.gold,g,60);for(const x of [-.9,0,.8])cyl(.025,.025,.5,M.gold,x,.3,f*.85,g)}
 box(2.2,.06,1.1,M.deep,-.15,.56,0,g);box(.08,.9,1.1,M.deep,1.12,1.15,0,g).rotation.z=-.2;soft(.6,.28,1.05,.08,M.cream,.75,.85,0,g);box(.06,.5,1.1,M.red,-1.4,.82,0,g).rotation.z=.3;
 ball(.48,M.deep,-.3,1.05,0,g).scale.set(1,1.1,.95);tube([[-.42,1.5,-.05],[-.3,1.56,.08],[-.18,1.5,-.05]],.06,M.gold,g);for(const [x,z,c] of [[-.85,.2,M.green],[-.82,-.25,M.gold]])box(.32,.34,.32,c,x,.78,z,g);
 for(const [x,z,rud] of [[-3.5,.5,1],[-3.7,-.75,0]]){const d=group(x,0,z,0,g);const b=ball(.36,M.deer,0,1.02,0,d);b.scale.set(1.6,1,.9);for(const a of [-.38,.38])for(const c of [-.17,.17]){cyl(.075,.045,.85,M.deer,a,.45,c,d);cyl(.05,.055,.1,M.black,a,.06,c,d)}
  const n=cyl(.13,.2,.65,M.deer,-.6,1.45,0,d);n.rotation.z=.5;const h=ball(.19,M.deer,-.82,1.82,0,d);h.scale.set(1.35,.95,.9);ball(.12,M.wool,-1.03,1.76,0,d);ball(.055,rud?glow('#ff2a2a',1.8):M.black,-1.15,1.8,0,d);if(rud)halo(.7,-1.2,1.8,0,d,.55).material.color.set('#ff5a4a');
  add(new T.TorusGeometry(.19,.06,10,24),M.red,-.62,1.5,0,d).rotation.set(Math.PI/2,-.5,0);ball(.05,M.gold,-.8,1.4,0,d);ball(.1,M.wool,.6,1.15,0,d);
  for(const k of [-1,1]){ball(.028,M.black,-.94,1.88,k*.13,d);const e=ball(.08,M.deer,-.7,1.95,k*.2,d);e.scale.set(.6,.5,1.3);tube([[-.74,1.96,k*.08],[-.66,2.25,k*.25],[-.72,2.5,k*.32],[-.86,2.68,k*.28]],.024,M.oak,d,16);tube([[-.67,2.25,k*.25],[-.86,2.4,k*.36]],.02,M.oak,d,8);tube([[-.7,2.45,k*.32],[-.56,2.62,k*.4]],.02,M.oak,d,8)}
  tube([[-.55,1.25,.0],[.4,1.25,0],[1.7,.9,z>0?-.1:.15]],.014,M.gold,d,20)}
}

/* ---------- Cabin: an A-frame ---------- */
const HW=6.5,TOP=11,D=20,TILT=Math.atan(HW/TOP),LEN=Math.hypot(HW,TOP);
{const tri=(s,b,t,x=0)=>{s.moveTo(-b,x);s.lineTo(b,x);s.lineTo(0,t);s.lineTo(-b,x)};
 const gable=(z,door,m,d)=>{const s=new T.Shape();tri(s,HW,TOP);const hole=pts=>{const p=new T.Path();pts.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.lineTo(...pts[0]);s.holes.push(p)};hole([[-3.4,3.35],[3.4,3.35],[0,9.1]]);if(door){hole([[-.85,0],[.85,0],[.85,2.4],[-.85,2.4]]);for(const k of [-1,1])hole([[k*1.5,.75],[k*3.9,.75],[k*3.9,2.5],[k*1.5,2.5]])}
  return add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m,0,0,z)};
 const inner=mat('#fff',.8,{map:tex(pine,.3,.3)});
 gable(-.2,1,M.log,.2);gable(-.26,1,inner,.05);gable(-D,0,M.log,.2);gable(-D+.21,0,inner,.05);
 const bars=z=>{for(const x of [-2.27,-1.13,0,1.13,2.27]){const h=(3.4-Math.abs(x))/3.4*5.75;box(.09,h,.14,M.beam,x,3.35+h/2,z)}for(const y of [3.35,5.1,6.8]){const w=2*3.4*(1-(y-3.35)/5.75);box(w,y<3.5?.16:.09,.16,M.beam,0,y,z)}for(const k of [-1,1]){const l=Math.hypot(3.4,5.75),b=box(.14,l,.18,M.beam,k*1.7,6.22,z);b.rotation.z=k*Math.atan(3.4/5.75)}
  const g=new T.Shape();g.moveTo(-3.4,3.35);g.lineTo(3.4,3.35);g.lineTo(0,9.1);add(new T.ShapeGeometry(g),M.glass,0,0,z).castShadow=false};bars(-.1);bars(-D+.1);
 for(const k of [-1,1]){for(const [x,w] of [[1.5,.1],[2.7,.06],[3.9,.1]])box(w,1.75,.14,M.beam,k*x,1.62,-.08);for(const y of [.75,1.62,2.5])box(2.5,.08,.14,M.beam,k*2.7,y,-.08);box(2.7,.1,.34,M.beam,k*2.7,.68,.12);box(2.6,.1,.3,M.snow2,k*2.7,.77,.13);
  box(.14,2.5,.24,M.beam,k*.92,1.25,-.02)}box(2,.16,.26,M.beam,0,2.48,-.02);
 // roof: planks inside, snow outside
 for(const k of [-1,1]){const r=group(k*HW/2,TOP/2,-D/2+.55);r.rotation.z=k*TILT;const len=D+2.7;
  box(.16,LEN+.5,len,mat('#fff',.75,{map:tex(pine,1,4,Math.PI/2)}),k*.09,.1,0,r);box(.12,LEN+.7,len+.1,M.dark,k*.23,.12,0,r);
  const sn=soft(len+.1,LEN-.5,.5,.2,M.snow2,k*.48,.5,0,r);sn.rotation.y=Math.PI/2;
  for(let i=0;i<17;i++){const b=ball(rr(.3,.5),M.snow2,k*.45,-LEN/2+.85+rr(-.12,.1),-len/2+.7+i*(len-1.4)/16,r);b.scale.set(.55,.7,1.7)}
  box(.34,LEN+.7,.12,M.beam,k*.1,.12,len/2,r);
  for(let i=0;i<13;i++){const c=add(new T.ConeGeometry(.045,rr(.25,.6),8),mat('#cfeaff',.1,{transparent:true,opacity:.75}),0,0,0,r);c.position.set(-k*.12,-LEN/2+1+i*.95,len/2+.02);c.rotation.z=Math.PI-k*TILT;c.position.y-=.15}}
 for(let i=0;i<5;i++){const z=-1.6-i*4.2;for(const k of [-1,1]){const b=box(.2,LEN,.24,M.beam,k*(HW/2-.12),TOP/2-.08,z);b.rotation.z=k*TILT}const y=6.4;box(2*HW*(1-y/TOP),.24,.2,M.beam,0,y,z)}
 const fl=new T.Mesh(new T.PlaneGeometry(HW*2,D),M.floor);fl.rotation.x=-Math.PI/2;fl.position.set(0,.01,-D/2);fl.receiveShadow=true;scene.add(fl);box(HW*2,.5,D,M.dark,0,-.26,-D/2);
 // porch
 box(10.4,.14,2.6,M.log,0,-.07,1.3);box(10.4,.36,.1,M.beam,0,-.25,2.55);box(2.6,.17,.45,M.beam,0,-.2,2.85);box(2.6,.17,.45,M.beam,0,-.37,3.25);
 for(const k of [-1,1]){for(const x of [1.55,3.2,4.9])box(.12,1,.12,M.beam,k*x,.5,2.45);box(3.45,.1,.14,M.beam,k*3.22,1,2.45);box(3.45,.09,.2,M.snow2,k*3.22,1.08,2.45);for(let i=0;i<11;i++)box(.05,.8,.05,M.beam,k*(1.8+i*.3),.55,2.45);
  const L=group(k*1.2,2.05,.18);box(.18,.3,.18,M.bulb,0,0,0,L).castShadow=false;box(.24,.04,.24,M.iron,0,.17,0,L);box(.24,.04,.24,M.iron,0,-.17,0,L);halo(1.6,0,0,.12,L,.6);
  const p=group(k*2.0,0,1.9);cyl(.24,.18,.36,M.red,0,.18,0,p);for(const [r,h,y] of [[.42,.7,.65],[.32,.6,1.0],[.2,.5,1.35]]){add(frond(r,h,18),M.needle,0,y,0,p);add(frond(r*.75,h*.6,18),M.snow2,0,y+.1,0,p)}}
 // skis and firewood on the porch
 for(const [x,m] of [[3.95,M.red],[4.12,M.red]]){const s=soft(.1,2,.03,.012,m,x,1.02,.12);s.rotation.x=-.06}
 for(let r=0;r<4;r++)for(let i=0;i<6-r;i++){const l=cyl(.12,.12,.55,M.oak,-4.75+i*.25+r*.125,.13+r*.215,.45,scene,12);l.rotation.x=Math.PI/2}
 const ch=box(1.5,3.4,1.1,M.stone,1.6,11.6,-11.6);box(1.8,.2,1.4,M.slab,1.6,13.3,-11.6);soft(1.8,.3,1.4,.12,M.snow2,1.6,13.5,-11.6)}
// chimney smoke
const smoke=[];{const t=paint(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(225,238,255,.8)');g.addColorStop(1,'rgba(225,238,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});for(let i=0;i<9;i++){const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false}));scene.add(s);smoke.push(s)}}
const puff=t=>smoke.forEach((s,i)=>{const k=(t*.07+i/9)%1;s.position.set(1.6+k*2.6+Math.sin(k*7+i)*.25,13.7+k*4.6,-11.6);s.scale.setScalar(.9+k*2.8);s.material.opacity=.42*Math.sin(Math.PI*Math.sqrt(k))});puff(0);
const doors=[(()=>{const h=group(-.83,0,-.1);box(1.66,2.36,.08,M.red,.83,1.19,0,h);for(const z of [.05,-.05]){for(let i=1;i<5;i++)box(.012,2.3,.01,M.deep,i*.332,1.19,z,h);for(const y of [.4,2])box(1.5,.12,.03,M.iron,.8,y,z,h);ball(.05,M.gold,1.5,1.05,z*2,h)}
 for(let i=0;i<34;i++){const a=i/34*6.283,b=ball(rr(.055,.085),i%2?M.green:M.needle,.83+Math.cos(a)*.3,1.6+Math.sin(a)*.3,.1,h);if(i%5==0)ball(.035,M.red,.83+Math.cos(a)*.3,1.6+Math.sin(a)*.3,.18,h)}for(const k of [-1,1]){const b=ball(.1,M.gold,.83+k*.1,1.28,.18,h);b.scale.set(1.1,.7,.5);b.rotation.z=k*.4}return{h,s:1}})()];
const bulbs=[];
const lights=(a,b,n,sag,cs,k=.42)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),pts=[];for(let i=0;i<=n;i++){const p=A.clone().lerp(B,i/n);p.y-=sag*4*(i/n)*(1-i/n);pts.push(p);ball(.04,glow(cs[i%cs.length],2.1),p.x,p.y-.05,p.z).castShadow=false;const h=halo(k,p.x,p.y-.05,p.z+.12,scene,.6);h.material.color.set(cs[i%cs.length]);bulbs.push(h)}add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),50,.007,5),M.black).castShadow=false};
const XM=['#ff5a4a','#ffd27a','#5fe08f','#7fc4ff'];
for(const k of [-1,1])lights([k*6.35,.35,2.02],[0,11.1,2.02],26,0,XM,.8);

/* ---------- Inside: entry ---------- */
const spruce=(x,y,z,ry,n,to)=>{for(let i=0;i<n;i++){const b=ball(rr(.06,.1),i%2?M.green:M.needle,x+(i/(n-1)-.5)*n*.09,y-Math.sin(i/(n-1)*Math.PI)*.08,z,to);b.scale.y=.8;if(i%4==1)ball(.035,M.red,b.position.x,b.position.y+.05,z+.08,to)}};
{const rug=paint(512,1024,(c,w,h)=>{c.fillStyle='#b01f2e';c.fillRect(0,0,w,h);c.fillStyle='#fbeedb';for(const y of [30,h-54])c.fillRect(0,y,w,24);const P=['0001000','0011100','0110110','1101011','0110110','0011100','0001000'];for(let r=0;r<5;r++)for(let q=0;q<2;q++)P.forEach((l,j)=>[...l].forEach((v,i)=>{if(+v)c.fillRect(40+q*240+i*28,110+r*170+j*18,26,16)}))});box(1.8,.025,3.4,mat('#fff',1,{map:rug}),0,.02,-2.2).castShadow=false;
 // bench, boots, coats on pegs
 const b=group(-3.6,0,-.75);soft(1.7,.08,.4,.03,M.oak,0,.46,0,b);for(const k of [-.7,.7])box(.08,.42,.34,M.oak,k,.21,0,b);for(const x of [-.4,-.18]){cyl(.075,.075,.28,M.dark,x,.17,0,b);ball(.085,M.dark,x,.07,.08,b).scale.set(.9,.7,1.6)}ground(-3.6,-.75,2.2,.9);
 for(const [x,m] of [[3.1,M.green],[3.55,M.red]]){const c=add(new T.CylinderGeometry(.1,.26,1,16),m,x,1.35,-.5);c.scale.z=.5;ball(.03,M.gold,x,1.88,-.42)}box(1.5,.1,.05,M.oak,3.3,1.92,-.32);
 // iron ring chandelier
 for(const z of [-5]){add(new T.TorusGeometry(.85,.04,10,48),M.iron,0,4.1,z).rotation.x=Math.PI/2;cyl(.012,.012,2.2,M.iron,0,5.2,z);for(let i=0;i<8;i++){const a=i*Math.PI/4;cyl(.03,.03,.18,M.cream,Math.cos(a)*.85,4.22,z+Math.sin(a)*.85);const f=ball(.035,M.bulb,Math.cos(a)*.85,4.36,z+Math.sin(a)*.85);f.scale.y=1.7;f.castShadow=false;halo(.7,Math.cos(a)*.85,4.36,z+Math.sin(a)*.85,scene,.5);if(i%2){const r=cyl(.01,.01,1.36,M.iron,Math.cos(a)*.43,4.6,z+Math.sin(a)*.43);r.lookAt(0,5.2,z);r.rotateX(Math.PI/2)}}}
 lamp(0,4,-4.8,26,13);}

/* ---------- Kitchen (left) ---------- */
{const g=group(-5,0,-5,Math.PI/2);ground(-4.9,-5,1.5,4.4);soft(3.8,.84,.62,.02,M.blue,0,.47,0,g);soft(3.96,.07,.72,.02,M.oak,0,.92,.02,g);for(let i=0;i<5;i++){const x=-1.52+i*.76;if(i==3){box(.7,.7,.02,M.iron,x,.48,.32,g);box(.5,.36,.02,glow('#ff9a3a',1.1),x,.44,.335,g).castShadow=false;box(.56,.03,.05,M.gold,x,.72,.35,g);for(const k of [-.2,0,.2])ball(.028,M.gold,x+k,.79,.34,g)}else{box(.66,.68,.025,mat('#6fa3ba',.6),x,.48,.315,g);ball(.028,M.gold,x+.24,.55,.345,g)}}
 // kettle on the hob
 cyl(.17,.2,.02,M.black,.76,.965,0,g);ball(.17,M.red,.76,1.09,0,g).scale.y=.8;tube([[.62,1.18,0],[.68,1.38,0],[.84,1.38,0],[.9,1.18,0]],.018,M.black,g,16);const sp=cyl(.02,.04,.2,M.red,.95,1.14,0,g);sp.rotation.z=-.8;
 // gingerbread house
 const h=group(-.35,.955,.05,.25,g);box(.74,.03,.6,M.white,0,.01,0,h);box(.46,.3,.36,M.ginger,0,.17,0,h);const gs=new T.Shape();gs.moveTo(-.23,0);gs.lineTo(.23,0);gs.lineTo(0,.24);add(new T.ExtrudeGeometry(gs,{depth:.36,bevelEnabled:false}),M.ginger,0,.32,-.18,h);for(const k of [-1,1]){const r=box(.38,.03,.46,M.ginger,k*.135,.455,0,h);r.rotation.z=-k*.8;const s=box(.39,.02,.47,M.white,k*.145,.475,0,h);s.rotation.z=-k*.8;for(let i=0;i<4;i++)ball(.022,[M.red,M.green,M.gold,M.blue][i],k*(.07+i*.045),.55-i*.047,.2,h);box(.09,.09,.01,glow('#ffcf6a',1.2),k*.13,.2,.185,h).castShadow=false;ball(.05,M.green,k*.3,.06,.15,h)}box(.1,.17,.012,M.white,0,.115,.186,h);box(.08,.15,.014,M.dark,0,.105,.188,h);ball(.03,M.red,0,.42,.185,h);
 // cookies, mugs of cocoa
 cyl(.2,.15,.02,M.white,-1.05,.97,.08,g);for(let i=0;i<7;i++){const a=i*.9;cyl(.055,.055,.02,M.ginger,-1.05+Math.cos(a)*.11*(i>0),.99+(i>4?.02:0),.08+Math.sin(a)*.11*(i>0),g);ball(.014,M.red,-1.05+Math.cos(a)*.11*(i>0),1.005+(i>4?.02:0),.08+Math.sin(a)*.11*(i>0),g)}
 for(const [x,m] of [[-1.5,M.red],[-1.72,M.green]]){cyl(.06,.052,.12,m,x,1.015,.1,g);add(new T.TorusGeometry(.035,.011,8,16),m,x+.07,1.02,.1,g);for(let i=0;i<4;i++)box(.028,.025,.028,M.white,x+rr(-.025,.025),1.08,.1+rr(-.025,.025),g).rotation.y=i}
 // shelf with jars, pans
 soft(3.4,.05,.26,.02,M.oak,0,1.72,-.12,g);for(let i=0;i<9;i++){const x=-1.5+i*.37;if(i%3==2){cyl(.09,.07,.13,M.white,x,1.81,-.12,g);const p=ball(.1,M.green,x,1.93,-.12,g);p.scale.y=.8}else{cyl(.07,.07,.2,[M.cream,M.pot,M.blue,M.ginger][i%4],x,1.845,-.12,g);cyl(.074,.074,.03,M.oak,x,1.96,-.12,g)}}spruce(0,1.68,.02,0,36,g);
 lamp(-3.7,1.9,-5,8,6);for(const z of [-4.2,-5.8]){cyl(.008,.008,2.2,M.black,-4,3.3,z);add(new T.CylinderGeometry(.07,.24,.2,28,1,true),M.green,-4,2.2,z).castShadow=false;M.green.side=T.DoubleSide;ball(.07,M.bulb,-4,2.13,z).castShadow=false;halo(1.2,-4,2.1,z,scene,.45)}}

/* ---------- Rocking chair and cat (right) ---------- */
let cat;
{const rt=paint(512,512,(c,w)=>{[['#fbeedb',256],['#1f6b4a',236],['#fbeedb',196],['#c4202f',176],['#fbeedb',128],['#5f93ab',108],['#fbeedb',62],['#c4202f',42]].forEach(([k,r])=>{c.fillStyle=k;c.beginPath();c.arc(256,256,r,0,7);c.fill()})});const r=cyl(1.75,1.75,.025,mat('#fff',1,{map:rt}),3.4,.022,-6,scene,60);r.castShadow=false;
 const c=group(4.1,0,-6.2,-1.05);ground(4.1,-6.2,1.5,1.5);for(const k of [-.32,.32]){tube([[k,.12,.62],[k,.03,.3],[k,.02,-.1],[k,.1,-.55],[k,.2,-.75]],.028,M.beam,c);for(const z of [.26,-.24])cyl(.025,.025,.42,M.beam,k,.24,z,c);tube([[k,.45,-.26],[k,.9,-.36],[k,1.35,-.5]],.028,M.beam,c);soft(.07,.045,.62,.02,M.beam,k,.74,.02,c);cyl(.02,.02,.3,M.beam,k,.6,.26,c)}soft(.7,.06,.62,.025,M.beam,0,.45,0,c);for(let i=0;i<5;i++){const s=cyl(.014,.014,.85,M.beam,-.22+i*.11,.88,-.38,c);s.rotation.x=-.25}soft(.74,.18,.05,.02,M.beam,0,1.34,-.49,c);
 soft(.6,.1,.54,.045,M.green,0,.52,.02,c);const q=soft(.44,.42,.14,.06,M.red,0,.77,-.22,c);q.rotation.x=-.25;const th=soft(.5,.6,.05,.02,M.wool,.1,1.12,-.38,c);th.rotation.x=-.25;
 cat=group(2.75,.035,-5.35,-.5);const b=ball(.2,M.cat,0,.13,0,cat);b.scale.set(1.45,.72,1);const h=ball(.125,M.cat,.24,.15,.12,cat);for(const k of [-1,1]){const e=add(new T.ConeGeometry(.045,.09,10),M.cat,.24+k*.07,.27,.11,cat);e.rotation.z=-k*.25;tube([[.24+k*.03,.165,.238],[.24+k*.05,.152,.24],[.24+k*.07,.165,.225]],.006,M.black,cat,8)}ball(.016,M.pot,.24,.135,.248,cat);ball(.05,M.cream,.24,.115,.21,cat).scale.set(1.2,.6,.6);tube([[-.26,.08,.02],[-.28,.06,.2],[-.08,.06,.27],[.08,.06,.26]],.042,M.cat,cat,20);for(let i=0;i<3;i++){const s=add(new T.TorusGeometry(.145,.012,6,24,2.2),M.ginger,-.12+i*.1,.13,0,cat);s.rotation.set(0,Math.PI/2,.47);s.scale.set(1.3,1,1)}
 // knitting basket, side table, lamp
 cyl(.2,.15,.22,M.oak,2.9,.12,-7);for(const [x,z,m] of [[2.83,-6.95,M.red],[2.98,-7.02,M.blue],[2.9,-7.1,M.cream]])ball(.09,m,x,.27,z);for(const k of [-1,1]){const n=cyl(.008,.008,.42,M.oak,2.9+k*.06,.42,-7);n.rotation.z=k*.4}
 const t=group(4.55,0,-7.6);cyl(.3,.3,.04,M.oak,0,.58,0,t);for(let i=0;i<3;i++){const a=i*2.1,l=cyl(.02,.015,.6,M.oak,Math.cos(a)*.17,.29,Math.sin(a)*.17,t)}cyl(.06,.09,.2,M.white,0,.7,0,t);add(new T.CylinderGeometry(.12,.21,.24,30,1,true),M.shade,0,.92,0,t).castShadow=false;halo(1.6,0,.92,0,t,.5);lamp(4.1,1.2,-7.4,8,6);box(.2,.04,.28,M.deep,.02,.62,.17,t).rotation.y=.4;ground(4.55,-7.6,.9,.9);
 // low bookcase and baskets under the slope
 const s=group(5.15,0,-4.3,-Math.PI/2);box(1.7,.9,.36,M.oak,0,.45,0,s);for(const y of [.27,.68]){box(1.6,.34,.02,M.dark,0,y,.18,s);let x=-.76;while(x<.7){const w=rr(.035,.07),h=rr(.22,.32);box(w,h,.05,pick([M.red,M.green,M.blue,M.cream,M.pot,M.gold]),x+w/2,y-.17+h/2,.2,s);x+=w+.004}}for(const [x,m] of [[-.55,.3],[-.35,.2],[.5,.26]]){cyl(.045,.045,m,M.cream,x,.9+m/2,.05,s);const f=ball(.02,M.bulb,x,.93+m,.05,s);f.scale.y=1.8;f.castShadow=false;halo(.5,x,.93+m,.08,s,.7)}}

/* ---------- Toy workbench with a train (left) ---------- */
const TR=[-4.3,-10.3];let train=[];
{const g=group(TR[0],0,TR[1],Math.PI/2);ground(TR[0],TR[1],2.2,4);soft(3.3,.09,1.35,.03,M.oak,0,.8,0,g);for(const x of [-1.5,1.5])for(const z of [-.52,.52])box(.11,.78,.11,M.beam,x,.39,z,g);box(3,.08,.08,M.beam,0,.2,0,g);
 const rx=1.4,rz=.5;for(const k of [-.045,.045]){const p=[];for(let i=0;i<=60;i++){const a=i/60*6.2832;p.push([Math.cos(a)*(rx+k),.868,Math.sin(a)*(rz+k)])}tube(p,.008,M.iron,g,90)}for(let i=0;i<44;i++){const a=i/44*6.2832,s=box(.16,.012,.035,M.beam,Math.cos(a)*rx,.855,Math.sin(a)*rz,g);s.rotation.y=-Math.atan2(Math.sin(a)/rz,Math.cos(a)/rx)}
 const wheels=(c)=>{for(const x of [-.07,.07])for(const z of [-.055,.055]){const w=cyl(.03,.03,.015,M.black,x,.03,z,c,14);w.rotation.x=Math.PI/2}};
 for(let i=0;i<4;i++){const c=group(0,0,0,0,g);wheels(c);if(!i){box(.24,.03,.1,M.black,0,.06,0,c);const b=cyl(.05,.05,.16,M.red,.04,.12,0,c);b.rotation.z=Math.PI/2;box(.08,.14,.11,M.red,-.08,.14,0,c);box(.1,.015,.13,M.gold,-.08,.215,0,c);cyl(.022,.014,.07,M.gold,.09,.19,0,c);ball(.018,M.bulb,.125,.12,0,c)}else{box(.22,.08,.11,[0,M.green,M.blue,M.gold][i],0,.09,0,c);for(let k=0;k<3;k++)i==1?ball(.032,M.red,-.06+k*.06,.145,0,c):box(.055,.055,.055,[M.red,M.cream,M.green][k],-.065+k*.065,.155,0,c)}train.push(c)}
 // toys in the middle: nutcracker, blocks, rocking horse, star
 const n=group(-.45,.845,-.02,0,g);for(const k of [-.04,.04]){cyl(.03,.03,.16,M.white,k,.1,0,n);cyl(.035,.035,.05,M.black,k,.025,0,n)}cyl(.075,.085,.17,M.red,0,.26,0,n);cyl(.082,.082,.025,M.gold,0,.2,0,n);for(const k of [-1,1]){cyl(.022,.022,.16,M.red,k*.1,.26,0,n);ball(.024,M.skin,k*.1,.17,0,n)}cyl(.055,.055,.1,M.skin,0,.395,0,n);for(const k of [-.02,.02])ball(.008,M.black,k,.41,.052,n);box(.05,.045,.03,M.white,0,.36,.045,n);cyl(.06,.06,.11,M.black,0,.5,0,n);cyl(.063,.063,.015,M.gold,0,.455,0,n);n.scale.setScalar(1.15);
 [[.0,.0,M.red],[.13,.02,M.blue],[.065,.12,M.gold]].forEach(([x,y,m],i)=>box(.11,.11,.11,m,x,.9+y,0,g).rotation.y=i*.3);
 const h=group(.62,.845,0,.3,g);tube([[-.2,.06,.06],[0,.01,.06],[.2,.06,.06]],.012,M.red,h,14);tube([[-.2,.06,-.06],[0,.01,-.06],[.2,.06,-.06]],.012,M.red,h,14);ball(.08,M.cream,0,.2,0,h).scale.set(1.5,1,.9);for(const x of [-.07,.07])for(const z of [-.04,.04])cyl(.014,.012,.15,M.cream,x,.1,z,h);const nk=cyl(.03,.045,.15,M.cream,.12,.29,0,h);nk.rotation.z=-.5;ball(.045,M.cream,.18,.36,0,h).scale.x=1.5;box(.09,.03,.1,M.red,0,.275,0,h);tube([[.08,.38,0],[.05,.3,0],[.04,.26,0]],.018,M.dark,h,8);tube([[-.12,.22,0],[-.2,.18,0],[-.2,.08,0]],.016,M.dark,h,8);
 // tool board
 cyl(.008,.008,2.6,M.black,.1,3.6,0,g);add(new T.CylinderGeometry(.1,.34,.26,30,1,true),mat('#c4202f',.4,{side:T.DoubleSide}),.1,2.25,0,g).castShadow=false;ball(.09,M.bulb,.1,2.16,0,g).castShadow=false;halo(1.6,.1,2.12,0,g,.45);spot(TR[0]+.7,3.6,TR[1],TR[0],.8,TR[1],26,.8);
 const st=group(.4,0,1.15,.4,g);cyl(.2,.2,.07,M.oak,0,.5,0,st);for(let i=0;i<3;i++){const a=i*2.1;cyl(.02,.02,.5,M.oak,Math.cos(a)*.12,.25,Math.sin(a)*.12,st)}}
const runTrain=t=>train.forEach((c,i)=>{const a=-(t*.42-i*.215);c.position.set(Math.cos(a)*1.4,.868,Math.sin(a)*.5);c.rotation.y=-Math.atan2(-Math.cos(a)*.5,Math.sin(a)*1.4)});runTrain(1.2);

/* ---------- Stone hearth in the middle ---------- */
let flames=[],fireLight;
{const X=1.6,Z=-10.9,g=group(X,0,Z);{const w=group(-1.7,0,-.5,0,g);wall(3.4,3.1,[[.95,.2,1.5,.75,1]],.5,M.stone,w)}box(3.4,3.1,.9,M.stone,0,1.55,-1,g);box(1.6,1.75,.03,mat('#1a0f0d',1,{envMapIntensity:0}),0,1,-.53,g);
 const t=new T.Shape();t.moveTo(-1.7,0);t.lineTo(1.7,0);t.lineTo(.75,2.6);t.lineTo(.75,7);t.lineTo(-.75,7);t.lineTo(-.75,2.6);add(new T.ExtrudeGeometry(t,{depth:1.1,bevelEnabled:false}),M.stone,0,3.1,-1.3,g);
 soft(3.9,.2,.95,.05,M.slab,0,.1,.25,g);soft(3.7,.17,.55,.04,M.beam,0,2.0,.12,g);spruce(0,2.13,.2,0,40,g);ground(X,Z+.5,5,2.4);
 for(const [x,y,r] of [[-.2,.3,.2],[.2,.3,-.15],[0,.44,.5]]){const l=cyl(.08,.09,.95,M.dark,x*.3,y,-.28,g,12);l.rotation.set(0,r,Math.PI/2)}for(let i=0;i<10;i++)ball(rr(.03,.05),glow('#ff6a2a',2),rr(-.5,.5),.24,rr(-.35,-.15),g).castShadow=false;
 const ft=paint(128,256,(c,w,h)=>{const p=(k,a)=>{const gr=c.createLinearGradient(0,h,0,h*(1-k));a.forEach((s,i)=>gr.addColorStop(i/(a.length-1),s));c.fillStyle=gr;c.beginPath();c.moveTo(w/2,h*(1-k));c.bezierCurveTo(w/2+w*.1*k,h*.5,w/2+w*.55*k,h*.7,w/2+w*.32*k,h*.94);c.quadraticCurveTo(w/2,h*1.04,w/2-w*.32*k,h*.94);c.bezierCurveTo(w/2-w*.55*k,h*.7,w/2-w*.05*k,h*.55,w/2,h*(1-k));c.fill()};c.filter='blur(5px)';p(.95,['#ff6a1e','#ff4d12','rgba(255,60,10,.0)']);p(.68,['#ffc04a','#ff9a2a','rgba(255,140,30,.2)']);p(.42,['#fff3c0','#ffe07a','rgba(255,220,110,.3)'])});
 for(const [x,s,z] of [[-.34,.7,-.26],[0,1.1,-.24],[.32,.8,-.27],[.13,.65,-.16],[-.15,.7,-.15]]){const f=new T.Mesh(new T.PlaneGeometry(.55,1).translate(0,.5,0),new T.MeshBasicMaterial({map:ft,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));f.position.set(x,.27,z);f.scale.set(s*1.1,s,1);f.userData={s,o:rr(0,9)};g.add(f);flames.push(f)}
 fireLight=lamp(X,.9,Z+.9,13,8,'#ff8038');
 // stockings
 for(const [i,m] of [M.red,M.green,M.deep,M.blue].entries()){const s=group(-1.38+[0,.42,2.34,2.76][i],1.86,.44,0,g),q=new T.Shape();q.moveTo(-.1,0);q.lineTo(.1,0);q.lineTo(.1,-.34);q.bezierCurveTo(.12,-.42,.3,-.42,.29,-.53);q.bezierCurveTo(.27,-.62,.0,-.62,-.06,-.56);q.bezierCurveTo(-.12,-.48,-.1,-.3,-.1,0);add(new T.ExtrudeGeometry(q,{depth:.05,bevelSize:.025,bevelThickness:.025,bevelSegments:3}),m,0,0,-.02,s);soft(.27,.12,.13,.04,M.fur,0,-.02,.01,s);if(i%2){const c=tube([[.03,0,0],[.03,.18,0],[.09,.24,0],[.13,.18,0]],.014,M.red,s,14)}else ball(.06,M.ginger,.02,.06,0,s)}
 // on the mantel
 for(const [x,h] of [[-1.5,.32],[-1.36,.2],[1.5,.28]]){cyl(.045,.045,h,M.cream,x,2.09+h/2,.02,g);const f=ball(.022,M.bulb,x,2.12+h,.02,g);f.scale.y=2;f.castShadow=false;halo(.55,x,2.12+h,.05,g,.7)}
 // a wreath above
 for(let i=0;i<46;i++){const a=i/46*6.283,x=Math.cos(a)*.5,y=2.85+Math.sin(a)*.5;ball(rr(.08,.13),i%2?M.green:M.needle,x+rr(-.04,.04),y+rr(-.04,.04),.08,g);if(i%5==0)ball(.05,i%2?M.gold:M.red,x,y,.2,g)}for(const k of [-1,1]){const b=ball(.15,M.red,k*.15,2.36,.2,g);b.scale.set(1.15,.7,.5);b.rotation.z=k*.35;const t=box(.09,.36,.03,M.red,k*.09,2.17,.2,g);t.rotation.z=k*.25}ball(.06,M.red,0,2.36,.25,g)}

/* ---------- Window seat and telescope (back wall) ---------- */
{const g=group(-2.6,0,-19.3);soft(3.4,.42,.8,.04,M.oak,0,.22,0,g);soft(3.3,.14,.76,.06,M.blue,0,.5,0,g);for(const [x,m,a] of [[-1.3,M.red,.12],[-.9,M.cream,-.1],[1.25,M.green,-.12]]){const c=soft(.46,.46,.16,.075,m,x,.79,-.2,g);c.rotation.set(-.22,0,a)}ground(-2.6,-19,4.4,1.8);const th=soft(.7,.05,.9,.02,M.wool,.4,.58,.02,g);soft(.7,.4,.04,.018,M.wool,.4,.38,.45,g);
 const t=group(-2.05,0,-17.4,2.75);for(let i=0;i<3;i++){const a=i*2.1+.5,l=cyl(.02,.025,1.35,M.beam,Math.sin(a)*.25,.62,Math.cos(a)*.25,t);l.rotation.set(-Math.cos(a)*.38,0,Math.sin(a)*.38)}const s=group(0,1.32,0,0,t);s.rotation.x=-.5;for(const [r,l,z,m] of [[.075,.7,.3,M.gold],[.06,.45,-.2,M.deep],[.035,.2,-.5,M.gold],[.09,.06,.66,M.gold]]){const c=cyl(r,r,l,m,0,0,z,s);c.rotation.x=Math.PI/2}ground(-2.05,-17.4,1.1,1.1)}

/* ---------- The tree ---------- */
const TX=2.95,TZ=-17.3;
{const g=group(TX,0,TZ);ground(TX,TZ,4.4,4.4);cyl(.14,.17,.7,M.dark,0,.35,0,g);cyl(.42,.34,.4,M.oak,0,.2,0,g);
 const tiers=[[1.5,1.35,1.15],[1.28,1.25,1.8],[1.05,1.15,2.45],[.82,1.05,3.05],[.58,.95,3.65],[.34,.8,4.2]];tiers.forEach(([r,h,y],i)=>{const c=add(frond(r,h,34),i%2?M.green:M.needle,0,y,0,g);c.rotation.y=i*.5;const c2=add(frond(r*.9,h*.9,30),M.needle,0,y+.12,0,g);c2.rotation.y=i*.5+.1});
 const cs=[M.red,M.gold,M.white,M.blue,M.red,M.gold];tiers.forEach(([r,h,y],i)=>{const n=Math.round(r*9);for(let k=0;k<n;k++){const a=k/n*6.283+i*.7,R=r*.93,yy=y-h*.52;ball(rr(.055,.085),mat('#fff',.2).copy(cs[(k+i)%6]),Math.cos(a)*R,yy,Math.sin(a)*R,g).material.roughness=.22}
  const m=Math.round(r*8);for(let k=0;k<m;k++){const a=(k+.5)/m*6.283+i*.7,R=r*.72,yy=y-h*.22,c=['#ffd27a','#ffe9c0','#ff8a6a'][k%3];ball(.032,glow(c,2.3),Math.cos(a)*R,yy,Math.sin(a)*R,g).castShadow=false;if(Math.sin(a)-Math.cos(a)>-.5)bulbs.push(halo(.4,Math.cos(a)*(R+.12),yy,Math.sin(a)*(R+.12),g,.6))}});
 const p=[];for(let i=0;i<=120;i++){const t=i/120,a=t*6.283*5.2,r=1.42*(1-t)+.1;p.push([Math.cos(a)*r,.85+t*3.55,Math.sin(a)*r])}tube(p,.022,M.gold,g,260);
 const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.11:.27,a=i*Math.PI/5+Math.PI/2;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const st=add(new T.ExtrudeGeometry(s,{depth:.05,bevelSize:.03,bevelThickness:.04,bevelSegments:2}),new T.MeshStandardMaterial({color:'#ffd768',emissive:'#ffb62e',emissiveIntensity:.9,roughness:.3}),0,4.82,0,g);st.rotation.y=-.75;halo(2,0,4.82,.1,g,.55)}

/* ---------- Santa ---------- */
let santa,waveArm,santaHead;
{santa=group(.55,0,-15.55,-.62);const g=santa;ground(.55,-15.55,1.7,1.5);const lathe=(p,m,y,to=g)=>add(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),40),m,0,y,0,to);
 for(const k of [-1,1]){cyl(.13,.14,.4,M.black,k*.19,.24,0,g);const f=ball(.15,M.black,k*.2,.1,.09,g);f.scale.set(.95,.68,1.5);cyl(.165,.165,.09,M.fur,k*.19,.45,0,g);cyl(.17,.15,.25,M.red,k*.18,.58,0,g)}
 lathe([[0,.02],[.5,0],[.53,.08],[.54,.25],[.5,.5],[.42,.72],[.3,.88],[.16,.95],[0,.96]],M.red,.6);const hem=add(new T.TorusGeometry(.5,.075,14,48),M.fur,0,.64,0,g);hem.rotation.x=Math.PI/2;
 const belt=cyl(.552,.552,.13,M.black,0,.93,0,g,48);const bk=soft(.2,.17,.05,.02,M.gold,0,.93,.55,g);box(.11,.085,.06,M.black,0,.93,.56,g);
 for(const y of [.72,1.08,1.2]){const f=ball(.07,M.fur,0,y,y<.8?.53:.5-(y-1.08)*.6,g);f.scale.set(1.1,1.2,.6)}
 // head
 const h=santaHead=group(0,1.62,.03,0,g);ball(.235,M.skin,0,.02,0,h);ball(.055,mat('#ea8a72',.6),0,.015,.245,h);for(const k of [-1,1]){ball(.027,M.black,k*.085,.075,.215,h);ball(.009,glow('#ffffff'),k*.085+.008,.085,.241,h);const c=ball(.05,mat('#ef9a84',.8),k*.135,0,.185,h);c.scale.z=.5;const b=ball(.05,M.fur,k*.09,.135,.215,h);b.scale.set(1.15,.42,.5);b.rotation.z=-k*.2;const m=ball(.085,M.fur,k*.075,-.045,.235,h);m.scale.set(1.25,.55,.6);m.rotation.z=-k*.35;ball(.05,M.skin,k*.235,.03,0,h)}
 for(const [x,y,z,r] of [[0,-.22,.14,.2],[-.13,-.14,.13,.14],[.13,-.14,.13,.14],[-.2,-.04,.07,.09],[.2,-.04,.07,.09],[0,-.4,.17,.14],[-.1,-.32,.16,.13],[.1,-.32,.16,.13],[0,-.52,.17,.075]])ball(r,M.fur,x,y,z,h);const mo=ball(.035,mat('#a03038',.8),0,-.095,.283,h);mo.scale.set(1.2,.6,.4);
 const rim=add(new T.TorusGeometry(.215,.065,14,40),M.fur,0,.17,-.02,h);rim.rotation.x=Math.PI/2-.12;
 for(const [x,y,z,r] of Array.from({length:13},(_,i)=>{const t=i/12;return[.02+.3*t*t,.2+.36*Math.sin(t*2.1),-.03-.06*t,.2*(1-t)+.045]}))ball(r,M.red,x,y,z,h);ball(.08,M.fur,.345,.5,-.09,h);
 // arms: one waves, one rests on the sack strap
 waveArm=group(-.36,1.38,.02,0,g);const arm=(to,m1)=>{const a=add(new T.CapsuleGeometry(.115,.42,8,20),M.red,0,.27,0,to);cyl(.125,.125,.09,M.fur,0,.54,0,to);ball(.105,M.green,0,.66,0,to).scale.set(1,1.2,.8);const th=ball(.045,M.green,.09,.62,.02,to);th.scale.y=1.5;th.rotation.z=-.6};arm(waveArm);waveArm.rotation.z=.75;
 const a2=group(.37,1.36,.02,0,g);arm(a2);a2.rotation.set(.75,0,-2.45);
 g.traverse(o=>o.userData.santa=true);
 // sack
 const s=group(1.5,0,-15.05,-.4);s.position.set(1.42,0,-14.95);const sk=add(new T.LatheGeometry([[0,0],[.36,.02],[.47,.2],[.46,.45],[.33,.68],[.17,.8],[.15,.86],[.25,.98],[.22,1.0],[.1,.9]].map(q=>new T.Vector2(...q)),36),mat('#a7703f',1,{side:T.DoubleSide}),0,0,0,s);add(new T.TorusGeometry(.165,.03,10,28),M.gold,0,.83,0,s).rotation.x=Math.PI/2;box(.2,.2,.2,M.green,.02,1.0,0,s).rotation.set(.3,.4,.2);ball(.09,M.red,-.12,1.04,.06,s);tube([[.12,.9,.05],[.14,1.2,.05],[.22,1.28,.05],[.28,1.2,.05]],.022,M.white,s,16);ground(1.42,-14.95,1.4,1.3)}

/* ---------- 3D greeting above Santa ---------- */
const greet3d=((PATH.find(k=>k.stop&&k.stop[1])||{}).stop||[])[0]||'Merry Christmas';
let merry=null, merryGone=false, redraw=()=>{};
const placeMerry=font=>{
  if(merryGone||merry)return;
  const text=[...greet3d].every(ch=>font.data.glyphs[ch])?greet3d:'Merry Christmas';
  const geo=new TextGeometry(text,{font,size:.4,height:.07,curveSegments:4,bevelEnabled:true,bevelThickness:.01,bevelSize:.006,bevelOffset:0,bevelSegments:1});
  geo.computeBoundingBox();
  const bb=geo.boundingBox,cx=(bb.min.x+bb.max.x)/2,cy=(bb.min.y+bb.max.y)/2,w=bb.max.x-bb.min.x;
  geo.translate(-cx,-cy,0);
  merry=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#ffd768',metalness:.55,roughness:.28,emissive:'#ffb62e',emissiveIntensity:.42}));
  merry.castShadow=true;merry.position.set(.55,2.62,-15.02);if(w>2.7)merry.scale.setScalar(2.7/w);
  scene.add(merry);halo(2.1,.55,2.62,-14.9,scene,.38);
  redraw();
};
try{ placeMerry(new FontLoader().parse(comforterFace)); }
catch{ new FontLoader().load('/fonts/comforter.typeface.json',placeMerry); }

/* ---------- The gifts ---------- */
const gifts=[];
const paper=(kind,a,b)=>paint(256,256,(c)=>{c.fillStyle=a;c.fillRect(0,0,256,256);c.fillStyle=b;if(kind=='dot')for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.beginPath();c.arc(x*64+(y%2)*32+16,y*64+32,11,0,7);c.fill()}
 if(kind=='stripe')for(let x=0;x<4;x++)c.fillRect(x*64,0,26,256);if(kind=='check')for(let y=0;y<4;y++)for(let x=0;x<4;x++)if((x+y)%2)c.fillRect(x*64,y*64,64,64);
 if(kind=='star')for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.beginPath();for(let i=0;i<10;i++){const r=i%2?7:18,t=i*Math.PI/5-Math.PI/2;c.lineTo(x*64+(y%2)*32+16+Math.cos(t)*r,y*64+32+Math.sin(t)*r)}c.fill()}});

const PAPERS=[['dot','#c4202f','#fff1dc'],['stripe','#fff6e8','#c4202f'],['star','#1f6b4a','#ffd98a'],['','#cfa06a',''],['check','#fff1dc','#2f7a58'],['','#7fb6cf',''],['star','#8e1524','#fff1dc'],['stripe','#1f6b4a','#4f9a74'],['dot','#fff6e8','#5f93ab'],['','#c4202f',''],['dot','#cfa06a','#fff6e8'],['','#1f6b4a','']].map(([k,a,b])=>[mat('#fff',.5,{map:paper(k,a,b)}),a]);
const RIB=['#ffd98a','#c4202f','#1f6b4a','#fff6e8','#e8b04a','#5f93ab'].map(c=>mat(c,.3,{side:T.DoubleSide,envMapIntensity:.9}));
const FUR=mat('#c48a4a',1), BELLY=mat('#efd2a4',1), STARMAT=mat('#ffd56a',.28,{metalness:.55,emissive:'#ffbf55',emissiveIntensity:.4});
const STARGEO=(()=>{const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.38:1,a=i*Math.PI/5-Math.PI/2;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}s.closePath();return new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false})})();
const teddy=(k,to,fur=FUR,belly=BELLY,bow=M.red)=>{const t=group(0,0,0,0,to);t.scale.setScalar(k);const b=ball(.22,fur,0,.24,0,t);b.scale.y=1.1;ball(.15,belly,0,.24,.1,t).scale.y=1.15;ball(.175,fur,0,.58,.02,t);ball(.075,belly,0,.54,.16,t);ball(.022,M.black,0,.57,.23,t);for(const s of [-1,1]){ball(.065,fur,s*.13,.73,0,t);ball(.04,belly,s*.13,.73,.04,t);ball(.018,M.black,s*.065,.62,.175,t);const a=ball(.085,fur,s*.23,.32,.07,t);a.scale.set(.8,1.6,.8);a.rotation.z=s*.6;const l=ball(.1,fur,s*.15,.09,.2,t);l.scale.z=1.6;ball(.06,belly,s*.15,.09,.33,t).scale.z=.5;const w=ball(.06,bow,s*.07,.42,.17,t);w.scale.set(1.2,.75,.5)}ball(.03,bow,0,.42,.2,t);return t};
const bow=(k,m,to,y)=>{const g=group(0,y,0,.6,to);g.scale.setScalar(k);for(let i=0;i<6;i++){const p=group(0,0,0,i*Math.PI/3,g),l=add(new T.TorusGeometry(.13,.045,8,22),m,.13,.07,0,p);l.scale.set(1,.62,1);l.rotation.z=.45;l.scale.z=1.5}ball(.07,m,0,.1,0,g);for(const s of [-1,1]){const t=box(.32,.012,.09,m,s*.28,.012,.12*s,g);t.rotation.y=s*.5}};
const gift=(x,y,z,w,h,d,ry,pi,ri,top)=>{const g=group(x,y,z,ry),[m]=PAPERS[pi],r=RIB[ri],b=Math.min(w,d)*.13,lh=Math.max(.09,h*.2),bh=h-lh;
 box(w,bh,d,m,0,bh/2,0,g);box(w+.008,bh,b,r,0,bh/2,0,g);box(b,bh,d+.008,r,0,bh/2,0,g);
 let inside=null,bear=null,pal=null,stars=[];if(top){inside=group(0,bh,0,0,g);box(w*.9,.006,d*.9,M.dark,0,.004,0,inside);const s=Math.min(w,d),tone=s<.48?0:s<.7?1:2,fur=mat(['#f3d7b0','#c48a4a','#8a5530'][tone],1),belly=mat(['#fff4e4','#efd2a4','#e4c39a'][tone],1),bow=mat(['#e8b04a','#c4202f','#1f6b4a'][tone],.75),starMat=mat(['#ffe9a8','#ffd56a','#f0a24a'][tone],.28,{metalness:.55,emissive:['#ffe9a8','#ffbf55','#e08930'][tone],emissiveIntensity:.4}),drop=-(y+bh);bear=teddy(s*(tone===0?.9:tone===1?1.12:1.32),inside,fur,belly,bow);bear.position.set(-w*.08,-h*1.05,0);bear.userData={x0:-w*.08,z0:0,x1:-s*.72,z1:d*.55,y0:-h*1.05,yp:.1,y1:drop};pal=teddy(s*(tone===0?.62:tone===1?.78:.92),inside,belly,fur,bow);pal.position.set(w*.2,-h*1.18,d*.06);pal.userData={x0:w*.2,z0:d*.06,x1:s*.64,z1:d*.72,y0:-h*1.18,yp:.06,y1:drop};for(let i=0,n=tone===0?4:tone===1?6:8;i<n;i++){const a=i*Math.PI*2/n,sc=s*(tone===0?.14:tone===1?.2:.26),q=add(STARGEO,starMat,Math.cos(a)*w*.28,.08,Math.sin(a)*d*.28,inside);q.scale.setScalar(sc);q.userData={x0:q.position.x,z0:q.position.z,x1:Math.cos(a)*s*1.15,z1:Math.sin(a)*s*1.15,y0:.08,yp:.22+i*.035,y1:drop+sc,o:i};stars.push(q)}inside.visible=false}
 const l=group(0,bh,0,0,g);box(w+.05,lh,d+.05,m,0,lh/2,0,l);box(w+.06,lh+.008,b,r,0,lh/2,0,l);box(b,lh+.008,d+.06,r,0,lh/2,0,l);if(top)bow(Math.min(1.25,Math.max(.5,w*1.1)),r,l,lh);
 const o={g,l,inside,bear,pal,stars,bh,h,w,d,top,t:-1,open:false};g.traverse(c=>c.userData.gift=o);gifts.push(o);if(y<.1)ground(x,z,w*1.5,d*1.5,ry);return o};

[ // x, y, z, width, height, depth, turn, paper, ribbon, on top?
 [2.2,0,-15.75,.85,.62,.75,-.15,0,3,0],[2.22,.62,-15.75,.55,.42,.5,.2,2,0,1],
 [3.25,0,-15.45,.95,.72,.85,.18,4,1,0],[3.25,.72,-15.45,.6,.46,.55,-.2,9,0,1],
 [4.35,0,-15.85,.9,.95,.9,-.1,7,3,0],[4.32,.95,-15.88,.62,.4,.6,.25,1,1,1],
 [4.55,0,-17.1,1,.7,1,.1,6,0,1],[2.75,0,-14.55,.62,.42,.56,.35,5,3,1],[3.85,0,-14.6,.7,.5,.66,-.3,3,1,1],[3.3,0,-14.0,.42,.32,.4,.1,11,4,1],[2.15,0,-14.15,.4,.36,.4,-.4,8,1,1],[4.75,0,-14.85,.5,.62,.5,.2,9,3,1],
 [.55,0,-17.7,1,.8,.9,.15,2,1,0],[.55,.8,-17.7,.7,.55,.65,-.2,1,2,1],[-.4,0,-17.35,.65,.5,.65,.3,10,1,1],[-.25,0,-16.35,.42,.36,.42,-.2,6,3,1]
].forEach(a=>gift(...a));
lights([-3.3,3.3,-19.65],[3.3,3.3,-19.65],24,.25,['#ffd27a','#ffe9c0'],.45);
spot(-.9,4.3,-13.2,2.2,.8,-16.4,44,.85);lamp(.2,2.6,-14.2,8,7,'#ffc78a');lamp(4.1,2,-14.6,5,5);lamp(-2.9,2.2,-17.2,7,6);

/* ---------- Falling snow ---------- */
const SN=1500,flake=new T.BufferGeometry(),fp=new Float32Array(SN*3),fo=[];for(let i=0;i<SN;i++){const back=i%6==0;fo.push([rr(-24,24),rr(0,16),back?rr(-40,-20.8):rr(2.2,30),rr(.5,1.1),rr(0,6)])}flake.setAttribute('position',new T.BufferAttribute(fp,3));
const fall=t=>{fo.forEach(([x,y,z,v,o],i)=>{let Y=((y-t*v)%16+16)%16;fp[i*3]=x+Math.sin(t*.6+o)*.4;fp[i*3+1]=Y-.5;fp[i*3+2]=z});flake.attributes.position.needsUpdate=true};fall(0);
{const m=new T.PointsMaterial({size:.2,map:smoke[0].material.map,color:'#ffffff',transparent:true,opacity:.95,depthWrite:false,fog:false});const p=new T.Points(flake,m);p.frustumCulled=false;scene.add(p)}

/* ---------- Confetti ---------- */
const CN=260,conf=new T.InstancedMesh(STARGEO,new T.MeshBasicMaterial({color:'#fff',side:T.DoubleSide}),CN),bits=Array.from({length:CN},(_,i)=>{conf.setColorAt(i,new T.Color(pick(['#ffd56a','#ffe9a8','#fff6d8','#f3c247','#fff1dc','#ffcf7a'])));return{p:new T.Vector3(0,-9,0),v:new T.Vector3(),r:rr(0,6),life:0}});conf.frustumCulled=false;scene.add(conf);let ci=0,dummy=new T.Object3D();bits.forEach((b,i)=>{dummy.position.copy(b.p);dummy.updateMatrix();conf.setMatrixAt(i,dummy.matrix)});
const burst=p=>{for(let i=0;i<60;i++){const b=bits[ci++%CN];b.p.copy(p);b.v.set(rr(-1.3,1.3),rr(2,4.2),rr(-.9,1.5));b.life=2.6}};

/* ---------- Camera path ---------- */
const keys=PATH.map(k=>{const [x,y,z]=k.pos,[a,b,c]=k.look;return[x,y,z,Math.atan2(-(a-x),-(c-z)),Math.atan2(b-y,Math.hypot(a-x,c-z))]}),ts=PATH.map(k=>k.at);
// monotone cubic: smooth through every key, never overshoots into furniture
const slopes=keys[0].map((_,c)=>{const n=ts.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((keys[i+1][c]-keys[i][c])/(ts[i+1]-ts[i]));m[0]=d[0];m[n-1]=0;for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);return m});
const at=p=>{let i=0;while(i<ts.length-2&&p>ts[i+1])i++;const h=ts[i+1]-ts[i],t=(p-ts[i])/h,t2=t*t,t3=t2*t;return keys[0].map((_,c)=>(2*t3-3*t2+1)*keys[i][c]+(t3-2*t2+t)*h*slopes[c][i]+(3*t2-2*t3)*keys[i+1][c]+(t3-t2)*h*slopes[c][i+1])};
cam.rotation.order='YXZ';

/* ---------- Scroll and words ---------- */
const stops=PATH.filter(k=>k.stop), cap=els.cap; let shown=0,capTimer;
const room=()=>Math.max(1, els.scroller.scrollHeight-els.scroller.clientHeight), target=()=>quiet?.93:Math.min(1,Math.max(0,els.scroller.scrollTop/room()));
const nearest=p=>p>=.9?stops.length-1:0;
const words=(i,a=stops[i].stop)=>{cap.classList.add('out');clearTimeout(capTimer);capTimer=setTimeout(()=>{cap.children[0].textContent=a[0];cap.children[1].textContent=a[1];if(cap.children[2])cap.children[2].textContent=a[2]||'';cap.parentElement.classList.toggle('is-scrolling',!a[1]);cap.classList.remove('out')},calm?0:240)};
const say=i=>{if(i===shown)return;shown=i;words(i)};

/* ---------- Opening gifts ---------- */
const ray=new T.Raycaster(),mouse=new T.Vector2();
const hit=e=>{if(cur<.9)return null;const box=canvas.getBoundingClientRect();mouse.set((e.clientX-box.left)/box.width*2-1,1-(e.clientY-box.top)/box.height*2);ray.setFromCamera(mouse,cam);const h=ray.intersectObjects([santa,...gifts.map(g=>g.g)],true)[0];return h&&(h.object.userData.gift||'santa')};
let ho=0;
canvas.addEventListener('click',e=>{const o=hit(e);if(o==='santa'){if(!ho){ho=2.4;words(shown,[talk?.santaHo||'Ho ho ho!',talk?.santaWish||'Merry Christmas! Go on, open one.','']);burst(new T.Vector3(.55,2.2,-15.4))}return}if(!o||o.t>=0||o.top&&o.open)return;o.t=0;if(o.top)burst(o.g.localToWorld(new T.Vector3(0,o.h,0)))});
canvas.addEventListener('pointermove',e=>canvas.classList.toggle('hot',e.pointerType==='mouse'&&!!hit(e)));

/* ---------- Frame loop ---------- */
let cur=target(),last=0,slow=0,ratio=Math.min(devicePixelRatio||1,1.25),doorWas=-1;
const size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight,a=w/h;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);cam.aspect=a;cam.fov=a>=1.25?50:Math.min(74,50+(1.25-a)*31);cam.updateProjectionMatrix()};
const onResize=()=>size();addEventListener('resize',onResize);const ro=new ResizeObserver(onResize);ro.observe(els.scroller);size();
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
const frame=ms=>{
  const dt=Math.min(.05,(ms-last)/1000||.016),t=ms/1000;
  if(last&&ms-last>34&&ms-last<400){if(++slow>50&&ratio>1){ratio=Math.max(1,ratio-.35);slow=0;size()}}else slow=Math.max(0,slow-1);
  last=ms;
  const goal=target();cur=calm?goal:cur+(goal-cur)*(1-Math.exp(-dt*5.5));if(Math.abs(goal-cur)<1e-5)cur=goal;
  const [x,y,z,yaw,pitch]=at(cur);cam.position.set(x,y,z);
  if(!calm){cam.position.y+=Math.sin(t*.9)*.008;cam.rotation.set(pitch+Math.sin(t*.6)*.002,yaw+Math.sin(t*.45)*.003,0)}else cam.rotation.set(pitch,yaw,0);
  // doors open between the pavement and the step
  const d=ease(Math.min(1,Math.max(0,(cur-.15)/.055)));if(Math.abs(d-doorWas)>.002){doors.forEach(o=>o.h.rotation.y=o.s*d*1.75);doorWas=d;renderer.shadowMap.needsUpdate=true}
  if(!calm){const f=1+.13*Math.sin(t*11)+.09*Math.sin(t*17.3+1)+.07*Math.sin(t*5.1);fireLight.intensity=13*f;flames.forEach(m=>{const u=m.userData;m.scale.y=u.s*(1+.16*Math.sin(t*9+u.o)+.1*Math.sin(t*15+u.o*2));m.rotation.z=.07*Math.sin(t*6+u.o)});
    puff(t);fall(t);runTrain(t);aurora.forEach((m,i)=>{m.rotation.y=Math.sin(t*.05+i*2)*.06;m.material.opacity=m.userData*(.8+.2*Math.sin(t*.4+i*2))});
    cat.scale.y=1+.025*Math.sin(t*1.7);bulbs.forEach((b,i)=>b.material.opacity=.45+.25*Math.sin(t*1.6+i*1.7));
    waveArm.rotation.z=.62+.24*Math.sin(t*(ho>0?11:4.2));santaHead.rotation.set(.03*Math.sin(t*1.3),.1*Math.sin(t*.7),.05*Math.sin(t*2.1))}
  if(merry){merry.position.y=2.62+(calm?0:Math.sin(t*1.4)*.025);merry.lookAt(cam.position)}
  if(ho>0){ho=Math.max(0,ho-dt);santa.position.y=calm?0:Math.abs(Math.sin((2.4-ho)*5.2))*.09*Math.min(1,ho);if(!ho){santa.position.y=0;if(shown===stops.length-1)words(shown)}}
  for(const o of gifts)if(o.t>=0){o.t+=dt*(calm?9:o.top?.82:1.15);const k=Math.min(1,o.t);if(o.top){const pop=Math.min(1,k/.34),rise=1-(1-pop)**3,fall=Math.max(0,Math.min(1,(k-.34)/.4)),e=fall*fall,shut=k<=.74?0:ease((k-.74)/.26),a=rise*(1-shut);o.l.position.set(o.w*.42*a,o.bh+Math.sin(Math.min(1,a)*Math.PI*.62)*o.h*.62,0);o.l.rotation.z=-.75*a;o.inside.visible=rise>.02;if(o.bear){const u=o.bear.userData,y=u.y0+(u.yp-u.y0)*rise;o.bear.position.set(u.x0+(u.x1-u.x0)*e,y+(u.y1-y)*e,u.z0+(u.z1-u.z0)*e);o.bear.rotation.y=rise*.45+e*.4}if(o.pal){const u=o.pal.userData,y=u.y0+(u.yp-u.y0)*rise;o.pal.position.set(u.x0+(u.x1-u.x0)*e,y+(u.y1-y)*e,u.z0+(u.z1-u.z0)*e);o.pal.rotation.y=-rise*.35-e*.3}o.stars.forEach(s=>{const u=s.userData,y=u.y0+(u.yp-u.y0)*rise;s.position.set(u.x0+(u.x1-u.x0)*e,y+(u.y1-y)*e,u.z0+(u.z1-u.z0)*e);s.rotation.set(-.35+rise*.5,u.o+rise*1.4+e,e*(u.o%2?1:-1))})}else o.g.rotation.z=Math.sin(k*Math.PI*5)*.025*(1-k);
    if(k>=1){o.t=-1;if(o.top){o.open=true;o.l.position.set(0,o.bh,0);o.l.rotation.z=0;if(o.inside)o.inside.visible=true}renderer.shadowMap.needsUpdate=true}}
  let live=false;bits.forEach((b,i)=>{if(b.life<=0)return;live=true;b.life-=dt;b.v.y-=5.2*dt;b.v.multiplyScalar(1-1.3*dt);b.p.addScaledVector(b.v,dt);if(b.p.y<.05){b.p.y=.05;b.v.set(0,0,0)}dummy.position.copy(b.p);dummy.rotation.set(b.r+t*5,b.r*2+t*3,0);dummy.scale.setScalar(Math.min(1,Math.max(0,b.life*2))*.07);dummy.updateMatrix();conf.setMatrixAt(i,dummy.matrix)});if(live)conf.instanceMatrix.needsUpdate=true;
  say(nearest(cur));els.bar.style.transform=`scaleX(${cur})`;
  renderer.render(scene,cam);
  if(!canvas.classList.contains('on'))canvas.classList.add('on');
};
renderer.shadowMap.needsUpdate=true;
let raf=0;
if(quiet){ redraw=()=>frame(0); frame(0); }
else{
  const loop=ms=>{raf=requestAnimationFrame(loop);frame(ms)};
  raf=requestAnimationFrame(loop);
}
return ()=>{
  merryGone=true;
  if(merry){merry.geometry.dispose();merry.material.dispose()}
  cancelAnimationFrame(raf);
  removeEventListener('resize',onResize);
  ro.disconnect();
  releaseWalkRenderer(renderer);
};
}
return () => {};
}
