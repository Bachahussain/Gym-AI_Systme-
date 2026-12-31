import {movementFrame} from '../../../../shared/exerciseMotion.js';
const W=520,H=340;
const offset=(p,x,y)=>[p[0]+x,p[1]+y];
const color={skin:'#b8c6d8',skinDark:'#677b95',shirt:'#684bca',shirtLight:'#a98cff',pants:'#29364e',pantsLight:'#526783',shoe:'#e2e8f0',active:'#baf95b'};
function ellipse(ctx,p,rx,ry,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(p[0],p[1],rx,ry,0,0,Math.PI*2);ctx.fill();}
function segment(ctx,a,b,width,light,dark){
  const g=ctx.createLinearGradient(a[0]-width/2,a[1],a[0]+width/2+1,a[1]+1);g.addColorStop(0,dark);g.addColorStop(.48,light);g.addColorStop(1,dark);
  ctx.lineCap='round';ctx.strokeStyle='#09111e';ctx.lineWidth=width+3;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
  ctx.strokeStyle=g;ctx.lineWidth=width;ctx.stroke();
}
function joint(ctx,p,r,fill){ellipse(ctx,p,r,r,fill);}
function dumbbell(ctx,p){
  ctx.save();ctx.translate(...p);ctx.strokeStyle='#ced8e8';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-15,0);ctx.lineTo(15,0);ctx.stroke();
  for(const x of [-16,16]){ctx.fillStyle='#111c2b';ctx.strokeStyle='#7487a5';ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(x-5,-10,10,20,3);ctx.fill();ctx.stroke();}ctx.restore();
}
function foot(ctx,p,forward=1,toeFloor=false){segment(ctx,offset(p,-4*forward,1),toeFloor?[p[0]+13*forward,291]:offset(p,13*forward,4),11,color.shoe,'#7b8a9e');}
function limb(ctx,a,b,c,type,far,active,weight=false,toeFloor=false){
  const leg=type==='leg';
  const base=leg?color.pants:color.skinDark,bright=leg?color.pantsLight:color.skin;
  segment(ctx,a,b,leg?24:19,far?base:active?color.active:bright,base);
  joint(ctx,b,leg?10:8,base);
  segment(ctx,b,c,leg?17:14,far?base:bright,base);
  if(leg) foot(ctx,c,1,toeFloor);else {joint(ctx,c,7,far?color.skinDark:color.skin);if(weight)dumbbell(ctx,c);}
}
function torso(ctx,shoulder,hip,front,active){
  const dx=hip[0]-shoulder[0],dy=hip[1]-shoulder[1],len=Math.hypot(dx,dy)||1,n=[-dy/len,dx/len];
  const p=(base,s)=>[base[0]+n[0]*s,base[1]+n[1]*s];
  const a=p(shoulder,front?35:23),b=p(shoulder,front?-35:-23),c=p(hip,-20),d=p(hip,20);
  const g=ctx.createLinearGradient(...a,...b);g.addColorStop(0,'#483187');g.addColorStop(.52,color.shirtLight);g.addColorStop(1,color.shirt);
  ctx.beginPath();ctx.moveTo(...a);ctx.quadraticCurveTo(...offset(shoulder,0,-9),...b);ctx.lineTo(...c);ctx.quadraticCurveTo(...offset(hip,0,7),...d);ctx.closePath();ctx.fillStyle=g;ctx.strokeStyle='#151e31';ctx.lineWidth=2;ctx.fill();ctx.stroke();
  if(active){ctx.strokeStyle=color.active;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(...p(shoulder,front?20:9));ctx.lineTo(...p(hip,8));ctx.stroke();}
  ctx.strokeStyle='#d1b9ff55';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...d);ctx.stroke();
}
export function drawMotion(canvas,index,phase){
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const frame=movementFrame(index,phase);if(!frame)return;
  const {coords:p,motion}=frame,front=motion.view==='front';
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#111d31');bg.addColorStop(1,'#0a101d');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  const halo=ctx.createRadialGradient(260,145,20,260,145,240);halo.addColorStop(0,'#52449b44');halo.addColorStop(1,'#52449b00');ctx.fillStyle=halo;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='#8090b516';ctx.lineWidth=1;
  for(let x=-160;x<700;x+=60){ctx.beginPath();ctx.moveTo(260+(x-260)*.34,250);ctx.lineTo(x,340);ctx.stroke();}
  for(let y=260;y<340;y+=16){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  ellipse(ctx,[260,302],Math.max(65,Math.abs(p.ankle[0]-p.head[0])/2+35),13,'#03071299');
  if(motion.floor){ctx.fillStyle='#353b5c';ctx.beginPath();ctx.roundRect(78,292,345,12,4);ctx.fill();ctx.strokeStyle='#7e75ad';ctx.lineWidth=1;ctx.stroke();}
  if(motion.calf){ctx.strokeStyle='#52647b';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(331,140);ctx.lineTo(331,294);ctx.lineTo(352,294);ctx.stroke();}
  const mirror=q=>[520-q[0],q[1]];
  const shoulderR=front?offset(p.shoulder,33,0):offset(p.shoulder,5,2);
  const shoulderL=front?offset(p.shoulder,-33,0):offset(p.shoulder,-12,-5);
  const hipR=front?offset(p.hip,17,0):offset(p.hip,5,0);
  const hipL=front?offset(p.hip,-17,0):offset(p.hip,-11,-4);
  const f2=(q,explicit)=>explicit|| (front?mirror(q):offset(q,-12,-4));
  const activeLeg=[0,4,7,8,9].includes(index),activeArm=[1,2,5,6,10].includes(index),activeTorso=[3,11].includes(index);
  const farElbow=p.elbow2||f2(p.elbow),farWrist=p.wrist2||f2(p.wrist),farKnee=p.knee2||f2(p.knee),farAnkle=p.ankle2||f2(p.ankle);
  limb(ctx,hipL,farKnee,farAnkle,'leg',true,false,false,motion.calf);
  limb(ctx,shoulderL,farElbow,farWrist,'arm',true,false,motion.weights);
  limb(ctx,hipR,p.knee,p.ankle,'leg',false,activeLeg,false,motion.calf);
  segment(ctx,p.shoulder,p.head,17,color.skin,color.skinDark);
  torso(ctx,p.shoulder,p.hip,front,activeTorso);
  limb(ctx,shoulderR,p.elbow,p.wrist,'arm',false,activeArm,motion.weights);
  const headGrad=ctx.createLinearGradient(p.head[0]-16,p.head[1],p.head[0]+16,p.head[1]);headGrad.addColorStop(0,'#657991');headGrad.addColorStop(.6,'#d6e0ec');headGrad.addColorStop(1,'#8e9fb3');
  ellipse(ctx,p.head,front?17:16,21,headGrad);ellipse(ctx,offset(p.head,front?0:4,-8),14,12,'#bac7d6');
  ctx.strokeStyle='#33445b';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(p.head[0]+(front?-6:8),p.head[1]-3);ctx.lineTo(p.head[0]+(front?6:13),p.head[1]-3);ctx.stroke();
  ctx.fillStyle='#a8b8d3';ctx.font='600 11px system-ui';ctx.fillText(front?'FRONT VIEW':'SIDE VIEW',18,24);
  ctx.fillStyle='#baf95b';ctx.beginPath();ctx.arc(22,319,4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#b6c8df';ctx.font='11px system-ui';ctx.fillText('Movement reference',33,323);
}
