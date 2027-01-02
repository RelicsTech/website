if(!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
 const io=new IntersectionObserver(items=>items.forEach(item=>{if(item.isIntersecting){item.target.classList.add('enter');io.unobserve(item.target)}}),{threshold:.08});
 document.querySelectorAll('.home h2,.hardware,#guides li,#handbooks li').forEach(el=>io.observe(el));
}
const models=document.querySelectorAll('.hardware');
async function loadModel(root){
 try{const studio=await import('./studio.js');await studio.mount(root)}
 catch(error){root.querySelector('.state').textContent='3D preview unavailable. Enable WebGL to rotate the model.';root.querySelector('.camera-tools')?.setAttribute('hidden','');console.error(error)}
}
if(models.length && 'IntersectionObserver' in window){
 const loader=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting&&entry.intersectionRatio>=.04){
   loader.unobserve(entry.target);loadModel(entry.target)
  }
 },{threshold:.04,rootMargin:'300px'});
 models.forEach(root=>loader.observe(root))
}else models.forEach(loadModel);
if(document.body.classList.contains('home')){
 const navLinks=[...document.querySelectorAll('.bar nav a[href^="#"]')];
 const sections=[...new Set(navLinks.map(a=>document.getElementById(a.hash.slice(1))))].filter(Boolean);
 let active,queued=false;
 function highlight(){
  queued=false;
  const section=sections.filter(s=>s.getBoundingClientRect().top<=Math.min(460,innerHeight*.42)).pop();
  if(active===section)return;
  active=section;
  for(const a of navLinks){
   if(section&&a.hash==='#'+section.id)a.setAttribute('aria-current','location');
   else a.removeAttribute('aria-current')
  }
 }
 addEventListener('resize',highlight,{passive:true});
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(highlight)}},{passive:true});
 highlight()
}
const firstTarget=document.getElementById(location.hash.slice(1));
if(firstTarget && document.body.classList.contains('home')){
 firstTarget.scrollIntoView({behavior:'instant',block:'start'});
}
document.addEventListener('click',e=>{
 if(e.target.closest('a[href^="#"]'))document.documentElement.classList.add('in-page');
},true);
