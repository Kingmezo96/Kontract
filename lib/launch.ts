// Server-side configuration: never publish a test workspace on production.
export const accountsOnly=process.env.NODE_ENV==='production'&&process.env.VERCEL_ENV!=='preview';
export const flutterwaveTest=!accountsOnly&&Boolean(process.env.FLUTTERWAVE_TEST_SECRET_KEY?.startsWith('FLWSECK_TEST-'));
