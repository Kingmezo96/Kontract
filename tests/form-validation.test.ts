import {it,expect} from 'vitest';
import {contractErrors,stepErrors} from '../lib/form-validation';
import {initialTerms} from '../lib/demo';
it('explains empty fields by name without raw schema errors',()=>{const e=stepErrors(initialTerms,'',0);expect(Object.keys(e)).toEqual(['title','scope','deliverables']);expect(Object.values(e).join(' ')).not.toMatch(/Too small|expected string|>=/);});
it('does not block the idea step on later fields',()=>{const t={...initialTerms,title:'Studio launch',scope:'Design a thoughtful identity for our local studio.',deliverables:'Logo and brand guide'};expect(stepErrors(t,'',0)).toEqual({});expect(stepErrors(t,'invalid',1).email).toContain('email');});
it('assigns date errors to the date field',()=>{expect(contractErrors({...initialTerms,end:initialTerms.start},'a@b.com').end).toContain('after');});
it('names milestone problems and checks the shared total',()=>{const e=stepErrors({...initialTerms,milestones:[{id:'one',title:'',percent:30}]},'a@b.com',2);expect(e['milestones.0.title']).toBeTruthy();expect(e.milestones).toContain('100%');});
