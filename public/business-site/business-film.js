const video=document.querySelector('.film video'),play=document.querySelector('.play');
if(location.protocol==='file:') document.querySelectorAll('a[href^="/"]').forEach(a=>a.href=new URL(a.getAttribute('href'),'https://kontractpro.vercel.app').href);
video.controls=false;play.hidden=false;
let timer,attempted=false;
function start(){attempted=true;clearTimeout(timer);video.play().catch(()=>play.classList.add('manual'))}
play.addEventListener('click',start);
video.addEventListener('playing',()=>{play.hidden=true;video.controls=true;video.parentElement.classList.add('running')});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData){
const observer=new IntersectionObserver(([entry])=>{clearTimeout(timer);if(entry.intersectionRatio>=0.55&&!attempted)timer=setTimeout(start,4500)},{threshold:[0,.55]});observer.observe(video)
}else play.classList.add('manual');
