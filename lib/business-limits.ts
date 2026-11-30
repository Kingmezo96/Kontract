import type { Contract } from './domain';

export const BUSINESS_LIMIT = 3;
export const PROJECT_LIMIT = 3;
export const businessLimitMessage = 'You can own up to 3 businesses. Switch to an existing business to continue.';
export const projectLimitMessage = 'This business already has 3 or more projects. Start work on an existing project before creating another: accept its agreement and fund the first milestone.';

export function projectCapacity(businessId:string, posts:readonly {business_id:string}[], contracts:readonly Contract[]) {
  const agreements=contracts.filter(c=>c.businessId===businessId);
  const count=posts.filter(p=>p.business_id===businessId).length+
    agreements.filter(c=>c.directInvite&&!c.directInvite.opportunityId).length;
  const active=agreements.some(c=>c.status==='active'&&['funded','submitted','revision','released'].includes(c.milestones[0]?.state));
  return {count,active,blocked:count>=PROJECT_LIMIT&&!active};
}
