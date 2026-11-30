import {it,expect} from 'vitest';
import {termsSchema,createContract} from '../lib/domain';
import {demoContracts} from '../lib/demo';
it('preserves support requests with project details',()=>{const terms={...demoContracts()[0].terms,support:{categories:['hub','energy'] as ('hub'|'energy')[],location:'Yaba, Lagos',hub:'Yaba creative workspace',notes:'Three work days'}};const c=createContract('test','freelancer','provider','client@example.com',terms);expect(termsSchema.parse(c.terms).support).toEqual(terms.support);expect(c.credits).toEqual([]);});
it('requires a location and hub choice when requesting a hub',()=>{const terms={...demoContracts()[0].terms,support:{categories:['hub'],location:'',hub:'',notes:''}};expect(termsSchema.safeParse(terms).success).toBe(false);});
