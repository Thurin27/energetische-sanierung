/* 3D-Betriebsgelände. x = Ost, z = Süd, Einheit Meter. */
const SZ=(()=>{
const T=THREE;let ren,scene,cam,sun,hemi,klein=false,ok=false,cv;
const col=[],pick=[],marks={},upd=[],geb={};      // Kollision, Anklickbares, Marker, Animationen, Bauteile
const pl={x:-6,z:44,y:0,yaw:0,pitch:-0.04,v:0,dach:false},keys={},joy={x:0,y:0};
let modus='gehen',orb={a:0.5,e:0.75,r:120,x:4,z:2},flug=null,ziel=null,onNah=()=>{},onTipp=()=>{},nah=null,stunde=11,jahr=172,sonne=0.8,qual=1;
const mats={};
const M=(c,o={})=>{const k=c+JSON.stringify(o);return mats[k]||(mats[k]=new T.MeshLambertMaterial({color:c,...o}))};
const box=(w,h,d,x,y,z,c,p=scene,o)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),typeof c==='string'?M(c,o):c);m.position.set(x,y,z);m.castShadow=h>0.15;m.receiveShadow=true;p.add(m);return m};
const cyl=(r1,r2,h,x,y,z,c,p=scene,n=14)=>{const m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),typeof c==='string'?M(c):c);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
const kug=(r,x,y,z,c,p)=>{const m=new T.Mesh(new T.SphereGeometry(r,12,9),M(c));m.position.set(x,y,z);m.castShadow=true;p.add(m);return m};
const tex=(w,h,f,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;if(rx){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}return t};
const sperr=(x1,z1,x2,z2,id)=>{const c={x1:Math.min(x1,x2),x2:Math.max(x1,x2),z1:Math.min(z1,z2),z2:Math.max(z1,z2),id,an:true};col.push(c);return c};
const schild=(txt,x,y,z,b=6,ry=0,bg='#23282b',fg='#fff',p=scene)=>{const t=tex(512,128,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;let s=66;g.font=`700 ${s}px Barlow,Arial`;while(g.measureText(txt).width>w-40)g.font=`700 ${--s}px Barlow,Arial`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+4)});
 const m=new T.Mesh(new T.PlaneGeometry(b,b/4),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry;p.add(m);return m};
const G=(id,vis=true)=>{const g=new T.Group();g.visible=vis;scene.add(g);if(id)geb[id]=g;return g};
/* ---------- Bausteine ---------- */
let pvMat,glasM,lampM;
const pvFl=(w,d,p,x,y,z,rx=0,rz=0)=>{const m=pvMat.clone();m.map=pvMat.map.clone();m.map.needsUpdate=true;m.map.repeat.set(Math.max(1,Math.round(w/1.15)),Math.max(1,Math.round(d/1.75)));const q=new T.Mesh(new T.BoxGeometry(w,0.06,d),[M('#1b2530'),M('#1b2530'),m,M('#1b2530'),M('#1b2530'),M('#1b2530')]);q.position.set(x,y,z);q.rotation.set(rx,0,rz);q.castShadow=true;p.add(q);return q};
function baum(x,z,s=1,p=scene){cyl(0.16*s,0.24*s,2.2*s,x,1.1*s,z,'#6b4e34',p,8);const c=['#4f7a3a','#5b8a42','#476f35'];for(let i=0;i<4;i++){const a=i*1.7+x;kug((1.5-i*0.17)*s,x+Math.cos(a)*0.7*s*(i>0),(2.9+i*0.55)*s,z+Math.sin(a)*0.7*s*(i>0),c[i%3],p)}}
function mensch(x,z,ry,o){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;(o.p||scene).add(g);
 [-0.1,0.1].forEach(s=>{cyl(0.075,0.07,0.82,s,0.45,0,o.hose||'#2c3440',g,8);box(0.12,0.09,0.27,s,0.045,0.05,'#1c1c1c',g)});
 const t=cyl(0.2,0.17,0.62,0,1.15,0,o.hemd,g,12);t.scale.z=0.65;
 if(o.weste){const w=cyl(0.212,0.185,0.5,0,1.17,0,o.weste,g,12);w.scale.z=0.68;const r=cyl(0.215,0.212,0.05,0,1.12,0,'#e9eef0',g,12);r.scale.z=0.68}
 [-1,1].forEach(s=>{const a=cyl(0.05,0.045,0.58,s*0.25,1.13,0.02,o.hemd,g,8);a.rotation.z=s*0.12;kug(0.05,s*0.285,0.83,0.03,o.haut,g)});
 cyl(0.055,0.06,0.1,0,1.5,0,o.haut,g,8);const k=kug(0.125,0,1.66,0,o.haut,g);k.scale.set(0.92,1.12,0.98);
 [-0.045,0.045].forEach(s=>{kug(0.018,s,1.68,0.112,'#fff',g);kug(0.010,s,1.68,0.128,'#20262b',g)});box(0.05,0.010,0.01,0,1.60,0.118,'#9c4f45',g);
 if(o.helm){const h=new T.Mesh(new T.SphereGeometry(0.15,14,8,0,6.3,0,1.6),M(o.helm));h.position.set(0,1.71,0);g.add(h);cyl(0.18,0.18,0.015,0,1.715,0.02,o.helm,g,16)}
 else{const h=new T.Mesh(new T.SphereGeometry(0.137,14,10,0,6.3,0,1.75),M(o.haar));h.position.set(0,1.69,-0.018);g.add(h);if(o.lang){const l=kug(0.13,0,1.56,-0.06,o.haar,g);l.scale.set(1,1.35,0.6)}}
 let ziel=ry;upd.push(t=>{g.scale.y=1+Math.sin(t*1.6+x)*0.004;const dx=pl.x-x,dz=pl.z-z;ziel=dx*dx+dz*dz<80&&modus==='gehen'?Math.atan2(dx,dz):ry;let q=ziel-g.rotation.y;q=Math.atan2(Math.sin(q),Math.cos(q));g.rotation.y+=q*0.08});return g}
const rad=(g,x,z,r)=>{const m=cyl(r,r,0.28,x,r,z,'#1a1c1e',g,16);m.rotation.z=Math.PI/2;const n=cyl(r*0.5,r*0.5,0.3,x,r,z,'#b9c0c4',g,10);n.rotation.z=Math.PI/2};
function transporter(x,z,ry,c,p){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;p.add(g);box(1.95,1.75,3.6,0,1.35,-0.75,c,g);const f=new T.Shape();f.moveTo(0,0);f.lineTo(1.6,0);f.lineTo(1.55,0.65);f.lineTo(0.75,0.85);f.lineTo(0.2,1.7);f.lineTo(0,1.72);const e=new T.Mesh(new T.ExtrudeGeometry(f,{depth:1.9,bevelEnabled:false}),M(c));e.rotation.y=-Math.PI/2;e.position.set(0.95,0.5,1.05);e.castShadow=true;g.add(e);
 const s=box(1.7,0.9,0.04,0,1.78,1.58,'#27343d',g);s.rotation.x=-0.57;[-1,1].forEach(q=>{box(0.02,0.55,0.75,q*0.985,1.75,1.4-0.3,'#27343d',g);box(0.35,0.18,0.05,q*0.7,0.95,2.63,'#f5f3df',g);box(0.12,0.3,0.03,q*0.88,1.2,-2.56,'#b3262e',g);rad(g,q*0.86,1.75,0.36);rad(g,q*0.86,-1.6,0.36)});box(1.97,0.16,5.1,0,0.55,0,'#2b3135',g);return g}
