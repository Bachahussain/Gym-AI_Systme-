// Stable exercise names and original form cues shared by the planner and UI.
export const exercises = [
  {name:'Bodyweight Squat', group:'Legs', equipment:'None', cue:'Sit hips back and down with heels grounded; stand smoothly.'},
  {name:'Push-Up', group:'Chest', equipment:'None', cue:'Keep a straight body; lower under control and press away. Use an elevated surface if needed.'},
  {name:'Dumbbell Bent-Over Row', group:'Back', equipment:'Dumbbells', cue:'Hinge at hips with a neutral back; pull elbows toward ribs and lower slowly.'},
  {name:'Forearm Plank', group:'Core', equipment:'Mat', cue:'Elbows beneath shoulders; keep ribs down and breathe normally.'},
  {name:'Reverse Lunge', group:'Legs', equipment:'None', cue:'Step back, bend both knees comfortably, and return through the front foot.'},
  {name:'Dumbbell Biceps Curl', group:'Arms', equipment:'Dumbbells', cue:'Keep elbows close to your sides and avoid swinging your torso.'},
  {name:'Dumbbell Shoulder Press', group:'Shoulders', equipment:'Dumbbells', cue:'Press from shoulder height with controlled motion and a stable trunk.'},
  {name:'Glute Bridge', group:'Glutes', equipment:'Mat', cue:'Feet flat, lift hips without arching the lower back; lower slowly.'},
  {name:'Dumbbell Romanian Deadlift', group:'Hamstrings', equipment:'Dumbbells', cue:'Keep weights near legs, soft knees and neutral spine; hinge at hips.'},
  {name:'Standing Calf Raise', group:'Calves', equipment:'None', cue:'Use support for balance; rise onto toes and lower slowly.'},
  {name:'Dumbbell Lateral Raise', group:'Shoulders', equipment:'Dumbbells', cue:'Raise light weights to a comfortable height with softly bent elbows.'},
  {name:'Dead Bug', group:'Core', equipment:'Mat', cue:'Keep lower back steady while extending opposite arm and leg, then switch.'}
].map((e,index)=>({...e,index}));
export const normalizeName = name => String(name || '').toLowerCase().replace(/[^a-z0-9]/g,'');
const aliases = {'squat':'Bodyweight Squat','pushups':'Push-Up','pushup':'Push-Up','plank':'Forearm Plank','dumbbellrow':'Dumbbell Bent-Over Row','bicepcurl':'Dumbbell Biceps Curl','dumbbellcurl':'Dumbbell Biceps Curl','dumbbellbicepcurl':'Dumbbell Biceps Curl','calfraise':'Standing Calf Raise','reverselunges':'Reverse Lunge','lateralraise':'Dumbbell Lateral Raise'};
export function findExercise(name) {
  const key = normalizeName(name);
  return exercises.find(e => normalizeName(e.name) === key) || exercises.find(e => e.name === aliases[key]);
}
