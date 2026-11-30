import { createCipheriv, randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { adminDb, userDb } from '@/lib/server';

export const runtime = 'nodejs';
const maxFileBytes = 2 * 1024 * 1024;
const noStore = { 'Cache-Control': 'private, no-store' };

function reply(data: object, status = 200) {
  return NextResponse.json(data, { status, headers: noStore });
}

async function account() {
  const db = await userDb();
  const { data: { user } } = await db.auth.getUser();
  return user?.email_confirmed_at ? user : null;
}

export async function GET() {
  try {
    const user = await account();
    if (!user) return reply({ error: 'Sign in with a verified email.' }, 401);
    const { data, error } = await adminDb().from('payout_identity').select('status').eq('user_id',user.id).maybeSingle();
    if (error) throw error;
    return reply({ status: data?.status || 'missing', enabled: /^[a-f0-9]{64}$/i.test(process.env.KONTRACT_IDENTITY_KEY || '') });
  } catch {
    return reply({ error: 'Identity status is unavailable.' }, 503);
  }
}

export async function POST(request: NextRequest) {
  if (request.headers.get('origin') !== request.nextUrl.origin) return reply({ error: 'Invalid request origin.' }, 403);
  const key = process.env.KONTRACT_IDENTITY_KEY || '';
  if (!/^[a-f0-9]{64}$/i.test(key)) return reply({ error: 'Identity submissions are unavailable.' }, 503);
  try {
    const user = await account();
    if (!user) return reply({ error: 'Sign in with a verified email.' }, 401);
    if (Number(request.headers.get('content-length') || 0) > maxFileBytes + 16_384) return reply({ error: 'Choose a file under 2 MB.' }, 413);
    const form = await request.formData();
    const kind = String(form.get('kind') || '');
    const number = String(form.get('number') || '').trim().toUpperCase();
    const patterns: Record<string,RegExp> = { nin: /^\d{11}$/, passport: /^[A-Z0-9]{4,24}$/, licence: /^[A-Z0-9-]{4,32}$/ };
    const pattern=Object.hasOwn(patterns,kind)?patterns[kind]:null;
    if (!pattern?.test(number)) return reply({ error: 'Check the document type and number.' }, 400);
    const file = form.get('document');
    if (!(file instanceof File) || file.size < 5 || file.size > maxFileBytes) return reply({ error: 'Upload a PDF, JPEG or PNG under 2 MB.' }, 400);
    const bytes = Buffer.from(await file.arrayBuffer());
    const mime = bytes.subarray(0,5).toString()==='%PDF-'?'application/pdf':
      bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'image/png':
      bytes.subarray(0,3).toString('hex')==='ffd8ff'?'image/jpeg':'';
    if (!mime || mime!==file.type) return reply({ error: 'Upload a valid PDF, JPEG or PNG.' }, 400);
    const nonce = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm',Buffer.from(key,'hex'),nonce);
    cipher.setAAD(Buffer.from(user.id));
    const body = JSON.stringify({ kind, number, mime, document: bytes.toString('base64') });
    const ciphertext = Buffer.concat([cipher.update(body,'utf8'),cipher.final()]);
    const encrypted = Buffer.concat([nonce,cipher.getAuthTag(),ciphertext]).toString('base64');
    const { error } = await adminDb().from('payout_identity').insert({ user_id:user.id, encrypted_document:encrypted });
    if (error?.code==='23505') return reply({ error:'An identity submission already exists. Check its review status.' },409);
    if (error) throw error;
    return reply({ status:'pending' },201);
  } catch {
    return reply({ error: 'Could not submit your identity document.' }, 503);
  }
}
