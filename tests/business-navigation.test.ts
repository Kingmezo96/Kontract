import {expect,it} from 'vitest';
import {businessSections,businessSectionUrl,readBusinessSection,isBusinessSection} from '../lib/business-navigation';

it('round-trips each business tab and keeps the overview link simple',()=>{
  for(const [section,slug] of Object.entries(businessSections)){
    expect(readBusinessSection(slug)).toBe(section);
    if(!isBusinessSection(section))throw new Error('Missing business section');
    const url=new URL(businessSectionUrl(section),'https://example.com');
    expect(url.pathname).toBe('/workspace/business');
    expect(readBusinessSection(url.searchParams.get('section'))).toBe(section);
  }
  expect(businessSectionUrl('Business')).toBe('/workspace/business');
  expect(readBusinessSection('profile')).toBe('Business');
  expect(isBusinessSection('Wallet & Credits')).toBe(false);
});

it('encodes a selected agreement within the Contracts view',()=>{
  const url=new URL(businessSectionUrl('Contracts','agreement&example'),'https://example.com');
  expect(url.searchParams.get('agreement')).toBe('agreement&example');
  expect(readBusinessSection(url.searchParams.get('section'))).toBe('Contracts');
});
