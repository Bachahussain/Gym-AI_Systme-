// Original, schematic movement references. Coordinates are a 520 × 340 stage.
// Each pose describes a consistent articulated body, not a live-camera analysis.
const pose=(head,shoulder,hip,elbow,wrist,knee,ankle,other={})=>({head,shoulder,hip,elbow,wrist,knee,ankle,...other});
const standing=pose([260,76],[260,115],[260,190],[264,158],[265,198],[260,240],[260,287]);
const front=(head,shoulder,hip,elbow,wrist,knee,ankle)=>pose(head,shoulder,hip,elbow,wrist,knee,ankle);
const side=(start,end,steps,options={})=>({start,end,steps,view:'side',duration:4.6,...options});
export const movements=[
  side(
    pose([259,75],[258,115],[258,188],[286,148],[302,176],[259,239],[259,287]),
    pose([288,122],[276,159],[220,225],[315,164],[348,166],[279,238],[259,287]),
    ['Stand with feet planted','Lower hips with control','Stand back up']),
  side(
    pose([359,159],[328,189],[226,224],[339,235],[350,287],[167,256],[115,279]),
    pose([361,228],[328,249],[226,265],[290,261],[350,287],[167,274],[115,279]),
    ['Brace in a high plank','Lower chest slowly','Press away from the floor'],{floor:true}),
  side(
    pose([348,107],[314,138],[239,189],[321,191],[325,237],[255,241],[255,287]),
    pose([348,107],[314,138],[239,189],[267,154],[280,195],[255,241],[255,287]),
    ['Hinge at the hips','Row elbows toward ribs','Lower weights slowly'],{weights:true}),
  side(
    pose([359,209],[329,237],[226,254],[339,285],[382,285],[165,267],[115,281]),
    pose([359,209],[329,237],[226,254],[339,285],[382,285],[165,267],[115,281]),
    ['Set elbows below shoulders','Hold steady and breathe','Release and rest'],{floor:true,hold:true,duration:6}),
  side(
    pose([260,75],[260,115],[260,188],[265,160],[268,193],[260,239],[260,287],{knee2:[246,239],ankle2:[245,287]}),
    pose([262,129],[262,166],[250,227],[272,196],[273,230],[304,232],[303,287],{knee2:[196,272],ankle2:[146,283]}),
    ['Stand tall','Step back and bend knees','Return through the front foot']),
  {start:front([260,75],[260,115],[260,190],[299,157],[299,199],[282,240],[284,287]),
   end:front([260,75],[260,115],[260,190],[299,157],[301,115],[282,240],[284,287]),view:'front',duration:4.2,weights:true,steps:['Arms at your sides','Curl without swinging','Lower with control']},
  {start:front([260,75],[260,115],[260,190],[323,153],[326,109],[282,240],[284,287]),
   end:front([260,75],[260,115],[260,190],[291,74],[290,29],[282,240],[284,287]),view:'front',duration:4.8,weights:true,steps:['Weights at shoulder height','Press overhead smoothly','Return to shoulders']},
  side(
    pose([143,263],[178,266],[252,272],[217,285],[245,288],[307,216],[328,288]),
    pose([143,263],[178,266],[250,218],[217,285],[245,288],[307,211],[328,288]),
    ['Lie down with feet flat','Lift hips without arching','Lower hips gently'],{floor:true}),
  side(
    pose([260,75],[260,115],[260,188],[263,159],[263,202],[264,239],[264,287]),
    pose([352,133],[319,154],[228,190],[321,201],[316,245],[258,241],[264,287]),
    ['Stand with soft knees','Hinge and keep weights close','Stand tall again'],{weights:true}),
  side(
    standing,
    pose([252,65],[252,105],[252,180],[256,148],[257,188],[252,232],[246,275]),
    ['Stand with balance support','Rise onto the toes','Lower the heels'],{calf:true,duration:3.8}),
  {start:front([260,75],[260,115],[260,190],[301,159],[308,201],[282,240],[284,287]),
   end:front([260,75],[260,115],[260,190],[337,121],[382,125],[282,240],[284,287]),view:'front',duration:4.6,weights:true,steps:['Weights at your sides','Raise to a comfortable height','Lower slowly']},
  side(
    pose([148,269],[183,272],[250,274],[181,226],[179,184],[266,219],[318,219],{elbow2:[189,226],wrist2:[189,184],knee2:[276,219],ankle2:[328,219]}),
    pose([148,269],[183,272],[250,274],[142,238],[102,213],[266,219],[318,219],{elbow2:[189,226],wrist2:[189,184],knee2:[295,252],ankle2:[345,278]}),
    ['Set arms and knees up','Extend opposite arm and leg','Return and alternate'],{floor:true,alternate:true,duration:5.2})
];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function movementFrame(index,phase){
  const motion=movements[index]; if(!motion)return null;
  const p=((Number(phase)||0)%1+1)%1;
  const t=motion.hold?0:0.5-0.5*Math.cos(p*Math.PI*2);
  const coords={};
  for(const key of Object.keys(motion.start)) coords[key]=mix(motion.start[key],motion.end[key],t);
  if(motion.hold){const breath=Math.sin(p*Math.PI*2)*1.2;for(const key of ['head','hip','shoulder'])coords[key][1]+=breath;}
  if(motion.alternate && Math.floor(phase)%2===1){
    for(const key of ['elbow','wrist','knee','ankle']) {const temp=coords[key];coords[key]=coords[key+'2'];coords[key+'2']=temp;}
  }
  return {coords,motion,phase:p,progress:t,stage:motion.hold?1:p<.12?0:p<.55?1:2};
}
