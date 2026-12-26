import test from 'node:test';
import assert from 'node:assert/strict';
import {createCode, hashCode, normalizeEmail} from '../server/controllers/otpStore.js';
import {issueSession, jwtSecret} from '../server/services/session.js';
import {createApp} from '../server/app.js';
import jwt from 'jsonwebtoken';
process.env.JWT_SECRET='test-only-secret-at-least-thirty-two-characters';
test('OTP uses six digits, normalized emails, keyed hashes',()=>{
  const otp=createCode();assert.match(otp,/^\d{6}$/);
  assert.equal(normalizeEmail(' A@Example.com '),'a@example.com');
  const hash=hashCode('a@example.com',otp);
  assert.match(hash,/^[a-f0-9]{64}$/);
  assert.notEqual(hash,hashCode('b@example.com',otp));
});
test('issued JWT is signed, scoped and expires',()=>{
  let cookie;
  const token=issueSession({cookie:(...args)=>cookie=args},{id:1,email:'a@example.com',name:'A'});
  const payload=jwt.verify(token,jwtSecret());
  assert.equal(payload.id,1);
  assert.equal(payload.exp-payload.iat,3600);
  assert.equal(cookie[2].httpOnly,true);
});
test('API mount contracts, validation and auth rejection',async()=>{
  const server=createApp().listen(0,'127.0.0.1');
  try{
    if(!server.listening) await new Promise(resolve=>server.once('listening',resolve));
    const origin='http://127.0.0.1:'+server.address().port;
    assert.equal((await fetch(origin+'/api/health')).status,200);
    for(const route of ['/api/auth/send-otp','/api/auth/signup','/api/auth/verify-otp','/api/auth/resend-otp']){
      const r=await fetch(origin+route,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
      assert.equal(r.status,400,route);assert.equal('fallbackOtp' in await r.json(),false);
    }
    assert.equal((await fetch(origin+'/api/user/me')).status,401);
    assert.equal((await fetch(origin+'/api/my-plans')).status,401);
    assert.equal((await fetch(origin+'/api/exercise/gif')).status,401);
  } finally{server.close();}
});

test('Vercel readiness reports missing database configuration without exposing secrets',async()=>{
  const keys=['DB_HOST','MYSQLHOST','DB_USER','MYSQLUSER','DB_NAME','MYSQLDATABASE','DB_PASSWORD','DB_PASS','MYSQLPASSWORD','RESEND_API_KEY','GMAIL_USER','SMTP_USER'];
  const old=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
  for(const key of keys)delete process.env[key];
  const server=createApp({initializeDatabase:true}).listen(0,'127.0.0.1');
  try {
    if(!server.listening) await new Promise(resolve=>server.once('listening',resolve));
    const url='http://127.0.0.1:'+server.address().port;
    assert.equal((await fetch(url+'/api/health')).status,200);
    const ready=await fetch(url+'/api/ready');
    assert.equal(ready.status,503);
    assert.deepEqual(await ready.json(),{status:'not-ready',checks:{database:'unavailable',authentication:'configured',email:'unconfigured'}});
    const signup=await fetch(url+'/api/auth/send-otp',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
    assert.equal(signup.status,503);
    assert.equal('fallbackOtp' in await signup.json(),false);
  } finally {
    server.close();
    for(const key of keys){if(old[key]===undefined)delete process.env[key];else process.env[key]=old[key];}
  }
});
