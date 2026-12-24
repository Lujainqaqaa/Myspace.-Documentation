/* Two-way messages between the homeowner and the selected professional, within this browser. */
(() => {
 const data=window.MySpaceData,email=data.email(),pro=data.isProfessional(),key='myspace_messages';
 const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const params=new URLSearchParams(location.search);let activeId='',attachment=null;
 const requests = pro ? [] : data.myRequests();
 const selectedRequest = requests.find(request => request.id === params.get('request'));
 const requestProvider = request => {
  const recipient = request.providerEmail?.trim().toLowerCase();
  const profile = data.providers.find(provider => recipient
   ? provider.email?.toLowerCase() === recipient
   : provider.name === request.provider);
  return String(request.providerId ?? profile?.id ?? (recipient ? 'email:' + recipient : ''));
 };
 const selectedProvider = selectedRequest ? requestProvider(selectedRequest) : params.get('provider') || '';
 const requestFor = id => selectedRequest && requestProvider(selectedRequest) === id
  ? selectedRequest : requests.find(request => requestProvider(request) === id);
 function threads(){
  const all=data.read(key,[]),own=all.filter(m=>pro?(String(m.providerId)===String(data.providerId())||m.providerId==='email:'+email):m.customerEmail===email);
  const ids=[...new Set(own.map(m=>pro?m.customerEmail:String(m.providerId)).filter(id=>id&&id!=='undefined'&&id!=='null'))];
  if (!pro && selectedProvider && (requestFor(selectedProvider) || data.providers.some(p => String(p.id) === selectedProvider))) ids.unshift(selectedProvider);
  const customer = params.get('customer');
  if (pro && customer && data.requests().some(r => r.customerEmail === customer && data.providerOwns(r))) ids.unshift(customer);
  return [...new Set(ids)].map(id=>{const p=pro?data.read('myspace_users',[]).find(u=>u.email===id):data.providers.find(p=>String(p.id)===id);return {id,name:requestFor(id)?.provider||p?.name||id,role:pro?'Homeowner':p?.role||'Professional',messages:own.filter(m=>pro?m.customerEmail===id:String(m.providerId)===id)};});
 }
 function render(){
  const list=threads();if(!list.some(c=>c.id===activeId))activeId=list[0]?.id||'';
  const shown=list.filter(c=>c.name.toLowerCase().includes($('chatSearch').value.toLowerCase()));
  $('conversationList').innerHTML=shown.map(c=>'<button class="conversation '+(c.id===activeId?'selected':'')+'" data-chat="'+esc(c.id)+'"><span class="person-avatar">'+esc(c.name[0])+'</span><span class="conversation-copy"><strong>'+esc(c.name)+'</strong><span class="conversation-preview">'+esc(c.messages.at(-1)?.text||'Start a conversation')+'</span></span></button>').join('')||'<p class="empty-state">'+(pro?'Homeowner conversations will appear when they message you.':'Choose Contact on a professional profile to start a conversation.')+'</p>';
  const c=list.find(c=>c.id===activeId);$('activeName').textContent=c?.name||'Your messages';$('activeAvatar').textContent=c?.name?.[0]||'M';$('activeStatus').textContent=c?c.role+' · Messages saved in this browser':'Choose a conversation';
  $('messages').innerHTML=c?.messages.map(m=>'<div class="message-row '+(m.senderEmail===email?'sent':'')+'"><div class="bubble">'+esc(m.text)+(m.image?'<br><img src="'+m.image+'" alt="Shared room or furniture image">':'')+'</div><span class="message-time">'+esc(new Date(m.createdAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}))+'</span></div>').join('')||'<p class="empty-state">Start with a question about the room, service or design.</p>';
  $('messageInput').disabled=!c;$('messageForm').querySelector('button[type=submit]').disabled=!c;
  $('messages').scrollTop=$('messages').scrollHeight;
 }
 $('conversationList').addEventListener('click',e=>{const b=e.target.closest('[data-chat]');if(!b)return;activeId=b.dataset.chat;render();document.querySelector('.messenger').classList.add('chat-open');});
 $('chatSearch').addEventListener('input',render);
 $('messageInput').required=false;
 const file=document.createElement('input');file.type='file';file.accept='image/jpeg,image/png,image/webp';file.id='chatImage';
 const label=document.createElement('label');label.className='chat-attachment';label.htmlFor=file.id;label.textContent='＋';label.title='Attach an image';label.setAttribute('aria-label','Attach an image');label.append(file);$('messageForm').prepend(label);
 const feedback=document.createElement('p');feedback.className='workflow-note';feedback.setAttribute('role','status');$('messageForm').after(feedback);
 file.addEventListener('change',()=>{const f=file.files?.[0];if(!f)return;if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>1024*1024){feedback.textContent='Choose a JPG, PNG or WebP smaller than 1 MB.';file.value='';return;}const reader=new FileReader();reader.onload=()=>{attachment=reader.result;feedback.textContent='Image attached. Press Send to share it.';};reader.readAsDataURL(f);});
 $('messageForm').addEventListener('submit',e=>{e.preventDefault();const text=$('messageInput').value.trim();if(!activeId||(!text&&!attachment))return;try{const all=data.read(key,[]);all.push({id:'MSG-'+crypto.randomUUID(),customerEmail:pro?activeId:email,providerId:pro?data.providerId():activeId,senderEmail:email,text,image:attachment,createdAt:new Date().toISOString()});data.write(key,all);const recipient=pro?activeId:requestFor(activeId)?.providerEmail||data.providers.find(p=>String(p.id)===activeId)?.email;if(recipient)data.notify({recipientEmail:recipient,type:'message',customerEmail:pro?activeId:email,providerId:pro?data.providerId():activeId,title:'New message',message:'You have a new message from '+data.currentUser().name+'.'});$('messageInput').value='';file.value='';attachment=null;feedback.textContent='Message saved.';render();}catch{feedback.textContent='Could not save. Try a smaller attachment.';}});
 window.addEventListener('storage',e=>{if(e.key===key)render();});render();
 if (!pro && selectedProvider && activeId === selectedProvider) document.querySelector('.messenger').classList.add('chat-open');
})();
