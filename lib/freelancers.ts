export type Freelancer = {
  id: string;
  name: string;
  skill: string;
  location: string;
  bio: string;
  hourlyRate: number;
  portfolioUrl: string;
  rating: number | null;
  reviews: number;
  industries?: readonly string[];
  portfolio?: { title: string; description: string }[];
};

export const sampleFreelancers: Freelancer[] = [
  {id:'demo-provider',name:'Chibuzo Ogbonnaya',skill:'Design & creative',location:'Lagos, Nigeria',bio:'Builds brand identities and digital experiences for growing businesses.',hourlyRate:15000,portfolioUrl:'',rating:4.9,reviews:12,industries:["Retail & wholesale","Fashion & beauty","Food & beverages"],portfolio:[{title:'Àjọ Studio',description:'Brand strategy, visual identity and guidelines for a lifestyle studio.'}]},
  {id:'demo-freelancer-ada',name:'Ada Eze',skill:'Software & technology',location:'Abuja, Nigeria',bio:'Builds accessible storefronts and business dashboards.',hourlyRate:22000,portfolioUrl:'',rating:4.8,reviews:8,industries:["E-commerce","Retail & wholesale","Software & IT"],portfolio:[{title:'Bloom storefront',description:'A responsive shop and checkout concept for a skincare business.'}]},
  {id:'demo-freelancer-tomi',name:'Tomi Adeyemi',skill:'Writing & marketing',location:'Ibadan, Nigeria',bio:'Writes launch campaigns and practical content for small businesses.',hourlyRate:12000,portfolioUrl:'',rating:4.9,reviews:6,industries:["Food & beverages","Retail & wholesale","Media & entertainment"],portfolio:[{title:'Made Local',description:'Launch messaging and a three-email campaign for a homeware collection.'}]},
];

export function inviteMessage(name: string, business: string, project: string) {
  return `Hi${name ? ' ' + name : ''}, I’d like to work with you on “${project}” for ${business}. Please review the contract and message me here if you have any questions.`;
}