function lkw(x,z,ry,c,p){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;p.add(g);box(2.4,0.3,8.6,0,0.95,-0.2,'#2b3135',g);box(2.4,2.3,1.9,0,2.2,3.2,c,g);const s=box(2.15,1.0,0.05,0,2.65,4.17,'#27343d',g);[-1,1].forEach(q=>{box(0.03,0.75,0.9,q*1.21,2.65,3.5,'#27343d',g);box(0.4,0.22,0.05,q*0.85,1.35,4.17,'#f5f3df',g);[2.9,-1.6,-3].forEach(r=>rad(g,q*1.05,r,0.5));box(0.1,0.5,0.15,q*1.35,2.8,4.1,'#1c1f21',g)});
 const t=cyl(1.12,1.12,5.4,0,2.35,-1.1,'#d9dee0',g,22);t.rotation.x=Math.PI/2;[-3.4,-1.1,1.2].forEach(q=>{const r=cyl(1.15,1.15,0.12,0,2.35,q,c,g,22);r.rotation.x=Math.PI/2});const h=cyl(0.55,0.55,0.4,0,2.4,-4,c,g,16);h.rotation.x=Math.PI/2;return g}
function radlader(x,z,ry,c,p){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;p.add(g);box(1.7,0.9,2.2,0,1.35,-1.1,c,g);box(1.5,1.5,1.3,0,2.3,-0.1,'#27343d',g);box(1.6,0.1,1.45,0,3.08,-0.1,c,g);box(1.2,0.6,1.4,0,1.15,1,'#33393d',g);[-1,1].forEach(q=>{rad(g,q*1.0,-1.2,0.68);rad(g,q*1.0,1.15,0.68);const a=box(0.18,0.25,2,q*0.5,1.2,2.2,c,g);a.rotation.x=0.25});const s=box(2.4,0.85,0.9,0,0.55,3.3,'#4a5156',g);return g}
function saeule(x,z,p,dc){box(dc?0.8:0.35,dc?2:1.45,dc?0.6:0.25,x,dc?1:0.72,z,'#eef1f2',p);box(dc?0.5:0.24,0.3,0.02,x,dc?1.5:1.15,z+(dc?0.31:0.135),'#1f7a5a',p)}
function rohr(pts,c,r=0.1,p=scene){const q=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)),false,'catmullrom',0.05);const m=new T.Mesh(new T.TubeGeometry(q,pts.length*8,r,8),M(c));p.add(m);return q}
/* Räume haben eigenes Licht: Farben leuchten leicht selbst */
const hell=(g,f=0.3)=>g.traverse(m=>{if(m.isMesh&&m.material.isMeshLambertMaterial){const k='h'+f+m.material.uuid;if(!mats[k]){const c=m.material.clone();c.emissive=c.color.clone();c.emissiveIntensity=f;mats[k]=c}m.material=mats[k]}});
const text=(z,x,y,zz,b,h,p,ry=0,bg='#dfe5e6',fg='#1b1f21')=>{const t=tex(512,Math.round(512*h/b),(g,w,H)=>{g.fillStyle=bg;g.fillRect(0,0,w,H);g.fillStyle=fg;z.forEach((q,i)=>{let f=H/(z.length+0.8)*0.78;do g.font=`${i?400:700} ${f--}px Barlow,Arial`;while(g.measureText(q).width>w-44);g.fillText(q,24,H/(z.length+0.8)*(i+1.05))})});const m=new T.Mesh(new T.PlaneGeometry(b,h),new T.MeshBasicMaterial({map:t}));m.position.set(x,y,zz);m.rotation.y=ry;p.add(m);return m};
/* Wand mit Öffnungen: entlang x (ax='x') oder z. oeff: [von,bis,unten,oben] */
function wand(p,ax,a,b,q,h,dk,c,oeff=[],kol=true){const seg=(u,v,y0,y1)=>{if(v-u<0.02||y1-y0<0.02)return;ax==='x'?box(v-u,y1-y0,dk,(u+v)/2,(y0+y1)/2,q,c,p):box(dk,y1-y0,v-u,q,(y0+y1)/2,(u+v)/2,c,p);if(kol&&y0<1.2)ax==='x'?sperr(u,q-dk/2,v,q+dk/2):sperr(q-dk/2,u,q+dk/2,v)};
 let u=a;oeff.sort((m,n)=>m[0]-n[0]).forEach(o=>{seg(u,o[0],0,h);seg(o[0],o[1],0,o[2]);seg(o[0],o[1],o[3],h);u=o[1]});seg(u,b,0,h)}
