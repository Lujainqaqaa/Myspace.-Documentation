/* Frontend-only subscription prototype. No payment credentials or real charges. */
(function(root){
'use strict';
const KEY='myspace_billing_v1';
const plans=Object.freeze([
 Object.freeze({id:'essential',name:'Essential',monthlyFils:9000,portfolio:8,badge:'',features:Object.freeze([])}),
 Object.freeze({id:'professional',name:'Professional',monthlyFils:19000,portfolio:16,badge:'Professional',features:Object.freeze(['quotes'])}),
 Object.freeze({id:'business',name:'Business',monthlyFils:39000,portfolio:32,badge:'Business',features:Object.freeze(['quotes','milestones','payments'])})
]);
const read=(key,fallback)=>{try{return JSON.parse(root.localStorage.getItem(key))??fallback;}catch{return fallback;}};
const ledger=()=>{const x=read(KEY,{});return {subscriptions:Array.isArray(x.subscriptions)?x.subscriptions:[],invoices:Array.isArray(x.invoices)?x.invoices:[],events:Array.isArray(x.events)?x.events:[]};};
const normalize=e=>String(e||'').trim().toLowerCase();
const getPlan=id=>plans.find(p=>p.id===id);
const quote=(id,cycle)=>{const p=getPlan(id);if(!p||!['monthly','annual'].includes(cycle))throw Error('Choose a valid plan and billing cycle.');const regular=p.monthlyFils*(cycle==='annual'?12:1);const total=cycle==='annual'?Math.round(regular*.8):regular;return {planId:id,cycle,totalFils:total,savingFils:regular-total,monthlyEquivalentFils:total/(cycle==='annual'?12:1),currency:'JOD'};};
const money=fils=>(Number(fils)/1000).toFixed(3)+' JOD';
const serviceProvider=user=>['Service Provider','Provider'].includes(user?.role);
const professional=u=>['Service Provider','Provider','Interior Designer','Designer'].includes(u?.role);
const billable=u=>u?.role==='Homeowner'||professional(u);
const account=email=>read('myspace_users',[]).find(u=>normalize(u.email)===normalize(email));
const get=email=>ledger().subscriptions.find(s=>normalize(s.email)===normalize(email))||null;
const active=(subscription,now=Date.now())=>!!subscription&&subscription.status==='demo_active'&&Number.isFinite(Date.parse(subscription.endsAt))&&Date.parse(subscription.endsAt)>now;
const eligible=email=>{const a=account(email);return !billable(a)||active(get(email));};
function periodEnd(start,cycle){const d=new Date(start);if(!Number.isFinite(d.getTime())||!['monthly','annual'].includes(cycle))throw Error('Invalid billing period.');const day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+(cycle==='annual'?12:1));const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));return d.toISOString();}
const current=()=>{const user=read('myspace_current_user',null),a=user&&account(user.email);if(!a||a.status==='Suspended'||!billable(a))throw Error('Sign in with a Homeowner, Designer or Service Provider account.');return a;};
function activateDemo(planId,cycle,consent){return activate(planId,cycle,consent,null);}
function activateStripeTest(planId,cycle,result){const q=quote(planId,cycle);if(result?.paid!==true||q.totalFils!==result.amountFils||Math.round(q.totalFils*141/1000)!==result.amountCents||!(/^[A-F0-9]{64}$/).test(result.receipt||''))throw Error('Stripe did not verify this membership payment.');return activate(planId,cycle,true,result.receipt);}
function activate(planId,cycle,consent,receipt){if(consent!==true)throw Error('Confirm the demo subscription terms.');const user=current();if(user.role==='Homeowner'&&planId!=='essential')throw Error('Homeowner membership uses the Essential plan.');const q=quote(planId,cycle),store=ledger(),old=store.subscriptions.find(s=>normalize(s.email)===normalize(user.email));if(receipt&&store.invoices.some(i=>i.receipt===receipt))return old;if(active(old))throw Error('Your current period is still active. Change plans when it expires.');const start=new Date().toISOString(),id=root.crypto.randomUUID();const subscription={id:'SUB-'+id,email:normalize(user.email),role:user.role,planId,cycle,status:'demo_active',startsAt:start,endsAt:periodEnd(start,cycle),cancelAtPeriodEnd:false,amountFils:q.totalFils,currency:'JOD',mode:receipt?'stripe_test':'demo'};store.subscriptions=store.subscriptions.filter(s=>normalize(s.email)!==normalize(user.email));store.subscriptions.push(subscription);store.invoices.unshift({id:'DEMO-'+id,subscriptionId:subscription.id,email:subscription.email,planId,cycle,amountFils:q.totalFils,currency:'JOD',createdAt:start,status:receipt?'test_paid':'simulated',mode:receipt?'stripe_test':'demo',receipt});store.events.unshift({type:receipt?'stripe_test_activation':'demo_activation',email:subscription.email,at:start});root.localStorage.setItem(KEY,JSON.stringify(store));return subscription;}
function cancel(){const user=current(),store=ledger(),s=store.subscriptions.find(x=>normalize(x.email)===normalize(user.email));if(!active(s))throw Error('No active subscription.');s.cancelAtPeriodEnd=true;store.events.unshift({type:'cancel_at_period_end',email:s.email,at:new Date().toISOString()});root.localStorage.setItem(KEY,JSON.stringify(store));return s;}
const portfolioLimit=email=>{const a=account(email);if(!professional(a))return 8;const s=get(email);return active(s)?getPlan(s.planId)?.portfolio||8:8;};
const hasFeature=(email,feature)=>{const a=account(email),s=get(email);return !!a&&a.status!=='Suspended'&&professional(a)&&active(s)&&!!getPlan(s.planId)?.features.includes(feature);};
root.MySpaceSubscriptions={billable,professional,hasFeature,plans,getPlan,quote,money,serviceProvider,get,active,eligible,activateDemo,activateStripeTest,cancel,ledger,portfolioLimit,periodEnd};
if(typeof module!=='undefined'&&module.exports)module.exports=root.MySpaceSubscriptions;
})(typeof window!=='undefined'?window:globalThis);
