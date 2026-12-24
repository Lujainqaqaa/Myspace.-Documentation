/* A workshop visit or sample pickup can be scheduled separately from a site visit. */
(() => {
 const data=window.MySpaceData,flow=window.MySpaceFlows;
 const panel=document.getElementById('workshopAppointment');
 const id=new URLSearchParams(location.search).get('id');
 const professional=data.isProfessional();
 const role=professional?'professional':'homeowner';
 const kinds={'workshop':'Workshop visit','sample':'Sample pickup'};
 const find=requests=>requests.find(request=>request.id===id&&(professional?data.providerOwns(request):data.isMine(request)));
 const request=find(data.requests());
 if(!request||request.status!=='Accepted')return;
 const completed=()=>data.allProjects().some(project=>project.requestId===id&&project.status==='Completed');
 const appointments=record=>record.workshopAppointments||(record.workshopAppointment?[record.workshopAppointment]:[]);
 const current=appointments(request).find(appointment=>appointment.status==='Pending');
 panel.hidden=false;
 panel.append(flow.node('h2','Workshop & sample appointments'));
 for(const appointment of appointments(request))panel.append(flow.node('p',[
  kinds[appointment.kind],appointment.date+' at '+appointment.time,appointment.status,appointment.location
 ].filter(Boolean).join(' · ')));
 if(completed())return;

 function send(request,title,message){
  const recipient=professional?request.customerEmail:request.providerEmail;
  if(recipient)data.notify({recipientEmail:recipient,requestId:id,title,message});
 }
 function change(update){
  const requests=data.requests(),latest=find(requests);
  if(latest?.status!=='Accepted'||completed())return location.reload();
  const result=update(latest);
  if(!result)return;
  latest.updatedAt=new Date().toISOString();
  data.write('myspace_service_requests',requests);
  send(latest,result.title,result.message);
  location.reload();
 }
 const now=new Date();
 const form=flow.node('form','','ms-form');
 const feedback=flow.node('p');
 feedback.setAttribute('role','status');
 panel.append(form,feedback);
 if(current?.status==='Pending'){
  if(current.proposedBy===role){
   form.remove();
   panel.append(flow.node('p','Waiting for the other party to respond.'));
   return;
  }
  if(professional&&!current.location)form.innerHTML='<label class="ms-field full">Workshop address<input name="location" maxlength="180" required></label>';
  form.insertAdjacentHTML('beforeend','<div class="ms-field full"><button class="ms-btn" type="submit" value="Confirm">Confirm appointment</button> <button class="ms-btn secondary" type="submit" value="Decline" formnovalidate>Decline appointment</button></div>');
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const confirm=event.submitter?.value==='Confirm';
   const locationValue=form.elements.location?.value.trim()||'';
   change(latest=>{
    const records=appointments(latest);
    const appointment=records.find(row=>row.status==='Pending');
    if(appointment?.status!=='Pending'||appointment.proposedBy===role)return;
    if(confirm&&new Date(appointment.date+'T'+appointment.time)<=new Date()){
     feedback.textContent='This appointment has passed. Decline it to suggest a new time.';return;
    }
    if(confirm&&!appointment.location&&!locationValue){
     feedback.textContent='Enter the workshop address before confirming.';return;
    }
    if(confirm)for(const previous of records){
     if(previous.kind===appointment.kind&&previous.status==='Confirmed')previous.status='Superseded';
    }
    appointment.status=confirm?'Confirmed':'Declined';
    if(confirm&&!appointment.location)appointment.location=locationValue;
    latest.workshopAppointments=records;
    return {title:kinds[appointment.kind]+' '+appointment.status.toLowerCase(),message:appointment.date+' at '+appointment.time};
   });
  });
  return;
 }
 form.innerHTML='<label class="ms-field">Appointment type<select name="kind"><option value="workshop">Workshop visit</option><option value="sample">Sample pickup</option></select></label><label class="ms-field">Date<input name="date" type="date" required></label><label class="ms-field">Time (local)<input name="time" type="time" required></label>'+(professional?'<label class="ms-field full">Workshop address<input name="location" maxlength="180" required></label>':'')+'<div class="ms-field full"><button class="ms-btn" type="submit">Propose appointment</button></div>';
 now.setMinutes(now.getMinutes()-now.getTimezoneOffset());
 form.elements.date.min=now.toISOString().slice(0,10);
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const {kind,date,time,location:address=''}=Object.fromEntries(new FormData(form));
  const proposed=new Date(date+'T'+time);
  if(!Object.hasOwn(kinds,kind)||!Number.isFinite(proposed.getTime())||proposed<=new Date()){
   feedback.textContent='Choose a future appointment time.';return;
  }
  if(professional&&!address.trim()){
   feedback.textContent='Enter the workshop address.';return;
  }
  change(latest=>{
   const records=appointments(latest);
   if(records.some(appointment=>appointment.status==='Pending'))return location.reload();
   latest.workshopAppointments=[{kind,date,time,location:address.trim(),proposedBy:role,status:'Pending'},...records];
   return {title:kinds[kind]+' proposed',message:date+' at '+time};
  });
 });
})();
