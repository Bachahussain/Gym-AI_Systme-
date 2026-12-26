import { exercises, findExercise } from '../../shared/exerciseCatalog.js';

export function getDays(user) {
  const n = Number(user.workout_days || 3);
  if (!Number.isInteger(n) || n < 1 || n > 6) throw new Error('Choose between 1 and 6 training days.');
  return n;
}
export function validateProfile(user) {
  const {age,height,weight} = user;
  if (![age,height,weight].every(x => Number.isFinite(Number(x))) || age < 18 || age > 100 || height <= 0 || weight <= 0)
    throw new Error('Automated workout plans require a valid adult profile.');
  if (!['none','no','n/a',''].includes(String(user.medical_conditions || '').trim().toLowerCase()))
    throw new Error('With a reported health condition, ask a qualified professional for an appropriate workout plan.');
  getDays(user);
}
const groups = [[0,1,2,3],[4,5,6,7],[8,9,10,11],[1,2,5,6],[0,7,9,11],[3,10,4,8]];
export function templateWorkout(user) {
  const n=getDays(user);
  return Array.from({length:n},(_,i)=>({
    day:'Day '+(i+1), muscle_focus:'Strength & movement', warm_up:'5–10 minutes of comfortable easy movement.',
    exercises:groups[i].map(index=>({name:exercises[index].name, sets:2, reps:index===3?'15–20 seconds':'8–10',rest:'90 seconds'})),
    cardio:'Optional comfortable walk; take rest days between sessions as needed.', difficulty_level:'Beginner'
  }));
}
export function validateWorkout(value, user) {
  const n=getDays(user);
  if (!Array.isArray(value) || value.length!==n) throw new Error('Unexpected workout day count');
  return value.map((day,i)=>{
    if (!Array.isArray(day?.exercises) || day.exercises.length < 3 || day.exercises.length > 5) throw new Error('Invalid exercise count');
    const names=new Set();
    const list=day.exercises.map(e=>{
      const match=findExercise(e?.name);
      if (!match || names.has(match.name)) throw new Error('Exercise outside catalog or duplicate');
      names.add(match.name);
      // Controlled prescriptions rather than trusting arbitrary model-generated intensities.
      return {name:match.name,sets:2,reps:match.index===3?'15–20 seconds':'8–10',rest:'90 seconds'};
    });
    return {...templateWorkout(user)[i], exercises:list};
  });
}

// General meal inspiration, not a calorie-restriction or medical nutrition prescription.
// Only use known diet categories, and do not infer allergy safety from free text.
const plant = [
  ['Oatmeal with fruit and seeds','Chickpea and vegetable wrap','Fruit and nuts','Lentil curry, rice and vegetables'],
  ['Wholegrain toast with hummus and tomato','Rice bowl with beans and vegetables','Apple and nut butter','Tofu and vegetable stir-fry with noodles'],
  ['Porridge with fortified plant milk and berries','Lentil soup with wholegrain bread','Roasted chickpeas and fruit','Chana masala with roti and salad'],
  ['Wholegrain toast with avocado and beans','Hummus and vegetable grain bowl','Fruit and seeds','Bean chili with rice and vegetables'],
  ['Oats with banana and seeds','Pea and potato curry with roti','Pear and nuts','Tofu, rice and mixed vegetables'],
  ['Smoothie with fruit, oats and fortified soy milk','Lentil and vegetable sandwich','Crackers and hummus','Vegetable and bean pasta'],
  ['Wholegrain cereal with fortified plant milk','Chickpea salad and bread','Fruit and roasted seeds','Dal with rice and seasonal vegetables']
];
const mixed = [
  ['Eggs, wholegrain toast and fruit','Chicken and vegetable rice bowl','Yogurt and fruit','Lentil curry, roti and vegetables'],
  ['Oats with milk, fruit and seeds','Bean and vegetable wrap','Apple and nuts','Fish, potatoes and greens'],
  ['Yogurt with oats and berries','Chicken and chickpea salad with bread','Fruit and cheese','Chana masala with rice and salad'],
  ['Eggs, tomato and roti','Lentil soup with bread','Yogurt and fruit','Chicken and vegetable stir-fry with rice'],
  ['Porridge with banana','Rice bowl with beans and vegetables','Fruit and nuts','Fish, rice and mixed vegetables'],
  ['Wholegrain toast and eggs','Chicken and vegetable wrap','Hummus and crackers','Dal with roti and salad'],
  ['Oatmeal, milk and fruit','Chickpea salad with bread','Fruit and yogurt','Chicken curry with rice and vegetables']
];
export function mealIdeas(user) {
  const preference=String(user.dietary_preference || '').trim().toLowerCase();
  const known=['','none','no','n/a','omnivore','vegetarian','vegan','plant-based','halal'];
  if (!known.includes(preference)) return [];
  const choices=['vegan','vegetarian','plant-based'].includes(preference)?plant:mixed;
  const detail='Adjust portions to your appetite, training and individual needs; check ingredients for allergies and dietary requirements.';
  return choices.map((meals,i)=>({day:'Day '+(i+1), ...Object.fromEntries(['breakfast','lunch','snack','dinner'].map((key,j)=>[key,{name:meals[j],description:detail}]))}));
}
