// @ts-nocheck -- Direct port of the original gift-room Three.js walk.
import * as THREE from "three";
import { createWalkRenderer, releaseWalkRenderer, showWalkStill } from "../lib/walk-gl";

export type GiftRoomStop = {
  at: number;
  pos: [number, number, number];
  look: [number, number, number];
  stop?: [string, string, string?];
};

export type GiftRoomEls = {
  scroller: HTMLElement;
  walk: HTMLElement;
  canvas: HTMLCanvasElement;
  cap: HTMLElement;
  bar: HTMLElement;
};

export function giftRoomPath(greeting: string, wish: string, scroll = "Scroll", hint = "Tap a gift."): GiftRoomStop[] {
  return [
    { at: 0, pos: [0, 1.9, 20], look: [0, 4.6, 0], stop: [scroll, "", ""] },
    { at: 0.09, pos: [0, 1.75, 10], look: [0, 2.7, 0] },
    { at: 0.16, pos: [0, 1.65, 3.6], look: [0, 1.75, -6] },
    { at: 0.225, pos: [0, 1.62, -1.2], look: [0, 1.45, -9] },
    { at: 0.3, pos: [1.9, 1.6, -3.5], look: [-5, 1.55, -5.3] },
    { at: 0.34, pos: [1.7, 1.55, -4], look: [-5, 1.5, -5.4] },
    { at: 0.42, pos: [-2.3, 1.6, -4.6], look: [5, 1.15, -6] },
    { at: 0.46, pos: [-2, 1.55, -5], look: [5, 1.1, -6.1] },
    { at: 0.54, pos: [1.1, 1.6, -7.5], look: [-5, 1.15, -9] },
    { at: 0.57, pos: [0.8, 1.55, -7.7], look: [-5, 1.1, -9.1] },
    { at: 0.65, pos: [0.7, 1.65, -7.3], look: [3.3, 1.9, -11.5] },
    { at: 0.68, pos: [0.3, 1.65, -7.7], look: [3, 1.8, -11.5] },
    { at: 0.76, pos: [-0.5, 1.75, -10.4], look: [-3.5, 0.95, -13.6] },
    { at: 0.79, pos: [-0.6, 1.7, -10.8], look: [-3.4, 0.95, -13.7] },
    { at: 0.86, pos: [-1.3, 1.6, -13.1], look: [-1.6, 1.25, -17.4] },
    { at: 0.88, pos: [-1.3, 1.6, -13.2], look: [-1.3, 1.25, -17.4] },
    { at: 0.96, pos: [-1.2, 1.8, -12.5], look: [3.5, 1.15, -16.2], stop: [greeting, wish, hint] },
    { at: 1, pos: [-0.55, 1.9, -12.8], look: [3.4, 0.85, -16.2] },
  ];
}

export function mountGiftRoom(els: GiftRoomEls, path: GiftRoomStop[], quiet: boolean, talk?: { failTitle?: string; failBody?: string }) {

/* ---------- The walk: edit text, timing and camera here ----------
   at   = how far down the page (0 to 1)
   pos  = where the camera stands, look = the point it faces
   stop = the words shown there (entries without one are just turns in the path) */
const PATH = path;

const canvas = els.canvas;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const renderer=createWalkRenderer(canvas);
if(!renderer){ const end=[...PATH].reverse().find(step=>step.stop)?.stop; showWalkStill(els,end?.[0]||talk?.failTitle||'The gift room',end?.[1]||talk?.failBody||'This walk could not start. Quit Chrome completely, open it again, then reload this page.'); }
else{
const T=THREE, scene=new T.Scene(), cam=new T.PerspectiveCamera(50,1,.05,160);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.08;
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate=false;
scene.fog=new T.Fog('#e2a094',34,120);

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
const brickTex=paint(512,512,(c,w,h)=>{c.fillStyle='#b98878';c.fillRect(0,0,w,h);for(let r=0;r<16;r++)for(let i=-1;i<8;i++){c.fillStyle=shift('#b85f4e',rr(-.05,.05));c.fillRect(i*64+(r%2)*32+2,r*32+2,60,28)}},.5,.5);
const woodTex=paint(1024,1024,(c,w,h)=>{for(let i=0;i<8;i++){let y=-rr(0,400);while(y<h){const l=rr(300,620);c.fillStyle=shift('#a4683d',rr(-.06,.05));c.fillRect(i*128,y,128,l);c.globalAlpha=.13;for(let k=0;k<16;k++){c.fillStyle=k%2?'#4a2612':'#e2ab78';c.fillRect(i*128+rr(0,124),y,rr(1,4),l)}c.globalAlpha=1;c.fillStyle='#4b2917';c.fillRect(i*128,y,128,3);y+=l}c.fillStyle='#4b2917';c.fillRect(i*128,0,3,h)}},4.5,7);
const paveTex=paint(512,512,(c,w,h)=>{c.fillStyle='#77677a';c.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let i=-1;i<5;i++){c.fillStyle=shift('#a3909b',rr(-.05,.05));c.beginPath();c.roundRect(i*128+(r%2)*64+3,r*64+3,122,58,8);c.fill()}},14,9);
const M={
  brick:mat('#fff',.92,{map:brickTex}), stone:mat('#f0dcc8',.85), trim:mat('#f6ead9',.6), door:mat('#1f5a63',.35), brass:mat('#d9a653',.25,{metalness:.9,envMapIntensity:1.4}),
  wall:mat('#3b7078',.95), white:mat('#efe5d6',.7), floor:mat('#fff',.5,{map:woodTex}), wood:mat('#7a4526',.55), dark:mat('#3c2219',.5), oak:mat('#b27b4a',.6),
  black:mat('#17131a',.25), iron:mat('#2b2630',.5,{metalness:.5}), leaf:mat('#4c8052',.7,{side:T.DoubleSide}), leaf2:mat('#2f6446',.8), pot:mat('#d8694f',.8),
  mustard:mat('#d99a2b',.95), red:mat('#b8323a',.9), cream:mat('#fbeedb',.9), china:mat('#fffaf2',.25), slate:mat('#5a4a63',.85),
  glass:new T.MeshStandardMaterial({color:'#ffe6cf',transparent:true,opacity:.1,roughness:.05,depthWrite:false}), bulb:glow('#ffd9a0',2.4), shade:new T.MeshStandardMaterial({color:'#ffe2b8',emissive:'#ffb765',emissiveIntensity:1.15,side:T.DoubleSide,roughness:1})
};
const haloTex=paint(128,128,(c)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,220,170,1)');g.addColorStop(.25,'rgba(255,180,110,.4)');g.addColorStop(1,'rgba(255,150,90,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
const halo=(s,x,y,z,to=scene,o=.6)=>{const p=new T.Sprite(new T.SpriteMaterial({map:haloTex,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:o,fog:false}));p.scale.setScalar(s);p.position.set(x,y,z);to.add(p);return p};
const blobTex=paint(128,128,c=>{const g=c.createRadialGradient(64,64,10,64,64,64);g.addColorStop(0,'rgba(25,8,14,.75)');g.addColorStop(1,'rgba(25,8,14,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
const blobMat=new T.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false});
let blobN=0;
const ground=(x,z,w,d,ry=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),blobMat);m.rotation.set(-Math.PI/2,0,ry);m.position.set(x,.026+.0004*blobN++,z);m.renderOrder=1;scene.add(m)};

/* ---------- Sky, light ---------- */
const skyTex=paint(1024,1024,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h*.53);[[0,'#3f3a78'],[.4,'#7f5f9a'],[.7,'#d98799'],[.9,'#ffb28a'],[1,'#ffd3a1']].forEach(s=>g.addColorStop(...s));c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<46;i++){const x=rr(0,w),y=rr(h*.24,h*.45),l=rr(50,170);c.fillStyle=pick(['rgba(255,214,190,.2)','rgba(255,170,160,.2)','rgba(150,100,160,.16)']);for(let k=0;k<6;k++){c.beginPath();c.ellipse(x+k*l/6,y+rr(-4,4),l/4,rr(3,9),0,0,7);c.fill()}}
  c.fillStyle='#fff';for(let i=0;i<120;i++){c.globalAlpha=rr(.2,.8);c.fillRect(rr(0,w),rr(0,h*.25),1.4,1.4)}c.globalAlpha=1});
