(async () => {
 const button=document.getElementById('stripeStart');
 const status=document.getElementById('stripeStatus');
 const result=new URLSearchParams(location.search).get('result');
 async function api(action,options){
  const response=await fetch('/api/stripe-sandbox/'+action,options);
  const data=await response.json();
  if(!response.ok)throw Error(data.error);
  return data;
 }
 try{
  const {enabled}=await api('config');
  if(!enabled){status.textContent='Configure the Stripe test key on the local MySpace server to enable Checkout.';return;}
  button.disabled=false;
  status.textContent='Use a Stripe test card on the hosted payment page.';
  if(result==='cancelled')status.textContent='Checkout was cancelled. You can try again.';
  if(result==='return'){
   const verified=await api('status');
   status.textContent=verified.paid?'Stripe verified the test payment. No real money was collected.':'Stripe has not confirmed a successful test payment.';
  }
 }catch(error){status.textContent=error instanceof SyntaxError?'Open this page through Start MySpace.cmd.':error.message;}
 button.addEventListener('click',async()=>{
  button.disabled=true;
  status.textContent='Opening Stripe Checkout…';
  try{
   const session=await api('checkout',{method:'POST'});
   location.assign(session.url);
  }catch(error){status.textContent=error.message;button.disabled=false;}
 });
})();
