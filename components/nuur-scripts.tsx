'use client';
import Script from 'next/script';
import {useState} from 'react';
export function NuurScripts(){
  const [jquery,setJquery]=useState(false),[plugins,setPlugins]=useState(false);
  return <><Script src="/nuur/jquery.min.js" onReady={()=>setJquery(true)}/>{jquery&&<Script src="/nuur/plugins.js" onReady={()=>setPlugins(true)}/>}
    {plugins&&<Script src="/nuur/functions.js"/>}</>;
}
