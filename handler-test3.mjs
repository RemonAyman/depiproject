import http from 'node:http';
process.env.MONGODB_URI='mongodb://127.0.0.1:27024/malabak';
process.env.JWT_SECRET='localtestsecret';
const { default: handler } = await import('/tmp/depiproject/api/index.js');
// نحاكي الاستضافة: بتحط req.query جاهز من الرابط الأصلي قبل ما الـ handler يشتغل
http.createServer((req,res)=>{
  try { req.query = Object.fromEntries(new URL(req.url,'http://x').searchParams); } catch {}
  handler(req,res);
}).listen(5064, ()=>console.log('handler up'));