const sky=new T.Mesh(new T.SphereGeometry(120,32,24),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,toneMapped:false}));sky.rotation.y=1;scene.add(sky);
{const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(20,16,12),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide})));for(const [x,y,z] of [[6,7,4],[-7,5,-5],[0,9,-2]]){const b=new T.Mesh(new T.BoxGeometry(4,.6,4),glow('#ffd2a0',5));b.position.set(x,y,z);e.add(b)}
 const p=new T.PMREMGenerator(renderer);scene.environment=p.fromScene(e,.05).texture}
scene.add(new T.HemisphereLight('#ffd9c4','#8a5a50',.75));
const sun=new T.DirectionalLight('#ffab78',3.4);sun.position.set(-20,13,15);sun.target.position.set(0,1,-5);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-20,right:20,top:16,bottom:-16,near:1,far:70});sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
const lamp=(x,y,z,k,dist=9,c='#ffb36b')=>{const l=new T.PointLight(c,k,dist,1.7);l.position.set(x,y,z);scene.add(l);return l};
const spot=(x,y,z,tx,ty,tz,k,ang=.9)=>{const l=new T.SpotLight('#ffcf9c',k,16,ang,.8,1.5);l.position.set(x,y,z);l.target.position.set(tx,ty,tz);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0008;l.shadow.normalBias=.03;l.shadow.camera.near=.3;scene.add(l,l.target);return l};

/* ---------- Street ---------- */
{const g=new T.Mesh(new T.PlaneGeometry(160,160),mat('#8d6f7c',1));g.rotation.x=-Math.PI/2;g.position.y=-.09;g.receiveShadow=true;scene.add(g);
 const p=new T.Mesh(new T.PlaneGeometry(56,24),mat('#fff',.9,{map:paveTex}));p.rotation.x=-Math.PI/2;p.position.set(0,-.05,12);p.receiveShadow=true;scene.add(p);
 box(3,.1,1.5,M.stone,0,-.05,.75);
 // hedges and trees either side
 for(const s of [-1,1]){soft(4.2,.9,.8,.2,M.leaf2,s*4.3,.35,1.7);
  cyl(.38,.28,.6,M.pot,s*1.75,.3,.65);cyl(.045,.045,.9,M.dark,s*1.75,.95,.65);ball(.46,M.leaf,s*1.75,1.6,.65);ball(.3,M.leaf,s*1.75,2.2,.65);
  const L=group(s*4.2,0,6.2);cyl(.17,.22,.35,M.iron,0,.12,0,L);cyl(.05,.07,3.4,M.iron,0,1.9,0,L);cyl(.24,.13,.5,M.bulb,0,3.8,0,L,6).castShadow=false;cyl(.02,.34,.26,M.iron,0,4.18,0,L,6);halo(3,0,3.8,0,L,.75);}
 const tree=(x,z,k)=>{const t=group(x,0,z);t.scale.setScalar(k);cyl(.13,.22,2.6,M.dark,0,1.2,0,t);for(const [a,b,c,r] of [[0,3.4,0,1.3],[.9,2.9,.3,.9],[-.9,3,.2,1],[.2,4.4,-.2,.95],[-.3,3,.9,.8]])add(new T.IcosahedronGeometry(r,2),M.leaf2,a,b,c,t)};
 tree(-9.5,-1.5,1.25);tree(-10.5,-10,1.4);tree(-8.8,-16,1.1);tree(9.2,3.2,1.2);tree(-13,5,1.5);
 // neighbours, set back and paler; they don't block the sun
 const lit=paint(128,128,(c)=>{c.fillStyle='#fff';c.fillRect(0,0,128,128);c.fillStyle='#6a4a63';c.fillRect(38,28,52,72);c.fillStyle='#ffcf8c';c.fillRect(42,32,20,30);c.fillRect(66,32,20,30);c.fillRect(42,66,20,30);c.fillRect(66,66,20,30)});
 for(const [x,z,w,h,c] of [[14,-9,10,9,'#d9a48f'],[25,-8,11,12,'#b98394'],[-20,-13,10,8,'#c08a90'],[-31,-10,11,11,'#a77a93'],[37,-12,12,9,'#a77a93'],[-14,-32,16,10,'#b98394'],[12,-34,20,12,'#a77a93']]){
  const t=lit.clone();t.repeat.set(Math.round(w/2.4),Math.round(h/3));t.needsUpdate=true;const b=box(w,h,9,mat(c,1,{map:t}),x,h/2,z);b.castShadow=false;const r=add(new T.CylinderGeometry(.1,w*.74,2.6,4),mat('#6f5470',1),x,h+1.3,z);r.rotation.y=Math.PI/4;r.scale.z=.85;r.castShadow=false}
}

