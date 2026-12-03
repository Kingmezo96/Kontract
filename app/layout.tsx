import type {Metadata} from 'next';
import './icons.css';
export const metadata:Metadata={title:'Kontract by Chaise',description:'Create a clear agreement, collaborate on your project and manage milestone payments with Kontract by Chaise.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
