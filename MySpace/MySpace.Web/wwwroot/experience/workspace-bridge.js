const Workspace=(()=>{
 const D=window.MySpaceData,S=window.MySpaceSubscriptions;
 const staff=()=>D.read('myspace_admin_session',null);
 function user(){
  const session=D.read('myspace_current_user',null);
  if(!session?.email)return null;
  const record=D.read('myspace_users',[]).find(x=>String(x.email).toLowerCase()===String(session.email).toLowerCase());
  return !record||record.status==='Suspended'?null:session;
 }
 const paths={
 login:'login.html',register:'signup.html',plans:'subscriptions.html',subscription:'subscription-account.html',
 budget:'budget.html',projects:'myprojects.html',request:'service-options.html',requests:'my-requests.html',
 messages:'chat.html',settings:'setting.html',profile:'professional-profile.html',updates:'setting.html',
 directory:'desinger.html',designers:'desinger.html',reuse:'shop.html',post:'post-furniture.html',
 exchanges:'shop.html',match:'find-furniture.html',design:'ai.html',checkout:'subscription-checkout.html',
 project:'project-detail.html','request-details':'service-details.html',exchange:'request-reuse.html',
 };
 function destination(route){
  const [name,id='',kind='']=route.split('/');
  const current=user();
  if(name==='admin')return staff()?'admin-dashboard.html':'admin-login.html';
  if(name==='account')return current?(D.isProfessional(current)?'professional-dashboard.html':'myhome.html'):'login.html';
  if(name==='register'&&id==='pro')return 'signup.html?account=provider';
  if(name==='start'||name==='choose'||name==='new-room'){
   if(!current)return 'signup.html';
   if(D.isProfessional(current))return 'professional-dashboard.html';
   if(name==='choose'||!id)return 'room.html';
   const types={'Bedroom':'Master Bedroom','Kids’ Room':'Kids Room','Nursery':'Kids Room','Guest Room':'Guest Bedroom','Entryway':'Other'};
   const type=decodeURIComponent(id);
   return 'room-details.html?type='+encodeURIComponent(types[type]||type);
  }
  if(name==='professional'&&id)return 'profile.html?provider='+encodeURIComponent(id);
  if(name==='checkout'&&id)return 'subscription-checkout.html?plan='+encodeURIComponent(id.toLowerCase())+'&cycle='+encodeURIComponent(kind||'monthly');
  if(name==='request'&&id)return 'service-options.html?provider='+encodeURIComponent(id);
  return paths[name]||null;
 }
 function subscribe(email){
  const value=email.toLowerCase(), list=D.read('myspace_newsletter',[]);
  if(!list.includes(value)){list.push(value);D.write('myspace_newsletter',list);}
  return true;
 }
 function supportTickets(){
  const owner=user();
  if(!owner)return [];
  const email=owner.email.toLowerCase();
  return D.read('myspace_complaints',[]).filter(ticket=>ticket.ownerEmail===email||(ticket.id==='demo-support'&&email==='salma@myspace.example'));
 }
 function support(email,issue){
  const owner=user();
  const sender=owner?.email||email;
  const tickets=D.read('myspace_complaints',[]);
  tickets.unshift({id:'SUP-'+crypto.randomUUID(),email:sender,ownerEmail:owner?.email.toLowerCase(),customer:owner?.name||sender,issue,createdAt:new Date().toISOString(),status:'Open'});
  D.write('myspace_complaints',tickets);
  D.notify({recipientRole:'admin',type:'support',title:'New support request',message:issue});
  return true;
 }
 function spotlight(){
  const covers=['portfolio-wadi','detail-v2','portfolio-noor'];
  return D.providers.slice(0,3).map((p,i)=>({...p,category:p.role,image:covers[i]}));
 }
 return {user,admin:staff,spotlight,subscribe,support,supportTickets,href:route=>destination(route)||'#'+route,
  redirect(route){const url=destination(route);if(!url)return false;location.replace(url);return true;},
  logout(){D.signOut();}};
})();


