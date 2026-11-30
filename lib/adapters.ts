/** Explicit test adapters. These never contact a payment, bank or lending provider. */
export const testPartners={hub:'Demo hub centre',ride:'Bolt / Drive — demo only',energy:'Energy provider — unconfirmed'} as const;
export function testVoucher(){return `TEST-${crypto.randomUUID().slice(0,8).toUpperCase()}`;}
export function testFinancing(amount:number,now=new Date()){
 return {test:true,bank:'Demo business account •• 0000',schedule:[1,2,3].map(n=>({due:new Date(now.getTime()+n*30*86400000).toISOString().slice(0,10),amount:n===3?amount-2*Math.floor(amount/3):Math.floor(amount/3)}))};
}
export function testPayout(gross:number,outstanding:number){const deduction=Math.min(gross,outstanding);return {gross,deduction,net:gross-deduction,mode:'test' as const};}
