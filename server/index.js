import express from 'express';
import { resolve } from 'node:path';
import { openEnquiries } from './enquiries.js';
import { validateEnquiry } from './validation.js';

const enquiries = openEnquiries(resolve(process.env.SKILLNXT_DB || 'data/enquiries.sqlite'));
const app = express();
app.disable('x-powered-by');
app.use((_req,res,next)=>{
 res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"});
 next();
});
app.use('/api', express.json({limit:'12kb'}));
const recent = new Map();
const windowMs = 60_000;
setInterval(() => {const now=Date.now(); for(const [key,value] of recent) if(now-value.start >= windowMs) recent.delete(key); },windowMs).unref();
app.post('/api/enquiries',(req,res)=>{
 res.set('Cache-Control','no-store');
 const now=Date.now();
 const bucket=recent.get(req.ip);
 const rate=bucket && now-bucket.start<windowMs ? bucket : {start:now,count:0};
 recent.set(req.ip,rate);
 if(++rate.count>10) return res.set('Retry-After','60').status(429).json({message:'Too many attempts. Please try again in a minute.'});
 const {values,errors}=validateEnquiry(req.body);
 if(Object.keys(errors).length) return res.status(422).json({message:'Check the enquiry details.',errors});
 const result = enquiries.save(values);
 if(result==='conflict') return res.status(409).json({message:'This submission has already been recorded.'});
 return res.status(result==='created'?201:200).json({id:values.id});
});
app.use('/api',(_req,res)=>res.status(404).json({message:'Endpoint not found.'}));
app.use(express.static('dist',{index:false}));
app.get(/.*/,(_req,res)=>res.sendFile(resolve('dist/index.html')));
app.use((err,_req,res,_next)=>{
 const status=[400,413].includes(err.status)?err.status:500;
 if(status===500) console.error('Request failed:',err.code||err.name);
 res.status(status).json({message:status===500?'We could not complete the request. Please retry.':'The request was invalid.'});
});
const server = app.listen(Number(process.env.PORT || 3000), () => {
  console.log('SkillNxT server ready on port ' + server.address().port);
});