/* ---------- Gelände ---------- */
function gelaende(){
 const gras=tex(256,256,(g,w,h)=>{g.fillStyle='#7f9f5b';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=['#75954f','#8bab66','#6d8d4a','#93b06d'][i%4];g.fillRect(Math.random()*w,Math.random()*h,2,3)}},40,40);
 const asph=tex(256,256,(g,w,h)=>{g.fillStyle='#777b7c';g.fillRect(0,0,w,h);for(let i=0;i<3200;i++){g.fillStyle=['#6e7273','#828687','#7b7f80'][i%3];g.fillRect(Math.random()*w,Math.random()*h,2,2)}},22,14);
 const fl=(w,d,x,z,y,m)=>{const q=new T.Mesh(new T.PlaneGeometry(w,d),m);q.rotation.x=-Math.PI/2;q.position.set(x,y,z);q.receiveShadow=true;scene.add(q);return q};
 fl(420,420,0,0,-0.02,new T.MeshLambertMaterial({map:gras}));
 const am=new T.MeshLambertMaterial({map:asph});fl(82,82,26,0,0.0,am);fl(24,10,-24,29,0.0,am);fl(400,9,0,58,0.0,M('#5f6364'));fl(12,16,-6,46,0.012,am);
 for(let x=-190;x<190;x+=8)box(3,0.01,0.16,x,0.01,58,'#f2f2ee');
 [[-66,-41,-66,42],[67.5,-41,67.5,42],[-66,-41,67.5,-41],[-66,42,-12,42],[0,42,67.5,42]].forEach(([a,b,c,d])=>{const L=Math.hypot(c-a,d-b),n=Math.ceil(L/3),g=G();for(let i=0;i<=n;i++)box(0.07,1.9,0.07,a+(c-a)*i/n,0.95,b+(d-b)*i/n,'#4c5a52',g);const m=new T.Mesh(new T.PlaneGeometry(L,1.7),new T.MeshLambertMaterial({map:tex(64,64,(q,w,h)=>{q.strokeStyle='#5f7067';q.lineWidth=3;q.beginPath();q.moveTo(0,0);q.lineTo(w,h);q.moveTo(w,0);q.lineTo(0,h);q.stroke()},L*2.5,4),transparent:true,side:T.DoubleSide,alphaTest:0.3}));m.position.set((a+c)/2,0.95,(b+d)/2);m.rotation.y=a===c?Math.PI/2:0;g.add(m);sperr(Math.min(a,c)-0.3,Math.min(b,d)-0.3,Math.max(a,c)+0.3,Math.max(b,d)+0.3)});
 [-12,0].forEach(x=>box(0.6,2.2,0.6,x,1.1,42,'#23282b'));schild('Lippetal Umweltdienste GmbH',-20,2.4,42.4,11,0,'#f26a1b','#1b1f21');[-24.5,-15.5].forEach(x=>box(0.15,1.6,0.15,x,0.8,42.3,'#23282b'));
 // Waage, Tankstelle, Boxen, Trafo, Teich, Nachbarn
 box(3.4,0.08,11,-6,0.045,33,'#9aa1a3');schild('Waage',-9,1.6,33,2,Math.PI/2);box(0.08,1.4,0.08,-9,0.7,33,'#23282b');
 const tk=G('tank');box(5,0.25,4,0,4.2,-37,'#f26a1b',tk);[[-2,-38.5],[2,-38.5]].forEach(a=>box(0.2,4.1,0.2,a[0],2.05,a[1],'#d5dadb',tk));box(0.7,1.5,0.5,0,0.75,-37,'#e9eced',tk);box(0.5,0.35,0.03,0,1.2,-36.73,'#23282b',tk);schild('Diesel',0,4.2,-34.98,1.6,0,'#f26a1b','#1b1f21',tk);sperr(-0.6,-37.5,0.6,-36.5);
 ['#8a6a44','#6f7a80','#a34f35','#5f7d58'].forEach((c,i)=>{const x=22+i*7;box(0.4,2.4,6,x-3.2,1.2,-36.5,'#b9bdb9');box(6.4,2.4,0.4,x,1.2,-39.5,'#b9bdb9');const k=new T.Mesh(new T.ConeGeometry(2.7,2.2,9),M(c));k.position.set(x,1.05,-37);k.castShadow=true;scene.add(k);schild(['Altholz','Metall','Bauschutt','Grünschnitt'][i],x,2.1,-39.27,2.8);sperr(x-3.4,-39.9,x+2.9,-34.6)});box(0.4,2.4,6,46.2,1.2,-36.5,'#b9bdb9');
 box(3.4,2.5,2.8,60,1.25,-34,'#c9cfc6');box(3.7,0.2,3.1,60,2.6,-34,'#5a625b');[-0.75,0.75].forEach(a=>box(1.3,2,0.05,60+a,1.05,-32.58,'#7d8a7e'));schild('Trafo 10 kV / 0,4 kV',60,2.25,-32.52,2.6,0,'#ffd23f','#1b1f21');sperr(58.2,-35.5,61.8,-32.5);
 const te=new T.Mesh(new T.CircleGeometry(6,28),new T.MeshPhongMaterial({color:'#4b7f8c',shininess:90,transparent:true,opacity:0.9}));te.rotation.x=-Math.PI/2;te.position.set(-26,0.03,-33);scene.add(te);for(let i=0;i<26;i++){const a=i*0.242;const s=kug(0.35+(i%3)*0.12,-26+Math.cos(a)*6.1,0.08,-33+Math.sin(a)*6.1,'#a9aca4',scene);s.scale.y=0.6}for(let i=0;i<30;i++){const a=2.4+i*0.05,r=5.1+(i%4)*0.2;cyl(0.02,0.03,1.3+(i%5)*0.15,-26+Math.cos(a)*r,0.6,-33+Math.sin(a)*r,'#6f8c3f',scene,5)}sperr(-31,-38,-21,-28);
 for(const[x,z,s]of[[-62,36,1.2],[-60,2,1.1],[-52,-3,1],[-62,-36,1.3],[-40,-37,1.1],[-12,-38,1],[-60,18,1.1],[-46,37,1],[-16,38,0.8]])baum(x,z,s);
 const we=geb.wiese=G();[[-58,-12,1.1],[-40,-14,1],[-50,-25,1.2],[-36,-27,0.9]].forEach(b=>baum(...b,we));
 const haus=(x,z,c,r)=>{box(9,5.4,10,x,2.7,z,c);const s=new T.Shape();s.moveTo(-5.3,0);s.lineTo(0,3.6);s.lineTo(5.3,0);const d=new T.Mesh(new T.ExtrudeGeometry(s,{depth:10.6,bevelEnabled:false}),M(r));d.position.set(x,5.4,z-5.3);d.castShadow=true;scene.add(d);for(let i=-1;i<2;i+=2)for(let j=0;j<2;j++)box(0.05,1.2,1.3,x-4.52,1.6+j*2.4,z+i*2.4,'#33444e')};
 haus(82,28,'#e6ddcb','#8c4a34');haus(82,10,'#d9d3c8','#5b4a42');haus(82,-8,'#ece8df','#8c4a34');[[74,20,1],[74,0,1.1],[74,36,0.9]].forEach(b=>baum(...b));
 for(let i=0;i<9;i++)haus(-90+i*21+(i%2)*3,76,['#e6ddcb','#c9c2b6','#ece8df'][i%3],['#5b4a42','#8c4a34'][i%2]);
}
/* ---------- Verwaltung: x -42..-18, z 12..24 ---------- */
function verwaltung(){const g=geb.verw=G(),W1='#c9b99c',o=[];
 for(let i=0;i<9;i++){const x=-41+i*2.6;if(i!==4)o.push([x,x+1.7,0.95,2.45])}
 wand(g,'x',-42,-18,24,3.2,0.3,W1,[...o,[-30.9,-29.1,0,2.4]]);wand(g,'x',-42,-18,12,3.2,0.3,W1,[]);wand(g,'z',12,24,-42,3.2,0.3,W1,[]);wand(g,'z',12,24,-18,3.2,0.3,W1,[]);
 box(24.3,3.2,12.3,-30,4.8,18,W1,g);box(24,0.12,12,-30,3.14,18,'#dcdcd6',g);box(24,0.05,12,-30,0.025,18,'#a7a19a',g);
 const at=geb.attika=G();[[24.6,0.25,0,6.1],[24.6,0.25,0,-6.1]].forEach(a=>box(a[0],0.45,a[1],-30,6.6,18+a[3],'#8b9195',at));[-12.2,12.2].forEach(a=>box(0.25,0.45,12.3,-30+a,6.6,18,'#8b9195',at));
 const da=geb.dachAlt=G();box(24,0.06,12,-30,6.43,18,'#6d6a66',da);for(let i=0;i<6;i++)cyl(0.6+(i%3)*0.3,0.6+(i%3)*0.3,0.02,-39+i*3.8,6.47,15+(i%2)*5,'#55646b',da);
 cyl(0.3,0.3,1.6,-40,7.2,13.5,'#a34f35',g);
 // Fenster in drei Zuständen
 const fen=(id,rf,gl,t)=>{const f=geb[id]=G();const setz=(x,y,z,ry)=>{const q=new T.Group();q.position.set(x,y,z);q.rotation.y=ry;f.add(q);box(1.76,1.56,0.1,0,0,0,rf,q);box(0.72,1.34,0.12,-0.41,0,0,gl,q);box(0.72,1.34,0.12,0.41,0,0,gl,q)};
  for(let i=0;i<9;i++){const x=-41+i*2.6+0.85;if(i!==4)setz(x,1.7,24+t,0);setz(x,4.9,24.1+t,0);setz(x,4.9,11.9-t,0);if(i>1)setz(x,1.7,11.8-t,0)}[14,17,20,22.4].forEach(z=>{setz(-17.8+t,4.9,z-0.4,Math.PI/2);setz(-42.2-t,4.9,z-0.4,Math.PI/2)});return f};
 const g1=new T.MeshPhongMaterial({color:'#4a6270',shininess:60}),g2=new T.MeshPhongMaterial({color:'#31505f',shininess:120,specular:'#9fc3d4'});
 fen('fenAlt','#8d8f8d',g1,0.02);fen('fenNeu','#f3f4f2',g2,0.06).visible=false;
 const w=geb.wandNeu=G(null,false);geb.wandNeu=w;const c='#e9e5da',ac='#2f7f86';// neue Fassade
 const pl=(ax,a,b,q,y0,y1,oe,cc)=>wand(w,ax,a,b,q,y1,0.2,cc,oe,false);
 pl('x',-42.3,-17.7,24.2,0,3.2,[...o.map(a=>[...a]),[-30.9,-29.1,0,2.4]],ac);pl('x',-42.3,-17.7,11.8,0,3.2,Array.from({length:7},(_,i)=>[-41+(i+2)*2.6,-41+(i+2)*2.6+1.7,0.95,2.45]),ac);pl('z',11.7,24.3,-42.25,0,3.2,[],ac);pl('z',11.7,24.3,-17.75,0,3.2,[],ac);
 const ob=(ax,a,b,q,oe)=>{const s=new T.Group();s.position.y=3.2;w.add(s);wand(s,ax,a,b,q,3.3,0.2,c,oe,false)};const o9=()=>Array.from({length:9},(_,i)=>[-41+i*2.6,-41+i*2.6+1.7,0.95,2.45]);
 ob('x',-42.3,-17.7,24.25,o9());ob('x',-42.3,-17.7,11.75,o9());const os=()=>[14,17,20,22.4].map(z=>[z-1.25,z+0.45,0.95,2.45]);ob('z',11.7,24.3,-42.27,os());ob('z',11.7,24.3,-17.73,os());
 // Tür, Innenräume
 box(0.08,2.3,1.0,-30.95,1.2,24.55,'#5b6e75',g);box(2.6,0.12,1.6,-30,2.75,24.9,'#8b9195',g);schild('Verwaltung und Labor',-30,3.45,24.5,5.5,0,'#23282b','#fff',g);
 wand(g,'z',12,24,-36,3.1,0.12,'#ecebe5',[[17,18.4,0,2.2]]);wand(g,'z',12,24,-25,3.1,0.12,'#ecebe5',[[17,18.4,0,2.2]]);
 schild('Heizraum',-35.92,2.45,17.7,1.3,Math.PI/2,'#23282b','#fff',g);schild('Labor',-25.08,2.45,17.7,1.1,-Math.PI/2,'#23282b','#fff',g);
 box(2.8,1.05,0.7,-32.5,0.52,20.4,'#7b5a3c',g);sperr(-33.9,20,-31.1,20.8);box(0.5,0.35,0.05,-32.9,1.25,20.35,'#1c1f21',g);
 [-22.5,-20].forEach(x=>{box(1.6,0.9,0.8,x,0.45,13.2,'#dfe4e5',g);cyl(0.09,0.09,0.35,x,1.08,13.2,'#6fb0bd',g);cyl(0.06,0.06,0.25,x+0.4,1.03,13.1,'#d98c3f',g)});sperr(-23.4,12,-19,13.7);
 const ha=geb.heizAlt=G();box(1.3,1.7,1.7,-40,0.9,15,'#c56a2d',ha);box(1.34,0.1,1.74,-40,1.78,15,'#8b9195',ha);box(1.1,0.42,0.05,-40,1.42,15.87,'#23282b',ha);[-0.33,-0.05].forEach((q,i)=>{const u=cyl(0.09,0.09,0.03,-40+q,1.44,15.91,'#f4f4ee',ha,20);u.rotation.x=Math.PI/2;box(0.012,0.09,0.012,-40+q,1.47,15.93,'#b3262e',ha).rotation.z=i?-0.7:0.9});box(0.1,0.1,0.03,-39.66,1.44,15.91,'#4fcf6f',ha);box(0.7,0.55,0.04,-40,0.65,15.87,'#9c5120',ha);text(['Gas-Niedertemperatur','Baujahr 1996, 63 kW','70 / 55 °C'],-40,1.06,15.88,0.62,0.24,ha);box(0.3,0.36,0.2,-41.6,1.3,17,'#e3c24a',ha);cyl(0.03,0.03,1.4,-41.6,0.5,17,'#e3c24a',ha);[-0.22,0.22].forEach(q=>{const u=cyl(0.11,0.11,0.16,-37.95+q*0.9,2.15,14.98,'#2f6f9f',ha,14);u.rotation.x=Math.PI/2});cyl(0.18,0.18,1.6,-40,2.5,14.7,'#a7adb0',ha);cyl(0.5,0.5,1.8,-38,0.9,14.6,'#d8d2bf',ha);sperr(-40.8,14,-37.4,16);
 rohr([[-39.3,1.2,15],[-38.6,2.6,15],[-36.3,2.6,15.5]],'#b3473a',0.05,ha);rohr([[-39.3,0.7,15.3],[-38.4,2.4,15.5],[-36.3,2.4,15.9]],'#3e6f9c',0.05,ha);
 const hn=geb.heizNeu=G(null,false);geb.heizNeu=hn;box(0.9,1.9,0.9,-40.2,0.95,15,'#f0f2f2',hn);box(0.4,0.25,0.03,-40.2,1.45,15.46,'#1f7a5a',hn);cyl(0.62,0.62,2.2,-38.3,1.1,14.8,'#e3e7e8',hn,20);rohr([[-39.8,1.3,15],[-38.9,2.6,15],[-36.3,2.6,15.5]],'#b3473a',0.05,hn);
 [g,ha,hn].forEach(q=>hell(q,0.22));
 const lt=G();[-37.35,-36.85].forEach(x=>box(0.05,7.4,0.05,x,3.7,11.45,'#d3a624',lt));for(let i=1;i<19;i++)box(0.5,0.04,0.04,-37.1,i*0.38,11.45,'#d3a624',lt);
}
/* ---------- Werkstatthalle: x 6..46, z -28..-8 ---------- */
function halle(){const g=geb.halle=G(),c='#b8c4c6';wand(g,'x',6,46,-8,6,0.25,c,[[12,17,0,4.6],[33,38,0,4.6]]);wand(g,'x',6,46,-28,6,0.25,c,[]);wand(g,'z',-28,-8,6,6,0.25,c,[]);wand(g,'z',-28,-8,46,6,0.25,c,[]);
 box(5,4.6,0.1,35.5,2.3,-8,'#7f8d90',g);sperr(33,-8.2,38,-7.8);[6.1,45.9].forEach(x=>{const s=new T.Shape();s.moveTo(-10,0);s.lineTo(0,2.6);s.lineTo(10,0);const m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));m.position.set(x,6,-18);m.rotation.y=Math.PI/2;g.add(m)});
 const L=Math.hypot(10.4,2.7),a=Math.atan2(2.6,10);[1,-1].forEach(s=>{const m=box(41,0.16,L,26,7.3,-18+s*5.15,'#8f9a9c',g);m.rotation.x=s*a});box(40,0.06,20,26,0.03,-18,'#a6a7a3',g);
 schild('Werkstatt und Fahrzeughalle',26,5.3,-7.82,8,0,'#23282b','#fff',g);
 const k=geb.komp=G();box(2.2,1.6,1.1,42.5,0.95,-25.5,'#2f6f9f',k);const t=cyl(0.5,0.5,2.4,39.6,1.0,-26,'#d8dcdd',k,18);t.rotation.z=Math.PI/2;box(0.62,0.42,0.04,41.9,1.42,-24.93,'#1c1f21',k);box(0.3,0.14,0.02,41.85,1.48,-24.9,'#59d68c',k);[0,1].forEach(q=>cyl(0.03,0.03,0.02,42.08,1.52-q*0.12,-24.9,q?'#b3262e':'#4fcf6f',k).rotation.x=Math.PI/2);text(['Schraubenkompressor','Nennleistung 15 kW','2500 h/a'],42.75,1.42,-24.93,0.72,0.34,k);for(let i=0;i<9;i++)box(1.9,0.03,0.03,42.5,0.35+i*0.075,-24.93,'#235a83',k);rohr([[41.4,1.2,-25.8],[41,1.7,-26],[40.6,1.5,-26]],'#b9c0c4',0.06,k);rohr([[39.6,1.5,-26],[39.6,4.6,-26.6],[8,4.6,-27.6]],'#5d8fb8',0.06,k);const mm=cyl(0.12,0.12,0.05,39.2,1.6,-25.6,'#f4f4ee',k,18);mm.rotation.x=Math.PI/2;box(1.2,1.0,0.06,42.5,2.6,-27.8,'#6d767a',k);sperr(38.2,-26.8,43.8,-24.8);
 const wr=geb.wrg=G(null,false);geb.wrg=wr;box(0.9,0.9,0.5,44.6,2.0,-26.8,'#f26a1b',wr);rohr([[43,1.7,-26],[44.2,2.2,-26.7],[44.6,4.2,-26.9],[20,4.4,-26.9]],'#b3473a',0.09,wr);
 box(4.5,0.9,0.9,10,0.45,-26.8,'#6a4d35',g);[8.6,10,11.4].forEach((x,i)=>box(0.4,0.25,0.3,x,1.02,-26.8,['#b3262e','#2f6f9f','#ffd23f'][i],g));sperr(7.7,-27.4,12.3,-26.2);
 box(0.4,4.5,0.4,22,2.25,-22,'#d3a624',g);box(0.4,4.5,0.4,25.5,2.25,-22,'#d3a624',g);sperr(21.7,-22.3,22.3,-21.7);sperr(25.2,-22.3,25.8,-21.7);
 const la=geb.lampAlt=G();geb.lampNeu=G(null,false);[13,26,39].forEach(x=>[-13,-23].forEach(z=>{cyl(0.12,0.4,0.4,x,5.4,z,'#e8dca8',la,12);box(2.4,0.08,0.28,x,5.4,z,lampM,geb.lampNeu)}));
 lkw(29,-18,Math.PI/2,'#f26a1b',g);sperr(24.5,-19.4,33.6,-16.6);
 [[14.5,-27.5],[17.5,-27.5]].forEach(([x,z])=>{for(let i=0;i<4;i++)box(2.6,0.06,0.6,x,0.4+i*0.65,z,'#4a6f8f',g);for(let i=0;i<9;i++)box(0.42,0.34,0.4,x-0.95+(i%3)*0.9,0.62+Math.floor(i/3)*0.65,z,['#b3473a','#d3a624','#5b7f4a'][i%3],g)});sperr(13,-27.9,19,-27.1);
 [g,k,wr].forEach(q=>hell(q,0.26));
}
/* ---------- Bewegliches und Bestand Ost ---------- */
function fuhrpark(){const d=geb.fzD=G(),cs=['#f26a1b','#f0f1ef'];geb.tr=[];geb.lkw=[];
 for(let i=0;i<8;i++)box(0.12,0.015,5.4,3.8+i*2.9,0.015,29,'#eceeee');
 for(let i=0;i<6;i++){const o={x:5.25+i*2.9,z:29,g:transporter(5.25+i*2.9,29,0,'#f0f1ef',d)};box(1.98,0.35,3.6,0,1.1,-0.75,'#f26a1b',o.g);o.k=sperr(o.x-1.1,26.2,o.x+1.1,31.8);geb.tr.push(o)}
 for(let i=0;i<4;i++){const x=-15+i*4.3;const o={x,z:-22,g:lkw(x,-22,0,'#f26a1b',d)};o.k=sperr(x-1.35,-27,x+1.35,-17.6);geb.lkw.push(o)}
 geb.radl={g:radlader(52,-24,-2.2,'#e0a81c',d),k:sperr(49.5,-27,54.5,-21.4)};
 const ct=geb.cont=G();[['#2f6f9f',38,14],['#4f7a4a',44,14],['#b3473a',50,14],['#4f7a4a',38,22],['#2f6f9f',44,22],['#d3a624',50,22],['#b3473a',56,22]].forEach(([c,x,z])=>{box(4.6,1.9,2.2,x,1.0,z,c,ct);for(let i=-2;i<3;i++)box(0.08,1.7,2.26,x+i*0.95,1.0,z,'#2b3135',ct);const k=sperr(x-2.4,z-1.2,x+2.4,z+1.2,'cont')});
}
/* ---------- Personen ---------- */
function leute(){mensch(-27.8,27.6,0.2,{hemd:'#2f4a6b',haut:'#e0b594',haar:'#4a3527',lang:1});mensch(18.6,-10.6,0.35,{hemd:'#35506b',haut:'#c98f6b',haar:'#1f1a17',weste:'#f26a1b',helm:'#f5f5f0'});mensch(1.4,30.5,-0.6,{hemd:'#4b5f45',haut:'#8a5a3c',haar:'#17120f',weste:'#d8e135'});mensch(66.6,20.5,-1.5,{hemd:'#8a4a5a',haut:'#e8c3a8',haar:'#b8b3aa',lang:1,p:G()})}
/* ---------- Geplantes / Gebautes ---------- */
const planM=new T.MeshLambertMaterial({color:'#2f86e8',transparent:true,opacity:0.42,depthWrite:false});
const neu={};let kolNeu=[];
function clear(g){while(g.children.length)g.remove(g.children[0])}
function baue(id,k,p){const erX=k.ort==='ost'?48:-48,erZ=k.ort==='ost'?20:-20;const anteil=(v,m)=>v/m;
 const L=Math.hypot(10,2.6),a=Math.atan2(2.6,10);
 switch(id){
 case'erw':{const c=k.std==='eff'?'#b98a57':'#d3d8d8';box(30,5.2,0.3,erX,2.6,erZ-10,c,p);box(0.3,5.2,20,erX-15,2.6,erZ,c,p);box(0.3,5.2,20,erX+15,2.6,erZ,c,p);box(12.5,5.2,0.3,erX-8.75,2.6,erZ+10,c,p);box(12.5,5.2,0.3,erX+8.75,2.6,erZ+10,c,p);box(5,1,0.3,erX,4.7,erZ+10,c,p);box(30.6,0.4,20.6,erX,5.4,erZ,'#4a5156',p);box(30,0.05,20,erX,0.03,erZ,'#b3b3ae',p);
  for(let i=-3;i<4;i++)if(i)box(2.2,1.1,0.06,erX+i*3.9,3.6,erZ+10.18,'#31505f',p);if(k.std==='eff')for(let i=-15;i<=15;i+=0.75)if(Math.abs(i)>2.6)box(0.06,5.2,0.05,erX+i,2.6,erZ+10.18,'#8d6237',p);
  schild('Annahmehalle Altbatterien und Elektrogeräte',erX,4.85,erZ+10.25,8,0,'#f26a1b','#1b1f21',p);[-8,-4,4,8].forEach((x,i)=>box(1.2,1,1.2,erX+x,0.55,erZ-6,['#2f6f9f','#ffd23f'][i%2],p));
  if(k.edach!=='bitumen'){box(30,0.18,20,erX,5.68,erZ,'#6f9347',p);for(let i=0;i<60;i++)kug(0.16+(i%3)*0.07,erX-14.5+(i*7.3)%29,5.8,erZ-9.5+(i*3.9)%19,['#a7b85a','#c96f8a','#7fa04a','#d8c04a'][i%4],p)}break}
 case'rigole':{const m=box(12,0.1,2.4,erX,0.05,erZ+(k.ort==='ost'?-12.6:12.6),'#a89f8c',p);for(let i=0;i<24;i++)kug(0.2,erX-5.6+i*0.5,0.12,m.position.z+((i*7)%5-2)*0.35,'#c4bcab',p);break}
 case'wand':geb.wandNeu.visible=true;break;case'fenster':geb.fenNeu.visible=true;geb.fenAlt.visible=false;break;
 case'dach':box(24,0.3,12,-30,6.6,18,'#c3c9cb',p);box(24.9,0.6,0.3,-30,6.75,24.25,'#5a6468',p);box(24.9,0.6,0.3,-30,6.75,11.75,'#5a6468',p);[-42.3,-17.7].forEach(x=>box(0.3,0.6,12.7,x,6.75,18,'#5a6468',p));break;
 case'lueft':if(k.lueft==='wrg'){box(3.4,1.5,1.6,-36.5,7.5,15,'#d9dee0',p);rohr([[-34.8,7.4,15],[-32,7.4,15],[-31.5,6.5,15]],'#b9c0c4',0.25,p);cyl(0.35,0.35,0.5,-37,8.5,15,'#8b9195',p)}break;
 case'heiz':if(k.heiz==='luft')for(let i=0;i<2;i++){const z=16+i*3.2;box(1,1.6,2.3,-44.5,0.95,z,'#eef1f2',p);[-0.55,0.55].forEach(q=>{const f=cyl(0.45,0.45,0.05,-45.03,1,z+q,'#2b3135',p,20);f.rotation.z=Math.PI/2;const b=box(0.04,0.78,0.12,-45.07,1,z+q,'#9aa5aa',p);upd.push(t=>{b.rotation.x=t*7})})}
  if(k.heiz==='sole'){for(let i=0;i<6;i++){cyl(0.3,0.3,0.12,-56+i%3*4,0.06,6+Math.floor(i/3)*4,'#2f6f9f',p);cyl(0.06,0.06,0.5,-56+i%3*4,0.25,6+Math.floor(i/3)*4,'#1b1f21',p)}rohr([[-48,0.12,8],[-45,0.12,10],[-42.4,0.12,14]],'#2f6f9f',0.1,p);schild('6 Erdsonden je 100 m',-52,1.3,11.6,3,0,'#2f6f9f','#fff',p)}
  if(k.heiz==='pellet'){cyl(1.5,1.5,5,-45,3.6,20,'#cfd5d7',p,22);cyl(0.2,1.5,1.2,-45,0.7,20,'#cfd5d7',p,22);[[-46,19],[-44,19],[-46,21],[-44,21]].forEach(q=>cyl(0.08,0.08,2,q[0],1,q[1],'#6d767a',p));schild('Pellets',-45,4.3,21.52,1.8,0,'#8a6a44','#fff',p)}
  break;
 case'nahw':rohr([[-36,0.2,11.7],[-34,0.2,2],[-4,0.2,0],[3,0.2,-10],[5.8,0.2,-12]],'#b3473a',0.13,p);rohr([[-35.4,0.2,11.7],[-33.4,0.2,2.6],[-4,0.2,0.6],[3.5,0.2,-9.6],[5.8,0.2,-11.5]],'#3e6f9c',0.13,p);break;
 case'wrg':geb.wrg.visible=true;break;case'led':geb.lampNeu.visible=true;geb.lampAlt.visible=false;break;
 case'pv_hs':case'pv_hn':{const s=id==='pv_hs'?1:-1,w=38*anteil(k[id.slice(3)],PV[id.slice(3)].max);const m=pvFl(w,L*0.86,p,26-(38-w)/2,7.46,-18+s*5.1,s*a);break}
 case'pv_vw':{const n=Math.max(1,Math.round(6*k.vw/35));for(let i=0;i<n;i++)[-1,1].forEach(s=>pvFl(1.7,9.6,p,-34+i*2.75+(s*0.86),7.05,18.6,0,-s*0.17));break}
 case'pv_er':{const n=Math.max(1,Math.round(8*k.er/90));for(let i=0;i<n;i++)[-1,1].forEach(s=>pvFl(1.65,18,p,erX-13+i*3.6+s*0.84,k.edach==='bitumen'?5.85:6.15,erZ,0,-s*0.17));break}
 case'pv_cp':{const w=19*anteil(k.cp,40);for(let x=3.8;x<=3.8+w;x+=5.8)box(0.2,3,0.2,x,1.5,26,'#8b9195',p),box(0.2,2.5,0.2,x,1.25,32,'#8b9195',p);pvFl(w,6.6,p,3.8+w/2,2.95,29,0.09);break}
 case'pv_fa':{const w=20*k.fa/15;const m=pvFl(w,0.85,p,-30,3.55,24.42,Math.PI/2);const m2=pvFl(w,0.6,p,-30,6.1,24.42,Math.PI/2);break}
 case'wind':{cyl(0.12,0.3,17,-61,8.5,30,'#e6eaeb',p);const r=new T.Group();r.position.set(-61,17,30.5);p.add(r);for(let i=0;i<3;i++){const b=new T.Group();b.rotation.z=i*2.094;r.add(b);box(0.28,3.3,0.06,0,1.7,0,'#f3f5f5',b)}kug(0.3,0,0,0,'#cfd5d7',r);upd.push(t=>{r.rotation.z=t*2.2});break}
 case'h2':box(6,2.6,2.4,60,1.3,-27,'#e9eced',p);schild('H₂ Elektrolyse',60,1.7,-25.76,3.6,0,'#2f86e8','#fff',p);for(let i=0;i<4;i++){const t=cyl(0.4,0.4,5,60,0.5+(i>1)*0.85,-23.2-(i%2)*0.9,'#d9dee0',p);t.rotation.z=Math.PI/2}break;
 case'bat':{const w=2.4+k.bat/60;box(w,2.4,2.2,54,1.2,-33.5,'#f0f2f2',p);schild(`Batterie ${k.bat} kWh`,54,1.95,-32.36,Math.min(w-0.3,3.4),0,'#1f7a5a','#fff',p);const h=box(w-0.6,0.35,0.05,54,0.9,-32.37,'#2b3135',p);const l=box(w-0.7,0.25,0.06,54,0.9,-32.35,new T.MeshBasicMaterial({color:'#38c172'}),p);l.name='soc';l.userData={w:w-0.7,x:54};break}
 case'laden':for(let i=0;i<k.ac;i++)saeule(5.25+Math.min(i,6)*2.9-(i>6?1.4*(i-6):0),25.4,p);for(let i=0;i<k.dc;i++)saeule(-12.9+i*8.6,-28.5,p,true);break;
 case'fz':break;}
}
function kolSetzen(k,ids){kolNeu.forEach(c=>col.splice(col.indexOf(c),1));kolNeu=[];const s=(...a)=>kolNeu.push(sperr(...a));const erX=k.ort==='ost'?48:-48,erZ=k.ort==='ost'?20:-20;
 if(ids.erw){s(erX-15.2,erZ-10.2,erX+15.2,erZ-9.8);s(erX-15.2,erZ-10,erX-14.8,erZ+10);s(erX+14.8,erZ-10,erX+15.2,erZ+10);s(erX-15,erZ+9.8,erX-2.5,erZ+10.2);s(erX+2.5,erZ+9.8,erX+15,erZ+10.2)}
 if(ids.heiz&&k.heiz==='luft')s(-45.2,14.6,-43.8,20.6);if(ids.heiz&&k.heiz==='pellet')s(-46.6,18.4,-43.4,21.6);if(ids.bat)s(50,-34.8,58,-32.2);if(ids.h2)s(56.8,-28.4,63.2,-22.6);
 col.forEach(c=>{if(c.id==='cont')c.an=!(ids.erw&&k.ort==='ost')})}
