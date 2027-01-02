const stage=document.querySelector('.stage'), ticket=stage.querySelector('video');
const dialog=document.querySelector('dialog'), movie=dialog.querySelector('video');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let inView=!location.hash;
function playback(){
 if(inView && !navigator.connection?.saveData && !reduced.matches && !dialog.open && !document.hidden){
  if(!ticket.src)ticket.src=ticket.dataset.src;
  ticket.play().catch(()=>{});
 }else ticket.pause();
}
if('IntersectionObserver' in window){
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting && entry.intersectionRatio>.2;playback();syncProducts()},{threshold:[0,.21]}).observe(ticket);
}else{inView=true;playback()}
document.addEventListener('visibilitychange',playback);
reduced.addEventListener('change',playback);

document.querySelector('#browse').onclick=()=>window.RelicsSearch();
document.querySelector('#tour').onclick=()=>{
 if(!movie.src)movie.src=movie.dataset.src;
 dialog.showModal();playback();movie.play().catch(()=>{});
};
dialog.querySelector('button').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{movie.pause();playback()};
const bar=document.querySelector('.bar');
function scrollBar(){bar.classList.toggle('solid',scrollY>45)}
addEventListener('scroll',scrollBar,{passive:true});scrollBar();

// Let the decoder work only for the product currently in view.
const products=[...document.querySelectorAll('.product video')];
const visible=new Map();
const conserve=navigator.connection?.saveData;
function syncProducts(){
 const active=products.filter(v=>visible.get(v)>.12).sort((a,b)=>visible.get(b)-visible.get(a))[0];
 for(const video of products){
  if(inView||video!==active||reduced.matches||conserve||document.hidden||dialog.open){
   video.pause();
   continue
  }
  if(!video.src)video.src=video.dataset.src;
  if(video.paused)video.play().catch(()=>{});
 }
}
if('IntersectionObserver' in window){
 const posters=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   entry.target.poster=entry.target.dataset.poster;
   posters.unobserve(entry.target)
  }
 },{rootMargin:'160px'});
 const clips=new IntersectionObserver(entries=>{
  for(const entry of entries)visible.set(entry.target,entry.intersectionRatio);
  syncProducts()
 },{threshold:[0,.13,.25,.5,.75,1]});
 for(const v of products){posters.observe(v);clips.observe(v)}
 document.addEventListener('visibilitychange',syncProducts);
 reduced.addEventListener('change',syncProducts);
 dialog.addEventListener('close',syncProducts);
 document.querySelector('#tour').addEventListener('click',syncProducts)
}else products.forEach(v=>v.poster=v.dataset.poster);

const choices=[...document.querySelectorAll('.tag-options button')];
function previewTag(chosen){
 for(const button of choices){
  const current=button===chosen;
  button.setAttribute('aria-pressed',String(current));
  document.getElementById(button.getAttribute('aria-controls')).hidden=!current
 }
}
choices.forEach(button=>{
 button.addEventListener('click',()=>previewTag(button));
 button.addEventListener('focus',()=>previewTag(button));
 button.addEventListener('pointerenter',event=>{
  if(event.pointerType==='mouse')previewTag(button)
 })
});
