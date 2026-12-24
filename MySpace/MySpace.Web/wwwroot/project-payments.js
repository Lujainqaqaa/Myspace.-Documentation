/* Local project payment display. Stripe verification comes from the sandbox server. */
(() => {
 const data=window.MySpaceData;
 const key='myspace_project_test_payments';
 const get=requestId=>data.read(key,[]).find(record=>record.requestId===requestId&&
  (record.customerEmail===data.email()||data.providerOwns(record)));
 const usd=cents=>(cents/100).toFixed(2)+' USD';
 const usdFor=amountFils=>usd(Math.round(amountFils*141/1000));
 const eligible=quote=>{
  if(!quote||quote.status!=='accepted'||data.isProfessional()||quote.customerEmail!==data.email())return false;
  const request=data.requests().find(row=>row.id===quote.requestId&&row.status==='Accepted'&&data.isMine(row));
  return !!request&&data.myProjects().some(project=>project.requestId===request.id);
 };
 async function api(path,options){
  const response=await fetch('/api/stripe-sandbox/project/'+path,options);
  let result;
  try{result=await response.json();}catch{throw Error('Restart the local MySpace Stripe server to open project Checkout.');}
  if(!response.ok){
   if(result.error==='Stripe sandbox action unavailable.')throw Error('Restart MySpace using Start MySpace Stripe.cmd to load project Checkout.');
   throw Error(result.error||'Could not use Stripe sandbox.');
  }
  return result;
 }
 function save(requestId,result){
  if(!result.paid)return false;
  const quote=data.read('myspace_provider_tools_v1',{}).quotes?.find(row=>row.id===result.quoteId&&row.requestId===requestId);
  if(!eligible(quote)||quote.amountFils!==result.amountFils||result.amountCents!==Math.round(quote.amountFils*141/1000)){
   throw Error('The Stripe result does not match the accepted quote for this account.');
  }
  if(get(requestId))return true;
  const request=data.requests().find(row=>row.id===requestId);
  const records=data.read(key,[]);
  records.push({requestId,quoteId:quote.id,customerEmail:quote.customerEmail,providerEmail:quote.providerEmail||request.providerEmail,providerId:request.providerId,amountFils:result.amountFils,amountCents:result.amountCents,verifiedAt:new Date().toISOString()});
  data.write(key,records);
  try{
   data.notify({recipientEmail:quote.providerEmail||request.providerEmail,requestId,title:'Project test payment verified',message:'Stripe confirmed the test payment for '+quote.title+'.'});
   data.notify({recipientRole:'admin',type:'project_test_payment',requestId,title:'Project test payment verified',message:quote.title+' · '+usd(result.amountCents)+' · Sandbox'});
  }catch{/* The verified receipt is saved even when notifications are full. */}
  return true;
 }
 async function start(quote){
  if(!eligible(quote)||get(quote.requestId))throw Error('Choose an accepted, unpaid project quote.');
  const reply=await api('checkout',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({requestId:quote.requestId,quoteId:quote.id,amountFils:quote.amountFils})
  });
  if(reply.paid)return save(quote.requestId,reply);
  location.assign(reply.url);
  return false;
 }
 async function verify(requestId){
  return save(requestId,await api('status?'+new URLSearchParams({request:requestId})));
 }
 function paintProject(){
  const section=document.getElementById('projectPaymentStatus');
  if(!section||typeof project==='undefined'||!project?.requestId)return;
  const record=get(project.requestId);
  if(record){
   section.hidden=false;
   section.textContent='Paid · Stripe test payment · '+usd(record.amountCents)+' · Quote '+record.quoteId;
   return;
  }
  const link=document.createElement('a');
  link.href='provider-tools.html?'+new URLSearchParams({request:project.requestId});
  link.textContent='Quotes & project payment';
  section.hidden=false;
  section.replaceChildren(link);
 }
 window.MySpaceProjectPayments={get,eligible,start,verify,usd,usdFor};
 window.addEventListener('storage',event=>{if(event.key===key)paintProject();});
 paintProject();
})();