/* ---------- House ---------- */
const W=11,H=10.6,D=18, UP=[-3.9,-1.3,1.3,3.9];
const frontHoles=[[W/2-1.05,0,2.1,2.5,1],[W/2-4.5,.9,2.4,2.3],[W/2+2.1,.9,2.4,2.3]];
const upHoles=UP.flatMap(x=>[[W/2+x-.65,4.9,1.3,2.1],[W/2+x-.65,7.9,1.3,1.7]]);
const sideHoles=[[1.1,.9,1.7,2.3],[11.6,.9,2.9,2.3]];
const pane=(g,x,y,w,h,cols,rows,z=.1)=>{for(let i=0;i<=cols;i++)box(i%cols?.045:.09,h,.08,M.trim,x+w*i/cols,y+h/2,z,g);for(let i=0;i<=rows;i++)box(w,i%rows?.045:.09,.08,M.trim,x+w/2,y+h*i/rows,z,g)};
{
 const f=group(-W/2,0,-.2);wall(W,H,[...frontHoles,...upHoles],.2,M.brick,f);wall(W,4,frontHoles,.05,M.wall,group(-W/2,0,-.26));
 const l=group(-W/2,0,-.2,Math.PI/2);wall(D-.2,H,sideHoles,.2,M.brick,l);wall(D-.2,4,sideHoles,.05,M.wall,group(-W/2+.2,0,-.2,Math.PI/2));
 wall(D-.2,H,[],.2,M.brick,group(W/2-.2,0,-.2,Math.PI/2));wall(D-.2,4,[],.05,M.wall,group(W/2-.25,0,-.2,Math.PI/2));
 box(W,H,.2,M.wall,0,H/2,-D+.1);
 const fl=new T.Mesh(new T.PlaneGeometry(W,D),M.floor);fl.rotation.x=-Math.PI/2;fl.position.set(0,.01,-D/2);fl.receiveShadow=true;scene.add(fl);
 box(W-.4,.2,D-.3,M.white,0,4.1,-D/2);box(W-.4,.2,D-.4,M.white,0,H-.1,-D/2);
 // windows: ground-floor ones are real openings, upstairs panes glow
 for(const [x,y,w,h] of frontHoles.slice(1)){pane(f,x,y,w,h,3,3);box(w+.4,.14,.36,M.stone,x+w/2,y-.07,.24,f);box(w+.4,.26,.1,M.stone,x+w/2,y+h+.13,.24,f);
  box(w,.24,.28,M.dark,x+w/2,y-.05,.44,f);for(let i=0;i<20;i++)ball(rr(.07,.12),i%2?M.leaf:pick([M.pot,M.cream,M.mustard]),x+.12+(w-.24)*i/19,y+.12+rr(0,.1),.44+rr(-.07,.07),f);add(new T.PlaneGeometry(w,h),M.glass,x+w/2,y+h/2,.1,f).castShadow=false}
 const up=new T.MeshBasicMaterial({map:paint(128,192,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffe0a6');g.addColorStop(1,'#f59d5c');c.fillStyle=g;c.fillRect(0,0,w,h);for(const s of [0,1])for(let i=0;i<5;i++){c.fillStyle=i%2?'#d97f5c':'#eb9a70';const a=i*8;c.fillRect(s?w-a-8:a,0,8,h)}})});
 for(const [x,y,w,h] of upHoles){pane(f,x,y,w,h,2,2);add(new T.PlaneGeometry(w,h),up,x+w/2,y+h/2,.03,f).castShadow=false;box(w+.3,.12,.3,M.stone,x+w/2,y-.06,.22,f);box(w+.3,.22,.08,M.stone,x+w/2,y+h+.11,.23,f)}
 for(const [x,y,w,h] of sideHoles)pane(l,x,y,w,h,w>2?4:2,3);
 // stone bands, corners, roof, chimneys
 box(W+.3,.28,.34,M.stone,0,4.25,.06);box(W+.3,.14,.3,M.stone,0,7.45,.04);box(W+.6,.4,.7,M.stone,0,H,.1);box(W+.4,.2,D,M.stone,0,H+.02,-D/2);
 for(const s of [-1,1])for(let i=0;i<21;i++)box(i%2?.42:.62,.44,.1,M.stone,s*(W/2-(i%2?.21:.31)+.03),.22+i*.5,.03);
 const rs=new T.Shape([[-W/2-.1,0],[W/2+.1,0],[W/2-1.1,2.5],[-W/2+1.1,2.5]].map(p=>new T.Vector2(...p)));const roof=add(new T.ExtrudeGeometry(rs,{depth:D-.4,bevelEnabled:false}),M.slate,0,H+.15,-D+.2);roof.castShadow=true;
 for(const x of [-2.6,2.6]){box(1.3,1.5,.7,M.stone,x,H+1,.05);add(new T.PlaneGeometry(.9,1.05),up,x,H+1,.41).castShadow=false;box(.05,1.05,.05,M.trim,x,H+1,.43);box(.9,.05,.05,M.trim,x,H+1,.43);const g=add(new T.CylinderGeometry(.02,.95,.6,4),M.slate,x,H+2.02,.05);g.rotation.y=Math.PI/4}
 for(const x of [-4,4]){box(1,2,.9,M.brick,x,H+3,-4);cyl(.14,.18,.5,M.pot,x-.2,H+4.2,-4);cyl(.14,.18,.5,M.pot,x+.22,H+4.2,-4)}
 // door surround, fanlight, lanterns
 const ring=(r0,r1,m,z,d)=>{const s=new T.Shape();s.absarc(0,0,r1,0,Math.PI,false);s.absarc(0,0,r0,Math.PI,0,true);return add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:28}),m,0,2.5,z)};
 ring(1.05,1.36,M.stone,0,.14);ring(.97,1.06,M.trim,-.18,.12);ring(.38,.43,M.trim,-.15,.06);box(2.1,.1,.14,M.trim,0,2.5,-.1);
 for(const s of [-1,1]){box(.31,2.5,.14,M.stone,s*1.205,1.25,.07);box(.42,.3,.2,M.stone,s*1.205,.15,.1);
  const g=group(s*1.68,2.75,.2);box(.2,.36,.2,M.bulb,0,0,0,g).castShadow=false;box(.27,.05,.27,M.iron,0,.2,0,g);box(.27,.05,.27,M.iron,0,-.2,0,g);halo(1.7,0,0,.1,g,.7)}
 box(.3,.42,.22,M.stone,0,3.72,.1);
 for(let i=1;i<6;i++){const a=i*Math.PI/6,b=box(.6,.04,.05,M.trim,Math.cos(a)*.7,2.5+Math.sin(a)*.7,-.12);b.rotation.z=a}
 // skirting, rail
 for(const y of [.1,3.93]){box(.06,y>1?.14:.2,D,M.white,-W/2+.28,y,-D/2);box(.06,y>1?.14:.2,D,M.white,W/2-.28,y,-D/2);box(W,y>1?.14:.2,.06,M.white,0,y,-D+.23)}
}
const doors=[-1,1].map(s=>{const h=group(s*1.03,0,-.12),c=-s*.51;box(1.01,2.44,.07,M.door,c,1.23,0,h);
 for(const z of [.04,-.04]){for(const [y,k] of [[.5,.62],[1.55,1.2]]){box(.72,k,.02,mat('#2b7079',.35),c,y,z,h);box(.56,k-.16,.03,M.door,c,y,z,h)}ball(.05,M.brass,-s*.92,1.12,z*2.2,h);cyl(.045,.045,.02,M.brass,-s*.92,1.12,z*1.2,h).rotation.x=Math.PI/2}
 const r=add(new T.TorusGeometry(.1,.018,10,28),M.brass,c,1.72,.09,h);return{h,s}});

/* ---------- Hall ---------- */
{const rug=paint(256,512,(c,w,h)=>{c.fillStyle='#a52f3b';c.fillRect(0,0,w,h);c.strokeStyle='#f2cf9a';c.lineWidth=8;c.strokeRect(16,16,w-32,h-32);c.lineWidth=3;c.strokeRect(34,34,w-68,h-68);for(let y=80;y<h-40;y+=70){c.fillStyle='#e9a14b';c.beginPath();c.moveTo(w/2,y-28);c.lineTo(w/2+46,y);c.lineTo(w/2,y+28);c.lineTo(w/2-46,y);c.fill();c.fillStyle='#24545c';c.fillRect(w/2-10,y-10,20,20)}});
 box(1.7,.02,3.4,mat('#fff',1,{map:rug}),0,.02,-2.2).castShadow=false;
 // coat stand
 const k=group(3.9,0,-1.6);cyl(.04,.04,1.95,M.dark,0,.97,0,k);cyl(.28,.32,.05,M.dark,0,.03,0,k);for(let i=0;i<5;i++){const a=i*1.257,p=cyl(.018,.018,.3,M.dark,Math.cos(a)*.1,1.85,Math.sin(a)*.1,k);p.rotation.set(Math.sin(a)*.8,0,-Math.cos(a)*.8)}
 const coat=(x,z,m,h)=>{const c=add(new T.CylinderGeometry(.1,.27,h,16),m,x,1.75-h/2,z,k);c.scale.z=.6};coat(-.17,.1,M.mustard,1);coat(.18,.08,M.red,1.12);coat(0,-.18,M.slate,.9);ball(.15,M.dark,0,2,0,k).scale.y=.6;cyl(.25,.25,.02,M.dark,0,1.98,0,k);ground(3.9,-1.6,1.4,1.4);
 // little table and vase
 const t=group(-3.6,0,-1.3);cyl(.42,.42,.05,M.wood,0,.8,0,t);cyl(.05,.05,.78,M.wood,0,.4,0,t);cyl(.24,.28,.05,M.wood,0,.03,0,t);const v=add(new T.LatheGeometry([[0,0],[.1,0],[.16,.14],[.1,.3],[.12,.36]].map(p=>new T.Vector2(...p)),24),M.china,0,.82,0,t);
 for(let i=0;i<16;i++){const a=rr(0,6.3),r=rr(.04,.28),y=1.4+rr(-.08,.22);const s=cyl(.008,.008,.4,M.leaf2,Math.cos(a)*r/2,1.25,Math.sin(a)*r/2,t,6);s.rotation.set(Math.sin(a)*r,0,-Math.cos(a)*r);ball(rr(.06,.1),pick([M.red,M.cream,M.pot,M.mustard]),Math.cos(a)*r,y,Math.sin(a)*r,t)}ground(-3.6,-1.3,1.3,1.3);
}

