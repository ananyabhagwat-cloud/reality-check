import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { z } from 'zod';
import { User, Investigation, Source, Review, Report, JobRun } from './models.js';
import { runInvestigation } from './services/investigationWorker.js';

const app = express();
const asyncRoute = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
app.disable('x-powered-by');
app.use(helmet());
const origins=(process.env.CLIENT_ORIGIN||'http://localhost:5173').split(',').map(x=>x.trim());
app.use(cors({origin:(origin,cb)=>!origin||origins.includes(origin)?cb(null,true):cb(new Error('Origin blocked')),credentials:true}));
app.use(express.json({limit:'32kb'}));
app.use(cookieParser());
app.use(rateLimit({windowMs:15*60*1000,limit:120,standardHeaders:true,legacyHeaders:false}));
app.get('/api/health',(_req,res)=>res.json({status:'ok',database:mongoose.connection.readyState===1?'connected':'disconnected',ai:process.env.OLLAMA_URL||'http://127.0.0.1:11434'}));

app.use(asyncRoute(async(req,_res,next)=>{
  const token=req.cookies.rc_token||req.headers.authorization?.replace(/^Bearer\s+/i,'');
  if(token) {
    try { const payload=jwt.verify(token,process.env.JWT_SECRET); req.user=await User.findById(payload.sub).select('_id email displayName'); }
    catch { req.user=null; }
  }
  next();
}));
const requireAuth=(req,res,next)=>req.user?next():res.status(401).json({error:'Sign in to create and view private investigations.'});
const cookieOptions=()=>({httpOnly:true,secure:process.env.COOKIE_SECURE==='true',sameSite:'lax',path:'/',maxAge:7*24*60*60*1000});
const setSession=(res,id)=>res.cookie('rc_token',jwt.sign({sub:id},process.env.JWT_SECRET,{expiresIn:'7d'}),cookieOptions());
const userDto=u=>({id:u.id,email:u.email,displayName:u.displayName||''});
const signUpSchema=z.object({email:z.string().trim().email().max(254),password:z.string().min(8).max(128),displayName:z.string().trim().min(1).max(80).optional()});
const signInSchema=z.object({email:z.string().trim().email().max(254),password:z.string().min(8).max(128)});
app.post('/api/auth/sign-up',asyncRoute(async(req,res)=>{
  const b=signUpSchema.parse(req.body),email=b.email.toLowerCase();
  if(await User.exists({email})) return res.status(409).json({error:'Email already registered'});
  const u=await User.create({email,displayName:b.displayName,passwordHash:await bcrypt.hash(b.password,12)});
  setSession(res,u.id);res.status(201).json({user:userDto(u)});
}));
app.post('/api/auth/sign-in',asyncRoute(async(req,res)=>{
  const b=signInSchema.parse(req.body),u=await User.findOne({email:b.email.toLowerCase()}).select('+passwordHash');
  if(!u||!await bcrypt.compare(b.password,u.passwordHash)) return res.status(401).json({error:'Invalid email or password'});
  setSession(res,u.id);res.json({user:userDto(u)});
}));
app.get('/api/auth/me',(req,res)=>req.user?res.json({user:userDto(req.user)}):res.status(401).json({error:'Not signed in'}));
app.post('/api/auth/sign-out',(_req,res)=>{res.clearCookie('rc_token',{httpOnly:true,secure:process.env.COOKIE_SECURE==='true',sameSite:'lax',path:'/'});res.json({success:true});});

const createSchema=z.object({
  moduleType:z.literal('product').default('product'),
  inputType:z.enum(['link','details','code']),
  input:z.object({
    primary:z.string().trim().min(3).max(2000),
    brand:z.string().trim().max(120).optional(),
    seller:z.string().trim().max(160).optional(),
    listedPrice:z.string().trim().max(80).optional(),
    region:z.string().trim().max(80).optional(),
    notes:z.string().trim().max(2000).optional()
  })
});
app.post('/api/investigations',requireAuth,asyncRoute(async(req,res)=>{
  const b=createSchema.parse(req.body);
  if(b.inputType==='link') {
    let u;try{u=new URL(b.input.primary)}catch{return res.status(400).json({error:'Enter a valid public HTTP(S) product link.'});}
    if(!['http:','https:'].includes(u.protocol)||u.username||u.password) return res.status(400).json({error:'Only public HTTP(S) links are accepted.'});
  }
  const i=await Investigation.create({...b,owner:req.user._id,status:'queued',progress:0,currentStage:'Queued for source discovery',steps:[{stage:'Queued for source discovery',progress:0,at:new Date()}]});
  await JobRun.create({investigation:i.id,stage:'source-discovery',status:'queued',attempts:0});
  setImmediate(()=>runInvestigation(i.id).catch(error=>console.error('Investigation worker error:',error.message)));
  res.status(202).json({id:i.id,status:i.status});
}));
async function getAccessible(req,id) {
  if(!req.user || !mongoose.isValidObjectId(id)) return null;
  return Investigation.findOne({_id:id,owner:req.user._id});
}
app.get('/api/investigations',requireAuth,asyncRoute(async(req,res)=>{
  const investigations=await Investigation.find({owner:req.user._id}).select('-input.notes').sort({createdAt:-1}).limit(100);
  res.json({investigations});
}));
app.get('/api/investigations/:id/status',requireAuth,asyncRoute(async(req,res)=>{
  const i=await getAccessible(req,req.params.id);if(!i)return res.status(404).json({error:'Investigation not found'});
  res.json({id:i.id,status:i.status,progress:i.progress,currentStage:i.currentStage,steps:i.steps||[],errorMessage:i.errorMessage||null,sourceCount:await Source.countDocuments({investigation:i.id})});
}));
app.get('/api/investigations/:id/report',requireAuth,asyncRoute(async(req,res)=>{
  const i=await getAccessible(req,req.params.id);if(!i)return res.status(404).json({error:'Investigation not found'});
  const report=await Report.findOne({investigation:i.id}).sort({version:-1}).populate('sourceIds','title url publisher snippet fetchStatus retrievedAt');
  res.json({report});
}));
app.get('/api/investigations/:id/evidence',requireAuth,asyncRoute(async(req,res)=>{
  const i=await getAccessible(req,req.params.id);if(!i)return res.status(404).json({error:'Investigation not found'});
  const [sources,reviews]=await Promise.all([Source.find({investigation:i.id}).sort({createdAt:1}),Review.find({investigation:i.id}).sort({createdAt:1}).limit(200)]);
  res.json({sources,reviews});
}));
app.use((err,_req,res,_next)=>{
  if(err instanceof z.ZodError)return res.status(400).json({error:'Please check the information you entered.',details:err.issues.map(x=>({field:x.path.join('.'),message:x.message}))});
  if(err.code===11000)return res.status(409).json({error:'This record already exists.'});
  if(err.message==='Origin blocked')return res.status(403).json({error:'Origin not allowed.'});
  console.error(err);res.status(500).json({error:'Unexpected server error.'});
});
export default app;
