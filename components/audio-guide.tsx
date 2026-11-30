'use client';

import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export function AudioGuide({ text }: { text: string }) {
  const active = useRef<SpeechSynthesisUtterance | null>(null);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => {
    if (active.current) {
      active.current.onend = null;
      active.current.onerror = null;
      window.speechSynthesis.cancel();
      active.current = null;
    }
  }, [text]);

  function toggle() {
    if (!('speechSynthesis' in window)) {
      setError('Audio guidance is unavailable in this browser.');
      return;
    }
    if (active.current) {
      window.speechSynthesis.cancel();
      active.current = null;
      setReading(false);
      return;
    }
    const message = new SpeechSynthesisUtterance(text);
    const voice = window.speechSynthesis.getVoices().find(item => item.lang.toLowerCase() === 'en-ng');
    if (voice) message.voice = voice;
    message.lang = voice?.lang || 'en-GB';
    message.onend = () => { if (active.current === message) { active.current = null; setReading(false); } };
    message.onerror = message.onend;
    active.current = message;
    setError('');
    setReading(true);
    window.speechSynthesis.speak(message);
  }

  return <div className="audio-guide"><button type="button" className="button secondary" aria-pressed={reading} onClick={toggle}>
    {reading ? <VolumeX size={16}/> : <Volume2 size={16}/>} {reading ? 'Stop audio' : 'Listen to guide'}
  </button>{error && <small className="field-error" role="status">{error}</small>}</div>;
}
