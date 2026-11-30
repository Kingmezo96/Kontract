import { userDb } from '@/lib/server';
import { NextRequest,NextResponse } from 'next/server';
export async function GET(req:NextRequest){const code=req.nextUrl.searchParams.get('code');if(code){const db=await userDb();const {error}=await db.auth.exchangeCodeForSession(code);if(!error)return NextResponse.redirect(new URL(req.nextUrl.searchParams.has('business')?'/workspace/business':'/workspace',req.url));}return NextResponse.redirect(new URL('/?authError=Sign-in%20could%20not%20be%20completed',req.url));}
