'use client';

import { cloneElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { Bold, Mic, Underline } from 'lucide-react';

type TextControl = HTMLInputElement | HTMLTextAreaElement;
type SpeechResult = { isFinal: boolean; 0: { transcript: string } };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { resultIndex: number; results: ArrayLike<SpeechResult> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
let activeRecognition: Recognition | null = null;

export function WritingControl({ input, actions, formatting = input.type === 'textarea' }: {
  input: ReactElement<Record<string, unknown>>;
  actions?: ReactNode;
  formatting?: boolean;
}) {
  const control = useRef<TextControl>(null);
  const recognition = useRef<Recognition | null>(null);
  const [listening,setListening]=useState(false);
  const [interim,setInterim]=useState('');
  const [notice,setNotice]=useState('');
  useEffect(()=>()=>{const session=recognition.current;if(session){session.onresult=null;session.onerror=null;session.onend=null;session.abort();if(activeRecognition===session)activeRecognition=null;}},[]);

  function setText(element: TextControl, value: string) {
    const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototype,'value')?.set?.call(element,value);
    element.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function dictate() {
    if(listening){recognition.current?.stop();return;}
    const browser = window as Window & { SpeechRecognition?: new()=>Recognition; webkitSpeechRecognition?: new()=>Recognition };
    const Speech=browser.SpeechRecognition||browser.webkitSpeechRecognition;
    if(!Speech){setNotice('Voice typing is unavailable in this browser. You can still type or paste.');return;}
    activeRecognition?.abort();
    const session=new Speech();
    activeRecognition=session;
    recognition.current=session;
    session.lang='en-NG';
    session.continuous=true;
    session.interimResults=true;
    setNotice('');
    session.onresult=event=>{
      const element=control.current;
      if(!element||activeRecognition!==session)return;
      let final='', preview='';
      for(let i=event.resultIndex;i<event.results.length;i++){
        const result=event.results[i];
        if(result.isFinal)final+=' '+result[0].transcript.trim();
        else preview+=' '+result[0].transcript.trim();
      }
      setInterim(preview.trim());
      if(final.trim()){
        const value=[element.value.trimEnd(),final.trim()].filter(Boolean).join(' ');
        setText(element,element.maxLength>=0?value.slice(0,element.maxLength):value);
      }
    };
    session.onerror=()=>{if(activeRecognition===session)setNotice('Voice typing stopped. Check microphone access and try again.');};
    session.onend=()=>{if(activeRecognition===session)activeRecognition=null;setListening(false);setInterim('');};
    try{session.start();setListening(true);}catch{session.onend();setNotice('Could not start voice typing.');}
  }
  function format(marker: string) {
    const element=control.current;
    if(!element)return;
    const start=element.selectionStart??0,end=element.selectionEnd??start;
    if(start===end){setNotice('Select the text you want to format.');element.focus();return;}
    const selected=element.value.slice(start,end);
    const next=element.value.slice(0,start)+marker+selected+marker+element.value.slice(end);
    if(element.maxLength>=0&&next.length>element.maxLength)return;
    setText(element,next);setNotice('');
    requestAnimationFrame(()=>{element.focus();element.setSelectionRange(start+marker.length,end+marker.length);});
  }
  return <div className={`writing-control ${input.type==='textarea'?'writing-long':'writing-short'}`}>
    {cloneElement(input,{ref:control,spellCheck:true,autoCorrect:'on'})}
    <div className="writing-tools" role="group" aria-label="Writing tools">
      <button type="button" title={listening?'Stop voice typing':'Voice typing'} aria-label={listening?'Stop voice typing':'Voice typing'} aria-pressed={listening} onClick={dictate}><Mic size={18}/></button>
      {formatting&&<>
        <button type="button" title="Bold selected text" aria-label="Bold selected text" onMouseDown={e=>e.preventDefault()} onClick={()=>format('**')}><Bold size={17}/></button>
        <button type="button" title="Underline selected text" aria-label="Underline selected text" onMouseDown={e=>e.preventDefault()} onClick={()=>format('__')}><Underline size={17}/></button>
      </>}
      {actions}
    </div>
    {(notice||listening)&&<small className="writing-status" role="status">{notice||(interim||'Listening…')}</small>}
  </div>;
}

export function FormattedText({ text }: { text: string }) {
  return <>{text.split(/(\*\*[^*\n]+\*\*|__[^_\n]+__)/g).map((part,index)=>
    part.startsWith('**')&&part.endsWith('**')?<strong key={index}>{part.slice(2,-2)}</strong>:
    part.startsWith('__')&&part.endsWith('__')?<u key={index}>{part.slice(2,-2)}</u>:part
  )}</>;
}