/* ---------- Pictures ---------- */
const picture=(x,y,z,ry,w,h,fn)=>{const g=group(x,y,z,ry);box(w+.14,h+.14,.05,M.brass,0,0,0,g);box(w+.04,h+.04,.06,M.cream,0,0,0,g);add(new T.PlaneGeometry(w-.12,h-.12),mat('#fff',.9,{map:paint(512,Math.round(512*h/w),fn)}),0,0,.034,g).castShadow=false};
const hills=(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f7c59a');g.addColorStop(1,'#e8857a');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff0d0';c.beginPath();c.arc(w*.68,h*.36,h*.13,0,7);c.fill();['#c56a72','#8d4f70','#54375f'].forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8)c.lineTo(x,h*(.55+.13*i)+Math.sin(x/(70-i*12)+i*2)*h*.07);c.lineTo(w,h);c.fill()})};
const shapes=(c,w,h)=>{c.fillStyle='#f6e6cf';c.fillRect(0,0,w,h);c.fillStyle='#d9573f';c.beginPath();c.arc(w*.4,h*.36,w*.24,0,7);c.fill();c.fillStyle='#24545c';c.fillRect(w*.42,h*.42,w*.36,h*.4);c.fillStyle='#e6a736';c.beginPath();c.moveTo(w*.15,h*.86);c.lineTo(w*.5,h*.86);c.lineTo(w*.32,h*.5);c.fill()};
const pear=(c,w,h)=>{c.fillStyle='#31566b';c.fillRect(0,0,w,h);c.fillStyle='#c97a4c';c.fillRect(0,h*.7,w,h);c.fillStyle='#e9b63f';c.beginPath();c.ellipse(w*.5,h*.6,w*.22,h*.18,0,0,7);c.ellipse(w*.5,h*.42,w*.12,h*.16,0,0,7);c.fill();c.strokeStyle='#4b2917';c.lineWidth=9;c.beginPath();c.moveTo(w*.5,h*.28);c.quadraticCurveTo(w*.52,h*.2,w*.58,h*.17);c.stroke()};

/* ---------- Fireplace (left wall) ---------- */
let flames=[],fireLight;
{const g=group(-5.2,0,-5.5,Math.PI/2);const b=group(-1.4,0,0,0,g);wall(2.8,4,[[.75,.12,1.3,1.05]],.5,mat('#e9d9c4',.95),b);box(1.3,1.1,.03,M.black,0,.62,.02,g);
 box(3,.1,1,M.stone,0,.06,.75,g);for(const s of [-1,1]){box(.26,1.35,.16,M.trim,s*.86,.74,.56,g);box(.34,.14,.2,M.trim,s*.86,.17,.57,g)}box(2.2,.28,.18,M.trim,0,1.45,.57,g);soft(2.5,.12,.42,.03,M.trim,0,1.65,.62,g);
 for(const [x,y,r] of [[-.2,.22,.2],[.2,.22,-.15],[0,.36,.5]]){const l=cyl(.075,.085,.8,M.dark,x*.3,y,.28,g,12);l.rotation.set(0,r,Math.PI/2)}for(let i=0;i<9;i++)ball(rr(.03,.05),glow('#ff6a2a',2),rr(-.4,.4),.17,rr(.2,.36),g).castShadow=false;
 const ft=paint(128,256,(c,w,h)=>{const p=(k,a)=>{const gr=c.createLinearGradient(0,h,0,h*(1-k));a.forEach((s,i)=>gr.addColorStop(i/(a.length-1),s));c.fillStyle=gr;c.beginPath();c.moveTo(w/2,h*(1-k));c.bezierCurveTo(w/2+w*.1*k,h*.5,w/2+w*.55*k,h*.7,w/2+w*.32*k,h*.94);c.quadraticCurveTo(w/2,h*1.04,w/2-w*.32*k,h*.94);c.bezierCurveTo(w/2-w*.55*k,h*.7,w/2-w*.05*k,h*.55,w/2,h*(1-k));c.fill()};c.filter='blur(5px)';p(.95,['#ff6a1e','#ff4d12','rgba(255,60,10,.0)']);p(.68,['#ffc04a','#ff9a2a','rgba(255,140,30,.2)']);p(.42,['#fff3c0','#ffe07a','rgba(255,220,110,.3)'])});
 for(const [x,s,z] of [[-.26,.55,.24],[0,.85,.28],[.25,.62,.25],[.1,.5,.34],[-.12,.55,.35]]){const f=new T.Mesh(new T.PlaneGeometry(.5,1).translate(0,.5,0),new T.MeshBasicMaterial({map:ft,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));f.position.set(x,.2,z);f.scale.set(s*1.1,s,1);f.userData={s,o:rr(0,9)};g.add(f);flames.push(f)}
 fireLight=lamp(-4.1,.8,-5.5,9,7,'#ff8038');
 // mantel: clock, candles, plant
 cyl(.2,.2,.1,M.wood,0,1.95,.62,g,36).rotation.x=Math.PI/2;cyl(.165,.165,.11,M.china,0,1.95,.622,g,36).rotation.x=Math.PI/2;box(.5,.06,.16,M.wood,0,1.74,.62,g);
 const h1=box(.014,.1,.01,M.black,.03,1.985,.685,g);h1.rotation.z=-.7;box(.01,.13,.01,M.black,0,2.01,.685,g);
 for(const [x,h] of [[-.75,.34],[-.92,.24],[.72,.28]]){cyl(.05,.07,.05,M.brass,x,1.735,.62,g);cyl(.025,.025,h,M.cream,x,1.75+h/2,.62,g);const f=ball(.022,glow('#ffd58a',2.5),x,1.8+h,.62,g);f.scale.y=2;f.castShadow=false;halo(.5,x,1.8+h,.64,g,.7)}
 for(let i=0;i<3;i++)box(.05,.26+.03*i,.18,[M.red,M.mustard,M.door][i],.94+i*.055,1.85+.015*i,.62,g);
 picture(-4.67,2.85,-5.5,Math.PI/2,1.5,1,hills);ground(-4,-5.5,1.6,3.4);
 // log basket
 cyl(.26,.2,.36,M.oak,-1.75,.2,.65,g,20);for(let i=0;i<5;i++){const l=cyl(.06,.06,.5,M.dark,-1.85+.05*i,.45+.03*(i%2),.6+.03*i,g,10);l.rotation.z=.3-i*.13}
}

/* ---------- Living area (right wall) ---------- */
{const rt=paint(512,384,(c,w,h)=>{c.fillStyle='#f3e1c8';c.fillRect(0,0,w,h);c.fillStyle='#d9694f';c.fillRect(22,22,w-44,h-44);c.fillStyle='#f3e1c8';c.fillRect(36,36,w-72,h-72);for(let y=0;y<4;y++)for(let x=0;x<6;x++){const a=72+x*74,b=70+y*82;c.fillStyle=(x+y)%2?'#2d6670':'#dd9b35';c.beginPath();c.moveTo(a,b-30);c.lineTo(a+28,b);c.lineTo(a,b+30);c.lineTo(a-28,b);c.fill()}});
 const r=box(3.1,.025,3.9,mat('#fff',1,{map:rt}),2.5,.022,-6);r.castShadow=false;
 const s=group(4.55,0,-6,-Math.PI/2);ground(4.5,-6,1.8,3.5);
 soft(2.9,.34,1,.09,M.mustard,0,.33,0,s);soft(2.9,.85,.3,.12,M.mustard,0,.66,-.38,s);for(const k of [-1,1]){soft(.3,.62,1,.12,M.mustard,k*1.42,.46,0,s);soft(1.2,.22,.8,.08,M.mustard,k*.63,.56,.08,s);soft(1.16,.5,.24,.1,M.mustard,k*.62,.84,-.2,s).rotation.x=-.16;for(const z of [-.4,.4])cyl(.035,.025,.16,M.dark,k*1.35,.08,z,s)}
 const cu=(x,m,a)=>{const c=soft(.5,.5,.18,.085,m,x,.88,.06,s);c.rotation.set(-.25,0,a)};cu(-1,M.door,.12);cu(-.66,M.cream,-.1);cu(1,M.red,-.14);
 const th=soft(.62,.05,1.04,.02,M.cream,.62,.7,.07,s);const th2=soft(.62,.42,.04,.018,M.cream,.62,.5,.55,s);
 // coffee table
 const t=group(2.3,0,-6);soft(.8,.07,1.5,.03,M.wood,0,.42,0,t);for(const x of [-.3,.3])for(const z of [-.62,.62])cyl(.03,.02,.4,M.wood,x,.2,z,t);ground(2.3,-6,1.4,2);
 box(.34,.05,.46,M.red,.02,.48,-.3,t);box(.3,.05,.42,M.door,.02,.53,-.3,t).rotation.y=.2;for(const k of [-1,1]){const p=box(.2,.015,.3,M.china,.05+k*.1,.475,.32,t);p.rotation.z=k*.09}cyl(.05,.04,.1,M.china,-.2,.51,.05,t);cyl(.16,.1,.09,M.pot,.1,.5,.02,t);for(let i=0;i<5;i++)ball(.055,pick([M.red,M.mustard]),.1+Math.cos(i*1.26)*.07,.57,.02+Math.sin(i*1.26)*.07,t);
 // floor lamp
 const l=group(4.75,0,-8.05);cyl(.17,.19,.04,M.brass,0,.03,0,l);cyl(.018,.018,1.65,M.brass,0,.85,0,l);add(new T.CylinderGeometry(.18,.3,.36,32,1,true),M.shade,0,1.78,0,l).castShadow=false;halo(2.2,0,1.78,0,l,.5);lamp(4.4,1.75,-7.9,9,8);
 const st=group(4.75,0,-3.95);cyl(.3,.3,.04,M.wood,0,.55,0,st);cyl(.03,.03,.55,M.wood,0,.28,0,st);cyl(.2,.22,.04,M.wood,0,.03,0,st);cyl(.13,.1,.2,M.china,0,.67,0,st);for(let i=0;i<9;i++){const f=add(new T.SphereGeometry(.16,12,8),M.leaf,Math.cos(i*.7)*.13,.92+.03*(i%4),Math.sin(i*.7)*.13,st);f.scale.set(.35,1,.2);f.rotation.set(Math.sin(i*.7)*.7,-i*.7,-Math.cos(i*.7)*.7)}
 picture(5.2,2.35,-6.75,-Math.PI/2,1.1,1.4,shapes);picture(5.2,2.35,-5.3,-Math.PI/2,1.1,1.4,pear);
 spot(1.6,3.85,-5.6,2.9,0,-6,34,1.1);
}

/* ---------- Piano (left wall) ---------- */
{const g=group(-4.85,0,-9.2,Math.PI/2);ground(-4.6,-9.2,1.7,2.3);soft(1.9,1.3,.5,.03,M.black,0,.66,-.05,g);soft(1.98,.06,.6,.02,M.black,0,1.33,-.03,g);soft(1.9,.14,.42,.03,M.black,0,.66,.36,g);for(const s of [-1,1]){soft(.09,.24,.44,.03,M.black,s*.92,.78,.36,g);cyl(.04,.03,.6,M.black,s*.85,.3,.5,g)}
 const n=36,wk=new T.InstancedMesh(new T.BoxGeometry(.044,.03,.28),M.china,n),bk=new T.InstancedMesh(new T.BoxGeometry(.024,.035,.16),M.black,n),m=new T.Matrix4();let j=0;for(let i=0;i<n;i++){wk.setMatrixAt(i,m.makeTranslation(-.828+i*.0473,.745,.42));if(![2,6].includes(i%7)&&i<n-1)bk.setMatrixAt(j++,m.makeTranslation(-.804+i*.0473,.77,.35))}bk.count=j;g.add(wk,bk);
 box(1.7,.02,.02,M.red,0,.76,.27,g);const sh=paint(256,200,(c,w,h)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);c.fillStyle='#3a2a35';for(let k=0;k<4;k++){for(let i=0;i<5;i++)c.fillRect(14,20+k*46+i*6,w-28,1);for(let i=0;i<11;i++){const y=20+k*46+rr(0,24);c.beginPath();c.ellipse(26+i*21,y,4,3,-.3,0,7);c.fill();c.fillRect(29+i*21,y-16,1.5,16)}}c.fillRect(w/2,0,2,h)});
 const p=add(new T.PlaneGeometry(.56,.4),mat('#fff',.9,{map:sh}),0,1.08,.24,g);p.rotation.x=-.12;box(.7,.025,.08,M.black,0,.87,.24,g);
 const st=group(0,0,1,0,g);cyl(.2,.2,.1,M.red,0,.52,0,st);cyl(.04,.04,.4,M.black,0,.3,0,st);for(let i=0;i<3;i++){const a=i*2.1,l=cyl(.02,.02,.3,M.black,Math.cos(a)*.11,.1,Math.sin(a)*.11,st);l.rotation.set(-Math.sin(a)*.9,0,Math.cos(a)*.9)}ground(-3.85,-9.2,.8,.8);
 cyl(.09,.11,.03,M.brass,-.7,1.37,0,g);cyl(.012,.012,.3,M.brass,-.7,1.52,0,g);add(new T.CylinderGeometry(.08,.17,.18,28,1,true),M.shade,-.7,1.72,0,g).castShadow=false;halo(1.4,-.7,1.7,.02,g,.5);lamp(-4.3,1.8,-8.6,5,6);
 cyl(.07,.09,.2,M.pot,.65,1.46,0,g);for(let i=0;i<7;i++){const f=ball(.11,M.leaf,.65+Math.cos(i*.9)*.09,1.66+.03*(i%3),Math.sin(i*.9)*.09,g);f.scale.set(.4,1,.25);f.rotation.set(Math.sin(i*.9)*.8,-i*.9,-Math.cos(i*.9)*.8)}
 picture(-5.2,2.55,-9.2,Math.PI/2,1.5,1,(c,w,h)=>{c.fillStyle='#f4dcc0';c.fillRect(0,0,w,h);['#d9573f','#e6a736','#24545c','#8d4f70','#ef9d80'].forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.arc(w*(.14+i*.18),h*.62,h*.3,Math.PI,0);c.fill();c.fillRect(w*(.14+i*.18)-h*.3,h*.66,h*.6,h*.05*(i%3+1))})});
}

