import * as T from './three.js';
import {make,prepare} from './hardware.js';

const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const rect=new T.Box3();
import {RoomEnvironment} from './room.js';
let gpu,environment;
function renderSurface(){
 if(gpu)return gpu;
 gpu=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFSoftShadowMap;
 gpu.outputColorSpace=T.SRGBColorSpace;
 gpu.toneMapping=T.ACESFilmicToneMapping;
 gpu.toneMappingExposure=1;
 // CPU renderers can block the main thread for seconds baking the room map.
 const context=gpu.getContext(),info=context.getExtension('WEBGL_debug_renderer_info');
 if(info&&/swiftshader|llvmpipe|software renderer/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL))){
  environment=null;
  return gpu
 }
 const lighting=new RoomEnvironment(),filter=new T.PMREMGenerator(gpu);
 environment=filter.fromScene(lighting,.04).texture;lighting.dispose();filter.dispose();
 return gpu;
}
function light(scene,x,y,z,color,intensity){
 const source=new T.DirectionalLight(color,intensity);
 source.position.set(x,y,z);scene.add(source);
 if(x===-4){
  source.position.multiplyScalar(2);
  source.castShadow=true;
  Object.assign(source.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:28});
  source.shadow.mapSize.set(1024,1024);source.shadow.bias=-.0002;source.shadow.normalBias=.018;
 }
}
export async function mount(root){
 await prepare(root.dataset.part);
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),gl=renderSurface();
 const scene=new T.Scene();
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,100);
 scene.environment=environment;scene.environmentIntensity=.39;
 scene.add(new T.HemisphereLight(0xfffaff,0x9099ab,environment?1.08:1.55));
 light(scene,-4,6,4,0xfff6ea,2.55);
 light(scene,5,2,-4,0xa8cfff,3.8);
 light(scene,4,-1,2,0xffaf92,1.1);
 light(scene,0,-3,-5,0xff8969,1.65);
 const {model,pose,tags}=make(root.dataset.part);
 model.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});
 const orbit=new T.Group();scene.add(orbit);orbit.add(model);
 rect.setFromObject(model);model.position.sub(rect.getCenter(new T.Vector3()));
 let [pitch,yaw,roll]=pose;
 const pin=root.querySelector('.pin'),list=root.querySelector('.parts');
 let selected=-1;
 const buttons=tags.map(({name,point},index)=>{
  const button=document.createElement('button');button.textContent=name;button.setAttribute('aria-pressed','false');
  list?.append(button);
  button.onclick=()=>{
   selected=selected===index?-1:index;
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
   pin.hidden=selected===-1;
   if(selected>=0){
    pin.textContent=String(index+1);
    const back=point.z<-.4 && ['Video inputs','Ethernet ports'].includes(name);
    let angle=pose[1],tilt=pose[0];
    if(back)angle=Math.PI+.4;
    if(name==='Display outputs')angle=1.1;
    if(name==='Power socket'||name==='Fan grille')tilt=1;
    if(name==='Cooling fins')angle=1.15;
    if(name==='Side buttons')angle=1;
    if(name==='Contact plate')tilt=-1;
    if(name==='Processor')angle=-.9;
    if(name==='PCIe contacts')tilt=-.25;
    move([tilt,angle,pose[2],1])
   }else queue()
  };
  return button;
 });
 const bounds=new T.Vector3();
 orbit.rotation.set(pitch,yaw,roll,'YXZ');
 rect.setFromObject(orbit,true).getSize(bounds);
 let drag=null,zoom=1,dirty=false,frame=0;
 function paint(){
  dirty=false;
  const scale=Math.min(2,Math.max(1.25,devicePixelRatio),1920/canvas.clientWidth);
  const w=Math.round(canvas.clientWidth*scale),h=Math.round(canvas.clientHeight*scale);
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
  if(!w||!h)return;
  orbit.rotation.set(pitch,yaw,roll,'YXZ');
  const aspect=w/h;
  rect.setFromObject(orbit);
  const center=rect.getCenter(new T.Vector3()),extent=rect.getSize(new T.Vector3());
  const half=Math.max(bounds.x/aspect,bounds.y,extent.x/aspect*.91,extent.y*.91)*.598/zoom;
  camera.position.set(center.x,center.y,30);
  camera.left=-half*aspect;camera.right=half*aspect;
  camera.top=half;camera.bottom=-half;
  camera.updateProjectionMatrix();
  if(gl.domElement.width!==w||gl.domElement.height!==h)gl.setSize(w,h,false);
  gl.render(scene,camera);
  ctx.clearRect(0,0,w,h);ctx.drawImage(gl.domElement,0,0);
  root.dataset.ready='true';
  if(selected>=0){
   const q=model.localToWorld(tags[selected].point.clone()).project(camera);
   pin.style.left=(q.x+1)*50+'%';pin.style.top=(1-q.y)*50+'%';
  }
 }
 function queue(){if(!dirty){dirty=true;requestAnimationFrame(paint)}}
 const observer=new ResizeObserver(queue);observer.observe(canvas);queue();
 function reset(){
  selected=-1;pin.hidden=true;buttons.forEach(b=>b.setAttribute('aria-pressed','false'));move([...pose,1])
 }
 function move(dest){
  cancelAnimationFrame(frame);
  if(dest[0]===pitch&&dest[1]===yaw&&dest[2]===roll&&dest[3]===zoom){queue();return}
  const a=[pitch,yaw,roll,zoom],t=performance.now();
  function tween(now){
   const f=quiet.matches?1:1-Math.pow(1-Math.min(1,(now-t)/320),3);
   [pitch,yaw,roll,zoom]=a.map((v,i)=>v+(dest[i]-v)*f);
   queue();if(f<1)frame=requestAnimationFrame(tween);
  }
  frame=requestAnimationFrame(tween);
 }
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  cancelAnimationFrame(frame);
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,a:pitch,b:yaw};root.classList.add('rotating');
 };
 canvas.onpointermove=e=>{
  if(!drag||!e.isPrimary)return;
  yaw=drag.b+5.4*(e.clientX-drag.x)/canvas.clientWidth;
  pitch=drag.a+3.2*(e.clientY-drag.y)/canvas.clientHeight;
  queue()
 };
 canvas.onlostpointercapture=()=>{drag=null;root.classList.remove('rotating');queue()};
 canvas.ondblclick=reset;
 canvas.onkeydown=e=>{
  if(e.key==='Home')reset();
  else if(e.key==='ArrowRight')yaw+=.18;
  else if(e.key==='ArrowLeft')yaw-=.18;
  else if(e.key==='ArrowUp')pitch-=.18;
  else if(e.key==='ArrowDown')pitch+=.18;
  else return;
  e.preventDefault();queue()
 };
 root.querySelector('[data-reset]').onclick=reset;
 for(const btn of root.querySelectorAll('[data-zoom]'))btn.onclick=()=>{zoom=T.MathUtils.clamp(zoom+Number(btn.dataset.zoom),.65,1.8);queue()};
}
