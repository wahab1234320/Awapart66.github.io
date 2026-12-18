import test from 'node:test';
import assert from 'node:assert/strict';
import {approvedKnowledge,knowledge} from './business-knowledge.mjs';
test('draft knowledge is excluded',()=>{assert.equal(knowledge.length,4);assert.deepEqual(approvedKnowledge(),[])});
test('only approved entries are returned',()=>assert.deepEqual(approvedKnowledge([{id:'a',title:'A',text:'Synthetic',status:'approved'},{id:'b',status:'draft'}]),[{id:'a',title:'A',text:'Synthetic'}]));