/* ---------- Bookcase that hides the corner ---------- */
{const x0=1.35,w=3.9,z=-11.7,g=group(x0,0,z);box(w,4,.04,M.wood,w/2,2,-.17,g);for(let i=0;i<=3;i++)box(.06,4,.38,M.oak,.03+i*(w-.06)/3,2,0,g);for(let i=0;i<=7;i++)box(w,i==0||i==7?.12:.045,.38,M.oak,w/2,.06+i*.55,0,g);
 const B=[];for(let r=0;r<7;r++)for(let b=0;b<3;b++){let x=.09+b*1.28;const end=x+1.17-(rnd()<.45?rr(.3,.5):0);while(x<end-.05){const t=rr(.028,.062),h=rr(.3,.44);B.push([x+t/2,.09+r*.55+h/2,t,h]);x+=t+.002}
   if(end<b*1.28+1.2&&r>0){const y=.085+r*.55,k=(r+b)%3,cx=end+.15;if(k==0)ball(.11,M.brass,cx,y+.11,.04,g);else if(k==1){cyl(.09,.06,.2,M.china,cx,y+.1,.04,g);ball(.1,M.leaf,cx,y+.27,.04,g)}else for(let i=0;i<3;i++)box(.24,.045,.2,[M.red,M.cream,M.door][i],cx,y+.025+i*.047,.03,g)}}
 const im=new T.InstancedMesh(new T.BoxGeometry(1,1,.24),mat('#fff',.8),B.length),m=new T.Matrix4(),pal=['#b8323a','#e0a03a','#2a6a74','#f1dfc4','#7b4a74','#d9694f','#44627e','#8a4b2c'].map(c=>new T.Color(c));B.forEach(([x,y,t,h],i)=>{m.makeScale(t,h,1).setPosition(x,y,.02+rr(0,.03));im.setMatrixAt(i,m);im.setColorAt(i,pick(pal))});im.castShadow=im.receiveShadow=true;g.add(im);
 // ladder and reading chair
 const l=group(2.05,0,-11,0);l.rotation.x=-.16;for(const s of [-.22,.22])box(.05,3.3,.05,M.dark,s,1.65,0,l);for(let i=1;i<9;i++)box(.44,.04,.05,M.dark,0,i*.36,0,l);
 const c=group(4.1,0,-10.35,-.5);soft(.95,.34,.85,.1,M.red,0,.36,0,c);soft(.95,.95,.24,.11,M.red,0,.75,-.36,c).rotation.x=-.12;for(const s of [-1,1]){soft(.2,.5,.85,.09,M.red,s*.46,.5,0,c);for(const z of [-.3,.3])cyl(.03,.02,.2,M.dark,s*.38,.1,z,c)}cu2(c);ground(4.1,-10.35,1.7,1.5);
 function cu2(c){const q=soft(.42,.42,.16,.075,M.cream,0,.74,-.14,c);q.rotation.x=-.25}
 lamp(2.6,3.3,-9.8,9,7);
}

