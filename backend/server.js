import 'dotenv/config';
import mongoose from 'mongoose';
import app from './src/app.js';
const uri=process.env.MONGODB_URI;
if(!uri) throw new Error('MONGODB_URI is required');
await mongoose.connect(uri);
app.listen(Number(process.env.PORT||5000),()=>console.log('REALITY CHECK API running'));