const fzStand={};
/* Zustand zeigen: status[id]= 'plan' | 'fertig' */
function zeige(k,status){for(const i in neu){clear(neu[i]);scene.remove(neu[i]);delete neu[i]}
 geb.wandNeu.visible=geb.fenNeu.visible=geb.heizNeu.visible=geb.wrg.visible=geb.lampNeu.visible=false;geb.fenAlt.visible=geb.heizAlt.visible=geb.lampAlt.visible=geb.dachAlt.visible=geb.attika.visible=true;
 geb.wandNeu.traverse(m=>{if(m.isMesh){m.userData.m=m.userData.m||m.material;m.material=status.wand==='plan'?planM:m.userData.m}});
 upd.length=updFest;const fertig={};
 for(const id in status){const pl=status[id]==='plan',g=neu[id]=new T.Group();scene.add(g);
  if(pl&&['fenster','wrg','led'].includes(id))continue;baue(id,k,g);
  if(pl)g.traverse(m=>{if(m.isMesh){m.material=planM;m.castShadow=false}});else fertig[id]=1;
  if(id==='dach'&&!pl){geb.dachAlt.visible=geb.attika.visible=false}if(id==='heiz'&&!pl){geb.heizNeu.visible=true;geb.heizAlt.visible=false}}
 geb.cont.visible=!(fertig.erw&&k.ort==='ost');geb.wiese.visible=!(fertig.erw&&k.ort==='west');kolSetzen(k,fertig);
 // Fahrzeuge umfärben
 const ez=!!fertig.fz;geb.tr.forEach((o,i)=>farbe(o.g,ez&&i<k.tr));geb.lkw.forEach((o,i)=>farbe(o.g,ez&&i<k.lkw));farbe(geb.radl.g,ez&&k.rad);
 geb.tank.visible=!(ez&&k.tr===6&&k.lkw===4&&k.rad);schatten()}
