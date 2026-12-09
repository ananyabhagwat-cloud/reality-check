import 'dotenv/config';
import mongoose from 'mongoose';
import app from './src/app.js';

const uri=process.env.MONGODB_URI;
if(!uri) throw new Error('MONGODB_URI is required');
if(!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to a random value of at least 32 characters.');
}
await mongoose.connect(uri);
const port=Number(process.env.PORT||5000);
app.listen(port,'0.0.0.0',()=>console.log(`REALITY CHECK API listening on ${port}`));
