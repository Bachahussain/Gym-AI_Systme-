import 'dotenv/config';
import { exercises } from '../../shared/exerciseCatalog.js';
import { getDays, validateProfile, templateWorkout, validateWorkout, mealIdeas } from './planTemplates.js';

export function calculateFitnessMetrics(user) {
  const bmi=Math.round(user.weight/(user.height/100)**2*10)/10;
  const bmi_category=bmi<18.5?'Underweight':bmi<25?'Normal':bmi<30?'Overweight':'Obese';
  const bmr=Math.round(10*user.weight+6.25*user.height-5*user.age+(user.gender==='male'?5:-161));
  const tdee=Math.round(bmr*({sedentary:1.2,moderate:1.55,active:1.725}[user.activity_level]||1.2));
  return {bmi,bmi_category,bmr,tdee,recommended_calories:null};
}

export function parseModelJson(text) {
  if(typeof text!=='string') throw new Error('Empty AI result');
  return JSON.parse(text.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,''));
}
async function request(url,body,headers={}) {
  const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new Error('Provider HTTP '+response.status);
  return response.json();
}
export async function generateAiPlan(user, metrics, providers) {
  validateProfile(user);
  const n=getDays(user);
  const prompt=`Select ${n} training days for a general adult beginner/intermediate workout. Goal category: ${['weight_loss','muscle_gain','maintenance'].includes(user.goal)?user.goal:'maintenance'}. Use only the exercise names in this catalog: ${exercises.map(e=>e.name).join(', ')}. Select 3–5 distinct exercises per day and rotate muscle groups. Return only JSON: {"workout_plan":[{"exercises":[{"name":"Bodyweight Squat"}]}]}. The array must have exactly ${n} days. Do not provide medical or dietary advice.`;
  const choices=providers || [
    ...(process.env.GEMINI_API_KEY && process.env.GEMINI_MODEL ? [{name:'gemini',run:async()=>{
      const model=encodeURIComponent(process.env.GEMINI_MODEL.replace(/^models\//,''));
      const result=await request('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json'}},{'x-goog-api-key':process.env.GEMINI_API_KEY});
      return result.candidates?.[0]?.content?.parts?.map(p=>p.text).join('');
    }}] : []),
    ...(process.env.MISTRAL_API_KEY ? [{name:'mistral',run:async()=>{
      const result=await request('https://api.mistral.ai/v1/chat/completions',{model:process.env.MISTRAL_MODEL||'mistral-small-latest',messages:[{role:'user',content:prompt}],response_format:{type:'json_object'}},{Authorization:'Bearer '+process.env.MISTRAL_API_KEY});
      return result.choices?.[0]?.message?.content;
    }}] : [])
  ];
  for(const provider of choices){
    try {
      const workout=validateWorkout(parseModelJson(await provider.run()).workout_plan,user);
      return {weekly_workout_plan:workout,weekly_diet_plan:mealIdeas(user),source:provider.name};
    } catch(error){console.warn('[AI]',provider.name,'unavailable:',error.message);}
  }
  return {weekly_workout_plan:templateWorkout(user),weekly_diet_plan:mealIdeas(user),source:'built-in'};
}