/* ---------- Table ---------- */
{const g=group(-3.4,0,-13.7);ground(-3.4,-13.7,3,3);cyl(.95,.95,.05,M.oak,0,.76,0,g,48);cyl(.09,.13,.7,M.oak,0,.38,0,g);cyl(.45,.5,.06,M.oak,0,.04,0,g);
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.5,c=group(Math.sin(a)*1.2,0,Math.cos(a)*1.2,a+Math.PI,g);soft(.44,.06,.44,.025,M.door,0,.47,0,c);for(const x of [-.18,.18]){for(const z of [-.18,.18])cyl(.02,.015,.46,M.wood,x,.23,z,c);cyl(.018,.018,.5,M.wood,x,.72,-.2,c)}soft(.44,.18,.04,.018,M.wood,0,.92,-.2,c);
  const s=Math.sin(a),k=Math.cos(a);cyl(.14,.1,.015,M.china,s*.62,.795,k*.62,g);cyl(.055,.035,.08,M.china,s*.62,.845,k*.62,g);cyl(.048,.048,.005,mat('#8a4a22',.2),s*.62,.884,k*.62,g)}
 cyl(.05,.12,.14,M.china,0,.86,.05,g);cyl(.27,.27,.02,M.china,0,.935,.05,g,40);
 const cake=(m,y,h,r)=>add(new T.CylinderGeometry(r,r,h,40,1,false,.5,5.5),m,0,y,.05,g);cake(mat('#e9b678',.9),1,.1,.21);cake(M.cream,1.07,.05,.215);cake(mat('#e9b678',.9),1.12,.07,.21);cake(mat('#e8707a',.6),1.17,.035,.22);for(let i=0;i<8;i++)ball(.026,M.red,Math.cos(i*.7-1.0+Math.PI)*.16,1.205,.05+Math.sin(i*.7-1.0+Math.PI)*.16,g);
 const tp=ball(.12,M.pot,-.42,.88,-.1,g);tp.scale.y=.85;ball(.025,M.pot,-.42,1,-.1,g);const sp=cyl(.015,.03,.16,M.pot,-.28,.91,-.1,g);sp.rotation.z=-.9;add(new T.TorusGeometry(.06,.013,8,20),M.pot,-.55,.89,-.1,g);
 cyl(.008,.008,1.5,M.black,0,3.25,0,g);add(new T.SphereGeometry(.36,36,16,0,7,0,1.5),mat('#d9573f',.4,{side:T.DoubleSide}),0,2.2,0,g).castShadow=false;ball(.09,M.bulb,0,2.27,0,g).castShadow=false;halo(1.8,0,2.2,0,g,.45);spot(-3.4,3.7,-13.6,-3.4,0,-13.7,30,.85);
}

/* ---------- Record player (back wall) ---------- */
let disc;
{const g=group(-1.6,0,-17.45);ground(-1.6,-17.3,2.8,1.4);soft(2.1,.62,.5,.03,M.wood,0,.5,0,g);for(const s of [-1,1]){box(.96,.5,.02,M.oak,s*.51,.5,.25,g);ball(.025,M.brass,s*.1,.52,.28,g);for(const z of [-.17,.17])cyl(.025,.018,.2,M.dark,s*.95,.1,z,g)}
 soft(.62,.13,.44,.025,M.red,-.1,.88,0,g);disc=group(-.16,.955,0,0,g);cyl(.185,.185,.012,M.black,0,0,0,disc,48);cyl(.06,.06,.014,M.mustard,0,0,0,disc);box(.02,.002,.1,M.cream,.03,.008,0,disc);const arm=box(.012,.012,.26,M.brass,.12,.985,0,g);arm.rotation.y=.35;cyl(.025,.03,.05,M.brass,.15,.97,-.13,g);
 const lid=soft(.62,.42,.04,.018,M.red,-.1,1.13,-.24,g);lid.rotation.x=-.2;
 const sl=(x,c1,c2)=>{const s=add(new T.BoxGeometry(.34,.34,.012),mat('#fff',.7,{map:paint(128,128,c=>{c.fillStyle=c1;c.fillRect(0,0,128,128);c.fillStyle=c2;c.beginPath();c.arc(64,64,38,0,7);c.fill();c.fillStyle=c1;c.beginPath();c.arc(64,64,16,0,7);c.fill()})}),x,.98,-.08,g);s.rotation.set(-.2,0,0)};sl(-.72,'#e6a736','#24545c');
 cyl(.08,.1,.24,M.china,.7,.94,0,g);add(new T.CylinderGeometry(.13,.22,.26,32,1,true),M.shade,.7,1.2,0,g).castShadow=false;halo(1.7,.7,1.2,.1,g,.5);lamp(-.9,1.35,-16.9,6,6);
 picture(-1.6,2.35,-17.76,0,1.7,1.1,(c,w,h)=>{c.fillStyle='#f3d9bd';c.fillRect(0,0,w,h);c.fillStyle='#2d6670';c.fillRect(0,h*.6,w,h*.4);c.fillStyle='#d9573f';c.beginPath();c.moveTo(w*.3,h*.66);c.lineTo(w*.72,h*.66);c.lineTo(w*.64,h*.8);c.lineTo(w*.37,h*.8);c.fill();c.fillStyle='#fffaf0';c.beginPath();c.moveTo(w*.52,h*.12);c.lineTo(w*.52,h*.62);c.lineTo(w*.74,h*.62);c.fill();c.fillStyle='#e6a736';c.beginPath();c.moveTo(w*.5,h*.2);c.lineTo(w*.5,h*.62);c.lineTo(w*.34,h*.62);c.fill();c.fillStyle='#8fc0bd';for(let i=0;i<9;i++)c.fillRect(w*(.05+i*.107),h*(.86+.05*(i%2)),w*.06,5)});
 // tall plant in the far corner
 const p=group(-4.4,0,-16.9);cyl(.32,.24,.5,M.pot,0,.26,0,p);ground(-4.4,-16.9,1.3,1.3);const ls=new T.Shape();ls.moveTo(0,0);ls.bezierCurveTo(.26,.2,.24,.7,0,1);ls.bezierCurveTo(-.24,.7,-.26,.2,0,0);const lg=new T.ShapeGeometry(ls,10),q=lg.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,-.35*q.getY(i)**2+Math.abs(q.getX(i))*.35);lg.computeVertexNormals();
 for(let i=0;i<15;i++){const a=i*2.4,h=.5+i*.1,l=add(lg,M.leaf,Math.sin(a)*.08,h,Math.cos(a)*.08,p);l.rotation.order='YXZ';l.rotation.set(-(1-i*.05),a+Math.PI,0);l.rotation.x=-(1.05-i*.055);l.scale.setScalar(.95-i*.02)}cyl(.03,.04,1.7,M.dark,0,1.1,0,p);
}

/* ---------- The gifts ---------- */
const gifts=[];
const paper=(kind,a,b)=>paint(256,256,(c)=>{c.fillStyle=a;c.fillRect(0,0,256,256);c.fillStyle=b;if(kind=='dot')for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.beginPath();c.arc(x*64+(y%2)*32+16,y*64+32,11,0,7);c.fill()}
 if(kind=='stripe')for(let x=0;x<4;x++)c.fillRect(x*64,0,26,256);if(kind=='check')for(let y=0;y<4;y++)for(let x=0;x<4;x++)if((x+y)%2)c.fillRect(x*64,y*64,64,64);
 if(kind=='star')for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.beginPath();for(let i=0;i<10;i++){const r=i%2?7:18,t=i*Math.PI/5-Math.PI/2;c.lineTo(x*64+(y%2)*32+16+Math.cos(t)*r,y*64+32+Math.sin(t)*r)}c.fill()}});
