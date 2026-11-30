import type {Metadata} from 'next';
import {Brand} from '@/components/brand';
import {VoucherLookup} from '@/components/voucher-lookup';

export const metadata:Metadata={title:'Voucher lookup | Kontract',robots:{index:false,follow:false},referrer:'no-referrer'};

export default function Page(){
 return <main className="voucher-lookup"><a href="/" aria-label="Kontract home"><Brand/></a><VoucherLookup/></main>;
}
