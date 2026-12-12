import {Router} from 'express';
import mongoose from 'mongoose';
import Resource from '../models/Resource.js';
import Booking from '../models/Booking.js';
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
// الحجز الحقيقي من «احجز ميعاد» بشكل يفهمه قسم قسّم الفاتورة
function bookingToRow(b,user){
 return {
  id:String(b._id),
  bookingCode:b.bookingCode||'',
  pitchName:b.fieldName||b.pitch?.name||'ملعب',
  date:b.date,
  time:b.time,
  total:Number(b.price)||0,
  organizerId:`me-${String(user.email||user.phone||'user').toLowerCase()}`,
  mine:true,
  status:b.status,
 };
}
// حجوزات اللاعب الحالي الحقيقية (من غير الملغية)
async function realBookingsOf(user){
 const rows=await Booking.find({
  $or:[{player:user._id},{playerEmail:user.email}],
  status:{$ne:'cancelled'},
 }).populate('pitch','name').sort({createdAt:-1});
 return rows.map((b)=>bookingToRow(b,user));
}
// الزرع بيحصل مرة واحدة لكل مستخدم، وبنناديه قبل قراءة عنصر واحد كمان عشان الروابط المباشرة تشتغل
async function seedIfEmpty(collection,userId){
 if(!seeded.includes(collection))return;
 const count=await Resource.countDocuments({collection,user:userId});
 if(count>0)return;
 const starter=seed[collection]||[];
 if(starter.length)await Resource.insertMany(starter.map(data=>({collection,user:userId,data:{...data,__demo:true}})));
}
// حجوزات وتقسيمات العرض التجريبية: بتتشاف لصاحب الملعب بس، مش لأي لاعب جديد
const demoIds={};
function isDemoRow(collection,row){
 if(row && row.__demo===true)return true;
 if(!demoIds[collection])demoIds[collection]=new Set((seed[collection]||[]).map((r)=>String(r.id)));
 return demoIds[collection].has(String(row&&row.id));
}
const visibleRows=(req,collection,rows)=>
 req.user.role==='owner'?rows:rows.filter((row)=>!isDemoRow(collection,row));
const pickCollection=(req,res)=>allowed.includes(req.params.collection)?true:(res.status(404).json({message:'المسار غير موجود'}),false);
router.put('/:collection',async(req,res)=>{
 if(!pickCollection(req,res))return;
 await Resource.deleteMany({collection:req.params.collection,user:req.user._id});
 const d=await Resource.create({collection:req.params.collection,user:req.user._id,data:req.body});
 res.json(d.data);
});
router.get('/:collection',async(req,res)=>{
 if(!pickCollection(req,res))return;
 await seedIfEmpty(req.params.collection,req.user._id);
 const docs=await Resource.find({collection:req.params.collection,user:req.user._id}).sort({createdAt:1});
 const query=filtersFromUrl(req);
 let rows=docs.map(d=>({...d.data,_id:d._id}));
 // حجوزات «احجز ميعاد» الحقيقية بتظهر مع حجوزات القسم
 if(req.params.collection==='bookings'){
  const real=await realBookingsOf(req.user);
  const seen=new Set(rows.map((r)=>String(r.id)));
  rows=[...real.filter((r)=>!seen.has(String(r.id))),...rows];
 }
 res.json(
  visibleRows(req,req.params.collection,rows).filter((row)=>Object.entries(query).every(([k,v])=>String(row[k])===String(v)))
 );
});
router.get('/:collection/:id',async(req,res)=>{
 if(!pickCollection(req,res))return;
 const d=await Resource.findOne({collection:req.params.collection,user:req.user._id,$or:idQuery(req.params.id)});
 if(d && !(req.user.role!=='owner' && isDemoRow(req.params.collection,d.data)))return res.json({...d.data,_id:d._id});
 await seedIfEmpty(req.params.collection,req.user._id);
 const seededDoc=await Resource.findOne({collection:req.params.collection,user:req.user._id,$or:idQuery(req.params.id)});
 if(seededDoc && !(req.user.role!=='owner' && isDemoRow(req.params.collection,seededDoc.data)))return res.json({...seededDoc.data,_id:seededDoc._id});
 // لو العنصر مش في القسم، ممكن يكون حجز حقيقي
 if(req.params.collection==='bookings' && mongoose.isValidObjectId(req.params.id)){
  const real=await Booking.findOne({
   _id:req.params.id,
   $or:[{player:req.user._id},{playerEmail:req.user.email}],
  }).populate('pitch','name');
  if(real)return res.json(bookingToRow(real,req.user));
 }
 res.status(404).json({message:'غير موجود'});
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