const PAPERS=[['dot','#c9303c','#fff1dc'],['','#f3c247',''],['stripe','#fff1dc','#d9573f'],['star','#22616b','#ffd98a'],['','#e97f8f',''],['check','#f7d9c4','#e88f82'],['','#7a4a86',''],['dot','#fff1dc','#22616b'],['stripe','#7a4a86','#c79ad0'],['','#c9303c',''],['star','#e97f8f','#fff1dc'],['','#2f7f88','']].map(([k,a,b])=>[mat('#fff',.5,{map:paper(k,a,b)}),a]);
const RIB=['#ffd98a','#c9303c','#22616b','#fff1dc','#f3c247','#e97f8f'].map(c=>mat(c,.3,{side:T.DoubleSide,envMapIntensity:.9}));
const FUR=mat('#c48a4a',1), BELLY=mat('#efd2a4',1), STARMAT=mat('#ffd56a',.28,{metalness:.55,emissive:'#ffbf55',emissiveIntensity:.4});
const STARGEO=(()=>{const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.38:1,a=i*Math.PI/5-Math.PI/2;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}s.closePath();return new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false})})();
const teddy=(k,to,fur=FUR,belly=BELLY,bow=M.red)=>{const t=group(0,0,0,0,to);t.scale.setScalar(k);const b=ball(.22,fur,0,.24,0,t);b.scale.y=1.1;ball(.15,belly,0,.24,.1,t).scale.y=1.15;ball(.175,fur,0,.58,.02,t);ball(.075,belly,0,.54,.16,t);ball(.022,M.black,0,.57,.23,t);for(const s of [-1,1]){ball(.065,fur,s*.13,.73,0,t);ball(.04,belly,s*.13,.73,.04,t);ball(.018,M.black,s*.065,.62,.175,t);const a=ball(.085,fur,s*.23,.32,.07,t);a.scale.set(.8,1.6,.8);a.rotation.z=s*.6;const l=ball(.1,fur,s*.15,.09,.2,t);l.scale.z=1.6;ball(.06,belly,s*.15,.09,.33,t).scale.z=.5;const w=ball(.06,bow,s*.07,.42,.17,t);w.scale.set(1.2,.75,.5)}ball(.03,bow,0,.42,.2,t);return t};
const bow=(k,m,to,y)=>{const g=group(0,y,0,.6,to);g.scale.setScalar(k);for(let i=0;i<6;i++){const p=group(0,0,0,i*Math.PI/3,g),l=add(new T.TorusGeometry(.13,.045,8,22),m,.13,.07,0,p);l.scale.set(1,.62,1);l.rotation.z=.45;l.scale.z=1.5}ball(.07,m,0,.1,0,g);for(const s of [-1,1]){const t=box(.32,.012,.09,m,s*.28,.012,.12*s,g);t.rotation.y=s*.5}};
const gift=(x,y,z,w,h,d,ry,pi,ri,top)=>{const g=group(x,y,z,ry),[m]=PAPERS[pi],r=RIB[ri],b=Math.min(w,d)*.13,lh=Math.max(.09,h*.2),bh=h-lh;
 box(w,bh,d,m,0,bh/2,0,g);box(w+.008,bh,b,r,0,bh/2,0,g);box(b,bh,d+.008,r,0,bh/2,0,g);
 let inside=null,bear=null,pal=null,stars=[];if(top){inside=group(0,bh,0,0,g);box(w*.9,.006,d*.9,M.dark,0,.004,0,inside);const s=Math.min(w,d),tone=s<.48?0:s<.7?1:2,fur=mat(['#f3d7b0','#c48a4a','#8a5530'][tone],1),belly=mat(['#fff4e4','#efd2a4','#e4c39a'][tone],1),bow=mat(['#e8b04a','#c9303c','#22616b'][tone],.75),starMat=mat(['#ffe9a8','#ffd56a','#f0a24a'][tone],.28,{metalness:.55,emissive:['#ffe9a8','#ffbf55','#e08930'][tone],emissiveIntensity:.4}),drop=-(y+bh);bear=teddy(s*(tone===0?.9:tone===1?1.12:1.32),inside,fur,belly,bow);bear.position.set(-w*.08,-h*1.05,0);bear.userData={x0:-w*.08,z0:0,x1:-s*.72,z1:d*.55,y0:-h*1.05,yp:.1,y1:drop};pal=teddy(s*(tone===0?.62:tone===1?.78:.92),inside,belly,fur,bow);pal.position.set(w*.2,-h*1.18,d*.06);pal.userData={x0:w*.2,z0:d*.06,x1:s*.64,z1:d*.72,y0:-h*1.18,yp:.06,y1:drop};for(let i=0,n=tone===0?4:tone===1?6:8;i<n;i++){const a=i*Math.PI*2/n,sc=s*(tone===0?.14:tone===1?.2:.26),q=add(STARGEO,starMat,Math.cos(a)*w*.28,.08,Math.sin(a)*d*.28,inside);q.scale.setScalar(sc);q.userData={x0:q.position.x,z0:q.position.z,x1:Math.cos(a)*s*1.15,z1:Math.sin(a)*s*1.15,y0:.08,yp:.22+i*.035,y1:drop+sc,o:i};stars.push(q)}inside.visible=false}
 const l=group(0,bh,0,0,g);box(w+.05,lh,d+.05,m,0,lh/2,0,l);box(w+.06,lh+.008,b,r,0,lh/2,0,l);box(b,lh+.008,d+.06,r,0,lh/2,0,l);if(top)bow(Math.min(1.25,Math.max(.5,w*1.1)),r,l,lh);
 const o={g,l,inside,bear,pal,stars,bh,h,w,d,top,t:-1,open:false};g.traverse(c=>c.userData.gift=o);gifts.push(o);if(y<.1)ground(x,z,w*1.5,d*1.5,ry);return o};
[ // x, y, z, width, height, depth, turn, paper, ribbon, on top?
 [4.35,0,-16.85,1.5,1.35,1.4,.05,0,0,0],[4.4,1.35,-16.85,1.05,.8,1,-.15,3,0,0],[4.38,2.15,-16.88,.62,.5,.62,.3,4,3,1],
 [2.75,0,-17,1.25,.95,1.1,-.06,1,1,0],[2.8,.95,-17.02,.9,.72,.85,.18,2,2,0],[2.8,1.67,-17,.5,.4,.5,-.2,6,4,1],
 [4.5,0,-15.25,1.15,1,1.25,-.08,5,2,0],[4.55,1,-15.3,.8,.55,.8,.25,9,3,1],
 [1.5,0,-17.05,.8,1.4,.8,.12,11,4,1],
 [3.15,0,-15.75,.95,.62,.85,.2,8,0,0],[3.15,.62,-15.75,.6,.45,.55,-.15,7,1,1],
 [4.65,0,-13.95,.9,.75,.9,.12,3,5,0],[4.65,.75,-13.95,.55,.42,.55,-.3,1,2,1],
 [2.0,0,-15.95,.72,.5,.7,-.3,10,2,1],[3.55,0,-14.5,.75,.42,.65,.35,1,1,1],[2.5,0,-14.75,.46,.4,.46,-.25,9,0,1],[1.25,0,-15.5,.42,.36,.42,.5,7,2,1],[3.0,0,-13.75,.4,.3,.4,.15,6,5,1]
].forEach(a=>gift(...a));
{ // teddy bear
 const f=mat('#b9793f',1),k=mat('#efd2a4',1),
 t=group(1.95,0,-14.9,-.62);t.scale.setScalar(1.15);ground(1.95,-14.9,.9,.8);const b=ball(.22,f,0,.24,0,t);b.scale.y=1.1;ball(.15,k,0,.24,.1,t).scale.y=1.15;ball(.175,f,0,.58,.02,t);ball(.075,k,0,.54,.16,t);ball(.022,M.black,0,.57,.23,t);for(const s of [-1,1]){ball(.065,f,s*.13,.73,0,t);ball(.04,k,s*.13,.73,.04,t);ball(.018,M.black,s*.065,.62,.175,t);const a=ball(.085,f,s*.23,.32,.07,t);a.scale.set(.8,1.6,.8);a.rotation.z=s*.6;const l=ball(.1,f,s*.15,.09,.2,t);l.scale.z=1.6;ball(.06,k,s*.15,.09,.33,t).scale.z=.5;const w=ball(.06,M.red,s*.07,.42,.17,t);w.scale.set(1.2,.75,.5)}ball(.03,M.red,0,.42,.2,t)}
// balloons
const balloons=[];
for(const [x,y,z,c] of [[1.9,3.1,-17.1,'#c9303c'],[2.35,3.42,-16.8,'#f3c247'],[1.5,3.4,-16.9,'#e97f8f'],[2.05,2.72,-16.75,'#2f7f88'],[1.35,2.8,-17.2,'#fff1dc']]){const g=group(x,y,z);const b=ball(.25,mat(c,.22,{envMapIntensity:1.1}),0,0,0,g);b.scale.y=1.18;add(new T.ConeGeometry(.04,.06,12),b.material,0,-.31,0,g);
 const e=new T.Vector3(1.5-x,1.5-y,-17.05-z),line=new T.Line(new T.BufferGeometry().setFromPoints(new T.QuadraticBezierCurve3(new T.Vector3(0,-.33,0),new T.Vector3(e.x*.2,e.y*.6,e.z*.2),e).getPoints(14)),new T.LineBasicMaterial({color:'#ffe9d0'}));g.add(line);g.userData={y,o:rr(0,6)};balloons.push(g)}
// string lights along both walls
const bulbs=[];
{const cs=['#ffcf7a','#ff8f73','#ffe9c0','#ff7f96'],run=(a,b,n,sag)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),pts=[];for(let i=0;i<=n;i++){const p=A.clone().lerp(B,i/n);p.y-=sag*4*(i/n)*(1-i/n);pts.push(p);if(i%2){const m=glow(cs[(i>>1)%4],2);const s=ball(.036,m,p.x,p.y-.05,p.z);s.castShadow=false;const h=halo(.42,p.x-(p.x>5?.2:0),p.y-.05,p.z+(p.x>5?0:.2),scene,.6);bulbs.push(h)}}add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),60,.007,5),M.black).castShadow=false};
 run([.4,3.7,-17.72],[2.9,3.7,-17.72],18,.45);run([2.9,3.7,-17.72],[5.2,3.75,-17.68],16,.4);run([5.2,3.75,-17.68],[5.2,3.7,-14.9],18,.45);run([5.2,3.7,-14.9],[5.2,3.7,-12.1],18,.45)}
