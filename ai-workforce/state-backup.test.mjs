import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {initial} from './control.mjs';
import {saveState,readState,backupState,restorePaused} from './state-backup.mjs';
test('backup preserves state and restore starts paused',()=>{
 const dir=mkdtempSync(join(tmpdir(),'aw-backup-'));
 try{const f=join(dir,'state.json'),b=join(dir,'backup.json'),r=join(dir,'restore.json');const s=initial();s.paused=false;s.budget=500;saveState(f,s);backupState(f,b);restorePaused(b,r);assert.equal(readState(r).paused,true);assert.equal(readState(r).budget,500);assert.equal(readState(f).paused,false);assert.throws(()=>backupState(f,f));assert.throws(()=>saveState(f,{version:1}));assert.equal(readState(f).budget,500);}finally{rmSync(dir,{recursive:true,force:true});}
});