function farbe(g,e){g.traverse(m=>{if(!m.isMesh||Array.isArray(m.material))return;m.userData.o=m.userData.o||m.material;const c='#'+m.userData.o.color.getHexString();m.material=e&&(c==='#f26a1b'||c==='#e0a81c')?M('#1fa37a'):m.userData.o})}
let updFest=0;
/* ---------- Marker ---------- */
function marker(list){for(const i in marks){scene.remove(marks[i].g);delete marks[i]}pick.length=0;
 list.forEach(s=>{const c=s.done?'#1f7a5a':'#f26a1b';const t=tex(128,128,(g)=>{g.beginPath();g.arc(64,64,54,0,7);g.fillStyle=c;g.fill();g.lineWidth=8;g.strokeStyle='#fff';g.stroke();g.fillStyle='#fff';g.font='700 60px Barlow,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(s.done?'✓':s.nr,64,68)});
  const sp=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,sizeAttenuation:true}));const y=(s.y||0)+(s.my||2.7);sp.position.set(s.x,y,s.z);sp.scale.set(1.5,1.5,1);sp.renderOrder=9;sp.material.transparent=true;const g=new T.Group();g.add(sp);const r=new T.Mesh(new T.RingGeometry(0.9,1.15,28),new T.MeshBasicMaterial({color:c,transparent:true,opacity:0.8,side:T.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.set(s.x,(s.y||0)+(s.dach?0.02:0.09),s.z);g.add(r);scene.add(g);sp.userData.id=s.id;pick.push(sp);marks[s.id]={g,sp,r,s,y}})}
/* ---------- Licht, Schatten ---------- */
function licht(){const dec=-0.409*Math.cos(2*Math.PI*(jahr+10)/365),la=0.899,h=(stunde-12.4)*0.2618,se=Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(h),el=Math.asin(se),az=Math.atan2(Math.sin(h),Math.cos(h)*Math.sin(la)-Math.tan(dec)*Math.cos(la));
 const tag=Math.max(0,Math.min(1,(se+0.12)/0.35));sun.position.set(-Math.sin(az)*Math.cos(el)*90,Math.max(8,se*90),Math.cos(az)*Math.cos(el)*90);sun.intensity=tag*(0.25+0.65*sonne);hemi.intensity=0.5+0.28*tag;
 const n=new T.Color('#2b3f5c'),d=new T.Color(sonne>0.45?'#bcd9e8':'#c3ccd0');scene.background=n.lerp(d,tag);scene.fog.color.copy(scene.background);sun.color.set(tag<0.75?'#ffd9a8':'#fff6e6');lampM.color.set(tag<0.4?'#fffbe0':'#f3f6f7');schatten()}
const schatten=()=>{if(ren)ren.shadowMap.needsUpdate=true};
/* ---------- Energieflüsse ---------- */
let fl=null;
function fluss(k,f){if(fl){scene.remove(fl.g);fl=null}if(!k)return;const g=G(),L=[];const H=[2,5.2,-4],erX=k.ort==='ost'?48:-48,erZ=k.ort==='ost'?20:-20;
 kug(0.6,...H,'#ffd23f',g);cyl(0.12,0.12,5,2,2.5,-4,'#8b9195',g);
 const w={netz:[[60,3.5,-34],[34,9.5,-4]],pvh:[[26,8.6,-18],[14,9.5,-9]],pve:[[erX,6.6,erZ],[erX*0.5,9,erZ*0.5]],pvv:[[-30,7.5,18],[-14,9,6]],bat:[[54,3.2,-33.5],[32,10.5,-14]],ev:[[14,3,29],[9,8,14]],lkw:[[-8,3.6,-22],[-4,8,-12]],wp:[[-40,4,18],[-20,8,8]],last:[[26,4,-9],[16,6,-5]]};
 for(const i in w){const c=new T.QuadraticBezierCurve3(new T.Vector3(...w[i][0]),new T.Vector3(...w[i][1]),new T.Vector3(...H));const m=new T.Mesh(new T.TubeGeometry(c,24,0.16,6),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.5}));g.add(m);const ps=[];for(let j=0;j<5;j++){const q=new T.Mesh(new T.SphereGeometry(0.62,10,8),new T.MeshBasicMaterial({color:'#fff'}));g.add(q);ps.push(q)}L.push({i,c,m,ps})}
 fl={g,L,w:{}}}
