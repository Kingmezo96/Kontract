'use client';
import {useEffect,useRef,useState} from 'react';
import {Pause,Play} from 'lucide-react';

export function HeroFilm({variant='hero'}:{variant?:'hero'|'cta'}){
  const cta=variant==='cta';
  const ref=useRef<HTMLVideoElement>(null);
  const [playing,setPlaying]=useState(false);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    const video=ref.current;
    if(!video)return;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const stop=()=>{if(motion.matches)video.pause();};
    const saveData=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData;
    let observer:IntersectionObserver|undefined;
    if(cta&&!saveData){
      let started=false;
      observer=new IntersectionObserver(([entry])=>{
        if(entry.isIntersecting&&!started&&!motion.matches){
          started=true;
          void video.play().catch(()=>{});
        }else if(!entry.isIntersecting)video.pause();
      });
      observer.observe(video);
    }else if(!motion.matches&&!saveData)void video.play().catch(()=>{});
    motion.addEventListener('change',stop);
    return ()=>{observer?.disconnect();motion.removeEventListener('change',stop);};
  },[cta]);
  return <>
    <video ref={ref} className={cta?'kontract-cta-video':'corporate-hero-image corporate-hero-film'} src={cta?'/nuur/media/agreement-film.mp4':'/kontract-hero.mp4'} poster={cta?'/nuur/media/agreement-poster.jpg':'/kontract-hero.jpg'} muted playsInline loop preload="none" aria-hidden="true" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setFailed(true)}/>
    {!failed&&<button type="button" className="corporate-film-toggle" aria-label={playing?'Pause background video':'Play background video'} onClick={()=>{const video=ref.current;if(video?.paused)void video.play().catch(()=>{});else video?.pause();}}>{playing?<Pause size={17}/>:<Play size={17}/>}</button>}
  </>;
}
