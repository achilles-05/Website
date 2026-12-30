/* ============================================
   BACKGROUND SCENE (three.js)
   Offshore wind farm above, crude oil rock caverns below.
   The camera goes down through the seabed as the page scrolls.
   Generic illustration, not to scale. Numbers are simulated.
   ============================================ */
window.makeEnergy=({gl,calm,view,hud,clamp,lerp,noise,hash})=>{
 let hemi,sun,nite=false,nl=[],R,S,cam,sea,face,rot=[],T=0,wd=.3,ws=9,twd=.3,tws=10,hT=0,s=0,ox=0,tox=0,hov=-1,flow=[],dots,drip,dr=[],wind,wl=[],ship,buoy,ring,lamps=[],total=0;
 const V=(x,y,z)=>new THREE.Vector3(x,y,z),FL=-19.5,WH=6,CW=5,CX=[-9,-1,7,15],CR=2.5,Z=12;
 const cav=CX.map((x,i)=>({x,l:[.72,.35,.9,.5][i],t:[.72,.35,.9,.5][i],w:.25}));
 const bed=x=>{const k=clamp((x-9)/13,0,1),e=k*k*(3-2*k);return lerp(-4.3+noise(x*.12,3,1)*1.2,2+noise(x*.15,8,2)*.9,e)};
 const wave=(x,z,t)=>.22*Math.sin(x*.42+t*1.1+z*.13)+.16*Math.sin(z*.36-t*.9+x*.11)+.09*Math.sin(x*1.1+z*.7+t*1.9);
 const oilH=c=>.55+c.l*(WH-.95);
 const spot=[[-11,-5],[1,-19],[-21,-33],[12,-37]];
 const lam=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o}),pho=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o}),facet=(c,o)=>new THREE.MeshPhongMaterial({color:c,...o});
 function rockTex(){const c=document.createElement('canvas');c.width=2048;c.height=700;const g=c.getContext('2d');g.scale(.5,.5);const X=x=>(x+90)/180*4096,Y=y=>(4-y)/62*1400;
  const G=g.createLinearGradient(0,0,0,1400);[[0,'#aab8b4'],[.09,'#7f9a8f'],[.2,'#376353'],[.42,'#16392e'],[.7,'#0d2620'],[1,'#081a16']].forEach(a=>G.addColorStop(...a));g.fillStyle=G;g.fillRect(0,0,4096,1400);
  for(let i=0;i<26;i++){const y=Y(-2-i*2.1);g.fillStyle=i%2?'rgba(190,214,204,.055)':'rgba(0,14,10,.13)';g.beginPath();g.moveTo(0,1400);for(let x=0;x<=4096;x+=24)g.lineTo(x,y+Math.sin(x*.0021+i*.7)*34+(noise(x*.006,i*3,1)-.5)*46);for(let x=4096;x>=0;x-=24)g.lineTo(x,y+30+hash(i,1,1)*40+Math.sin(x*.0021+i*.7+.4)*34);g.fill()}
  for(let i=0;i<9000;i++){g.fillStyle=`rgba(${hash(i,3,3)>.5?'205,222,216':'0,12,9'},${.03+hash(i,1,2)*.08})`;const r=1+hash(i,9,1)*3.4;g.fillRect(hash(i,1,5)*4096,hash(i,2,6)*1400,r,r*.8)}
  for(let i=0;i<70;i++){let x=hash(i,4,4)*4096,y=90+hash(i,5,2)*1300,a=(hash(i,6,6)>.5?.5:2.4)+hash(i,7,1)*.6;g.strokeStyle=i%6?'rgba(3,18,14,.5)':'rgba(206,220,216,.42)';g.lineWidth=i%6?2:2.6;g.beginPath();g.moveTo(x,y);for(let k=0;k<9;k++){a+=(hash(i,k,8)-.5)*.6;x+=Math.cos(a)*34;y+=Math.sin(a)*34;g.lineTo(x,y)}g.stroke()}
  g.lineCap='round';for(const c of CX){for(let k=0;k<17;k++){const a=Math.PI*(k/16),bx=Math.cos(a),by=Math.sin(a),px=c+bx*(CW/2+.2),py=FL+WH+by*(CR+.2);g.strokeStyle='rgba(214,224,222,.75)';g.lineWidth=2.6;g.beginPath();g.moveTo(X(px),Y(py));g.lineTo(X(px+bx*1.25),Y(py+by*1.25));g.stroke()}for(const q of[-1,1])for(let k=0;k<4;k++){const px=c+q*(CW/2+.2),py=FL+1+k*1.4;g.beginPath();g.moveTo(X(px),Y(py));g.lineTo(X(px+q*1.2),Y(py));g.stroke()}}
  const t=new THREE.CanvasTexture(c);t.repeat.set(1/180,1/62);t.offset.set(.5,58/62);t.anisotropy=8;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t}
 const prof=(x,g=0)=>{const h=new THREE.Path();h.moveTo(x-CW/2-g,FL-g);h.lineTo(x+CW/2+g,FL-g);h.lineTo(x+CW/2+g,FL+WH);h.absellipse(x,FL+WH,CW/2+g,CR+g,0,Math.PI,false);h.lineTo(x-CW/2-g,FL-g);return h};
 function blade(){const n=12,m=10,p=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,r=.45+t*7.6,ch=t<.2?lerp(.34,.92,t/.2):lerp(.92,.13,((t-.2)/.8)**.85),th=lerp(.34,.05,Math.min(1,t*1.5)),tw=lerp(.42,.02,Math.sqrt(t));for(let k=0;k<m;k++){const a=k/m*6.283,u=(Math.cos(a)*.5+.18)*ch,v=Math.sin(a)*.5*th;p.push(u*Math.cos(tw)-v*Math.sin(tw),r,u*Math.sin(tw)+v*Math.cos(tw)+t*t*.35)}}
  for(let i=0;i<n;i++)for(let k=0;k<m;k++){const a=i*m+k,b=i*m+(k+1)%m;ix.push(a,b,a+m,b,b+m,a+m)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
 function turbine(x,z,B){const g=new THREE.Group(),w=pho('#eef2f3',{side:THREE.DoubleSide}),e=pho('#0f8a63');const cy=(a,b,h,y,m)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,22),m);o.position.y=y;g.add(o)};
  cy(.62,.62,6.4,-2,pho('#9fb0ae'));cy(.66,.66,1.5,1.5,e);cy(.98,.98,.13,2.25,w);cy(.3,.55,10.6,7.6,w);const y=new THREE.Group();y.position.y=13;const n=new THREE.Mesh(new THREE.BoxGeometry(.95,1,2.5),w);n.position.z=-.55;y.add(n);const st=new THREE.Mesh(new THREE.BoxGeometry(.97,.16,2.52),e);st.position.set(0,-.12,-.55);y.add(st);const lt=new THREE.Mesh(new THREE.SphereGeometry(.24,12,10),new THREE.MeshBasicMaterial({color:'#5ff0ba'}));lt.position.set(0,.72,-1.3);y.add(lt);nl.push(lt);
  const r=new THREE.Group();r.position.z=1.25;const hub=new THREE.Mesh(new THREE.SphereGeometry(.52,18,14),w);hub.scale.z=1.25;r.add(hub);for(let i=0;i<3;i++){const b=new THREE.Mesh(B,w);b.rotation.z=i*2.0944;r.add(b)}y.add(r);g.add(y);g.position.set(x,0,z);S.add(g);rot.push({x,z,y,r,p:0,sp:0,yaw:.3,def:0})}
 function pipe(pts,r,m,closed){const c=new THREE.CurvePath();for(let i=1;i<pts.length;i++)c.add(new THREE.LineCurve3(pts[i-1],pts[i]));const g=new THREE.Group();for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=a.distanceTo(b),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,12),m);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());g.add(o);const k=new THREE.Mesh(new THREE.SphereGeometry(r*1.25,12,10),m);k.position.copy(b);g.add(k)}S.add(g);return c}
 function init(){if(!window.THREE)return false;R=new THREE.WebGLRenderer({canvas:gl,antialias:true,alpha:true,powerPreference:'high-performance'});S=new THREE.Scene();S.fog=new THREE.Fog('#cdd6d8',70,235);cam=new THREE.PerspectiveCamera(33,1,1,600);
  S.add(hemi=new THREE.HemisphereLight('#f4f8f8','#2d5a4b',.62));sun=new THREE.DirectionalLight('#ffffff',.78);sun.position.set(-38,46,42);S.add(sun);
  /* rock with four caverns cut through it */
  const sh=new THREE.Shape();sh.moveTo(-90,-58);sh.lineTo(90,-58);for(let x=90;x>=-90;x-=1.5)sh.lineTo(x,bed(x));sh.lineTo(-90,-58);CX.forEach(x=>sh.holes.push(prof(x)));
  const rg=new THREE.ExtrudeGeometry(sh,{depth:24,bevelEnabled:false,curveSegments:20});rg.translate(0,0,-12);const rock=new THREE.Mesh(rg,[lam('#ffffff',{map:rockTex()}),lam('#5d8f7c')]);S.add(rock);
  const ls=new THREE.Shape();ls.moveTo(8,-6);ls.lineTo(90,-6);for(let x=90;x>=8;x-=2)ls.lineTo(x,bed(x)+.02);const land=new THREE.Mesh(new THREE.ExtrudeGeometry(ls,{depth:190,bevelEnabled:false}),lam('#5f8a77'));land.position.z=-202;S.add(land);
  CX.forEach((x,i)=>{const l=new THREE.Shape(prof(x,.24).getPoints(20));l.holes.push(prof(x));const lm=new THREE.Mesh(new THREE.ExtrudeGeometry(l,{depth:.35,bevelEnabled:false,curveSegments:20}),pho('#c3cecc'));lm.position.z=11.9;S.add(lm);
   const b=new THREE.Mesh(new THREE.PlaneGeometry(CW+1,WH+CR+1),new THREE.MeshBasicMaterial({color:'#205443'}));b.position.set(x,FL+4.2,-11.8);S.add(b);
   const c=cav[i];c.oil=new THREE.Mesh(new THREE.BoxGeometry(CW-.02,1,23.6),new THREE.MeshBasicMaterial({color:'#04110d'}));c.oil.position.set(x,0,.1);S.add(c.oil);c.wat=new THREE.Mesh(new THREE.BoxGeometry(CW-.01,.5,23.7),pho('#8fb9ae',{transparent:true,opacity:.95}));c.wat.position.set(x,FL+.25,.1);S.add(c.wat);
   c.line=new THREE.Mesh(new THREE.BoxGeometry(CW-.05,.07,.1),new THREE.MeshBasicMaterial({color:'#4fd1a1'}));c.line.position.set(x,0,12);S.add(c.line);
   for(let z=-9;z<12;z+=5){const q=new THREE.Mesh(new THREE.BoxGeometry(.7,.09,.9),new THREE.MeshBasicMaterial({color:'#f2fffb'}));q.position.set(x,FL+WH+CR-.2,z);S.add(q)}});
  ring=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(prof(0,.42).getPoints(24).map(p=>V(p.x,p.y,12.4))),new THREE.LineBasicMaterial({color:'#5ff0ba'}));S.add(ring);
  /* water curtain */ const cm=pho('#dfe9e8');for(let x=-13;x<=19;x+=1.6){const o=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.3,12),cm);o.rotation.x=Math.PI/2;o.position.set(x,-7.9,12.05);S.add(o)}
  dr=Array.from({length:small()?90:200},()=>({x:-13+Math.random()*32,y:-7.9-Math.random()*4,v:.5+Math.random()*.7}));const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(dr.length*3),3));drip=new THREE.Points(dg,new THREE.PointsMaterial({color:'#b9efdc',size:.2}));S.add(drip);
  /* pipework: header, shaft, pump house, seabed line, mooring */
  const sv=pho('#cdd6d6'),em=pho('#12a274'),f=12.55;pipe([V(-9,-9.7,f),V(20.6,-9.7,f),V(20.6,3.1,f)],.2,em);
  CX.forEach((x,i)=>{pipe([V(x+1.2,-9.7,f),V(x+1.2,FL+1,f)],.13,em);const p=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,1.1,16),sv);p.position.set(x+1.2,FL+1.1,f);S.add(p);pipe([V(x-1.2,FL+.35,f),V(x-1.2,-9,f)],.08,sv)});pipe([V(-10.2,-9,f),V(22,-9,f),V(22,3.1,f)],.12,sv);
  const sb=[];for(let x=20.6;x>=-3;x-=2.36)sb.push(V(x,Math.max(bed(x)+.25,-4),f));pipe(sb,.17,em);pipe([V(-3,sb[sb.length-1].y,f),V(-3,-.1,7)],.1,em);
  const main=[V(-3,-.1,7),...sb.slice().reverse(),V(20.6,3.1,f),V(20.6,-9.7,f)];CX.forEach(x=>{const c=new THREE.CurvePath(),P=[...main,V(x+1.2,-9.7,f),V(x+1.2,FL+1.2,f)];for(let i=1;i<P.length;i++)c.add(new THREE.LineCurve3(P[i-1],P[i]));flow.push(c)});
  dots=new THREE.InstancedMesh(new THREE.SphereGeometry(.17,10,8),new THREE.MeshBasicMaterial({color:'#eafff7'}),160);dots.frustumCulled=false;S.add(dots);
  const ph=new THREE.Group(),bx=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);ph.add(o)};bx(4,1.9,4,21.4,3.6,9.4,pho('#e2e8e8'));bx(4.3,.25,4.3,21.4,4.65,9.4,em);for(const[x,z]of[[27,6],[31.5,4],[29,-2]]){const o=new THREE.Mesh(new THREE.CylinderGeometry(1.8,1.8,2.2,30),pho('#dce4e4'));o.position.set(x,3.9,z);ph.add(o);const q=new THREE.Mesh(new THREE.CylinderGeometry(1.84,1.84,.25,30),em);q.position.set(x,4.9,z);ph.add(q)}S.add(ph);
  buoy=new THREE.Group();const b1=new THREE.Mesh(new THREE.CylinderGeometry(.85,.85,.8,24),em);buoy.add(b1);const b2=new THREE.Mesh(new THREE.CylinderGeometry(.12,.3,1.1,10),sv);b2.position.y=.9;buoy.add(b2);buoy.position.set(-3,.2,7);S.add(buoy);
  ship=new THREE.Group();const hs=new THREE.Shape();hs.moveTo(-6,-1);hs.lineTo(6,-1);hs.quadraticCurveTo(7.4,-1,7.6,.2);hs.quadraticCurveTo(7.4,1.4,6,1.4);hs.lineTo(-6,1.4);hs.quadraticCurveTo(-6.6,.2,-6,-1);const hm=new THREE.Mesh(new THREE.ExtrudeGeometry(hs,{depth:1.9,bevelEnabled:false}),pho('#0b5a43'));hm.rotation.x=-Math.PI/2;hm.position.set(0,-.85,0);ship.add(hm);const sx=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);ship.add(o)};sx(11.6,.12,2.1,0,1.1,-.2,pho('#b9c5c4'));sx(1.5,1.7,1.9,-4.9,1.95,-.2,sv);sx(1.7,.35,2.5,-4.9,2.75,-.2,pho('#f3f6f6'));sx(.5,1,.6,-5.8,2.4,-.2,em);sx(9,.14,.16,1,1.3,-.2,em);for(let i=0;i<4;i++)sx(.16,.5,1.7,-2+i*2.3,1.35,-.2,sv);ship.position.set(5.4,0,6);ship.rotation.y=.05;S.add(ship);
  /* sea */ const sg=new THREE.PlaneGeometry(330,250,small()?56:84,small()?44:64);sg.rotateX(-Math.PI/2);sg.translate(0,0,-113);sea=new THREE.Mesh(sg,facet('#0d6b50',{specular:'#b9d8cc',shininess:50,flatShading:true,transparent:true,opacity:.95}));S.add(sea);
  const n=150,fp=new Float32Array((n+1)*6),fi=[];for(let i=0;i<n;i++)fi.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3);const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fp,3));fg.setIndex(fi);face=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:'#0b7a59',transparent:true,opacity:.62,side:THREE.DoubleSide,depthWrite:false}));face.frustumCulled=false;S.add(face);
  const B=blade();spot.forEach(p=>turbine(p[0],p[1],B));
  const wn=small()?70:150;wl=Array.from({length:wn},()=>({x:-34+Math.random()*60,y:6+Math.random()*14,z:-45+Math.random()*55}));const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(wn*6),3));wind=new THREE.LineSegments(wg,new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.75}));wind.frustumCulled=false;S.add(wind);sky();return true}
 function sky(){hemi.intensity=nite?.36:.62;hemi.color.set(nite?'#a9cfc4':'#f4f8f8');sun.intensity=nite?.34:.78;sun.color.set(nite?'#cfe6e6':'#ffffff');S.fog.color.set(nite?'#16382f':'#cdd6d8');face.material.color.set(nite?'#0a4a38':'#0b7a59');nl.forEach(l=>l.visible=nite)}
 const small=()=>view().small,rc=window.THREE&&new THREE.Raycaster(),m4=window.THREE&&new THREE.Matrix4();
 const hit=()=>{const v=view();rc.setFromCamera({x:v.mx/v.W*2-1,y:1-v.my/v.H*2},cam);const o=rc.ray.origin,d=rc.ray.direction,t=(12.3-o.z)/d.z,x=o.x+d.x*t,y=o.y+d.y*t;if(y<FL||y>FL+WH+CR)return -1;return CX.findIndex(c=>Math.abs(x-c)<CW/2)};
 /* Jensen wake model, k = 0.05, rotor diameter 16 */
 function wakes(){const dx=-Math.sin(wd),dz=-Math.cos(wd);for(const a of rot){let q=0;for(const b of rot){if(a===b)continue;const rx=a.x-b.x,rz=a.z-b.z,l=rx*dx+rz*dz,c=Math.abs(rx*dz-rz*dx),rw=8+.05*l;if(l>1&&c<rw+6){const ov=clamp((rw+6-c)/12,0,1),df=.56*(8/rw)**2*ov;q+=df*df}}a.def=Math.min(.6,Math.sqrt(q))}}
 const P=v=>v<3?0:v>10.6?15:15*(v**3-27)/(10.6**3-27);
 return{/* draw one frame and wait for the graphics card, in ms */
  time(w,h){R.setPixelRatio(1);R.setSize(w,h,false);const t=performance.now();this.frame(.016);const c=R.getContext();c.readPixels(0,0,1,1,c.RGBA,c.UNSIGNED_BYTE,new Uint8Array(4));return performance.now()-t},
  probe(){const t=performance.now();this.frame(.001);const c=R.getContext();c.readPixels(0,0,1,1,c.RGBA,c.UNSIGNED_BYTE,new Uint8Array(4));return performance.now()-t},
  stop(){if(R){R.dispose();R.forceContextLoss();R=null}},
  night(n){nite=n;if(R)sky()},over(){return hov>=0},
  start(){if(!R&&!init())return;this.size()},size(){if(!R)return;const v=view();R.setPixelRatio(Math.min(devicePixelRatio,1.5)*v.q);R.setSize(v.W,v.H,false);cam.aspect=v.W/v.H;this.off()},
  off(){const v=view();v.small?cam.setViewOffset(v.W,v.H,0,-v.H*lerp(.2,.16,s),v.W,v.H):cam.setViewOffset(v.W,v.H,-v.W*lerp(.16,.205,s),0,v.W,v.H);cam.updateProjectionMatrix()},
  move(dx){const v=view();if(v.isDown)tox=clamp(tox-dx*.0032,-.62,.62);else{twd=lerp(-1.25,1.25,v.mx/v.W);tws=lerp(14,4.5,clamp(v.my/v.H,0,1))}},
  click(){if(!R)return;const h=hit();if(h>=0){const c=cav[h];c.t=c.t>.5?.06:.97}else{const v=view();twd=lerp(-1.25,1.25,v.mx/v.W);ws=Math.min(16,ws+4)}},
  frame(dt){if(!R)return;const v=view(),k=clamp(scrollY/v.end,0,1),e=k*k*(3-2*k);s=lerp(s,e,calm?1:.14);T+=dt;ox=lerp(ox,tox+(calm?0:Math.sin(T*.13)*.05),.07);this.off();document.body.style.setProperty('--sc',s.toFixed(3));
   const D=lerp(v.small?84:63,v.small?50:63,s),a=ox*(1-s*.45)+lerp(.1,0,s);cam.position.set(Math.sin(a)*D+lerp(-2,3,s),lerp(v.small?13:10.5,-10.5,s),Math.cos(a)*D+4);cam.lookAt(lerp(-2,3,s),lerp(v.small?1:4.2,v.small?-12:-12.6,s),0);cam.updateMatrixWorld();
   wd=lerp(wd,twd,.03);ws=lerp(ws,tws,.02);wakes();let farm=0,free=0;for(const r of rot){const u=ws*(1-r.def),p=P(u);farm+=p;free+=P(ws);const tr=u<3?.05:Math.min(1.35,u*.127);r.sp=lerp(r.sp,tr,.03);if(!calm)r.p-=r.sp*dt;r.yaw=lerp(r.yaw,wd,.018);r.y.rotation.y=r.yaw;r.r.rotation.z=r.p}
   const q=sea.geometry.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,wave(q.getX(i),q.getZ(i),calm?0:T)*(q.getZ(i)<-90?.6:1));q.needsUpdate=true;
   const fp=face.geometry.attributes.position;for(let i=0;i<=150;i++){const x=-90+i*.72,b=bed(x),y=Math.max(b,wave(x,12,calm?0:T));fp.setXYZ(i*2,x,y,12.05);fp.setXYZ(i*2+1,x,b,12.05)}fp.needsUpdate=true;
   let i=0,net=0;cav.forEach((c,j)=>{const d=c.t-c.l,mv=Math.sign(d)*Math.min(Math.abs(d),dt*.13);c.l+=mv;net-=mv;const h=oilH(c);c.oil.scale.y=h-.5;c.oil.position.y=FL+.5+(h-.5)/2;c.line.position.y=FL+h;if(Math.abs(d)>.004)for(let n=0;n<38&&i<160;n++){let t=((n/38+T*.055*(d>0?1:-1))%1+1)%1;const p=flow[j].getPoint(t);m4.setPosition(p.x,p.y,p.z+.16);dots.setMatrixAt(i++,m4)}});dots.count=i;dots.instanceMatrix.needsUpdate=true;
   total=cav.reduce((a,c)=>a+c.l,0)/4;const sy=wave(ship.position.x,6,T)*.7;ship.position.y=lerp(-.55,.35,total)+sy;ship.rotation.z=calm?0:Math.sin(T*.7)*.012;buoy.position.y=.25+wave(-3,7,T);
   const dp=drip.geometry.attributes.position;dr.forEach((p,n)=>{if(!calm)p.y-=p.v*dt;let c=0,bd=99;for(const x of CX)if(Math.abs(p.x-x)<bd){bd=Math.abs(p.x-x);c=x}const top=bd<CW/2?FL+WH+CR*Math.sqrt(1-(bd/(CW/2))**2):FL+3;if(p.y<top){p.y=-7.95;p.x=-13+Math.random()*32}if(bd>CW/2&&p.y<-11)p.x+=(c-p.x)*dt*.25;dp.setXYZ(n,p.x,p.y,12.2)});dp.needsUpdate=true;
   const wx=-Math.sin(wd),wz=-Math.cos(wd),wp=wind.geometry.attributes.position;wl.forEach((p,n)=>{let f=1;for(const r of rot){const rx=p.x-r.x,rz=p.z-r.z,l=rx*wx+rz*wz;if(l>0&&l<34&&Math.abs(rx*wz-rz*wx)<8&&Math.abs(p.y-13)<8)f=Math.min(f,.45+l*.012)}const u=ws*f*.9*(calm?0:1);p.x+=wx*u*dt;p.z+=wz*u*dt;if(p.z<-60||Math.abs(p.x)>44||p.z>16){p.z=wz<0?14-Math.random()*22:-50;p.x=-34+Math.random()*64-wx*14;p.y=6+Math.random()*14}const L=.12*ws*f+.3;wp.setXYZ(n*2,p.x,p.y,p.z);wp.setXYZ(n*2+1,p.x-wx*L,p.y,p.z-wz*L)});wp.needsUpdate=true;wind.material.opacity=.75*(1-s);
   hT+=dt;if(hT>.08){hT=0;hov=hit();ring.visible=hov>=0;if(hov>=0)ring.position.x=CX[hov];const oil={[hov>=0?'This cavern':'Oil stored']:Math.round((hov>=0?cav[hov].l:total)*100)+'%'},air={'Wind':ws.toFixed(1)+' m/s','Farm power':farm.toFixed(0)+' of 60 MW','Wake loss':(free?100*(1-farm/free):0).toFixed(0)+'%'};hud(s>.5?{...oil,...air}:{...air,...oil})}
   R.render(S,cam)}}};

