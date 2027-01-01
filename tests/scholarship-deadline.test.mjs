import test from'node:test';import assert from'node:assert/strict';import{deadlineDay,isScholarshipExpired}from'../shared/scholarship-deadline.js';
const now=new Date('2026-12-12T09:00:00Z');
test('known past dates expire but today and future dates remain',()=>{for(const deadline of ['12th November 2026','29. April 2026','2026-11-12','12.11.2026'])assert.equal(isScholarshipExpired({deadline},now),true);for(const deadline of ['12 December 2026','21. December 2026','December 21, 2026'])assert.equal(isScholarshipExpired({deadline},now),false)});
test('uncertain dates and invalid dates are not guessed',()=>{for(const value of ['Annual cycle: 2026','Check source for deadline','21 December','12 December 2026 or 21 December 2026','31 February 2026'])assert.equal(deadlineDay(value),null)});
test('expiry uses East Africa calendar day',()=>{assert.equal(isScholarshipExpired({deadline:'11 December 2026'},new Date('2026-12-11T21:30:00Z')),true)});
