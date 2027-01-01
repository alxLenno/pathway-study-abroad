import test from 'node:test';
import assert from 'node:assert/strict';
import {parseDarajaImport} from '../src/daraja-import.js';
const file = {format:'gg-consult-daraja-v1',daraja:{consumerKey:'key',consumerSecret:'secret',passkey:'passkey',shortcode:'174379',partyB:'',mode:'sandbox',transactionType:'CustomerPayBillOnline',enabled:true,callbackBase:'https://untrusted.example'}};
test('Daraja import never enables payments or imports a callback destination',()=>{
  const result=parseDarajaImport(JSON.stringify(file),'https://actual.example');
  assert.equal(result.enabled,false);
  assert.equal(result.callbackBase,'https://actual.example');
  assert.equal(result.consumerKey,'key');
  assert.equal(result.mode,'sandbox');
});
test('Daraja import rejects malformed, incomplete, oversized and invalid settings',()=>{
  for(const value of ['not json','{}','x'.repeat(12001),JSON.stringify({...file,daraja:{...file.daraja,consumerSecret:''}}),JSON.stringify({...file,daraja:{...file.daraja,mode:'invalid'}}),JSON.stringify({...file,daraja:{...file.daraja,passkey:'a\nb'}})]) assert.throws(()=>parseDarajaImport(value,'https://actual.example'));
});
