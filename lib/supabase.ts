import { createBrowserClient } from '@supabase/ssr';
export const configured=()=>Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
let client:ReturnType<typeof createBrowserClient>|undefined;
export function browserDb(){if(!configured())throw new Error('Live accounts are awaiting Supabase configuration. You can explore the sample workspace.');return client??=createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);}