const FF={netz:['#d64545','#2f86e8'],pvh:['#ffb400','#ffb400'],pve:['#ffb400','#ffb400'],pvv:['#ffb400','#ffb400'],bat:['#1fa37a','#1fa37a'],ev:['#7a5bd6','#7a5bd6'],lkw:['#7a5bd6','#7a5bd6'],wp:['#d6603a','#d6603a'],last:['#5d6b73','#5d6b73']};
function flussWerte(w,soc){if(!fl)return;fl.w=w;fl.L.forEach(l=>{const v=w[l.i]||0,an=Math.abs(v)>0.4;l.m.visible=an;const c=FF[l.i][v<0?1:0],s=Math.min(1.5,0.45+Math.abs(v)/70);l.m.material.color.set(c);l.ps.forEach(p=>{p.visible=an;p.material.color.set(c);p.scale.setScalar(s)})});
 if(neu.bat)neu.bat.traverse(m=>{if(m.name==='soc'){m.scale.x=Math.max(0.02,soc);m.position.x=m.userData.x-m.userData.w*(1-soc)/2}})}
function fahrzeugeDa(da){geb.tr.forEach((o,i)=>{o.g.visible=da||i%3===0;o.k.an=o.g.visible});geb.lkw.forEach(o=>{o.g.visible=da;o.k.an=da})}
/* ---------- Bewegung ---------- */
const frei=(x,z)=>{const r=0.38;if(pl.dach)return x>-41.4&&x<-18.6&&z>12.6&&z<23.4;for(const c of col)if(c.an&&x>c.x1-r&&x<c.x2+r&&z>c.z1-r&&z<c.z2+r)return false;return x>-70&&x<71&&z>-44&&z<62};
function gehe(dt){let f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-joy.y,s=(keys.d?1:0)-(keys.a?1:0)+joy.x;const dr=(keys.arrowleft?1:0)-(keys.arrowright?1:0);pl.yaw+=dr*dt*1.9;
 const l=Math.hypot(f,s);if(l>0.05){ziel=null;if(l>1){f/=l;s/=l}const v=(keys.shift||l>1.35?8.5:4.6)*dt,dx=(-Math.sin(pl.yaw)*f+Math.cos(pl.yaw)*s)*v,dz=(-Math.cos(pl.yaw)*f-Math.sin(pl.yaw)*s)*v;if(frei(pl.x+dx,pl.z))pl.x+=dx;if(frei(pl.x,pl.z+dz))pl.z+=dz;pl.v+=v}
 const by=pl.dach?6.75:0;pl.y+=(by-pl.y)*Math.min(1,dt*6);const wa=l>0.05?Math.sin(pl.v*2.2)*0.035:0;cam.position.set(pl.x,pl.y+1.68+wa,pl.z);cam.rotation.set(pl.pitch,pl.yaw,0,'YXZ')}
