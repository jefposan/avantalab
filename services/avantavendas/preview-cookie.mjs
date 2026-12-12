import {createHmac,timingSafeEqual} from 'node:crypto';
import {avantavendasPreviewValue} from './management-routing.mjs';
const lifetime=1800;
export function createAvantavendasPreviewCookie(secret,now=Date.now()){
 if(typeof secret!=='string'||secret.length<32)throw Error('Automação de preview indisponível.');
 const payload=avantavendasPreviewValue+'.'+(Math.floor(now/1000)+lifetime);
 return payload+'.'+createHmac('sha256',secret).update('avantavendas-preview:'+payload).digest('hex');
}
export function verifyAvantavendasPreviewCookie(value,secret,now=Date.now()){
 if(typeof secret!=='string'||secret.length<32||typeof value!=='string')return false;
 const m=/^(separacao-20261212)\.(\d{10})\.([a-f0-9]{64})$/.exec(value);if(!m)return false;
 const expiry=Number(m[2]),seconds=Math.floor(now/1000);if(expiry<=seconds||expiry>seconds+lifetime)return false;
 const expected=createHmac('sha256',secret).update('avantavendas-preview:'+m[1]+'.'+m[2]).digest('hex');return timingSafeEqual(Buffer.from(m[3]),Buffer.from(expected));
}
