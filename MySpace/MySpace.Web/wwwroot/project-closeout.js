/* Homeowner confirmation and verified reviews for a linked service project. */
(() => {
 const data=window.MySpaceData, panel=document.getElementById('projectCloseout');
 if(!project?.requestId||data.isProfessional()||!data.isMine(project))return;
 const find=projects=>projects.find(row=>String(row.id)===String(project.id)&&data.isMine(row));
 const reviewFor=reviews=>reviews.find(row=>String(row.projectId)===String(project.id));
 const label=project.room||project.name;
 function notify(row,title,message){
  const professional=data.providers.find(item=>String(item.id)===String(row.providerId||row.designerId));
  const email=row.providerEmail||professional?.email;
  if(email)data.notify({recipientEmail:email,type:'project_status',requestId:row.requestId,projectId:row.id,title,message});
 }
 function finish(decision,revision=''){
  const projects=data.allProjects(),row=find(projects);
  if(row?.status!=='Awaiting confirmation')return location.reload();
  const accepted=decision==='confirm';
  if(!accepted&&!revision)return;
  row.status=accepted?'Completed':'Changes requested';
  row.progress=accepted?100:75;
  if(accepted)row.completedAt=new Date().toISOString();
  else row.revisionNote=revision;
  data.write('myspace_projects',projects);
  const rooms=data.rooms(),room=rooms.find(room=>String(room.id)===String(row.roomId));
  if(room&&(!room.acceptedProjectId||room.acceptedProjectId===row.id)){
   room.progress=row.progress;
   room.status=data.statusFor(row.progress);
   data.saveRooms(rooms);
  }
  notify(row,accepted?'Delivery confirmed':'Changes requested',accepted?label+' was confirmed by the homeowner.':revision);
  location.reload();
 }
 if(project.status==='Awaiting confirmation'){
  panel.hidden=false;
  panel.innerHTML='<h2>Review your delivery</h2><p>The professional submitted this project for your confirmation.</p><div class="button-row"><button class="button" id="confirmDelivery" type="button">Confirm delivery</button></div><details><summary>Request changes</summary><form id="revisionForm" class="ms-form"><label class="ms-field full">What needs to change?<textarea name="revision" maxlength="1000" required></textarea></label><button class="button outline" type="submit">Send change request</button></form></details>';
  document.getElementById('confirmDelivery').addEventListener('click',()=>finish('confirm'));
  document.getElementById('revisionForm').addEventListener('submit',event=>{
   event.preventDefault();
   const field=event.currentTarget.elements.revision;
   const revision=field.value.trim();
   if(!revision){field.setCustomValidity('Describe the changes you need.');field.reportValidity();return;}
   finish('revise',revision);
  });
  panel.querySelector('textarea').addEventListener('input',event=>event.target.setCustomValidity(''));
 }else if(project.status==='Changes requested'){
  panel.hidden=false;
  panel.innerHTML='<h2>Changes requested</h2><p></p>';
  panel.querySelector('p').textContent=project.revisionNote||'Waiting for an updated delivery.';
 }else if(project.status==='Completed'){
  panel.hidden=false;
  panel.innerHTML='<h2>Rate your professional</h2>';
  const existing=reviewFor(data.read('myspace_reviews',[]));
  if(existing){
   const message=document.createElement('p');
   message.classList.add('project-review-state');
   message.textContent='Review submitted · '+existing.status;
   panel.append(message);
   return;
  }
  panel.insertAdjacentHTML('beforeend','<form id="projectReviewForm" class="ms-form"><label class="ms-field">Rating<select name="rating" required><option value="">Choose stars</option><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select></label><label class="ms-field full">Your review<textarea name="review" maxlength="1000" required></textarea></label><button class="button" type="submit">Publish review</button></form>');
  const form=document.getElementById('projectReviewForm');
  form.elements.review.addEventListener('input',event=>event.target.setCustomValidity(''));
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const row=find(data.allProjects()),reviews=data.read('myspace_reviews',[]);
   if(row?.status!=='Completed'||reviewFor(reviews))return location.reload();
   const rating=Number(form.elements.rating.value),review=form.elements.review.value.trim();
   if(!Number.isInteger(rating)||rating<1||rating>5)return;
   if(!review){form.elements.review.setCustomValidity('Write a short review.');form.elements.review.reportValidity();return;}
   reviews.unshift({id:'RV-'+crypto.randomUUID(),projectId:row.id,providerId:row.providerId||row.designerId,customerEmail:data.email(),customer:data.currentUser().name,provider:row.designer,rating,review,status:'Published',createdAt:new Date().toISOString()});
   data.write('myspace_reviews',reviews);
   notify(row,'New project review',label+' received a '+rating+'-star review.');
   data.notify({recipientRole:'admin',type:'review',title:'New project review',message:(row.designer||'Professional')+' received a '+rating+'-star review.'});
   location.reload();
  });
 }
})();
