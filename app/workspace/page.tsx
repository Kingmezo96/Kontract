import Workspace from '@/components/workspace';
import { redirect } from 'next/navigation';
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const query=await searchParams;
 if(query.business==='1'&&!query.join)redirect('/workspace/business');
 return <Workspace/>;
}
