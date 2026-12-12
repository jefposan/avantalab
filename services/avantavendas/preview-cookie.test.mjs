import test from 'node:test';import assert from 'node:assert/strict';
import {createAvantavendasPreviewCookie,verifyAvantavendasPreviewCookie} from './preview-cookie.mjs';
test('cookie assinado expira e não pode selecionar preview por valor público, assinatura alterada ou outro segredo',()=>{
 const secret='test-only-server-secret-'.repeat(3),now=Date.parse('2026-12-12T12:00:00Z'),value=createAvantavendasPreviewCookie(secret,now);
 assert.equal(verifyAvantavendasPreviewCookie(value,secret,now),true);assert.equal(value.includes(secret),false);
 for(const bad of ['separacao-20261212',value.slice(0,-1)+(value.endsWith('0')?'1':'0'),undefined])assert.equal(verifyAvantavendasPreviewCookie(bad,secret,now),false);
 assert.equal(verifyAvantavendasPreviewCookie(value,'another-server-secret-'.repeat(3),now),false);assert.equal(verifyAvantavendasPreviewCookie(value,secret,now+1800000),false);assert.equal(verifyAvantavendasPreviewCookie(value,secret,now-1000),false);
});
