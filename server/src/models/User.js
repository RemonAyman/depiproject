import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
 name:{type:String,required:true,trim:true},
 email:{type:String,required:true,unique:true,lowercase:true,trim:true},
 phone:{type:String,default:''},
 password:{type:String,required:true,select:false},
 role:{type:String,enum:['player','owner','admin'],default:'player'},
 fieldName:String, city:String, address:String
},{timestamps:true});
export default mongoose.model('User',userSchema);
