import pool from '../db.js';
import axios from 'axios';
import {normalizeName} from '../../shared/exerciseCatalog.js';

const validImage=value=>typeof value==='string' && /^data:image\/(gif|png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value);
export async function getExerciseGif(req,res) {
  const name=typeof req.query.name==='string'?req.query.name.trim().toLowerCase():'';
  if(!name||name.length>120)return res.status(400).json({error:'Exercise name is required'});
  try {
    const [cache]=await pool.query('SELECT gif_url, api_exercise_name FROM exercise_gifs_cache WHERE ai_exercise_name=?',[name]);
    if(cache[0] && normalizeName(cache[0].api_exercise_name)===normalizeName(name) && validImage(cache[0].gif_url))return res.json({gifUrl:cache[0].gif_url,source:'cache'});
  }catch(error){console.warn('[Exercise cache]',error.code);}
  if(!process.env.RAPIDAPI_KEY)return res.status(404).json({error:'No catalog visual available'});
  const client=axios.create({baseURL:'https://exercisedb.p.rapidapi.com',timeout:5000,headers:{'X-RapidAPI-Key':process.env.RAPIDAPI_KEY,'X-RapidAPI-Host':'exercisedb.p.rapidapi.com'}});
  try{
    const {data}=await client.get('/exercises/name/'+encodeURIComponent(name),{params:{limit:10}});
    const match=Array.isArray(data)&&data.find(e=>normalizeName(e.name)===normalizeName(name));
    if(!match)return res.status(404).json({error:'No exact exercise visual found'});
    const result=await client.get('/image',{params:{exerciseId:match.id,resolution:'360'},responseType:'arraybuffer',maxContentLength:4000000});
    const mime=result.headers['content-type']?.split(';')[0];
    if(!['image/gif','image/png','image/jpeg','image/webp'].includes(mime))throw new Error('Unexpected image type');
    const gifUrl='data:'+mime+';base64,'+Buffer.from(result.data).toString('base64');
    try {await pool.query('INSERT INTO exercise_gifs_cache (ai_exercise_name,api_exercise_name,gif_url) VALUES (?,?,?) ON DUPLICATE KEY UPDATE api_exercise_name=VALUES(api_exercise_name),gif_url=VALUES(gif_url)',[name,match.name,gifUrl]);} catch(error){console.warn('[Exercise cache write]',error.code);}
    res.json({gifUrl,source:'api'});
  }catch(error){res.status(error.response?.status===429?429:502).json({error:'External exercise visual unavailable'});}
}
