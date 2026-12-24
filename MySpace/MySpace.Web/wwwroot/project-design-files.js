/* Shared design files for the homeowner and the professional on a service project. */
(() => {
 const data=window.MySpaceData;
 const panel=document.getElementById('projectDesignFiles');
 if(!project?.requestId||!panel)return;
 const professional=data.isProfessional();
 const account=data.email();
 const currentProject=()=>data.allProjects().find(row=>String(row.id)===String(project.id)&&
  data.email()===account&&(professional?data.providerOwns(row):data.isMine(row)));
 if(!currentProject())return;

 const types={
  'application/pdf':bytes=>String.fromCharCode(...bytes.slice(0,5))==='%PDF-',
  'image/png':bytes=>[137,80,78,71,13,10,26,10].every((byte,index)=>bytes[index]===byte),
  'image/jpeg':bytes=>bytes[0]===255&&bytes[1]===216&&bytes[2]===255,
  'image/webp':bytes=>String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP'
 };
 const maxSize=15*1024*1024;
 const db=new Promise((resolve,reject)=>{
  const request=indexedDB.open('MySpaceProjectFiles'+(localStorage.getItem('myspace_clean_workspace')||''),1);
  request.onupgradeneeded=()=>request.result.createObjectStore('files',{keyPath:'id'}).createIndex('project','projectId');
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(new Error('Close other tabs and reload to open the file library.'));
 });
 async function run(mode,operation){
  const database=await db;
  return new Promise((resolve,reject)=>{
   const transaction=database.transaction('files',mode);
   const request=operation(transaction.objectStore('files'));
   transaction.oncomplete=()=>resolve(request.result);
   transaction.onabort=()=>reject(transaction.error);
  });
 }
 const element=(tag,text)=>{
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  return node;
 };
 const link=record=>{
  const url=URL.createObjectURL(record.file);
  return {url,release:()=>URL.revokeObjectURL(url)};
 };
 const saveDownload=record=>{
  const {url,release}=link(record);
  const anchor=element('a');
  anchor.href=url;anchor.download=record.name;
  document.body.append(anchor);anchor.click();anchor.remove();
  setTimeout(release,10000);
 };
 function preview(record){
  const {url,release}=link(record),dialog=element('dialog');
  dialog.className='record-dialog design-file-dialog';
  dialog.setAttribute('aria-label',record.name);
  const close=element('button','Close');close.type='button';
  close.addEventListener('click',()=>dialog.close());
  const media=element(record.type==='application/pdf'||record.type==='text/plain'?'iframe':'img');
  media.src=url;
  if(media instanceof HTMLIFrameElement)media.title=record.name;
  else media.alt=record.name;
  const download=element('a','Download file');download.href=url;download.download=record.name;
  dialog.append(element('h2',record.name),media,download,close);
  dialog.addEventListener('close',()=>{release();dialog.remove();});
  document.body.append(dialog);dialog.showModal();
 }
 panel.hidden=false;
 if(location.hash==='#projectDesignFiles')requestAnimationFrame(()=>panel.scrollIntoView());
 panel.innerHTML='<h2>Design Files</h2><p>Share saved room plans with your assigned professional and review or download the design files they send you.</p><p role="status" id="designFileStatus"></p><div id="designFileList" class="design-file-list"></div>';
 const status=panel.querySelector('#designFileStatus'),list=panel.querySelector('#designFileList');
 function reviewAction(record,label,decision){
  const button=element('button',label);
  button.type='button';button.className='button outline';button.dataset.designDecision=decision;
  button.addEventListener('click',async()=>{
   button.disabled=true;
   let updated;
   try{
    await run('readwrite',store=>{
     const request=store.get(record.id);
     request.onsuccess=()=>{
      const row=currentProject(),file=request.result;
      if(!row||row.status==='Completed'||file?.projectId!==String(row.id))return;
      const previous=file.reviewStatus||'Awaiting review';
      if(professional?decision!=='Manufacturing started'||!file.fabrication||previous!=='Approved':previous!=='Awaiting review')return;
      file.reviewStatus=decision;
      file.reviewedAt=new Date().toISOString();
      store.put(file);
      updated={row,file};
     };
     return request;
    });
    status.textContent=updated?'Design version updated.':'This version already has a decision or is closed.';
    if(updated){
     const {row,file}=updated;
     const recipient=professional?row.customerEmail:row.providerEmail;
     if(recipient){
      try{data.notify({recipientEmail:recipient,type:'design_file',requestId:row.requestId,title:decision,message:file.name+' · '+decision});}
      catch{status.textContent='The decision was saved. The notification could not be saved.';}
     }
    }
    await render();
   }catch{status.textContent='The design decision could not be saved.';}
   finally{button.disabled=false;}
  });
  return button;
 }
 async function demoFinalDesign(row){
  if(row.id!=='sample-home%40myspace.example-project-1'||row.status!=='Completed')return null;
  const response=await fetch('/experience/assets/sage-kitchen-final-design.pdf');
  if(!response.ok)return null;
  const file=await response.blob();
  if(file.type!=='application/pdf')return null;
  return {
   name:'Sage kitchen - Final design (sample).pdf',
   type:file.type,file,createdAt:row.started||'2026-12-21',
   note:'Demo final design: dimensioned floor plan and finishes schedule.',
   reviewStatus:'Final design'
  };
 }
 async function render(){
  try{
   const records=await run('readonly',store=>store.index('project').getAll(String(project.id)));
   list.replaceChildren();
   const row=currentProject();
   if(!row)return;
   const sample=await demoFinalDesign(row).catch(()=>null);
   if(!currentProject())return;
   if(sample)records.push(sample);
   records.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
   if(!records.length)list.append(element('p','No design files have been shared yet.'));
   for(const record of records){
    const card=element('article');
    const buttons=element('div');buttons.className='button-row';
    const view=element('button','Preview');view.type='button';view.className='button outline';
    const download=element('button','Download');download.type='button';download.className='button outline';
    view.addEventListener('click',()=>{if(currentProject())preview(record);});
    download.addEventListener('click',()=>{if(currentProject())saveDownload(record);});
    buttons.append(view,download);
    card.append(element('h3',record.name),element('small',new Date(record.createdAt).toLocaleString()));
    if(record.note)card.append(element('p',record.note));
    const review=record.reviewStatus||'Awaiting review';
    card.append(element('p',record.fromHomeowner?'Shared by homeowner':(record.fabrication?'Fabrication plan · ':'')+review));
    if(row.status!=='Completed'&&!record.fromHomeowner&&!professional&&review==='Awaiting review'){
     buttons.append(reviewAction(record,'Approve this version','Approved'),reviewAction(record,'Request a new version','Changes requested'));
    }
    if(row.status!=='Completed'&&professional&&record.fabrication&&review==='Approved'){
     buttons.append(reviewAction(record,'Start manufacturing from this version','Manufacturing started'));
    }
    card.append(buttons);
    if (record === sample && !professional) {
     card.className = 'owner-final-design';
     const details = element('div');
     details.append(...card.children);
     const thumbnail = element('img');
     thumbnail.src = '/experience/assets/sage-kitchen-plan-preview.png';
     thumbnail.alt = 'Preview of the dimensioned Sage Kitchen floor plan and finishes schedule';
     view.textContent = 'Preview PDF';
     download.textContent = 'Download PDF';
     card.append(thumbnail, details);
    }
    list.append(card);
   }
  }catch{status.textContent='The design files could not be loaded in this browser.';}
 }
 if(!professional&&currentProject().status!=='Completed'&&currentProject().providerEmail){
  const designs=data.read('myspace_saved_designs',[]).filter(d=>String(d.roomId)===String(project.roomId));
  if(designs.length){
   const form=element('form');form.className='ms-form';
   const select=element('select');select.setAttribute('aria-label','Saved room design');
   for(const design of designs){
    const option=element('option',design.name||design.style||'Room design');
    option.value=String(design.id);select.append(option);
   }
   const button=element('button','Share saved design with professional');button.type='submit';button.className='button';
   form.append(select,button);panel.insertBefore(form,status);
   form.addEventListener('submit',async event=>{
    event.preventDefault();
    const row=currentProject(),design=designs.find(d=>String(d.id)===select.value);
    if(!row||row.status==='Completed'||!design)return;
    button.disabled=true;
    try{
     const id='saved-'+row.id+'-'+design.id;
     const existing=await run('readonly',store=>store.get(id));
     if(existing){status.textContent='This design is already shared.';return;}
     const name='MySpace-room-design.txt';
     const details=Object.entries(design.suggestions||{}).map(([label,value])=>
      label+': '+(typeof value==='string'?value:JSON.stringify(value)));
     const file=new Blob([[
      design.name||'MySpace room design',design.roomName||'',
      design.description||'',...details
     ].filter(Boolean).join('\n\n')],{type:'text/plain'});
     await run('readwrite',store=>store.add({id,projectId:String(row.id),name,type:file.type,file,
      note:design.name||'',fromHomeowner:true,createdAt:new Date().toISOString()}));
     status.textContent='Design shared with your assigned professional.';
     try{data.notify({recipientEmail:row.providerEmail,type:'design_file',requestId:row.requestId,
      title:'New room design',message:'The homeowner shared a saved room design.'});}
     catch{status.textContent='The design was shared. The notification could not be saved.';}
     await render();
    }catch{status.textContent='The design could not be shared. Please try again.';}
    finally{button.disabled=false;}
   });
  }
 }
 if(professional&&currentProject().status!=='Completed'){
  const form=element('form');
  form.id='designFileForm';form.className='ms-form';
  form.innerHTML='<label class="ms-field full">Design file<input type="file" name="design" accept=".pdf,.jpg,.jpeg,.png,.webp" required></label><label class="ms-field full">Note or version label <input name="note" maxlength="180" placeholder="Living room layout · Version 2"></label><label class="ms-field full"><span><input type="checkbox" name="fabrication"> Use this version for manufacturing after homeowner approval</span></label><div class="ms-field full"><button class="button" type="submit">Share with homeowner</button><small>PDF, JPG, PNG or WebP, up to 15 MB.</small></div>';
  panel.insertBefore(form,status);
  form.addEventListener('submit',async event=>{
   event.preventDefault();
   const file=form.elements.design.files[0],button=form.querySelector('button');
   if(!file||!Object.hasOwn(types,file.type)||!file.size||file.size>maxSize){
    status.textContent='Choose a PDF, JPG, PNG or WebP file up to 15 MB.';return;
   }
   const note=form.elements.note.value.trim();
   const fabrication=form.elements.fabrication.checked;
   button.disabled=true;
   try{
    const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());
    if(!types[file.type](bytes)){status.textContent='The file contents do not match the selected format.';return;}
    const row=currentProject();
    if(!row||row.status==='Completed'){status.textContent='This project is no longer open for uploads.';return;}
    await run('readwrite',store=>store.add({id:crypto.randomUUID(),projectId:String(row.id),name:file.name,type:file.type,file,note,fabrication,createdAt:new Date().toISOString()}));
    form.reset();
    status.textContent='Design file shared with the homeowner.';
    try{
     if(row.customerEmail)data.notify({recipientEmail:row.customerEmail,type:'design_file',requestId:row.requestId,title:'New design file',message:(row.designer||'Your professional')+' shared '+file.name+'.'});
    }catch{status.textContent='The file is available in the project. The notification could not be saved.';}
    await render();
   }catch{status.textContent='The file could not be saved. Check your available browser storage and try again.';}
   finally{button.disabled=false;}
  });
 }
 window.addEventListener('storage',event=>{if(event.key==='myspace_notifications')render();});
 render();
})();