spot(1.4,3.8,-13.4,3.7,.4,-16.2,60,.95);lamp(3.4,2.9,-15.2,7,7,'#ffc78a');

/* ---------- Confetti ---------- */
const CN=260,conf=new T.InstancedMesh(STARGEO,new T.MeshBasicMaterial({color:'#fff',side:T.DoubleSide}),CN),bits=Array.from({length:CN},(_,index)=>{conf.setColorAt(index,new T.Color(pick(['#ffd56a','#ffe9a8','#fff6d8','#f3c247','#fff1dc','#ffcf7a'])));return{p:new T.Vector3(0,-9,0),v:new T.Vector3(),r:rr(0,6),life:0}});conf.frustumCulled=false;scene.add(conf);let ci=0,dummy=new T.Object3D();bits.forEach((b,i)=>{dummy.position.copy(b.p);dummy.updateMatrix();conf.setMatrixAt(i,dummy.matrix)});
const burst=p=>{for(let i=0;i<60;i++){const b=bits[ci++%CN];b.p.copy(p);b.v.set(rr(-1.3,1.3),rr(2,4.2),rr(-.9,1.5));b.life=2.6}};

/* ---------- Camera path ---------- */
const keys=PATH.map(k=>{const [x,y,z]=k.pos,[a,b,c]=k.look;return[x,y,z,Math.atan2(-(a-x),-(c-z)),Math.atan2(b-y,Math.hypot(a-x,c-z))]}),ts=PATH.map(k=>k.at);
// monotone cubic: smooth through every key, never overshoots into furniture
const slopes=keys[0].map((_,c)=>{const n=ts.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((keys[i+1][c]-keys[i][c])/(ts[i+1]-ts[i]));m[0]=d[0];m[n-1]=0;for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);return m});
const at=p=>{let i=0;while(i<ts.length-2&&p>ts[i+1])i++;const h=ts[i+1]-ts[i],t=(p-ts[i])/h,t2=t*t,t3=t2*t;return keys[0].map((_,c)=>(2*t3-3*t2+1)*keys[i][c]+(t3-2*t2+t)*h*slopes[c][i]+(3*t2-2*t3)*keys[i+1][c]+(t3-t2)*h*slopes[c][i+1])};
cam.rotation.order='YXZ';

/* ---------- Scroll and words ---------- */
const stops=PATH.filter(k=>k.stop), cap=els.cap; let shown=0,capTimer;
const room=()=>Math.max(1, els.scroller.scrollHeight-els.scroller.clientHeight), target=()=>quiet?0:Math.min(1,Math.max(0,els.scroller.scrollTop/room()));
const nearest=p=>p>=.9?stops.length-1:0;
const say=i=>{if(i===shown)return;shown=i;cap.classList.add('out');clearTimeout(capTimer);capTimer=setTimeout(()=>{const words=stops[i].stop;if(words){cap.children[0].textContent=words[0];cap.children[1].textContent=words[1];if(cap.children[2])cap.children[2].textContent=words[2]||'';cap.parentElement.classList.toggle('is-scrolling',!words[1])}cap.classList.remove('out')},calm?0:240)};

/* ---------- Opening gifts ---------- */
const ray=new T.Raycaster(),mouse=new T.Vector2();
const hit=e=>{if(cur<.9)return null;const box=canvas.getBoundingClientRect();mouse.set((e.clientX-box.left)/box.width*2-1,1-(e.clientY-box.top)/box.height*2);ray.setFromCamera(mouse,cam);const h=ray.intersectObjects(gifts.map(g=>g.g),true)[0];return h&&h.object.userData.gift};
canvas.addEventListener('click',e=>{const o=hit(e);if(!o||o.t>=0||o.top&&o.open)return;o.t=0;if(o.top)burst(o.g.localToWorld(new T.Vector3(0,o.h,0)))});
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
  const d=ease(Math.min(1,Math.max(0,(cur-.075)/.075)));if(Math.abs(d-doorWas)>.002){doors.forEach(o=>o.h.rotation.y=o.s*d*1.75);doorWas=d;renderer.shadowMap.needsUpdate=true}
  if(!calm){const f=1+.13*Math.sin(t*11)+.09*Math.sin(t*17.3+1)+.07*Math.sin(t*5.1);fireLight.intensity=9*f;flames.forEach(m=>{const u=m.userData;m.scale.y=u.s*(1+.16*Math.sin(t*9+u.o)+.1*Math.sin(t*15+u.o*2));m.rotation.z=.07*Math.sin(t*6+u.o)});
    disc.rotation.y=-t*3.4;balloons.forEach(b=>b.position.y=b.userData.y+Math.sin(t*.8+b.userData.o)*.03);bulbs.forEach((b,i)=>b.material.opacity=.45+.25*Math.sin(t*1.6+i*1.7))}
  for(const o of gifts)if(o.t>=0){o.t+=dt*(calm?9:o.top?.82:1.15);const k=Math.min(1,o.t);if(o.top){const pop=Math.min(1,k/.34),rise=1-(1-pop)**3,fall=Math.max(0,Math.min(1,(k-.34)/.4)),e=fall*fall,shut=k<=.74?0:ease((k-.74)/.26),a=rise*(1-shut);o.l.position.set(o.w*.42*a,o.bh+Math.sin(Math.min(1,a)*Math.PI*.62)*o.h*.62,0);o.l.rotation.z=-.75*a;o.inside.visible=rise>.02;if(o.bear){const u=o.bear.userData,y=u.y0+(u.yp-u.y0)*rise;o.bear.position.set(u.x0+(u.x1-u.x0)*e,y+(u.y1-y)*e,u.z0+(u.z1-u.z0)*e);o.bear.rotation.y=rise*.45+e*.4}if(o.pal){const u=o.pal.userData,y=u.y0+(u.yp-u.y0)*rise;o.pal.position.set(u.x0+(u.x1-u.x0)*e,y+(u.y1-y)*e,u.z0+(u.z1-u.z0)*e);o.pal.rotation.y=-rise*.35-e*.3}o.stars.forEach(s=>{const u=s.userData,y=u.y0+(u.yp-u.y0)*rise;s.position.set(u.x0+(u.x1-u.x0)*e,y+(u.y1-y)*e,u.z0+(u.z1-u.z0)*e);s.rotation.set(-.35+rise*.5,u.o+rise*1.4+e,e*(u.o%2?1:-1))})}else o.g.rotation.z=Math.sin(k*Math.PI*5)*.025*(1-k);
    if(k>=1){o.t=-1;if(o.top){o.open=true;o.l.position.set(0,o.bh,0);o.l.rotation.z=0;if(o.inside)o.inside.visible=true}renderer.shadowMap.needsUpdate=true}}
  let live=false;bits.forEach((b,i)=>{if(b.life<=0)return;live=true;b.life-=dt;b.v.y-=5.2*dt;b.v.multiplyScalar(1-1.3*dt);b.p.addScaledVector(b.v,dt);if(b.p.y<.05){b.p.y=.05;b.v.set(0,0,0)}dummy.position.copy(b.p);dummy.rotation.set(b.r+t*5,b.r*2+t*3,0);dummy.scale.setScalar(Math.min(1,Math.max(0,b.life*2))*.07);dummy.updateMatrix();conf.setMatrixAt(i,dummy.matrix)});if(live)conf.instanceMatrix.needsUpdate=true;
  say(nearest(cur));els.bar.style.transform=`scaleX(${cur})`;
  renderer.render(scene,cam);
  if(!canvas.classList.contains('on'))canvas.classList.add('on');
};
renderer.shadowMap.needsUpdate=true;
let raf=0;
if(quiet) frame(0);
else{
  const loop=ms=>{raf=requestAnimationFrame(loop);frame(ms)};
  raf=requestAnimationFrame(loop);
}
return ()=>{
  cancelAnimationFrame(raf);
  removeEventListener('resize',onResize);
  ro.disconnect();
  releaseWalkRenderer(renderer);
};
}
return () => {};
}
