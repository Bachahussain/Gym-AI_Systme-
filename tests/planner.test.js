import test from 'node:test';
import assert from 'node:assert/strict';
import {generateAiPlan, calculateFitnessMetrics, parseModelJson} from '../server/services/aiService.js';
import {mealIdeas, templateWorkout, validateWorkout} from '../server/services/planTemplates.js';
import {findExercise, exercises} from '../shared/exerciseCatalog.js';
const user={age:25,height:175,weight:70,gender:'male',goal:'maintenance',activity_level:'moderate',workout_days:3,medical_conditions:'none',dietary_preference:'vegan'};
test('fallback remains available without an AI key',async()=>{
  const result=await generateAiPlan(user,calculateFitnessMetrics(user),[]);
  assert.equal(result.source,'built-in');
  assert.equal(result.weekly_workout_plan.length,3);
  assert.equal(result.weekly_diet_plan.length,7);
  for(const d of result.weekly_workout_plan)for(const e of d.exercises)assert.ok(findExercise(e.name));
});
test('invalid model output falls back to next provider',async()=>{
  const result=await generateAiPlan(user,{},[{name:'broken',run:async()=>JSON.stringify({workout_plan:[]})},{name:'valid',run:async()=>JSON.stringify({workout_plan:templateWorkout(user)})}]);
  assert.equal(result.source,'valid');
});
test('unknown exercises are rejected rather than assigned a misleading illustration',()=>{
  const workout=templateWorkout(user);
  workout[0].exercises[0].name='Unverified exercise';
  assert.throws(()=>validateWorkout(workout,user));
});
test('profile and meal ideas handle unsupported cases without strict calorie targets',async()=>{
  assert.equal(mealIdeas({...user,dietary_preference:'allergy to nuts'}).length,0);
  assert.ok(mealIdeas(user).every(d=>!('total_daily_calories' in d)));
  await assert.rejects(()=>generateAiPlan({...user,age:15},{},[]));
  await assert.rejects(()=>generateAiPlan({...user,medical_conditions:'reported condition'},{},[]));
  assert.equal(calculateFitnessMetrics(user).recommended_calories,null);
});
test('catalog covers all fallback workout exercise indices',()=>{
  const used=new Set(templateWorkout({...user,workout_days:6}).flatMap(d=>d.exercises.map(e=>e.name)));
  assert.equal(used.size,exercises.length);
  assert.deepEqual(parseModelJson('{"workout_plan":[]}'),{workout_plan:[]});
});
