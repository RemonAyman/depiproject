import {Router} from 'express';
import mongoose from 'mongoose';
import Resource from '../models/Resource.js';
import {readFileSync} from 'node:fs';
const seed=JSON.parse(readFileSync(new URL('../config/split-seed.json',import.meta.url),'utf8'));
import {protect} from '../middleware/auth.js';
const router=Router();
router.use(protect);
router.param('collection',(req,res,next,collection)=>collection==='ownerState' && req.user.role!=='owner' ? res.status(403).json({message:'الصلاحية لصاحب الملعب فقط'}) : next());
const allowed=['bookings','splits','payments','lobbies','ownerState','slots'];
const seeded=['bookings','splits','payments','lobbies'];
// بارامترات بيضيفها الاستضافة على الرابط، مش جزء من بيانات المستخدم، ومينفعش تدخل الفلترة
const ignoredParams=['__path'];
// الفلترة بتتقري من الرابط نفسه مش من req.query، عشان أي بارامتر زيادة من الاستضافة ميكسرش النتيجة
function filtersFromUrl(req){
 const url=new URL(req.url||'/','http://localhost');
 const out={};
 for(const [key,value] of url.searchParams.entries()){
  if(ignoredParams.includes(key))continue;
  out[key]=out[key]===undefined?value:[].concat(out[key],value);
 }
 return out;
}
// البحث بالـ id بتاع البيانات، ولو الـ id نفسه ObjectId صالح ندور بيه كمان
function idQuery(id){
 const or=[{'data.id':id}];
 if(mongoose.isValidObjectId(id))or.push({_id:id});
 return or;
}
const pickCollection=(req,res)=>allowed.includes(req.params.collection)?true:(res.status(404).json({message:'المسار غير موجود'}),false);
router.put('/:collection',async(req,res)=>{
 if(!pickCollection(req,res))return;
 await Resource.deleteMany({collection:req.params.collection,user:req.user._id});
 const d=await Resource.create({collection:req.params.collection,user:req.user._id,data:req.body});
 res.json(d.data);
});
router.get('/:collection',async(req,res)=>{
 if(!pickCollection(req,res))return;
 let docs=await Resource.find({collection:req.params.collection,user:req.user._id}).sort({createdAt:1});
 if(docs.length===0 && seeded.includes(req.params.collection)){
  const starter=seed[req.params.collection]||[];
  if(starter.length) await Resource.insertMany(starter.map(data=>({collection:req.params.collection,user:req.user._id,data})));
  docs=await Resource.find({collection:req.params.collection,user:req.user._id}).sort({createdAt:1});
 }
 const query=filtersFromUrl(req);
 const rows=docs.map(d=>({...d.data,_id:d._id}));
 res.json(rows.filter(row=>Object.entries(query).every(([k,v])=>String(row[k])===String(v))));
});
router.get('/:collection/:id',async(req,res)=>{
 if(!pickCollection(req,res))return;
 const d=await Resource.findOne({collection:req.params.collection,user:req.user._id,$or:idQuery(req.params.id)});
 if(!d)return res.status(404).json({message:'غير موجود'});
 res.json({...d.data,_id:d._id});
});
router.post('/:collection',async(req,res)=>{
 if(!pickCollection(req,res))return;
 const d=await Resource.create({collection:req.params.collection,user:req.user._id,data:req.body});
 res.status(201).json({...req.body,_id:d._id});
});
router.patch('/:collection/:id',async(req,res)=>{
 if(!pickCollection(req,res))return;
 const d=await Resource.findOne({collection:req.params.collection,user:req.user._id,$or:idQuery(req.params.id)});
 if(!d)return res.status(404).json({message:'غير موجود'});
 d.data={...d.data,...req.body};
 await d.save();
 res.json({...d.data,_id:d._id});
});
router.delete('/:collection/:id',async(req,res)=>{
 if(!pickCollection(req,res))return;
 const d=await Resource.findOneAndDelete({collection:req.params.collection,user:req.user._id,$or:idQuery(req.params.id)});
 if(!d)return res.status(404).json({message:'غير موجود'});
 res.json({success:true});
});
export default router;
