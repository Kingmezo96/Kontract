import Workspace from '@/components/workspace';
import {flutterwaveTest} from '@/lib/launch';
import {userDb} from '@/lib/server';
import {redirect} from 'next/navigation';

export default async function Page(){
 if(!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)redirect('/business');
 const db=await userDb();
 const {data:{user}}=await db.auth.getUser();
 if(!user)redirect('/business');
 const {data,error}=await db.from('businesses').select('id').eq('owner_id',user.id).limit(1);
 if(error)throw new Error('Business ownership could not be verified. Please try again.');
 if(!data?.length)redirect('/business');
 return <Workspace businessWorkspace accountsOnly flutterwaveTest={flutterwaveTest}/>;
}