function setzOrb(){cam.position.set(orb.x+Math.sin(orb.a)*Math.cos(orb.e)*orb.r,Math.sin(orb.e)*orb.r,orb.z+Math.cos(orb.a)*Math.cos(orb.e)*orb.r);cam.lookAt(orb.x,2,orb.z)}
function zu(s){modus='gehen';pl.dach=!!s.dach;const st=s.steh||[0,3];pl.x=s.x+st[0];pl.z=s.z+st[1];for(let i=0;i<24&&!frei(pl.x,pl.z);i++){const a=i*0.8,r=1.6+i*0.15;pl.x=s.x+Math.cos(a)*r;pl.z=s.z+Math.sin(a)*r}pl.y=pl.dach?6.75:0;pl.yaw=Math.atan2(pl.x-s.x,pl.z-s.z);pl.pitch=s.pitch||-0.02;onModus(modus)}
let onModus=()=>{};
const ORTE={wand:[-30,18,34,0.35],fenster:[-30,18,34,0.35],dach:[-30,18,32,0.75],pv_vw:[-30,18,32,0.75],pv_fa:[-30,18,32,0.3],lueft:[-34,16,30,0.6],boden:[-30,18,34,0.35],heiz:[-46,16,28,0.4,-0.9],nahw:[-14,2,48,0.8],wrg:[38,-20,46,0.45,2.6],led:[26,-14,40,0.3],pv_hs:[26,-16,42,0.6],pv_hn:[26,-20,46,0.6,2.9],pv_cp:[13,29,30,0.45],wind:[-58,28,48,0.3,-0.6],h2:[59,-27,30,0.5],bat:[54,-33,24,0.4],laden:[10,24,38,0.5],fz:[10,24,42,0.5],zert:[60,-34,24,0.4],tief:[0,4,60,0.8],foerder:[-30,18,46,0.5],auftrag:[-30,18,46,0.5],ende:[4,2,110,0.7]};
function blick(id,k){const e=k.ort==='ost'?[48,20,50,0.6]:[-48,-20,50,0.6,-0.6];const o=ORTE[id]||(['erw','pv_er','rigole'].includes(id)?e:ORTE.ende);modus='orbit';flug={t:0,v:{...orb},n:{x:o[0],z:o[1],r:o[2],e:o[3],a:o[4]==null?0.45:o[4]}};onModus(modus)}
/* ---------- Start ---------- */
function start(canvas,cb){cv=canvas;onNah=cb.nah;onTipp=cb.tipp;onModus=cb.modus||onModus;klein=matchMedia('(pointer:coarse)').matches||innerWidth<700;
 try{ren=new T.WebGLRenderer({canvas,antialias:!klein,powerPreference:'high-performance'})}catch(e){return false}
 ren.setPixelRatio(Math.min(devicePixelRatio||1,klein?1.5:2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.shadowMap.autoUpdate=false;
 scene=new T.Scene();scene.fog=new T.Fog('#bcd9e8',90,300);cam=new T.PerspectiveCamera(66,1,0.1,420);hemi=new T.HemisphereLight('#eef6fb','#8c8a78',0.75);scene.add(hemi);sun=new T.DirectionalLight('#fff6e6',0.9);sun.castShadow=true;sun.shadow.mapSize.set(klein?1024:2048,klein?1024:2048);Object.assign(sun.shadow.camera,{left:-75,right:75,top:60,bottom:-60,near:1,far:260});sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.06;scene.add(sun);scene.add(sun.target);
 lampM=new T.MeshBasicMaterial({color:'#f3f6f7'});pvMat=new T.MeshPhongMaterial({color:'#fff',shininess:70,specular:'#5c7892',map:tex(128,192,(g,w,h)=>{g.fillStyle='#14263d';g.fillRect(0,0,w,h);g.strokeStyle='#33506e';g.lineWidth=2;for(let i=1;i<6;i++){g.beginPath();g.moveTo(i*w/6,0);g.lineTo(i*w/6,h);g.stroke()}for(let i=1;i<9;i++){g.beginPath();g.moveTo(0,i*h/9);g.lineTo(w,i*h/9);g.stroke()}g.strokeStyle='#aeb9c2';g.lineWidth=5;g.strokeRect(0,0,w,h)},1,1)});
 gelaende();verwaltung();halle();fuhrpark();leute();updFest=upd.length;licht();
 // Eingabe
 const ed=e=>/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||'');
 addEventListener('keydown',e=>{if(ed(e)||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase();if(k==='shift')keys.shift=1;if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){if(e.target.closest&&e.target.closest('#tablet')&&k.startsWith('arrow'))return;keys[k]=1;e.preventDefault()}});
 addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
 const ptr=new Map();let weg=0,pinch=0;
 canvas.addEventListener('pointerdown',e=>{try{canvas.setPointerCapture(e.pointerId)}catch(_){ }ptr.set(e.pointerId,[e.clientX,e.clientY]);weg=0;if(document.activeElement)document.activeElement.blur()});
 canvas.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;weg+=Math.abs(dx)+Math.abs(dy);flug=null;
  if(modus==='orbit'){if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)orb.r=Math.max(14,Math.min(170,orb.r*pinch/d));pinch=d}else{orb.a-=dx*0.006;orb.e=Math.max(0.08,Math.min(1.5,orb.e+dy*0.005))}}
  else{pl.yaw+=dx*0.0045;pl.pitch=Math.max(-1.2,Math.min(1.2,pl.pitch+dy*0.004))}});
 const up=e=>{const w=ptr.has(e.pointerId);ptr.delete(e.pointerId);pinch=0;if(w&&weg<9&&e.type==='pointerup')tipp(e)};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
 canvas.addEventListener('wheel',e=>{if(modus==='orbit'){orb.r=Math.max(14,Math.min(170,orb.r*(1+Math.sign(e.deltaY)*0.09)));flug=null}e.preventDefault()},{passive:false});
 new ResizeObserver(groesse).observe(canvas.parentElement);groesse();ok=true;schatten();requestAnimationFrame(loop);return true}
