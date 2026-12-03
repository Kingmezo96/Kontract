import type {Metadata} from 'next';
import {Brand} from '@/components/brand';
import {VoucherLookup} from '@/components/voucher-lookup';
import {accountsOnly} from '@/lib/launch';

export const metadata:Metadata={title:'Voucher lookup | Kontract',robots:{index:false,follow:false},referrer:'no-referrer'};

export default function Page(){
 return <main className="voucher-lookup"><a href="/" aria-label="Kontract home"><Brand/></a>{accountsOnly?<p>Voucher redemptions are not available at launch.</p>:<VoucherLookup/>}</main>;
}
