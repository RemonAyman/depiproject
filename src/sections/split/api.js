import { API } from '../../lib/api.js';
async function call(path,options={}) {
 const token=localStorage.getItem('malabak_token');
 const cleanPath=String(path).startsWith('/')?String(path).slice(1):String(path);
 const response=await fetch(`${API}/data/${cleanPath}`,{...options,headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`,...options.headers}});
 const data=await response.json().catch(()=>({}));
 if(!response.ok) throw Object.assign(new Error(data.message||'خطأ في الخادم'),{status:response.status});
 return data;
}
export const get=(path)=>call(path);
export const post=(path,data)=>call(path,{method:'POST',body:JSON.stringify(data)});
export const patch=(path,data)=>call(path,{method:'PATCH',body:JSON.stringify(data)});
export const remove=(path)=>call(path,{method:'DELETE'});
