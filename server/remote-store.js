export function createRemoteStore({origin,token}){
 const url=new URL('/.netlify/functions/kuon-storage',origin);
 if(url.protocol!=='https:')throw new Error('Storage origin must use HTTPS.');
 const call=async(operation,details={})=>{
  const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({operation,...details}),signal:AbortSignal.timeout(30000)});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'Hosted storage is unavailable.');return data;
 };
 return {db:null,async initialize(){await call('initialize')},async all(table){return (await call('all',{table})).items},async get(table,id){return (await call('get',{table,id})).item},async put(table,item){await call('put',{table,item})},async remove(table,id){await call('remove',{table,id})},async close(){}};
}
