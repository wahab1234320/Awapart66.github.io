import test from 'node:test';
import assert from 'node:assert/strict';
import {previewTask} from './draft-engine.mjs';
test('authorized preview remains offline',()=>assert.deepEqual(previewTask('admin','cs',' Test '),{division:'cs',status:'offline_preview',instruction:'Test',requiresReview:true,providerConnected:false}));
test('cross-role access rejected',()=>assert.throws(()=>previewTask('customer','finance','Test'),/ACCESS_DENIED/));
test('invalid task rejected',()=>{for(const x of ['',null,' '.repeat(5),'x'.repeat(1001)])assert.throws(()=>previewTask('admin','cs',x),/INVALID_TASK/)});
