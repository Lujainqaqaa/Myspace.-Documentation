(() => {
  const data = window.MySpaceData;
  const flow = window.MySpaceFlows;
  const id = new URLSearchParams(location.search).get('id');
  const lead = document.getElementById('featureLead');
  const panel = document.getElementById('featureResults');
  const professional = data.isProfessional();
  if (professional) document.getElementById('featureBack').href = 'professional-dashboard.html#requests';
  const findRequest = requests => requests.find(r => r.id === id && (professional ? data.providerOwns(r) : data.isMine(r)));
  const request = findRequest(data.requests());
  if (!request) { lead.textContent = 'This request is unavailable.'; panel.hidden = true; return; }
  const deliveryMode=request.deliveryMode==='onsite'?'visit':request.deliveryMode;
  const mode = flow.modes[deliveryMode];
  const projectOpen = requestId => !data.allProjects().some(project=>project.requestId===requestId&&project.status==='Completed');
  const notifyProfessional = (record,title,message) => {
    if(record.providerEmail)data.notify({recipientEmail:record.providerEmail,requestId:id,title,message});
  };
  const status = request.status || 'Pending';
  const badge = flow.node('span',status,'sd-badge');
  badge.dataset.state = status.toLowerCase();
  lead.append(flow.node('span',request.service || 'Service request'));
  if (mode) lead.append(flow.node('span',mode.label,'sd-format'));
  document.querySelector('.sd-heading').append(badge);
  panel.append(flow.node('h2','Request overview'));
  const facts = flow.node('dl','','sd-facts');
  for (const [label,value] of [
    ['Professional',request.provider],['Homeowner',request.customer],['Room',request.room],
    ['Preferred date',request.date],['City and neighborhood',request.visitArea]
  ]) {
    if (!value) continue;
    const item = flow.node('div');
    item.append(flow.node('dt',label),flow.node('dd',value));
    facts.append(item);
  }
  panel.append(facts);
  for (const [label,value] of [['Description',request.description],['Notes',request.notes]]) {
    if (!value) continue;
    const detail = flow.node('div','','sd-description');
    detail.append(flow.node('h3',label),flow.node('p',value));
    panel.append(detail);
  }
  if (mode) panel.append(flow.node('p',mode.description,'ms-note'));
  const aside = document.getElementById('sdAside');
  aside.hidden = false;
  const progress = flow.node('section','','sd-status');
  progress.append(flow.node('h2','Request status'));
  const timeline = flow.node('ol','','sd-timeline');
  const project = data.allProjects().find(row => row.requestId === id);
  const steps = [
    ['Request sent','done'],
    [status === 'Pending' ? 'Awaiting response' : status,status === 'Accepted' && project ? 'done' : 'current']
  ];
  if (!['Rejected','Cancelled'].includes(status)) {
    steps.push([project ? 'Project started' : 'Project starts',project ? 'current' : 'next']);
  }
  for (const [label,state] of steps) {
    const step = flow.node('li',label,state);
    if (state === 'current') step.setAttribute('aria-current','step');
    timeline.append(step);
  }
  progress.append(timeline);
  aside.append(progress);
  if (!professional && request.status === 'Pending') {
    const cancellation=flow.node('details');
    cancellation.append(flow.node('summary','Cancel request'),flow.node('p','Cancel this pending request and notify the professional.'));
    const cancel=flow.node('button','Confirm cancellation','ms-btn secondary');
    cancel.type='button';
    cancellation.append(cancel);
    document.getElementById('sdCancel').append(cancellation);
    cancel.addEventListener('click',()=>{
      const requests=data.requests(),latest=findRequest(requests);
      if(latest?.status!=='Pending')return location.reload();
      latest.status='Cancelled';
      latest.updatedAt=new Date().toISOString();
      data.write('myspace_service_requests',requests);
      const rooms=data.rooms(),room=rooms.find(room=>room.pendingServiceRequestId===id);
      if(room){
        room.pendingServiceRequestId='';
        room.requestedDesignerId='';
        room.requestedDesigner='';
        data.saveRooms(rooms);
      }
      notifyProfessional(latest,'Service request cancelled',latest.customer+' cancelled the '+latest.service+' request.');
      location.reload();
    });
  }
  if (deliveryMode === 'visit') {
    const visit = request.visitDate ? 'Confirmed: ' + request.visitDate + ' at ' + request.visitTime : ['Rejected','Cancelled'].includes(request.status) ? 'Visit '+request.status.toLowerCase() : 'Awaiting visit confirmation';
    panel.append(flow.node('h2','On-site appointment'),flow.node('p',visit));
    const proposal=request.visitProposal;
    if(proposal)panel.append(flow.node('p','Suggested appointment: '+proposal.date+' at '+proposal.time+' · '+proposal.status));
    if(request.status==='Accepted'&&projectOpen(id)){
      if(professional || proposal?.status!=='Pending'){
      const form = flow.node('form','','ms-form');
      form.innerHTML = '<label class="ms-field">Visit date<input type="date" name="date" required></label><label class="ms-field">Visit time (local)<input type="time" name="time" required></label><div class="ms-field full"><button class="ms-btn" type="submit">'+(professional?'Confirm visit':'Suggest another appointment')+'</button><p role="status"></p></div>';
      const now = new Date();
      now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
      form.elements.date.min = now.toISOString().slice(0,10);
      form.elements.date.value = (proposal?.status==='Pending'&&proposal.date)||request.visitDate||request.date||'';
      form.elements.time.value = (proposal?.status==='Pending'&&proposal.time)||request.visitTime||'';
      form.addEventListener('submit', event => {
        event.preventDefault();
        const requests = data.requests();
        const latest = findRequest(requests);
        const {date,time} = Object.fromEntries(new FormData(form));
        if (latest?.status !== 'Accepted' || !['visit','onsite'].includes(latest.deliveryMode)||!projectOpen(id)) return location.reload();
        const appointment=new Date(date+'T'+time);
        if (!Number.isFinite(appointment.getTime())||appointment<=new Date()) {
          form.querySelector('[role=status]').textContent = 'Choose a future time.';
          return;
        }
        if(professional){
          latest.visitDate=date;
          latest.visitTime=time;
          if(latest.visitProposal?.status==='Pending')latest.visitProposal.status=latest.visitProposal.date===date&&latest.visitProposal.time===time?'Confirmed':'Countered';
        }else{
          if(latest.visitProposal?.status==='Pending')return location.reload();
          latest.visitProposal={date,time,status:'Pending'};
        }
        latest.updatedAt = new Date().toISOString();
        data.write('myspace_service_requests',requests);
        if(professional)data.notify({recipientEmail:latest.customerEmail,requestId:id,title:'On-site visit confirmed',message:latest.provider + ' confirmed ' + date + ' at ' + time + '.'});
        else notifyProfessional(latest,'New appointment suggestion',latest.customer+' suggested '+date+' at '+time+'.');
        location.reload();
      });
      panel.append(form);
      }
      if(professional&&proposal?.status==='Pending'){
        const decline=flow.node('button','Decline suggested appointment','ms-btn secondary');
        decline.type='button';
        panel.append(decline);
        decline.addEventListener('click',()=>{
          const requests=data.requests(),latest=findRequest(requests);
          if(latest?.status!=='Accepted'||!projectOpen(id)||latest.visitProposal?.status!=='Pending')return location.reload();
          latest.visitProposal.status='Declined';
          latest.updatedAt=new Date().toISOString();
          data.write('myspace_service_requests',requests);
          data.notify({recipientEmail:latest.customerEmail,requestId:id,title:'Appointment suggestion declined',message:latest.provider+' declined the suggested visit time.'});
          location.reload();
        });
      }
    } else if (professional && request.status === 'Pending') {
      panel.append(flow.node('p','Accept this request in your dashboard before confirming a visit.','ms-note'));
    }
  }
  const actions = flow.node('div','','feature-actions');
  const message = professional ? flow.url('chat.html',{customer:request.customerEmail}) : flow.url('chat.html',{request:id});
  actions.append(flow.link('Open Messages',message));
  if (request.status === 'Accepted') actions.append(flow.link('Open project',flow.url('project-detail.html',{request:id}),'ms-btn secondary'));
  actions.append(flow.link('Quotes & delivery',flow.url('provider-tools.html',{request:id}),'ms-btn secondary'));
  aside.append(actions);
})();
