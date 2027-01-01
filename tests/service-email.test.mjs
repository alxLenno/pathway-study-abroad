import test from 'node:test';
import assert from 'node:assert/strict';
import nodemailer from 'nodemailer';
import {serviceEmail,emailLogoCid} from '../shared/service-email.js';
import {createGmailSender} from '../server/gmail-smtp.mjs';
const invoice={id:'a8b231d6-example',token:'example-token',usd_minor:2000,name:'Student <script>alert(1)</script>',title:'Scholarship search & shortlisting'};
test('email escapes dynamic content, explains the request and preserves a usable text alternative',()=>{
  const result=serviceEmail({invoice,service:{outcome:'A shortlist for your goals.',details:['Review <profile> & grades']},senderName:'GG Consult',publicOrigin:'https://site.test'});
  assert.match(result.html,/Student &lt;script&gt;/);
  assert.equal(result.html.includes('<script>'),false);
  assert.match(result.html,/Review &lt;profile&gt; &amp; grades/);
  assert.match(result.html,/href="https:\/\/site.test\/checkout\?invoice=example-token"/);
  assert.match(result.html,/USD 20.00/);
  assert.match(result.html,/Awaiting payment/);
  assert.match(result.html,/cid:gg-consult-logo/);
  assert.match(result.body,/You requested Scholarship search/);
  assert.match(result.body,/https:\/\/site.test\/checkout/);
});
test('SMTP includes PNG logo inline and both text and HTML in the actual MIME message',async()=>{
  let message;
  const sender=createGmailSender(()=>({async sendMail(options){message=options;const t=nodemailer.createTransport({streamTransport:true,buffer:true,newline:'unix'});const result=await t.sendMail(options);const mime=result.message.toString();assert.match(mime,/Content-Type: multipart\/alternative/);assert.match(mime,/Content-Type: text\/plain/);assert.match(mime,/Content-Type: text\/html/);assert.match(mime,/Content-Type: image\/png/);assert.match(mime,/Content-ID: <gg-consult-logo>/);return {accepted:[options.to]};},close(){}}));
  await sender.send({address:'sender@gmail.com',senderName:'GG Consult',appPassword:'abcdefghijklmnop'},{id:crypto.randomUUID(),recipient:'recipient@example.test',...serviceEmail({invoice,senderName:'GG Consult',publicOrigin:'https://site.test'})});
  assert.equal(message.attachments[0].cid,emailLogoCid);
  assert.equal(message.attachments[0].content.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(message.attachments[0].contentDisposition,'inline');
});
