import test from 'node:test';
import assert from 'node:assert/strict';
import {initial} from './control.mjs';
import {saveState,readState,backupState,restorePaused} from './state-backup.mjs';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('restart and paused restore retain usage counter',()=>{
 const dir=mkdtempSync(join(tmpdir(),'aw-recovery-'));
 try{
 const file=join(dir,'state'),backup=join(dir,'backup'),restored=join(dir,'restored');
 const s=initial();s.paused=false;s.draftUsage={day:'2026-12-17',calls:99};
 saveState(file,s);assert.deepEqual(readState(file).draftUsage,s.draftUsage);
 backupState(file,backup);restorePaused(backup,restored);
 assert.equal(readState(restored).paused,true);assert.deepEqual(readState(restored).draftUsage,s.draftUsage);
 s.draftUsage.calls=-1;assert.throws(()=>saveState(file,s));assert.equal(readState(file).draftUsage.calls,99);
 writeFileSync(backup,'{broken');assert.throws(()=>restorePaused(backup,restored));assert.equal(readState(restored).draftUsage.calls,99);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
