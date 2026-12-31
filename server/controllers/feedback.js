import pool from '../db.js';
export const feedbackCategories=['bug','suggestion','other'];
export function validateFeedback(body){
 const category=String(body?.category||'').trim();
 const message=typeof body?.message==='string'?body.message.trim():'';
 if(!feedbackCategories.includes(category)||message.length<10||message.length>2000)return null;
 return {category,message};
}
export async function submitFeedback(req,res){
 const data=validateFeedback(req.body);
 if(!data)return res.status(400).json({message:'Choose a category and write 10–2000 characters.'});
 try{
   await pool.query('INSERT INTO app_feedback (user_id,category,message) VALUES (?,?,?)',[req.user.id,data.category,data.message]);
   return res.status(201).json({message:'Feedback saved successfully.'});
 }catch(error){console.error('[Feedback]',error.code||'unavailable');return res.status(503).json({message:'Could not save feedback. Please try again.'});}
}
export async function listFeedback(req,res){
 try{const [rows]=await pool.query('SELECT id,category,message,created_at FROM app_feedback WHERE user_id=? ORDER BY created_at DESC LIMIT 30',[req.user.id]);return res.json(rows);}
 catch(error){console.error('[Feedback]',error.code||'unavailable');return res.status(503).json({message:'Could not load feedback history.'});}
}
