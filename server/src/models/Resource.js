import mongoose from 'mongoose';
const resourceSchema = new mongoose.Schema({
 collection:{type:String,required:true,index:true},data:{type:mongoose.Schema.Types.Mixed,required:true},
 user:{type:mongoose.Schema.Types.ObjectId,ref:'User',index:true}
},{timestamps:true});
export default mongoose.model('Resource',resourceSchema);
