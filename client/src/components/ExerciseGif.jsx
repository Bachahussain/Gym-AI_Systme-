import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import { Loader2, Image as ImageIcon } from 'lucide-react';
import { findExercise } from '../../../shared/exerciseCatalog.js';
import atlas from '../assets/images/exercise-atlas.webp';

export function ExerciseThumbnail({exerciseName}) {
  const match=findExercise(exerciseName);
  if (!match) return null;
  return <div aria-hidden="true" className="w-16 h-16 shrink-0 rounded-lg border border-white/10" style={{backgroundImage:`url(${atlas})`,backgroundSize:'400% 300%',backgroundPosition:`${match.index%4*100/3}% ${Math.floor(match.index/4)*50}%`}}/>;
}

export default function ExerciseGif({ exerciseName }) {
  const match=findExercise(exerciseName);
  const [gifUrl,setGifUrl]=useState(null);
  const [loading,setLoading]=useState(false);
  useEffect(()=>{
    if(match)return;
    const controller=new AbortController();
    setGifUrl(null);setLoading(true);
    apiClient.get('/api/exercise/gif',{params:{name:exerciseName},signal:controller.signal,timeout:12000})
      .then(r=>{if(!controller.signal.aborted)setGifUrl(typeof r.data?.gifUrl==='string'?r.data.gifUrl:null);})
      .catch(()=>{}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[exerciseName,match]);
  if(match)return <div className="w-full overflow-hidden rounded-2xl bg-slate-900">
    <div role="img" aria-label={match.name+' illustrative start and finish positions'} className="w-full aspect-square" style={{backgroundImage:`url(${atlas})`,backgroundSize:'400% 300%',backgroundPosition:`${match.index%4*100/3}% ${Math.floor(match.index/4)*50}%`}}/>
    <div className="p-3 text-left"><p className="text-xs font-bold text-purple-300">{match.group} · {match.equipment}</p><p className="text-xs text-slate-300 mt-1">{match.cue}</p><p className="text-[10px] text-slate-500 mt-2">AI-generated reference image · confirm technique with a trainer</p></div>
  </div>;
  if(loading)return <div className="py-16 flex justify-center"><Loader2 className="animate-spin text-purple-400"/></div>;
  if(gifUrl)return <img src={gifUrl} alt={exerciseName} onError={()=>setGifUrl(null)} className="w-full max-h-80 object-contain bg-white rounded-xl"/>;
  return <div className="p-8 text-center text-slate-400"><ImageIcon className="mx-auto mb-3"/><p>No verified visual for this older exercise.</p><p className="text-xs mt-2">Generate a new plan for illustrated catalog exercises.</p></div>;
}
