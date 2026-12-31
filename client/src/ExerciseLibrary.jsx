import React,{useState,useRef} from 'react';
import {Link} from 'react-router-dom';
import {ArrowLeft,Search,PlayCircle,Dumbbell} from 'lucide-react';
import {exercises} from '../../shared/exerciseCatalog.js';
import {ExerciseThumbnail} from './components/ExerciseGif';
import MotionPlayer from './components/exercise/MotionPlayer';

export default function ExerciseLibrary(){
  const [active,setActive]=useState(exercises[0]),[query,setQuery]=useState(''),[group,setGroup]=useState('All');
  const player=useRef(null);
  const choose=e=>{setActive(e);if(window.innerWidth<1024)player.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});};
  const groups=['All',...new Set(exercises.map(e=>e.group))];
  const filtered=exercises.filter(e=>(group==='All'||e.group===group)&&[e.name,e.group,e.equipment].join(' ').toLowerCase().includes(query.toLowerCase()));
  return <div className="min-h-screen bg-[#0f172a] text-white px-4 py-7 md:px-8">
    <main className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8 gap-4"><Link to="/workout" className="flex gap-2 items-center text-sm text-slate-300 hover:text-white"><ArrowLeft size={18}/> Back to workouts</Link><Link to="/" className="font-black text-xl">GYM<span className="text-purple-400">AI</span></Link></div>
      <div className="flex gap-3 items-center text-purple-300"><Dumbbell size={20}/><span className="text-sm font-semibold">Movement studio</span></div>
      <h1 className="text-3xl sm:text-5xl font-black tracking-tight mt-3">Exercise library</h1>
      <p className="text-slate-300 mt-3 max-w-2xl">Watch every exercise in the built-in catalog. Play, pause, slow down or scrub the movement before starting your session.</p>
      <div className="grid lg:grid-cols-[1.3fr_1fr] gap-6 mt-8 items-start">
        <section ref={player} className="lg:sticky lg:top-4 space-y-4 min-w-0">
          <MotionPlayer key={active.index} exercise={active}/>
          <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl"><h2 className="text-2xl font-bold">{active.name}</h2><p className="text-purple-300 text-sm mt-1">{active.group} · {active.equipment}</p><p className="text-slate-300 mt-3">{active.cue}</p></div>
        </section>
        <section className="rounded-2xl bg-slate-900/70 border border-white/10 p-4 min-w-0">
          <label className="flex gap-2 items-center rounded-xl bg-slate-800 border border-white/10 px-3 py-3"><Search size={18} className="text-slate-400"/><input aria-label="Search exercises" placeholder="Search exercise or equipment" value={query} onChange={e=>setQuery(e.target.value)} className="bg-transparent outline-none w-full text-sm"/></label>
          <div className="flex flex-wrap gap-2 my-4">{groups.map(item=><button type="button" key={item} aria-pressed={group===item} onClick={()=>setGroup(item)} className={'px-3 py-2 text-xs rounded-lg font-bold '+(group===item?'bg-purple-500 text-white':'bg-slate-800 text-slate-300')}>{item}</button>)}</div>
          <div className="space-y-2">{filtered.map(e=><button type="button" key={e.name} onClick={()=>choose(e)} aria-pressed={active.index===e.index} className={'w-full flex gap-3 items-center text-left px-3 py-3 rounded-xl border '+(active.index===e.index?'border-purple-400 bg-purple-500/10':'border-white/5 bg-slate-800/50 hover:border-purple-400/40')}><ExerciseThumbnail exerciseName={e.name}/><span className="flex-1 min-w-0"><span className="font-bold block text-sm">{e.name}</span><span className="text-xs text-slate-400">{e.group} · {e.equipment}</span></span><PlayCircle size={21} className="text-purple-300 shrink-0"/></button>)}{!filtered.length&&<p className="p-4 text-slate-400">No exercises match your search.</p>}</div>
        </section>
      </div>
    </main>
  </div>;
}
