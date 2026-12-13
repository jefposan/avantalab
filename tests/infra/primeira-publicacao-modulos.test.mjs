import test from 'node:test';
import assert from 'node:assert/strict';
import {conferirPrimeiraProducaoModulo} from '../../scripts/publicar-vercel.mjs';
const projects={ponto:['prj_xM0KqQC9mlGTN7phBK3MhbNWZw8Q','avanta-ponto'],campo:['prj_iW4P5avASE0vPRpysdBQg886engO','avanta-campo'],importador:['prj_ZN4RMEKzJCh2FBcvduSXQrzKGCy8','avanta-importador']};
for(const [id,[projectId,name]]of Object.entries(projects))test(id+': primeira produção exige identidade, projeto vazio e nenhuma tentativa ativa',()=>{
 const project={id:projectId,name},manifest={baseDeploymentId:null},queue={deployments:[]};
 assert.doesNotThrow(()=>conferirPrimeiraProducaoModulo(id,manifest,project,queue));
 assert.throws(()=>conferirPrimeiraProducaoModulo(id,manifest,{...project,id:'outro'},queue));
 assert.throws(()=>conferirPrimeiraProducaoModulo(id,manifest,project,{deployments:[{target:'production',readyState:'READY'}]}));
 const retry={...project,targets:{production:{id:'dpl_cancel'}}};
 const canceled={id:'dpl_cancel',projectId,readyState:'CANCELED',aliasAssigned:false,alias:[]};
 assert.doesNotThrow(()=>conferirPrimeiraProducaoModulo(id,manifest,retry,queue,canceled));
 assert.throws(()=>conferirPrimeiraProducaoModulo(id,manifest,retry,queue,{...canceled,projectId:'outro'}));
 assert.throws(()=>conferirPrimeiraProducaoModulo(id,manifest,retry,queue,{...canceled,aliasAssigned:true}));
 assert.throws(()=>conferirPrimeiraProducaoModulo(id,manifest,retry,queue,{...canceled,readyState:'BUILDING'}));
});
