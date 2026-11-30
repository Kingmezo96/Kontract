export async function sendInvitationEmail(to: string, message: string, link: string, contractId: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.KONTRACT_INVITE_FROM;
  if (!key || !from) return 'unconfigured';
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': `kontract-invite/${contractId}` },
      body: JSON.stringify({ from, to: [to], subject: 'You have a contract invitation on Kontract', text: `${message}\n\nReview the contract: ${link}\n\nThis link expires in 7 days.` }),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}
