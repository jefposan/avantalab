import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import {createSyntheticNfeOrchestratorLab} from '../../app/vendas/scripts/verificar-orquestrador-nfe-local.mjs';
import {buildNfeAuthorizationSoapRequest} from '../../app/vendas/lib/server/nfe-authorization-service.mjs';
import {monitorNfeHttpsRequest,nfeTransportDiagnostic,observeNfeHttpsRequest} from '../../app/vendas/lib/server/nfe-transport-diagnostic.mjs';

test('uma NF-e exige resposta síncrona; diagnóstico de transporte contém somente código e status permitidos',()=>{
 const result=buildNfeAuthorizationSoapRequest({signedXml:'invalid',lotId:'1',synchronous:false});assert.equal(result.valid,false);assert.ok(result.errors.some(item=>item.code==='AV-NFE-AUTH-SYNCHRONOUS-REQUIRED'));
 assert.deepEqual(nfeTransportDiagnostic({code:'HTTP_STATUS',httpStatus:403,message:'password=private',signedXml:'private'}),{transportErrorCode:'HTTP_STATUS',httpStatus:403});
 assert.deepEqual(nfeTransportDiagnostic({code:'UNABLE_TO_VERIFY_LEAF_SIGNATURE',httpStatus:999}),{transportErrorCode:'UNABLE_TO_VERIFY_LEAF_SIGNATURE',httpStatus:0});
 assert.deepEqual(nfeTransportDiagnostic({code:'PRIVATE_DATA',message:'secret'}),{transportErrorCode:'CONNECTION_FAILED',httpStatus:0});
});

test('diagnóstico separa DNS, TCP, TLS, espera de HTTP e leitura da resposta',()=>{
 const request=new EventEmitter();
 const socket=new EventEmitter();
 const failure=observeNfeHttpsRequest(request);
 request.emit('socket',socket);
 const diagnostic=()=>nfeTransportDiagnostic(failure(Object.assign(new Error('conteúdo privado'),{code:'ECONNRESET'})));
 assert.deepEqual(diagnostic(),{transportErrorCode:'ECONNRESET',httpStatus:0,transportPhase:'dns'});
 socket.emit('lookup',null);
 assert.equal(diagnostic().transportPhase,'tcp');
 socket.emit('connect');
 assert.equal(diagnostic().transportPhase,'tls');
 socket.emit('secureConnect');
 assert.equal(diagnostic().transportPhase,'http');
 request.emit('response');
 assert.equal(diagnostic().transportPhase,'response');
});

test('prazo HTTPS aborta antes do TCP e também ao estagnar durante a resposta',async()=>{
 for (const phase of ['dns','response']) {
  const request=new EventEmitter();
  let destroyed;
  request.destroy=error=>{destroyed=error;request.emit('error',error);};
  const result=new Promise((resolve,reject)=>monitorNfeHttpsRequest(request,{timeoutMs:10,resolve,reject}));
  if(phase==='response')request.emit('response');
  await assert.rejects(result,error=>error.code==='ETIMEDOUT' && error.transportPhase===phase);
  assert.equal(destroyed.code,'ETIMEDOUT');
 }
});

function soap(body) {
  return `<?xml version="1.0"?><soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"><soap:Body>${body}</soap:Body></soap:Envelope>`;
}

function protocolAuthorizedResponse(accessKey) {
  return soap(`<retConsSitNFe xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><tpAmb>2</tpAmb><cUF>35</cUF><cStat>100</cStat><xMotivo>Autorizado o uso da NF-e</xMotivo><chNFe>${accessKey}</chNFe><protNFe versao="4.00"><infProt><tpAmb>2</tpAmb><chNFe>${accessKey}</chNFe><dhRecbto>2026-09-04T12:00:03-03:00</dhRecbto><nProt>135260000000001</nProt><digVal>SINTETICO</digVal><cStat>100</cStat><xMotivo>Autorizado o uso da NF-e</xMotivo></infProt></protNFe></retConsSitNFe>`);
}

for (const legacy of [false,true]) test(`consulta preserva a versão imutável e entrega XML/DANFE${legacy ? ' com metadado legado incompleto' : ''}`,async()=>{
 const lab=await createSyntheticNfeOrchestratorLab({authorizationResponder:async()=>{throw new Error('Timeout sintético');},returnResponder:async({accessKey})=>protocolAuthorizedResponse(accessKey)});
 try {
  assert.equal((await lab.continueEmission()).pendingRecovery,true);
  assert.equal((await lab.runRecoveryOnce()).completed,1);
  const protocol=[...lab.repository.state.artifacts.values()].find(artifact=>artifact.artifactType==='protocol_xml');
  assert.match(protocol.storageVersion,/^[a-f0-9]{64}$/);assert.equal(protocol.storageVersion,protocol.checksum);
  if(legacy)protocol.storageVersion='';
  await lab.runRecoveryOnce();await lab.runRecoveryOnce();
  assert.equal(lab.snapshot().state,'danfe_ready');assert.deepEqual(await lab.inspectFinalArtifacts(),{processed:true,danfe:true,contentReturned:false});
  assert.equal(lab.metrics.syntheticAuthorizationCalls,1);assert.equal(lab.metrics.externalNetworkCalls,0);
 }finally{await lab.cleanup();}
});
