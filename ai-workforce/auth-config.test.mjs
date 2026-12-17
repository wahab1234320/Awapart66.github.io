import test from 'node:test';
import assert from 'node:assert/strict';
import {authFromEnv} from './auth-config.mjs';
test('local configuration gate',()=>{assert.equal(authFromEnv({}),null);assert.throws(()=>authFromEnv({AW_LOCAL_AUTH:'1'}));assert.throws(()=>authFromEnv({AW_LOCAL_AUTH:'1',AW_LOCAL_ACCOUNTS:'[]'}));assert.throws(()=>authFromEnv({AW_LOCAL_AUTH:'invalid'}));const secret='synthetic-only-'.repeat(3);const a=authFromEnv({AW_LOCAL_AUTH:'1',AW_LOCAL_ACCOUNTS:JSON.stringify([{username:'test',secret,role:'admin'}])});assert.ok(a.permits(a.login('test',secret),'budget'));});