const ray=new T.Raycaster();
function tipp(e){const r=cv.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const h=ray.intersectObjects(pick);if(h.length)onTipp(h[0].object.userData.id)}
function groesse(){const p=cv.parentElement,w=p.clientWidth,h=p.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?74:64;cam.updateProjectionMatrix()}
let lt=0,lang=0,halt=false;
function loop(t){requestAnimationFrame(loop);if(halt||document.hidden)return;const dt=Math.min(0.06,(t-lt)/1000);lt=t;if(dt>0.045)lang++;else lang=Math.max(0,lang-1);if(lang>90&&qual>0.5){qual-=0.25;ren.setPixelRatio(Math.max(0.6,Math.min(devicePixelRatio||1,1.5)*qual));groesse();lang=0}bild(t/1000,dt)}
function bild(t,dt){
 if(modus==='gehen')gehe(dt);else{if(flug){flug.t=Math.min(1,flug.t+dt/1.3);const q=flug.t*flug.t*(3-2*flug.t);for(const i in flug.n)orb[i]=flug.v[i]+(flug.n[i]-flug.v[i])*q;if(flug.t===1)flug=null}setzOrb()}
 for(const u of upd)u(t);for(const i in wachs){const w=wachs[i];w.t=Math.min(1,w.t+dt/2.2);const g=neu[i];if(g){g.scale.y=Math.max(0.01,1-Math.pow(1-w.t,3));schatten()}if(w.t>=1)delete wachs[i]}
 for(const i in marks){const m=marks[i];m.sp.position.y=m.y+Math.sin(t*2+m.s.x)*0.12;const d=cam.position.distanceTo(m.sp.position);const s=modus==='orbit'?d*0.045:Math.max(0.55,Math.min(3,d*0.055));m.sp.scale.set(s,s,1);const nh=modus==='gehen'&&d<4.6;m.sp.visible=!nh;m.r.visible=modus==='gehen'}
 if(fl)fl.L.forEach(l=>{if(l.m.visible)l.ps.forEach((p,j)=>{let q=(t*0.22+j/5)%1;const v=fl.w[l.i];const rein=['ev','lkw','wp','last'].includes(l.i)?v<0:v>0;if(!rein)q=1-q;p.position.copy(l.c.getPoint(q))})});
 let n=null,b=3.6;if(modus==='gehen')for(const i in marks){const s=marks[i].s;if(!!s.dach!==pl.dach&&!s.leiter)continue;const d=Math.hypot(s.x-pl.x,s.z-pl.z);if(d<(s.r||b)){n=i;b=d}}if(n!==nah){nah=n;onNah(n)}
 ren.render(scene,cam)}
const wachs={};
return{start,zeige,marker,zu,blick,fluss,flussWerte,fahrzeugeDa,joy,pl,schild,
 wachse:id=>{wachs[id]={t:0};if(neu[id])neu[id].scale.y=0.01},
 zeit:(h,d,s)=>{stunde=h;jahr=d;sonne=s;if(scene)licht()},modus:m=>{modus=m;if(m==='orbit')flug={t:0,v:{...orb},n:{x:4,z:0,r:innerWidth<innerHeight?165:112,e:0.8,a:0.35}};onModus(m)},istModus:()=>modus,nah:()=>nah,
 dach:(an)=>{pl.dach=an;if(an){pl.x=-37;pl.z=14.2;pl.yaw=-2.3}else{pl.x=-37;pl.z=9.2;pl.yaw=0}},anLeiter:()=>modus==='gehen'&&!pl.dach&&Math.hypot(pl.x+37.1,pl.z-11)<3,
 foto:(w=1100,h=620)=>{const o={modus,orb:{...orb}};const r=ren.getPixelRatio();ren.setPixelRatio(1);ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=50;cam.updateProjectionMatrix();Object.assign(orb,{x:2,z:0,r:118,e:0.62,a:0.35});setzOrb();for(const i in marks)marks[i].g.visible=false;if(fl)fl.g.visible=false;ren.shadowMap.needsUpdate=true;ren.render(scene,cam);const d=cv.toDataURL('image/jpeg',0.82);for(const i in marks)marks[i].g.visible=true;if(fl)fl.g.visible=true;Object.assign(orb,o.orb);ren.setPixelRatio(r);groesse();return{d,w,h}},
 test:{bild:(t=1,dt=0.016)=>bild(t,dt),halt:v=>{halt=v},frei,orb,col},karte:()=>({x:pl.x,z:pl.z,yaw:pl.yaw}),bereit:()=>ok}
})();
