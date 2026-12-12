import {Router} from 'express';
import Resource from '../models/Resource.js';
import {readFileSync} from 'node:fs';
const seed=JSON.parse(readFileSync(new URL('../config/split-seed.json',import.meta.url),'utf8'));
import {protect} from '../middleware/auth.js';
const router=Router();
router.use(protect);
router.param('collection',(req,res,next,collection)=>collection==='ownerState' && req.user.role!=='owner' ? res.status(403).json({message:'الصلاحية لصاحب الملعب فقط'}) : next());
const allowed=['bookings','splits','payments','lobbies','ownerState','slots'];
router.put('/:collection',async(req,res)=>{
 if(!allowed.includes(req.params.collection))return res.status(404).json({message:'المسار غير موجود'});
 await Resource.deleteMany({collection:req.params.collection,user:req.user._id});
 const d=await Resource.create({collection:req.params.collection,user:req.user._id,data:req.body});
 res.json(d.data);
});
router.get('/:collection',async(req,res)=>{if(!allowed.includes(req.params.collection))return res.status(404).json({message:'المسار غير موجود'});let docs=await Resource.find({collection:req.params.collection,user:req.user._id}).sort({createdAt:1});
 if(docs.length===0 && ['bookings','splits','payments','lobbies'].includes(req.params.collection)){
  const starter=seed[req.params.collection]||[];
  if(starter.length) await Resource.insertMany(starter.map(data=>({collection:req.params.collection,user:req.user._id,data})));
  docs=await Resource.find({collection:req.params.collection,user:req.user._id}).sort({createdAt:1});
 }
 const query={...req.query};
 const rows=docs.map(d=>({...d.data,_id:d._id}));
 res.json(rows.filter(row=>Object.entries(query).every(([k,v])=>String(row[k])===String(v))))});
router.post('/:collection',async(req,res)=>{if(!allowed.includes(req.params.collection))return res.status(404).json({message:'المسار غير موجود'});const d=await Resource.create({collection:req.params.collection,user:req.user._id,data:req.body});res.status(201).json({...req.body,_id:d._id})});
router.patch('/:collection/:id',async(req,res)=>{if(!allowed.includes(req.params.collection))return res.status(404).json({message:'المسار غير موجود'});const d=await Resource.findOne({collection:req.params.collection,user:req.user._id,$or:[{'data.id':req.params.id},{_id:req.params.id}]});if(!d)return res.status(404).json({message:'غير موجود'});d.data={...d.data,...req.body};await d.save();res.json({...d.data,_id:d._id})});
router.delete('/:collection/:id',async(req,res)=>{const d=await Resource.findOneAndDelete({collection:req.params.collection,user:req.user._id,$or:[{'data.id':req.params.id},{_id:req.params.id}]});if(!d)return res.status(404).json({message:'غير موجود'});res.json({success:true})});
export default router;
