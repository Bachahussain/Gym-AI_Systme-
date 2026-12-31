import React,{useEffect,useRef,useState} from 'react';
import {Play,Pause,RotateCcw,Gauge,Repeat2} from 'lucide-react';
import {movements,movementFrame} from '../../../../shared/exerciseMotion.js';
import {drawMotion} from './renderMotion.js';

export default function MotionPlayer({exercise,compact=false}){
  const motion=movements[exercise.index];
  const canvas=useRef(null),phase=useRef(0),time=useRef(0);
  const [playing,setPlaying]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [speed,setSpeed]=useState(1),[progress,setProgress]=useState(0),[stage,setStage]=useState(0);
  const [cycle,setCycle]=useState(0);
  useEffect(()=>{phase.current=0;time.current=0;setProgress(0);setStage(0);setCycle(0);},[exercise.index]);
  useEffect(()=>{
    const el=canvas.current;if(!el)return;
    const render=()=>{
      drawMotion(el,exercise.index,phase.current);
      const f=movementFrame(exercise.index,phase.current);
      setStage(f.stage);setProgress(Math.round(f.phase*100));setCycle(Math.floor(phase.current));
    };
    render();
    if(!playing)return;
    let raf,prev=0,lastUpdate=0;
    const animate=(now)=>{
      if(prev)phase.current+=(Math.min(now-prev,60)/1000)*speed/motion.duration;
      prev=now;
      drawMotion(el,exercise.index,phase.current);
      if(now-lastUpdate>80){const f=movementFrame(exercise.index,phase.current);setProgress(Math.round(f.phase*100));setStage(f.stage);setCycle(Math.floor(phase.current));lastUpdate=now;}
      raf=requestAnimationFrame(animate);
    };
    raf=requestAnimationFrame(animate);
    return()=>cancelAnimationFrame(raf);
  },[exercise.index,playing,speed,motion.duration]);
  const seek=(value)=>{
    setPlaying(false);
    phase.current=Math.floor(phase.current)+Math.min(Number(value)/100,.9999);
    drawMotion(canvas.current,exercise.index,phase.current);
    setProgress(Number(value));setStage(movementFrame(exercise.index,phase.current).stage);
  };
  const restart=()=>{phase.current=0;setProgress(0);setStage(0);setCycle(0);drawMotion(canvas.current,exercise.index,0);};
  return <section className="rounded-2xl overflow-hidden border border-white/10 bg-[#111b2d] text-slate-100">
    <div className="relative">
      <canvas ref={canvas} width="1040" height="680" className="block w-full aspect-[26/17]" role="img" aria-label={exercise.name+' animated schematic movement reference'}/>
      <div className="absolute top-3 right-3 rounded-full bg-slate-950/80 border border-white/10 text-xs text-slate-200 font-semibold px-3 py-1.5 flex items-center gap-1.5"><Repeat2 size={13} className="text-lime-300"/>{motion.hold?'Hold technique':'Loop '+(cycle+1)}</div>
      {!playing&&<button type="button" aria-label="Play demonstration" onClick={()=>setPlaying(true)} className="absolute inset-0 grid place-items-center bg-slate-950/10"><span className="bg-white/90 rounded-full text-slate-950 p-4 shadow-xl"><Play size={28} fill="currentColor"/></span></button>}
    </div>
    <div className="px-4 py-4 bg-slate-900 space-y-3">
      <div className="flex justify-between items-center gap-2">
        <p className="text-sm font-bold text-lime-300" aria-live="off">{motion.steps[stage]}</p>
        <span className="text-xs text-slate-400 tabular-nums">{Math.round(progress)}%</span>
      </div>
      <input aria-label="Demonstration progress" type="range" min="0" max="100" value={progress} onChange={e=>seek(e.target.value)} className="w-full accent-lime-300 cursor-pointer"/>
      <div className="flex gap-2 items-center flex-wrap">
        <button type="button" aria-label={playing?'Pause demonstration':'Play demonstration'} onClick={()=>setPlaying(v=>!v)} className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-lime-300 text-slate-950 font-bold text-sm">{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':'Play'}</button>
        <button type="button" onClick={restart} className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-slate-200" title="Restart" aria-label="Restart demonstration"><RotateCcw size={17}/></button>
        <div className="flex gap-1 ml-auto items-center"><Gauge size={16} className="text-slate-400 mr-1"/>{[0.5,1,1.5].map(s=><button key={s} type="button" aria-pressed={speed===s} onClick={()=>setSpeed(s)} className={'text-xs font-bold rounded-lg px-2.5 py-2.5 '+(speed===s?'bg-purple-500/25 text-purple-200':'text-slate-400 hover:bg-white/5')}>{s}×</button>)}</div>
      </div>
      {!compact&&<ol className="space-y-2 pt-2 border-t border-white/10">{motion.steps.map((line,i)=><li key={line} className={'flex items-center gap-2 text-xs '+(stage===i?'text-lime-300':'text-slate-300')}><span className={'rounded-full w-6 h-6 shrink-0 grid place-items-center '+(stage===i?'bg-lime-300/15':'bg-white/5')}>{i+1}</span>{line}</li>)}</ol>}
      <p className="text-[11px] leading-relaxed text-slate-400">Original animated form guide, not a live video or trainer assessment. Move within a comfortable range.</p>
    </div>
  </section>;
}
