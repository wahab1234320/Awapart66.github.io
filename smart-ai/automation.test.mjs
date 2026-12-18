import test from 'node:test';
import assert from 'node:assert/strict';
import {createSimulationQueue} from './automation.mjs';
test('offline task requires review and excludes draft knowledge',()=>{const q=createSimulationQueue();q.enqueue('admin','cs','Synthetic task','a');const r=q.run('admin','a');assert.equal(r.status,'review_required');assert.equal(r.providerConnected,false);assert.deepEqual(r.knowledge,[])});
test('role boundary',()=>{const q=createSimulationQueue();assert.throws(()=>q.enqueue('customer','finance','Test','a'),/ACCESS_DENIED/);q.enqueue('admin','cs','Test','a');assert.throws(()=>q.run('customer','a'),/ACCESS_DENIED/)});
test('duplicate and repeated processing denied',()=>{const q=createSimulationQueue();q.enqueue('admin','cs','Test','a');assert.throws(()=>q.enqueue('admin','cs','Test','a'),/DUPLICATE_TASK/);q.run('admin','a');assert.throws(()=>q.run('admin','a'),/ALREADY_PROCESSED/)});
test('bounded queue',()=>{const q=createSimulationQueue();for(let i=0;i<100;i++)q.enqueue('admin','cs','Test',String(i));assert.throws(()=>q.enqueue('admin','cs','Test','overflow'),/QUEUE_FULL/)});
