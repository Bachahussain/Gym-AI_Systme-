import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {exercises} from '../shared/exerciseCatalog.js';
import {movements,movementFrame} from '../shared/exerciseMotion.js';
import {getMealDetails,groceryItems,localWeekKey} from '../shared/mealDetails.js';
import {mealIdeas} from '../server/services/planTemplates.js';
import {exerciseCountForPlan} from '../server/controllers/userStatsController.js';
import {validateFeedback} from '../server/controllers/feedback.js';

test('Every catalog exercise has a bounded, looping movement demonstration',()=>{
 assert.equal(movements.length,exercises.length);
 for(const exercise of exercises){
  const first=movementFrame(exercise.index,0);
  const mid=movementFrame(exercise.index,.5);
  assert.equal(first.motion.steps.length,3);
  assert.notDeepEqual(first.coords,exercise.index===3?movementFrame(exercise.index,.25).coords:mid.coords,exercise.name);
  for(let i=0;i<200;i++){
   const f=movementFrame(exercise.index,i/100);
   for(const point of Object.values(f.coords)){assert.ok(point.every(Number.isFinite));assert.ok(point[0]>=0&&point[0]<=520&&point[1]>=0&&point[1]<=340);}
  }
 }
 assert.notDeepEqual(movementFrame(11,.5).coords,movementFrame(11,1.5).coords);
});
test('Nutrition recipes cover every meal in all supported weekly menus',()=>{
 for(const dietary_preference of ['none','vegetarian','vegan','halal']){
  const plan=mealIdeas({dietary_preference});
  assert.equal(plan.length,7);
  for(const day of plan)for(const meal of ['breakfast','lunch','snack','dinner']){
   const d=getMealDetails(day[meal].name);assert.ok(d.ingredients.length,day[meal].name);assert.ok(d.prep.length>12);
  }
  assert.equal(new Set(groceryItems(plan)).size,groceryItems(plan).length);
 }
 assert.equal(localWeekKey(new Date(2026,11,31)), '2026-12-28');
});
test('Workout completion cannot trust a fabricated index or total',()=>{
 const plan=[{exercises:[{}, {}, {}]}];
 assert.equal(exerciseCountForPlan(plan,0,2),3);
 for(const [day,exercise] of [[-1,0],[1,0],[0,-1],[0,3],[0,1.2],['0',0]])assert.equal(exerciseCountForPlan(plan,day,exercise),0);
});
test('Feedback validation and additive Postgres migration preserve existing users',async()=>{
 assert.equal(validateFeedback({category:'bug',message:'short'}),null);
 assert.deepEqual(validateFeedback({category:'suggestion',message:'  Please improve search.  '}),{category:'suggestion',message:'Please improve search.'});
 const db=new PGlite();
 try{
  await db.exec(await readFile(new URL('../netlify/database/migrations/20261226060000_gym_schema.sql',import.meta.url),'utf8'));
  await db.query("INSERT INTO users(name,email,password) VALUES ('Local test','local@example.invalid','test')");
  await db.exec(await readFile(new URL('../netlify/database/migrations/20261231090000_app_feedback.sql',import.meta.url),'utf8'));
  const {rows}=await db.query("SELECT id FROM users");
  assert.equal(rows.length,1);
  await db.query('INSERT INTO app_feedback(user_id,category,message) VALUES ($1,$2,$3)',[rows[0].id,'bug','A local test feedback message']);
  assert.equal((await db.query('SELECT message FROM app_feedback WHERE user_id=$1',[rows[0].id])).rows.length,1);
 }finally{await db.close();}
});