(() => {
  const $ = s => document.querySelector(s), root = document.documentElement;
  const canvas = $('#scene'), readout = $('#readout'), deep = $('#storage');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = innerWidth, H = innerHeight, small = W <= 900, end = H, mx = W * 0.7, my = H * 0.4, isDown = false, moved = 0, q = 1;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const hash = (x, y, z) => { const s = Math.sin(x * 12.99 + y * 78.23 + z * 37.72) * 43758.55; return s - Math.floor(s); };
  const noise = (x, y, z) => {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t);
    const u = f(x - X), v = f(y - Y), w = f(z - Z), h = (a, b, c) => hash(X + a, Y + b, Z + c);
    return lerp(lerp(lerp(h(0, 0, 0), h(1, 0, 0), u), lerp(h(0, 1, 0), h(1, 1, 0), u), v),
      lerp(lerp(h(0, 0, 1), h(1, 0, 1), u), lerp(h(0, 1, 1), h(1, 1, 1), u), v), w);
  };
  const hud = o => { readout.innerHTML = Object.entries(o).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join(''); };
  const measure = () => { W = innerWidth; H = innerHeight; small = W <= 900; end = Math.max(1, deep.offsetTop * 0.95); };

  let scene = null;
  const fail = () => { if (scene) scene.stop(); scene = null; root.classList.add('no-scene'); };
  measure();
  try {
    if (!window.THREE) throw new Error('three.js not loaded');
    scene = makeEnergy({ gl: canvas, calm, hud, clamp, lerp, noise, hash, view: () => ({ W, H, mx, my, isDown, small, end, q }) });
    scene.night(root.getAttribute('data-theme') === 'dark');
    scene.start();
    // Try a tiny frame first, then a full one. Slow machines get fewer pixels, or the still image.
    scene.time(160, 90); scene.time(160, 90);
    const ms = scene.time(W, H);
    if (ms > 150) throw new Error('graphics too slow');
    if (ms > 30) q = 0.7;
    scene.size();
  } catch (err) { fail(); }
  window.siteScene = { night: n => scene && scene.night(n) };
  if (!scene) return;

  let timer = 0;
  addEventListener('resize', () => {
    // ignore the small height changes from a phone's address bar
    if (small && innerWidth === W && Math.abs(innerHeight - H) < 140) return;
    clearTimeout(timer);
    timer = setTimeout(() => { measure(); if (scene) scene.size(); }, 120);
  });
  addEventListener('load', measure);

  const ui = e => e.target.closest && e.target.closest('a, button, .section, .footer, .nav');
  addEventListener('pointerdown', e => { if (ui(e)) return; mx = e.clientX; my = e.clientY; isDown = true; moved = 0; });
  addEventListener('pointermove', e => {
    const dx = e.clientX - mx, dy = e.clientY - my;
    mx = e.clientX; my = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (scene) scene.move(dx, dy);
  });
  addEventListener('pointerup', e => { if (isDown && moved < 7 && !ui(e) && scene) scene.click(); isDown = false; });
  addEventListener('pointercancel', () => { isDown = false; });

  // Keep it smooth: drop the resolution when frames run long, give up below about 8 frames a second.
  let last = performance.now(), slow = 0, bad = 0;
  function pace(ms) {
    if (ms > 400) return; // a covered or background window is slowed by the browser, not by the scene
    slow = ms > 34 ? slow + 1 : Math.max(0, slow - 0.5);
    bad = ms > 120 ? bad + 1 : Math.max(0, bad - 1);
    if (slow > 24 && q > 0.45) { slow = 0; if (scene.probe() > 20) { q *= 0.75; scene.size(); } }
  }
  document.addEventListener('visibilitychange', () => { last = performance.now(); });
  function loop(t) {
    const ms = t - last; last = t;
    if (!document.hidden && scrollY < deep.offsetTop + deep.offsetHeight) {
      if (document.hasFocus()) pace(ms);
      if (bad > 40) {
        // time a real frame before giving up
        if (scene.probe() > 100) { deep.style.cursor = ''; fail(); return; }
        bad = 0;
      }
      scene.frame(Math.min(0.05, ms / 1000));
      deep.style.cursor = scene.over() ? 'pointer' : '';
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
