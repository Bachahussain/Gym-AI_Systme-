import React, { useState, useEffect } from 'react';
import Header from './components/home/Header';
import api from './api/apiClient';
import { Apple, Coffee, Sun, Moon, Cookie, Droplets, RefreshCw, Utensils, Check, ChevronLeft, ChevronRight, ShieldCheck, ShoppingBasket, ClipboardList, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { mealIdeas } from '../../server/services/planTemplates.js';
import { getMealDetails, groceryItems, localWeekKey } from '../../shared/mealDetails.js';

const meals = [
  {key:'breakfast', label:'Breakfast', Icon:Coffee, tone:'text-amber-300 bg-amber-400/10'},
  {key:'lunch', label:'Lunch', Icon:Sun, tone:'text-emerald-300 bg-emerald-400/10'},
  {key:'snack', label:'Snack', Icon:Cookie, tone:'text-orange-300 bg-orange-400/10'},
  {key:'dinner', label:'Dinner', Icon:Moon, tone:'text-indigo-300 bg-indigo-400/10'}
];

export default function Nutrition() {
  const navigate=useNavigate();
  const [profile,setProfile]=useState(null);
  const [plan,setPlan]=useState([]);
  const [selected,setSelected]=useState(0);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [checked,setChecked]=useState({});
  const [view,setView]=useState('meals');
  const [groceries,setGroceries]=useState({});
  const [storageKey,setStorageKey]=useState('');
  async function load() {
    setLoading(true);setError('');
    try {
      const {data:user}=await api.get('/user/me');
      setProfile(user);
      if(!user.user_id){setPlan([]);return;}
      // Build from current dietary preferences rather than reusing possibly outdated saved recipes.
      const days=mealIdeas(user);
      setPlan(days);setSelected((new Date().getDay()+6)%7);
      const key='gymai-nutrition:'+user.user_id+':'+localWeekKey()+':'+(user.dietary_preference||'none');
      setStorageKey(key);
      try{setChecked(JSON.parse(localStorage.getItem(key)||'{}')||{});setGroceries(JSON.parse(localStorage.getItem(key+':groceries')||'{}')||{});}catch{setChecked({});setGroceries({});}
    }catch(e){setError(e.response?.data?.message || 'Unable to load your nutrition profile. Please try again.');}
    finally{setLoading(false);}
  }
  useEffect(()=>{load();},[]);
  function toggle(key) {
    const newState={...checked,[selected+':'+key]:!checked[selected+':'+key]};
    setChecked(newState);try{localStorage.setItem(storageKey,JSON.stringify(newState));}catch{}
  }
  function toggleGrocery(item){const next={...groceries,[item]:!groceries[item]};setGroceries(next);try{localStorage.setItem(storageKey+':groceries',JSON.stringify(next));}catch{}}
  const logout=async()=>{try{await api.post('/auth/logout');}finally{localStorage.removeItem('token');navigate('/');}};
  const day=plan[selected];
  const shopping=groceryItems(plan);
  const tried=Object.values(checked).filter(Boolean).length;
  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100">
      <Header name={profile?.name || 'Athlete'} logout={logout}/>
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-10 pb-28">
        <div className="rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-900 p-7 sm:p-10 flex items-center justify-between gap-6">
          <div>
            <p className="text-emerald-300 text-sm font-semibold flex items-center gap-2"><Apple size={18}/> Nutrition & recovery</p>
            <h1 className="text-4xl md:text-5xl font-black mt-3 tracking-tight">Fuel your training</h1>
            <p className="text-slate-300 mt-3 max-w-lg">Seven days of balanced meal ideas, made for everyday life. Change portions and ingredients to suit your needs and appetite.</p>
          </div>
          <div className="hidden sm:block rounded-3xl bg-emerald-400/10 p-8"><Utensils size={60} className="text-emerald-300"/></div>
        </div>
        {loading ? <div className="py-24 flex flex-col items-center text-slate-300 gap-3"><RefreshCw className="animate-spin"/> Loading meal ideas…</div> :
          error ? <div role="alert" className="mt-6 rounded-2xl border border-red-400/30 p-6"><p>{error}</p><button onClick={load} className="mt-4 text-emerald-300 font-bold">Retry</button></div> :
          !day ? <div className="mt-6 rounded-2xl border border-white/10 p-7"><h2 className="font-bold text-xl">{profile?.user_id?'Your dietary needs need individual review':'Complete your profile first'}</h2><p className="text-slate-400 mt-2">{profile?.user_id?'The saved dietary preference is not supported by the general meal library. Review your profile or consult a registered dietitian for suitable ideas.':'Set your dietary preferences to view meal ideas.'}</p><button className="mt-4 text-emerald-300 font-semibold" onClick={()=>navigate('/profile-setup?full=1')}>Update preferences</button></div> :
          <>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5"><CheckCircle2 className="text-emerald-300 mb-2"/><p className="font-black text-2xl">{tried}<span className="text-slate-500 text-sm"> / {plan.length*4}</span></p><p className="text-sm text-slate-400">Meals tried this week</p></div>
              <div className="rounded-2xl border border-white/10 bg-slate-900 p-5"><ShoppingBasket className="text-emerald-300 mb-2"/><p className="font-black text-2xl">{shopping.filter(i=>groceries[i]).length}<span className="text-slate-500 text-sm"> / {shopping.length}</span></p><p className="text-sm text-slate-400">Shopping items checked</p></div>
            </div>
            <div className="flex gap-2 mt-7 mb-4 border-b border-white/10">
              {[['meals','Meal plan',Utensils],['shopping','Shopping list',ShoppingBasket]].map(([key,label,Icon])=><button key={key} aria-pressed={view===key} onClick={()=>setView(key)} className={'flex gap-2 items-center px-4 py-3 text-sm font-bold border-b-2 '+(view===key?'border-emerald-400 text-emerald-300':'border-transparent text-slate-400')}><Icon size={17}/>{label}</button>)}
            </div>
            {view==='shopping'?<section className="bg-slate-900 border border-white/10 rounded-2xl p-5"><h2 className="text-xl font-bold">Weekly shopping list</h2><p className="text-sm text-slate-400 mt-1 mb-4">Check the ingredients you already have. Review allergies and preferences before buying.</p><div className="grid sm:grid-cols-2 gap-2">{shopping.map(item=><label key={item} className="flex gap-3 items-center p-3 rounded-xl bg-white/5 border border-white/5 cursor-pointer"><input type="checkbox" checked={!!groceries[item]} onChange={()=>toggleGrocery(item)} className="accent-emerald-400 w-5 h-5"/><span className={groceries[item]?'line-through text-slate-500':'text-slate-200'}>{item}</span></label>)}</div></section>:<>
            <div className="flex items-center justify-between gap-3 mt-8 mb-3">
              <div><h2 className="text-xl font-bold">Weekly meal ideas</h2><p className="text-slate-400 text-sm">General meal inspiration · {profile?.dietary_preference==='none'?'Mixed diet':profile?.dietary_preference || 'Mixed diet'}</p></div>
              <div className="flex gap-2">
                <button aria-label="Previous day" disabled={!selected} onClick={()=>setSelected(v=>v-1)} className="p-3 rounded-xl bg-slate-800 disabled:opacity-30"><ChevronLeft size={18}/></button>
                <button aria-label="Next day" disabled={selected===plan.length-1} onClick={()=>setSelected(v=>v+1)} className="p-3 rounded-xl bg-slate-800 disabled:opacity-30"><ChevronRight size={18}/></button>
              </div>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-6">
              {plan.map((d,i)=><button key={i} onClick={()=>setSelected(i)} aria-pressed={selected===i} className={'py-3 rounded-xl font-semibold text-sm border '+(selected===i?'bg-emerald-400 text-slate-950 border-emerald-400':'bg-slate-900 border-white/10 text-slate-300')}>Day {i+1}</button>)}
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {meals.map(({key,label,Icon,tone})=><article key={key} className="rounded-2xl bg-slate-900 border border-white/10 p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between"><div className={'flex items-center gap-2 rounded-xl px-3 py-2 font-medium '+tone}><Icon size={20}/>{label}</div><button aria-pressed={!!checked[selected+':'+key]} onClick={()=>toggle(key)} className={'rounded-xl border px-3 py-2 text-sm flex items-center gap-2 '+(checked[selected+':'+key]?'border-emerald-500 text-emerald-300':'border-white/10 text-slate-400')}><Check size={15}/>{checked[selected+':'+key]?'Tried':'Mark tried'}</button></div>
                <h3 className="text-xl font-bold leading-snug">{day[key]?.name || 'Choose a balanced meal'}</h3>
                <div><p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">Ingredients</p><div className="flex flex-wrap gap-1.5">{getMealDetails(day[key]?.name).ingredients.map(item=><span key={item} className="px-2.5 py-1 text-xs rounded-full bg-white/5 border border-white/10 text-slate-200">{item}</span>)}</div></div>
                <div className="rounded-xl p-3 bg-slate-800/60"><p className="flex items-center gap-2 text-sm font-bold text-emerald-300"><ClipboardList size={16}/> Preparation</p><p className="text-slate-300 text-sm mt-2 leading-relaxed">{getMealDetails(day[key]?.name).prep}</p></div>
              </article>)}
            </div>
            </>}
            <div className="grid md:grid-cols-2 gap-4 mt-6">
              <article className="rounded-2xl bg-slate-900 border border-white/10 p-6"><Droplets className="text-sky-300 mb-3"/><h3 className="font-bold text-lg">Hydration</h3><p className="text-slate-400 text-sm mt-2">Keep water available throughout the day and during training. Adjust to activity, weather and individual needs.</p></article>
              <article className="rounded-2xl bg-slate-900 border border-white/10 p-6"><ShieldCheck className="text-emerald-300 mb-3"/><h3 className="font-bold text-lg">Dietary safety</h3><p className="text-slate-400 text-sm mt-2">These are general ideas, not prescribed diets. Check allergies, halal requirements and other restrictions before choosing meals. Get professional guidance for medical nutrition needs.</p></article>
            </div>
            <p className="text-slate-500 text-sm mt-5">Meal and grocery checkmarks are saved on this device for the current week only. They are not a food intake or calorie tracker.</p>
          </>}
      </main>
    </div>
  );
}
