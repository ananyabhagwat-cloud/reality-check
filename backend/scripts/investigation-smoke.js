import process from 'node:process';

const base=(process.env.SMOKE_API_URL||'http://127.0.0.1:5000').replace(/\/$/,'');
const email=process.env.SMOKE_EMAIL,password=process.env.SMOKE_PASSWORD;
if(!email||!password)throw Error('Set SMOKE_EMAIL and SMOKE_PASSWORD to an existing Reality Check test account.');
let cookie='';
async function api(path,options={}){
 const headers={...(options.headers||{})};
 if(cookie)headers.Cookie=cookie;
 if(options.body)headers['Content-Type']='application/json';
 const response=await fetch(base+path,{...options,headers});
 const setCookie=response.headers.get('set-cookie');
 if(setCookie){const token=setCookie.match(/rc_token=[^;]+/);if(token)cookie=token[0];}
 const text=await response.text();let data={};try{data=text?JSON.parse(text):{};}catch{data={raw:text};}
 if(!response.ok)throw Error(path+' returned HTTP '+response.status+': '+(data.error||text.slice(0,500)));
 return data;
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const health=await api('/api/health');
if(health.database!=='connected')throw Error('MongoDB is not connected to the API.');
console.log('API and MongoDB are reachable.');
await api('/api/auth/sign-in',{method:'POST',body:JSON.stringify({email,password})});
console.log('Authenticated with the supplied test account.');
const listingUrl=process.env.SMOKE_PRODUCT_URL||'';
const input=listingUrl?{inputType:'link',input:{primary:listingUrl}}:{inputType:'details',input:{primary:process.env.SMOKE_PRODUCT_NAME||'Milton Duo Dlx 750 ml steel bottle',brand:process.env.SMOKE_BRAND||'Milton',notes:'Automated end-to-end smoke test. Assess only retrieved public evidence.'}};
const created=await api('/api/investigations',{method:'POST',body:JSON.stringify({moduleType:'product',...input})});
if(!created.id)throw Error('Investigation API did not return an ID.');
console.log('Investigation queued:',created.id);
let status=null;
for(let attempt=0;attempt<360;attempt++){
 await wait(2000);
 status=await api('/api/investigations/'+created.id+'/status');
 if(status.status==='complete'||status.status==='failed')break;
 if(attempt%15===0)console.log('Progress:',status.progress+'%',status.currentStage||status.status);
}
if(!status||!['complete','failed'].includes(status.status))throw Error('Investigation timed out after 12 minutes. Check backend logs and Ollama.');
if(status.status==='failed')throw Error('Investigation failed: '+(status.errorMessage||status.currentStage));
const [reportResult,evidence]=await Promise.all([api('/api/investigations/'+created.id+'/report'),api('/api/investigations/'+created.id+'/evidence')]);
if(!reportResult.report)throw Error('Investigation completed but no report was returned.');
const report=reportResult.report,coverage=report.evidenceCoverage||{};
console.log(JSON.stringify({result:'PASS',investigationId:created.id,assessment:report.overallAssessment||'Inconclusive',sources:evidence.sources?.length||0,reviews:evidence.reviews?.length||0,findings:report.findings?.length||0,coverage,reportAvailable:true},null,2));
console.log('The smoke-test investigation is retained in the account history.');
