import React,{useEffect,useState} from 'react';
import {Plane} from 'lucide-react';
export default function TypedText({text}){
 const [count,setCount]=useState(0),[fading,setFading]=useState(false);
 useEffect(()=>{
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');let timer;let stopped=false;
  function start(){clearTimeout(timer);setFading(false);if(preference.matches){setCount(text.length);return}let index=0;setCount(0);function type(){if(stopped)return;index++;setCount(index);if(index<text.length)timer=setTimeout(type,55);else timer=setTimeout(()=>{setFading(true);timer=setTimeout(start,450)},4200)}if(text.length)timer=setTimeout(type,550)}
  start();preference.addEventListener('change',start);return()=>{stopped=true;clearTimeout(timer);preference.removeEventListener('change',start)};
 },[text]);
 return <span className="typed-text refined-typing" aria-label={text}><span className="typed-text-space" aria-hidden="true">{text}<span className="plane-space"> <Plane/></span></span><span className={'typed-text-visible'+(fading?' is-fading':'')} aria-hidden="true">{text.slice(0,count)}<Plane className="refined-plane"/></span></span>;
}
