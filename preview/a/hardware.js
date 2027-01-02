import * as T from './three.js';
import {RoundedBoxGeometry} from './rounded.js';

const PI=Math.PI, charcoal=0x26272f, dark=0x14151a, black=0x080a10, alloy=0x89909c, steel=0x505664, ivory=0xd4d3cd, coral=0xfc896c, gold=0xe7ae54, pcb=0x193b38;
const materials=new Map(),geometries=new Map();
function material(c){
 if(c?.isMaterial)return c;
 if(!materials.has(c)){
  const metal=[alloy,steel,gold].includes(c);
  const relief=metal?reliefMaps.metal:reliefMaps.shell;
  materials.set(c,new T.MeshStandardMaterial({color:c,bumpMap:relief,bumpScale:metal?.019:.027,roughnessMap:metal?relief:null,roughness:metal?.79:.72,metalness:metal?.65:.16,emissive:c===coral?0x792618:0x000000,emissiveIntensity:.42}));
 }
 return materials.get(c)
}
function group(p,x=0,y=0,z=0){
 const g=new T.Group();p?.add(g);g.position.set(x,y,z);return g
}
function mesh(p,geo,c,x,y,z){
 const m=new T.Mesh(geo,material(c));p.add(m);m.position.set(x,y,z);return m
}
function cached(key,make){if(!geometries.has(key))geometries.set(key,make());return geometries.get(key)}
function box(p,x,y,z,w,h,d,c,r=0){
 const geo=cached([w,h,d,r].join('/'),()=>r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d));
 return mesh(p,geo,c,x,y,z)
}
function drum(p,x,y,z,r,d,c){
 const m=mesh(p,cached('d'+r+':'+d,()=>new T.CylinderGeometry(r,r,d,48)),c,x,y,z);
 m.rotation.x=PI/2;return m
}
function ring(p,x,y,z,r,t,c){
 return mesh(p,cached('r'+r+':'+t,()=>new T.TorusGeometry(r,t,8,64)),c,x,y,z)
}
function screw(p,x,y,z,size=.065){
 drum(p,x,y,z,size,.035,alloy);box(p,x,y,z+.02,size*1.35,.018,.008,black).rotation.z=.65
}
function pipe(p,points,r,c){
 const curve=new T.CatmullRomCurve3(points.map(x=>new T.Vector3(...x)));
 return mesh(p,new T.TubeGeometry(curve,40,r,10,false),c,0,0,0)
}
function mark(p,text,x,y,z,w,h,c='#eceae5'){
 const canvas=document.createElement('canvas');canvas.width=Math.max(128,Math.round(144*w/h));canvas.height=144;
 const ctx=canvas.getContext('2d');ctx.fillStyle=c;ctx.font='bold 104px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,canvas.width/2,76,canvas.width-10);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
 return mesh(p,new T.PlaneGeometry(w,h),mat,x,y,z)
}
function fan(p,x,y,z,r){
 const g=group(p,x,y,z);g.scale.setScalar(r);
 drum(g,0,0,0,1,.115,black);
 ring(g,0,0,.074,.975,.036,steel);ring(g,0,0,.1,.929,.012,coral);
 const shape=new T.Shape();shape.moveTo(.13,-.055);shape.bezierCurveTo(.47,-.17,.73,-.04,.89,.12);shape.quadraticCurveTo(.91,.21,.78,.41);shape.bezierCurveTo(.52,.13,.34,.2,.13,.1);shape.closePath();
 const blade=cached('blade',()=>new T.ExtrudeGeometry(shape,{depth:.045,bevelThickness:.012,bevelSize:.01,bevelSegments:2}));
 for(let i=0;i<11;i++){const a=group(g);a.rotation.z=i*PI*2/11;mesh(a,blade,0x41454e,0,0,.12).rotation.x=.18}
 drum(g,0,0,.18,.245,.17,charcoal);ring(g,0,0,.265,.216,.009,alloy);
 for(const k of [-1,1])box(g,k*.044,0,.27,.046,.16,.012,coral).rotation.z=-.42;
 return g
}
function socket(p,x,y,z,w,h,c=black){
 box(p,x,y,z,w,h,.14,alloy,.025);box(p,x,y,z+.076,w-.065,h-.055,.035,c,.01)
}
function edge(p,x,y,z,n,pitch){
 for(let i=0;i<n;i++)box(p,x+pitch*i,y,z,pitch*.78,.22,.018,gold)
}
// A swept airfoil with a decreasing pitch from hub to tip.
function impeller(p,x,z,r,count){
 const rotor=group(p,x,0,z);
 rotor.name='rotor';
 rotor.scale.setScalar(r);
 const blade=cached('airfoil'+count,()=>{
  const geometry=new T.PlaneGeometry(1,1,16,8),pos=geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
   const t=pos.getX(i)+.5,v=pos.getY(i),rad=.245+.702*t;
   const theta=.51*t*t-.08*t+v*(.57+.22*(1-t))*11/count;
   const height=v*(.23-.08*t)+.06*(1-4*v*v);
   pos.setXYZ(i,rad*Math.cos(theta),rad*Math.sin(theta),height)
  }
  geometry.computeVertexNormals();
  return geometry
 });
 const finish=material(0x323845).clone();finish.side=T.DoubleSide;finish.roughness=.38;
 const blades=new T.InstancedMesh(blade,finish,count);
 for(let i=0;i<count;i++)blades.setMatrixAt(i,new T.Matrix4().makeRotationZ(i*PI*2/count));
 rotor.add(blades);
 drum(rotor,0,0,0,.307,.26,charcoal);
 ring(rotor,0,0,.131,.28,.009,dark);
 return rotor
}
function frame(g,w,h,centers,r,z,depth){
 const s=new T.Shape(),a=w/2,b=h/2,c=.14;
 s.moveTo(-a+c,-b);s.lineTo(a-c,-b);s.lineTo(a,-b+c);s.lineTo(a,b-c);
 s.lineTo(a-c,b);s.lineTo(-a+c,b);s.lineTo(-a,b-c);s.lineTo(-a,-b+c);s.closePath();
 for(const x of centers){
  const hole=new T.Path();hole.absarc(x,0,r,0,2*PI,true);s.holes.push(hole);
  ring(g,x,0,z+depth,r+.021,.018,steel)
 }
 mesh(g,new T.ExtrudeGeometry(s,{depth,bevelSize:.014,bevelThickness:.014,bevelSegments:2,curveSegments:40}),charcoal,0,0,z);
 return s
}
function plateShape(w,h,cut=.055){
 const a=w/2,b=h/2,path=new T.Shape();
 path.moveTo(-a+cut,-b);path.lineTo(a-cut,-b);path.lineTo(a,-b+cut);path.lineTo(a,b-cut);
 path.lineTo(a-cut,b);path.lineTo(-a+cut,b);path.lineTo(-a,b-cut);path.lineTo(-a,-b+cut);path.closePath();
 return path
}
function aperture(shape,x,y,w,h,skew=0){
 const path=new T.Path();
 path.moveTo(x-w/2-skew,y-h/2);path.lineTo(x-w/2+skew,y+h/2);
 path.lineTo(x+w/2+skew,y+h/2);path.lineTo(x+w/2-skew,y-h/2);path.closePath();shape.holes.push(path)
}
function sheet(g,shape,z,thickness,color){
 return mesh(g,new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false,curveSegments:12}),color,0,0,z)
}
function bracket(g){
 // Local X spans the two slots, local Z points out of the case.
 const io=group(g,-4.026,-.006,.015);io.rotation.y=-PI/2;
 const plate=plateShape(1.13,3.06,.046);
 for(let i=0;i<4;i++){
  const y=-1.05+i*.642,x=-.246;
  aperture(plate,x,y,.25,.542);
  box(io,x,y,-.211,.305,.576,.397,alloy,.022);
  box(io,x,y,-.006,.212,.492,.022,black,.012);
  box(io,x-.026,y,.006,.052,.403,.016,charcoal);
  for(let j=0;j<10;j++)box(io,x+.006,y-.174+.038*j,.009,.014,.017,.009,gold);
  mark(io,i===2?'HDMI':'DP',-.461,y,.044,.3,.087,'#31343b').rotation.z=PI/2
 }
 for(let i=0;i<15;i++)for(let j=0;j<3;j++){
  const vent=new T.Path(),x=.031+.19*j,y=-1.31+i*.179+.087*(j%2);
  for(let k=0;k<6;k++){
   const angle=PI*k/3;
   vent[k?'lineTo':'moveTo'](x+.091*Math.cos(angle),y+.091*Math.sin(angle))
  }
  vent.closePath();plate.holes.push(vent)
 }
 sheet(io,plate,0,.032,alloy);
 for(const x of [-.29,.29]){
  box(io,x,-1.636,.016,.312,.24,.032,alloy,.014);
  box(io,x,1.539,.179,.52,.034,.33,alloy,.011);
  for(const side of [-1,1])box(io,x+side*.176,1.539,.441,.168,.034,.225,alloy,.009);
  screw(io,x,1.375,.034,.051)
 }
}
function backplate(g){
 const back=group(g,0,0,-.469);back.rotation.y=PI;
 const plate=plateShape(7.82,2.695,.113);
 for(let i=0;i<12;i++)aperture(plate,-3.46+i*.119,0,.069,1.83,.21);
 aperture(plate,.98,0,1.14,1.08);
 sheet(back,plate,0,.057,0x353942);
 for(const x of [-3.71,-1.94,.04,2.05,3.71])for(const y of [-1.17,1.17])screw(back,x,y,.064,.061);
 for(const sign of [-1,1])for(const s of [-1,1]){
  const arm=box(back,.98+sign*.406,s*.406,.086,.68,.118,.053,steel,.02);
  arm.rotation.z=sign*s*PI/4;
  screw(back,.98+sign*.624,s*.624,.12,.068)
 }
 for(let i=0;i<7;i++)for(let j=0;j<5;j++)box(back,.738+i*.081,-.218+j*.106,-.01,.049,.07,.041,steel);
 for(let i=0;i<4;i++)box(back,-1.29+i*.117,0,.063,.029,2.46,.01,alloy).rotation.z=-.31;
}
function graphics(g,tag){
 box(g,-.89,0,-.37,6.115,2.67,.147,pcb,.05);
 backplate(g);
 box(g,-.9,-1.47,-.37,4.35,.39,.09,pcb);
 edge(g,-3,-1.54,-.318,10,.072);edge(g,-2.14,-1.54,-.318,46,.072);
 edge(g,-3,-1.54,-.423,10,.072);edge(g,-2.14,-1.54,-.423,46,.072);
 for(let i=0;i<92;i++)box(g,-3.808+i*.083,0,-.045,.032,2.54,.52,alloy);
 const centers=[-2.6,0,2.6];
 frame(g,7.94,2.76,centers,1.226,.204,.31);
 for(const x of [-1.3,1.3])for(const sign of [-1,1]){
  box(g,x,sign*1.103,.54,.11,.64,.04,steel,.015).rotation.z=sign*.54;
  box(g,x+.14,sign*1.165,.54,.04,.405,.04,alloy).rotation.z=sign*.54
 }
 centers.forEach((x,i)=>{
  const rotor=impeller(g,x,.395,1.204,11);
  drum(rotor,0,0,.135,.26,.013,0x444951);
  ring(rotor,0,0,.144,.237,.005,steel);
  for(const sign of [-1,1])screw(g,x+sign*1.14,sign*1.176,.542,.047)
 });
 bracket(g);
 const top=group(g,0,1.398,0);top.rotation.x=-PI/2;
 for(let k=0;k<3;k++){
  const x=-2.79+2.53*k;
  pipe(top,[[x,-.21,-.19],[x+.25,-.21,-.026],[x+.75,-.21,-.026],[x+1,-.21,-.19]],.052,steel)
 }
 box(top,-1.96,.028,.004,3.36,.497,.104,charcoal,.046);
 box(top,1.78,.092,-.088,.843,.458,.339,black,.025);
 for(let i=0;i<4;i++)for(const y of [-.008,.191]){
  const x=1.48+i*.199;
  box(top,x,y,.086,.157,.157,.02,0x101015,.022);
  box(top,x,y,.101,.038,.038,.019,gold)
 }
 box(top,1.78,-.164,.036,.298,.092,.098,charcoal,.016);
 for(const x of [-3.57,.033,2.44,3.623])screw(top,x,-.345,.012,.05);
 tag('Cooling fans',-.33,0,.5);tag('PCIe contacts',-1.55,-1.6,-.3);tag('Power socket',1.8,1.53,0);tag('Display outputs',-4.1,.35,.4)
}
// Silk screen, solder pads and routed traces. Coordinates use the physical board plane.
function laminate(g,w,h,depth,dim=false){
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=Math.round(2048*h/w);
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 let seed=513;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 ctx.fillStyle=dim?'#203f34':'#26272a';ctx.fillRect(0,0,W,H);
 for(let i=0;i<(dim?22:65);i++){
  ctx.save();ctx.translate(rand()*W,rand()*H);ctx.rotate(Math.floor(rand()*4)*PI/2);
  const a=40+rand()*200,b=30+rand()*160,c=rand()*230;
  for(let j=0;j<7+rand()*12;j++){
   const k=j*5;ctx.beginPath();ctx.moveTo(k,0);ctx.lineTo(k,a);ctx.lineTo(k+b,a+b);ctx.lineTo(k+b,a+b+c);
   ctx.strokeStyle=dim?'#416753':'#393b3e';ctx.lineWidth=2;ctx.stroke();
   ctx.fillStyle=dim?'#80957d':'#77797a';ctx.beginPath();ctx.arc(k+b,a+b+c,1.9,0,PI*2);ctx.fill();
  }
  ctx.restore()
 }
 for(let i=0;i<(dim?60:230);i++){
  const x=rand()*W,y=rand()*H;
  ctx.save();ctx.translate(x,y);if(rand()>.5)ctx.rotate(PI/2);
  for(let j=0;j<3+rand()*5;j++){
   ctx.fillStyle='#9e9c92';ctx.fillRect(j*10,0,6,14);ctx.fillStyle=rand()>.5?'#5e5447':'#29282a';ctx.fillRect(j*10,3,6,8)
  }
  if(!dim){ctx.fillStyle='#aaa9a1';ctx.font='10px monospace';ctx.fillText('R'+(i+42),0,-5)}
  ctx.restore()
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const mat=new T.MeshStandardMaterial({map:tex,roughness:.48,metalness:.18,bumpMap:tex,bumpScale:.018});
 for(const sign of [-1,1]){
  const layer=mesh(g,new T.PlaneGeometry(w,h),mat,0,0,sign*depth);if(sign<0)layer.rotation.y=PI;
 }
}
// Map photographed surfaces to the geometry. Pixel coordinates follow the reference
// frame (not the canvas size); each side has its own projection and visible depth.
const reliefMaps={};
const textures=new Map(),pending=new Map();
export async function prepare(part){
 const extra={gpu:[],ram:['ram'],board:['pcb'],build:['pcb','ram'],cooler:[],psu:['psu'],ssd:['stick'],router:['router'],keyboard:['keyboard'],controller:['pad'],mouse:['mouse'],headset:['leather']}[part]||[];
 await Promise.all(['plate','matte',...extra].map(name=>{
  if(!pending.has(name))pending.set(name,new T.TextureLoader().loadAsync('/preview/a/surfaces/'+name+(name==='leather'?'.jpg':'.webp')).then(tex=>{
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   textures.set(name,tex);
   if(name==='plate'||name==='matte'){
    const relief=tex.clone();relief.colorSpace=T.NoColorSpace;relief.needsUpdate=true;
    reliefMaps[name==='plate'?'metal':'shell']=relief
   }
  }));
  return pending.get(name)
 }))
}
function skin(id,rough=.63,metal=.08){
 const photo=textures.get(id);
 return new T.MeshStandardMaterial({map:photo,roughness:rough,metalness:metal,emissiveMap:photo,emissive:0x303030,side:T.DoubleSide});
}
function mapUV(geo,id,project,W=700){
 const t=textures.get(id),h=W*t.image.height/t.image.width;
 const {position:p,uv}=geo.attributes;
 for(let i=0;i<p.count;i++){
  const [u,v]=project(p.getX(i),p.getY(i),p.getZ(i));
  uv.setXY(i,u/W,1-v/h)
 }
 return geo
}
function panel(g,id,x,y,z,w,h,points,W=700){
 const quad=new T.PlaneGeometry(w,h,12,8);
 mapUV(quad,id,(px,py)=>{
  const u=px/w+.5,v=.5-py/h;
  return [0,1].map(k=>(1-v)*(points[0][k]*(1-u)+points[1][k]*u)+v*(points[3][k]*(1-u)+points[2][k]*u))
 },W);
 return mesh(g,quad,skin(id),x,y,z)
}
function layered(g,id,coords,convert,z,depth,base=charcoal,W=700){
 const shape=new T.Shape(coords.map(([x,y])=>new T.Vector2(...convert(x,y))));
 if(depth>0)mesh(g,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),base,0,0,z);
 const geometry=new T.ShapeGeometry(shape);
 mapUV(geometry,id,convert.inverse,W);
 mesh(g,geometry,skin(id),0,0,z+depth+.002)
}
function memory(g,tag){
 const shape=new T.Shape([[-5,1.12],[5,1.12],[5,.272],[4.89,.272],[4.89,.04],[5,.04],[5,-.35],[4.89,-.35],[4.89,-.55],[5,-.55],[5,-1.12],[.41,-1.12],[.41,-.89],[.24,-.89],[.24,-1.12],[-5,-1.12],[-5,-.55],[-4.89,-.55],[-4.89,-.35],[-5,-.35],[-5,.04],[-4.89,.04],[-4.89,.272],[-5,.272]].map(a=>new T.Vector2(...a)));
 mesh(g,new T.ExtrudeGeometry(shape,{depth:.092,bevelEnabled:false}),pcb,0,0,-.046);
 function uv(x,y,back=false){
  const u=.5+(back?-x:x)/10,v=.5-y/2.24;
  return back?[338+309*u-18*v,278+79*u+68*v]:[123+282*u+33*v,276-148*u+62*v]
 }
 for(const s of [-1,1]){
  const face=mapUV(new T.ShapeGeometry(shape),'ram',(x,y)=>uv(x,y,s<0),760);
  const surface=skin('ram');surface.side=s===1?T.FrontSide:T.BackSide;mesh(g,face,surface,0,0,s*.048)
 }
 for(let i=0;i<4;i++){
  const x=1.38+i*.917,y=-.265;
  box(g,x,y,.095,.85,.87,.088,0x15141c,.012);
  const geo=new T.PlaneGeometry(.85,.87);geo.translate(x,y,.142);
  mesh(g,mapUV(geo,'ram',uv,760),skin('ram',.51),0,0,0)
 }
 tag('Four DRAM chips',2.3,-.25,.16);tag('Alignment notch',.32,-1.04,0);tag('Gold contacts',-2,-.99,.052)
}
function board(g,tag,spread=false){
 const plane=(u,v)=>[(236-v)*.013,(368-u)*.013];
 plane.inverse=(x,y)=>[368-y/.013,236-x/.013];
 const layer=(coords,z,d,base)=>layered(g,'pcb',coords,plane,z,d,base);
 const block=(u,v,x,y,d,c=charcoal)=>layer([[u,v],[x,v],[x,y],[u,y]],.02,d,c);
 const locate=(name,u,v,z)=>tag(name,...plane(u,v),z);
 box(g,0,0,-.026,5.17,6.51,.08,dark,.028);
 const base=group(g,0,0,-.069);laminate(base,5.15,6.49,.005);
 layer([[118,36],[622,36],[622,432],[118,432]],.015,0);
 // I/O shroud, power stages, slot latches and chipset heat spreaders.
 layer([[78,470],[85,422],[117,382],[130,355],[353,354],[378,423],[380,470]],.016,.69,steel);
 layer([[107,298],[117,176],[136,157],[162,159],[160,321],[139,323]],.02,.47);
 block(158,327,353,352,.404);
 block(356,179,394,344,.24,alloy);
 layer([[438,62],[492,62],[584,97],[583,151],[502,179],[438,148]],.02,.38,steel);
 layer([[438,154],[500,181],[515,180],[514,382],[437,382]],.02,.23,alloy);
 layer([[546,168],[582,156],[582,381],[546,381]],.02,.23,steel);
 block(420,389,616,438,.29);
 for(let i=0;i<6;i++)block(429+i*14.5,26,441+i*14.5,59,.36,black);
 block(199,36,289,58,.38,dark);block(106,303,121,350,.325);
 for(const u of [415,518,588])block(u,213,u+12,374,.29,dark);
 for(let i=0;i<4;i++){
  const y=80+i*15.3;
  block(143,y,397,y+14,.272,black);
  if(spread&&i%2){
   const [x,t]=plane(270,y+7);
   box(g,x,t,1.92,.1,3.21,.82,dark,.025);
   box(g,x,t,2.351,.114,3.11,.048,alloy,.02);
   box(g,x,t,2.38,.064,2.75,.026,coral,.01);
   box(g,x,t,1.498,.061,3.09,.08,gold);
   const side=group(g,x+.054,t,1.92);side.rotation.y=PI/2;
   panel(side,'ram',0,0,0,.81,3.19,[[406,128],[439,190],[155,338],[123,275]],760)
  }
 }
 for(let i=0;i<6;i++)block(167,189+i*18,182,204+i*18,.263,steel);
 for(let i=0;i<7;i++)block(215+i*14,305,227+i*14,323,.284,steel);
 for(let i=0;i<7;i++){
  const [x,y]=plane(219+i*14,298);
  drum(g,x,y,.135,.074,.23,steel);drum(g,x,y,.252,.066,.015,alloy)
 }
 block(204,182,328,275,.157,steel);
 for(let i=0;i<5;i++){
  const port=group(g,-3.07,2.62-i*.652,.305);port.rotation.y=-PI/2;
  for(let j of [-1,1])socket(port,.122*j,0,0,.236,.46)
 }
 if(spread){
  const [x,y]=plane(266,230);
  box(g,x,y,1.82,1.072,1.28,.074,pcb,.032);
  box(g,x,y,1.914,.977,1.19,.137,alloy,.052);
  const card=group(g,-.83,-.93,1.971);card.rotation.x=PI/2;card.scale.setScalar(.533);graphics(card,()=>{});
  // Local -Y is the contact normal. Point it at board -Z and the intake at the DIMMs (+X).
  const cool=group(g,x+.255,y,4.14);cool.rotation.set(PI/2,0,PI/2,'ZXY');cool.scale.setScalar(.52);cooler(cool,()=>{});
  tag('CPU cooler',x,y,4.71);tag('Processor',x,y,1.99);locate('Memory',254,127,2.38);tag('Graphics card',-.83,-1.21,1.97);locate('Motherboard',568,274,.28)
 }else{
  locate('CPU socket',266,230,.19);locate('Memory slots',232,100,.32);locate('24-pin power',244,44,.41);locate('CPU power',114,322,.37);locate('PCIe slot',422,288,.33);locate('Front panel',613,65,.09)
 }
}
function cooler(g,tag){
 const copper=0xbf7547;
 for(let i=0;i<38;i++)box(g,0,-1.66+i*.095,-.49,3.88,.032,1.55,alloy);
 for(const side of [-1,1]){
  for(let i=0;i<4;i++){
   const x=side*(1.02+i*.216),z=-.96+i*.303;
   pipe(g,[[0,-2.36,z],[side*.79,-2.36,z],[x,-2.07,z],[x,-1.5,z],[x,2.06,z]],.085,copper);
   drum(g,x,2.08,z,.078,.115,copper).rotation.x=PI/2
  }
  box(g,side*1.14,-2.32,-.49,.62,.1,.36,alloy,.035);
  screw(g,side*1.34,-2.27,-.49,.1)
 }
 box(g,0,-2.42,-.49,1.94,.27,1.25,steel,.04);
 box(g,0,-2.56,-.49,1.65,.025,1.18,copper,.01);
 frame(g,3.98,3.98,[0],1.864,.34,.69);
 for(let i=0;i<4;i++){
  const arm=group(g);arm.rotation.z=PI*(.25+i*.5);
  box(arm,1.1,0,.405,1.59,.094,.084,charcoal)
 }
 const rotor=impeller(g,0,.745,1.85,9);
 drum(rotor,0,0,.138,.255,.016,steel);
 ring(rotor,0,0,.147,.219,.006,alloy);
 for(const x of [-1.76,1.76])for(const y of [-1.76,1.76]){
  drum(g,x,y,1.039,.15,.035,black);screw(g,x,y,1.071,.096)
 }
 for(const sign of [-1,1])pipe(g,[[sign*1.78,-1.75,1.02],[sign*2.02,-1.62,.73],[sign*2.02,-1.24,-.58],[sign*2.02,1.24,-.58],[sign*2.02,1.62,.73],[sign*1.78,1.75,1.02]],.023,steel);
 tag('Fan',0,.1,1);tag('Heat pipes',1.31,-2.12,-.54);tag('Contact plate',0,-2.5,-.48);tag('Cooling fins',-1.94,.8,-.4)
}
function display(g,tag,bsod=false){
 box(g,0,.4,0,6.6,3.8,.29,charcoal,.12);
 box(g,0,.43,.15,6.35,3.53,.036,bsod?0x1451b8:0x101927,.014);
 if(bsod){mark(g,':(',-2.14,1.14,.18,.83,.68);mark(g,'STOP CODE',-1.48,.14,.18,2.21,.32)}
 else {mark(g,'NO SIGNAL',0,.47,.18,1.82,.38,'#ccd6e6')}
 box(g,2.83,-1.412,.16,.18,.038,.02,coral);
 box(g,0,-.96,-.3,.51,3.58,.44,steel,.12);
 box(g,0,-2.73,-.03,3.48,.183,1.63,steel,.084);
 box(g,0,.02,-.26,3.05,1.9,.26,dark,.15);
 for(let i=0;i<18;i++)box(g,-1.25+i*.145,.68,-.404,.05,.35,.035,steel);
 for(let i=0;i<3;i++){const port=group(g,-1.21+i*.65,-.53,-.42);port.rotation.y=PI;socket(port,0,0,0,.52,.2)}
 tag(bsod?'Stop code':'Display panel',bsod?-1.48:0,.14,.19);tag('Power indicator',2.92,-1.41,.2);tag('Video inputs',-.65,-.53,-.48)
}
function drive(g,tag){
 box(g,0,0,0,7.88,2.19,.12,pcb,.05);
 for(let i=0;i<3;i++){
  const x=-2.95+i*2.03;box(g,x,0,.16,1.71,1.65,.21,black,.046);
  mark(g,i===2?'CTRL':'NAND',x,.04,.27,1.18,.27,'#aaa9a5');
  for(let j=0;j<9;j++)box(g,x-.72+j*.18,.94,.096,.088,.09,.07,alloy)
 }
 for(let i=0;i<8;i++){box(g,2.35,i*.226-.8,.11,.31,.14,.1,i%2?steel:dark);box(g,2.89,i*.226-.8,.11,.36,.1,.1,alloy)}
 for(let i=0;i<31;i++)if(i!==5&&i!==6)box(g,3.67,-.979+i*.065,.071,.51,.048,.021,gold);
 ring(g,-3.91,0,.07,.17,.049,gold);drum(g,-3.91,0,.07,.14,.044,black);
 panel(g,'stick',-.89,0,.292,6.01,1.684,[[278,485],[524,493],[522,566],[280,559]]);
 tag('Flash storage',-2.95,0,.28);tag('Controller',1.11,0,.28);tag('M.2 contacts',3.65,0,.12)
}
function psu(g,tag){
 box(g,0,0,0,5.6,3.37,4.7,charcoal,.14);
 const f=group(g,0,1.68,0);f.rotation.x=-PI/2;fan(f,0,0,0,2.08);
 for(let i=0;i<8;i++)ring(f,0,0,.65,.42+i*.24,.027,steel);
 for(let i=0;i<4;i++){const a=group(f);a.rotation.z=i*PI/2;box(a,0,1.18,.68,.054,1.65,.05,steel)}
 for(let i=0;i<16;i++)for(let j=0;j<10;j++)drum(g,-2.48+i*.19+(j%2)*.09,-1.21+j*.27,2.367,.081,.034,black);
 socket(g,1.59,-.48,2.39,1.63,1.04);
 for(let i=0;i<3;i++)box(g,1.16+i*.43,i===1?-.3:-.62,2.51,.062,.27,.12,alloy);
 box(g,1.57,.79,2.43,.88,.69,.15,black,.05);box(g,1.57,.79,2.54,.72,.54,.15,steel,.025).rotation.x=.26;
 mark(g,'I   O',1.57,.79,2.66,.47,.23);
 const side=group(g,2.81,0,0);side.rotation.y=PI/2;panel(side,'psu',0,0,0,4.11,2.76,[[454,110],[450,416],[295,400],[298,118]]);
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(g,-1.8+i*1.21,-.57+j*1.12,-2.38,.95,.8,.2,black);
 tag('AC inlet',1.6,-.46,2.5);tag('Power switch',1.57,.79,2.68);tag('Fan grille',0,2.37,0)
}
function router(g,tag){
 box(g,0,-1,0,6.3,1.05,3.61,charcoal,.26);
 box(g,0,-.55,0,6.22,.24,3.52,steel,.1);
 for(let i=0;i<19;i++)box(g,-2.64+i*.29,-.42,-.13,.089,.032,2.32,dark);
 for(const x of [-2.7,-.94,.94,2.7]){
  const arm=group(g,x,-.78,-1.56);arm.rotation.z=-x*.09;box(arm,0,1.94,0,.28,4,.27,charcoal,.12);box(arm,0,.48,0,.31,.45,.32,alloy,.05)
 }
 for(let i=0;i<7;i++)drum(g,-2.15+i*.34,-.99,1.802,.062,.076,i===2?coral:0x78edc6);
 panel(g,'router',.06,-.995,1.849,4.64,.718,[[161,209],[444,214],[445,270],[165,261]],490);
 for(let j=0;j<5;j++){box(g,-1.64+j*.8,-1,-1.82,.69,.54,.085,j===0?coral:gold);box(g,-1.64+j*.8,-1,-1.88,.55,.37,.075,black)}
 tag('Antennas',1.1,2.42,-1.56);tag('Status lights',-1.34,-1,1.86);tag('Ethernet ports',0,-1,-1.94)
}
function keyboard(g,tag){
 box(g,0,0,-.28,12,4.43,.56,steel,.18);
 box(g,0,0,-.04,11.89,4.29,.19,dark,.09);
 panel(g,'keyboard',0,0,.059,11.74,4.12,[[275,376],[387,351],[397,366],[284,390]],490);
 for(let j=0;j<5;j++){
  const keys=j===4?[1.25,1.25,1.25,6.25,1.25,1.25,1.25,1.25]:[1+j*.2,...Array(12).fill(1),2-j*.2];
  let x=-5.7;
  keys.forEach((unit,i)=>{
   const w=.76*unit,px=x+w/2,py=1.6-j*.8;
   const accent=(i===0&&j===0)||(j===2&&i===keys.length-1);
   box(g,px,py,.19,w-.06,.72,.32,accent?coral:unit===1?ivory:charcoal,.088);
   if(j===1&&i===13)panel(g,'keyboard',px,py,.357,w-.17,.59,[[32,299],[134,282],[149,302],[46,325]],490);
   if(j===2&&i===13)panel(g,'keyboard',px,py,.357,w-.17,.59,[[50,405],[182,379],[200,402],[63,429]],490);
   if(j<4&&i<13)mark(g,['~1234567890-=',' QWERTYUIOP[]',' ASDFGHJKL;\' ',' ZXCVBNM,./  '][j][i]||'',px,py,.357,.22,.21,'#424347');
   x+=w
  })
 }
 tag('Escape',-5.3,1.6,.38);tag('Enter',5.09,0,.38);tag('Space bar',-.53,-1.61,.38)
}
function oval(g,x,y,z,w,h,d,c){
 const m=mesh(g,cached('oval',()=>new T.SphereGeometry(1,48,30)),c,x,y,z);m.scale.set(w,h,d);return m
}
function mouse(g,tag){
 oval(g,0,0,0,1.61,2.74,.94,dark);const palm=oval(g,0,-.35,.2,1.58,2.29,.898,charcoal);
 palm.geometry=mapUV(palm.geometry.clone(),'mouse',(x,y,z)=>[150+x*58+y*54,223-66*y+32*x],490);
 palm.material=skin('mouse',.54);
 for(const s of [-1,1])oval(g,s*.69,1.19,.55,.712,1.39,.476,charcoal);
 oval(g,0,1.46,.88,.21,.6,.18,black);
 const wheel=group(g,0,1.46,.99);wheel.rotation.y=PI/2;
 for(let i=0;i<9;i++)drum(wheel,0,0,(i-4)*.03,.347,.024,i%2?coral:steel);
 for(let i=0;i<2;i++)box(g,-1.498,.21+i*.58,.06,.15,.46,.15,steel,.04);
 tag('Primary button',-.68,1.62,1);tag('Scroll wheel',0,1.45,1.22);tag('Side buttons',-1.51,.4,.06)
}
function controller(g,tag){
 const front=(u,v)=>[(u-248)/46,(170-v)/46];front.inverse=(x,y)=>[248+x*46,170-y*46];
 const perimeter=[[109,225],[113,203],[128,154],[145,110],[159,89],[180,80],[202,79],[305,79],[333,84],[349,100],[373,165],[387,210],[390,246],[384,259],[361,269],[338,239],[321,218],[302,210],[191,210],[169,225],[131,268],[118,264],[108,250]];
 layered(g,'pad',perimeter,front,-.44,.819,ivory,490);
 for(const [u,v,r,h] of [[171,123,18,.29],[289,170,17,.29],[209,173,23,.09],[305,126,10,.095],[326,107,10,.095],[345,128,10,.095],[325,146,10,.095]]){
  const [x,y]=front(u,v);
  drum(g,x,y,.38+h/2,r/46,h,black);
  mesh(g,mapUV(new T.CircleGeometry(r/46,48),'pad',(i,j)=>[u+i*46,v-j*46],490),skin('pad'),x,y,.384+h)
 }
 for(const s of [-1,1]){
  oval(g,s*2.15,-.5,-.35,.777,1.454,.522,ivory).rotation.z=s*.31;
  box(g,s*1.52,1.91,-.22,1.33,.364,.62,charcoal,.18)
 }
 box(g,0,.2,-.53,2.3,1.2,.22,ivory,.079);
 tag('D-pad',...front(209,173),.48);tag('Analog sticks',...front(171,123),.72);tag('Face buttons',...front(325,126),.48)
}
function headset(g,tag){
 for(const [r,t,c] of [[2.3,.26,charcoal],[2.55,.07,alloy],[2.07,.08,coral]]){
  mesh(g,new T.TorusGeometry(r,t,16,80,PI),c,0,.32,0)
 }
 for(const s of [-1,1]){
  box(g,s*2.3,-.13,0,.38,1.21,.49,steel,.12);
  const a=group(g,s*2.06,-1.1,0);a.rotation.z=s*.17;
  for(const [x,w,c] of [[0,.5,charcoal],[-s*.52,.31,black],[s*.38,.23,steel]])oval(a,x,0,0,w,1.29,1.085,c);
  const cushion=a.children[1],grain=textures.get('leather');cushion.material=new T.MeshStandardMaterial({map:grain,color:0x393d43,bumpMap:grain,bumpScale:.042,roughness:.71});
  ring(a,s*.644,0,0,.61,.038,coral).rotation.y=PI/2
 }
 pipe(g,[[-2.35,-1.2,.65],[-2.29,-1.56,1.56],[-1.42,-2,2.6],[-.6,-2,2.85]],.062,steel);
 oval(g,-.54,-2,2.84,.46,.21,.23,black);
 tag('Headband',0,2.77,0);tag('Ear cushion',1.53,-1,.31);tag('Microphone',-.52,-2,2.89)
}
export function make(part){
 const model=group(),tags=[];
 const tag=(name,...xyz)=>tags.push({name,point:new T.Vector3(...xyz)});
 const [build,pose]={
  gpu:[graphics,[.09,-.42,.09]],ram:[memory,[.21,-.31,.1]],board:[board,[.2,-.27,-.06]],build:[(g,t)=>board(g,t,true),[-.91,-.45,-.08]],
  cooler:[cooler,[.31,-.52,.04]],display:[display,[.18,-.34,.01]],bsod:[(g,t)=>display(g,t,true),[.12,-.23,0]],
  ssd:[drive,[.26,-.32,.16]],psu:[psu,[.43,-.61,0]],router:[router,[.29,-.32,0]],
  keyboard:[keyboard,[-.5,-.17,.08]],mouse:[mouse,[-.53,.46,-.31]],controller:[controller,[.22,-.33,.04]],headset:[headset,[.18,-.59,-.09]]
 }[part];
 build(model,tag);// Batch repeated components while preserving the original world transforms.
 model.updateMatrixWorld(true);
 const batches=new Map();
 model.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.parent.name==='rotor'||o.material.transparent)return;
  const key=o.geometry.uuid+o.material.uuid;
  if(!batches.has(key))batches.set(key,[]);
  batches.get(key).push(o);
 });
 for(const objects of batches.values()){
  if(objects.length<3)continue;
  const first=objects[0],mesh=new T.InstancedMesh(first.geometry,first.material,objects.length);
  objects.forEach((o,i)=>{mesh.setMatrixAt(i,o.matrixWorld);o.removeFromParent()});model.add(mesh)
 }
 return {model,pose,tags}
}
