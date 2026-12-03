import {createHmac} from 'node:crypto';

// This integration deliberately cannot accept a live secret or run on production.
export function sandboxKey(){
 const key=process.env.FLUTTERWAVE_TEST_SECRET_KEY;
 if(process.env.VERCEL_ENV==='production'||(process.env.NODE_ENV==='production'&&process.env.VERCEL_ENV!=='preview')||!key?.startsWith('FLWSECK_TEST-'))throw new Error('Flutterwave test checkout is unavailable.');
 return key;
}
export function reference(key:string,fields:(string|number)[]){
 return 'kt-'+createHmac('sha256',key).update(JSON.stringify(fields)).digest('hex').slice(0,48);
}
export function verified(data:{status?:string;tx_ref?:string;currency?:string;amount?:unknown},ref:string,kobo:number){
 return data.status==='successful'&&data.tx_ref===ref&&data.currency==='NGN'&&typeof data.amount==='number'&&Math.abs(data.amount*100-kobo)<0.00001;
}
export async function flutterwave(path:string,key:string,body?:object){
 const res=await fetch('https://api.flutterwave.com/v3/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw new Error('Flutterwave could not complete this request. No funding has been recorded.');
 const json=await res.json();if(json.status!=='success'||!json.data)throw new Error('Flutterwave has not confirmed this request.');return json.data;
}
