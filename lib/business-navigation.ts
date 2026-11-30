export const businessSections={
  Business:'overview',
  Freelancers:'freelancers',
  'Business Projects':'projects',
  Contracts:'contracts',
  Messages:'messages',
  Finances:'finances',
} as const;
export type BusinessSection=keyof typeof businessSections;

export function isBusinessSection(page:string):page is BusinessSection{
  return Object.hasOwn(businessSections,page);
}

export function readBusinessSection(value:string|null):BusinessSection{
  if(value==='funding')return 'Finances';
  return (Object.keys(businessSections) as BusinessSection[]).find(key=>businessSections[key]===value)||'Business';
}

export function businessSectionUrl(page:BusinessSection,agreement?:string){
  const query=new URLSearchParams();
  if(page!=='Business')query.set('section',businessSections[page]);
  if(agreement)query.set('agreement',agreement);
  return '/workspace/business'+(query.size?'?'+query.toString():'');
}
