(() => {
  const data = window.MySpaceData;
  const user = data.currentUser();
  const form = document.getElementById('professionalProfileForm');
  const statusBox = document.getElementById('profileStatus');
  const message = document.getElementById('formMessage');
  const profileImageInput = document.getElementById('profileImage');
  const portfolioInput = document.getElementById('portfolioImages');
  const profilePreview = document.getElementById('profilePreview');
  const portfolioGrid = document.getElementById('portfolioGrid');
  const profileKey = 'myspace_professional_profiles';
  const readProfiles = () => data.read(profileKey, []);
  const email = String(user.email || '').toLowerCase();
  if (!email) { location.replace('login.html'); return; }
  const accounts = data.read('myspace_users', []);
  const account = accounts.find(a => String(a.email || '').toLowerCase() === email);
  if (!['Interior Designer','Service Provider','Designer','Provider'].includes(user.role || account?.role)) {
    location.replace('myhome.html'); return;
  }
  let profiles = readProfiles();
  let profile = profiles.find(p => String(p.email).toLowerCase() === email) || null;
  let photo = profile?.image || '';
  let portfolio = Array.isArray(profile?.portfolio) ? profile.portfolio : [];
  const fields = [...form.querySelectorAll('[name]:not([type=checkbox])')];
  function fill() {
    if (!profile) return;
    for (const field of fields) if (profile[field.name] != null) field.value = Array.isArray(profile[field.name]) ? profile[field.name].join(', ') : profile[field.name];
    for (const field of form.querySelectorAll('[name=deliveryModes]')) field.checked=(profile.deliveryModes||['remote']).includes(field.value);
    if (profile.role) form.elements.role.value = profile.role;
    if (photo) profilePreview.src = photo;
    renderPortfolio(); renderStatus();
  }
  function renderStatus() {
    if (!profile) return;
    const states = {draft:'Your profile is saved as a draft. Complete it and submit for review.',pending_review:'Your profile is awaiting admin review. It will appear in the marketplace after approval.',approved:window.MySpaceSubscriptions.eligible(email)?'Your profile is approved and visible in Designers & Services.':'Profile approved. Activate a subscription to make your listing visible in Designers & Services.',rejected:'Your profile needs changes before approval. Update it and submit again.'};
    statusBox.textContent = states[profile.status] || 'Complete your profile and submit it for review.';
    statusBox.className = 'pp-status ' + (profile.status || 'draft');
    document.getElementById('pageTitle').textContent = profile.status === 'approved' ? 'Your professional profile' : 'Complete your professional profile';
  }
  const compressImage = file => new Promise((resolve,reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Choose an image file.'));
    const reader = new FileReader(); reader.onerror=reject; reader.onload=()=>{
      const img=new Image(); img.onerror=reject; img.onload=()=>{
        const scale=Math.min(1,1400/Math.max(img.width,img.height)); const canvas=document.createElement('canvas');
        canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
        canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height); resolve(canvas.toDataURL('image/jpeg',.78));
      };img.src=reader.result;
    };reader.readAsDataURL(file);
  });
  profileImageInput.addEventListener('change',async()=>{const file=profileImageInput.files[0];if(!file)return;try{photo=await compressImage(file);profilePreview.src=photo;}catch{message.textContent='Could not read that image. Try a JPG or PNG.';}});
  document.getElementById('removeProfileImage').addEventListener('click',()=>{photo='';profilePreview.removeAttribute('src');profileImageInput.value='';});
  function renderPortfolio(){portfolioGrid.innerHTML=portfolio.map((item,index)=>`<article class="pp-work"><img src="${item.image}" alt="Portfolio image ${index+1}"><button type="button" data-remove-work="${index}" aria-label="Remove portfolio image">×</button><input data-caption="${index}" maxlength="100" placeholder="Project caption" value="${String(item.caption||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}"></article>`).join('');}
  portfolioInput.addEventListener('change',async()=>{const files=[...portfolioInput.files];if(files.length+portfolio.length>window.MySpaceSubscriptions.portfolioLimit(email))message.textContent="Your plan allows "+window.MySpaceSubscriptions.portfolioLimit(email)+" portfolio images. Only the available slots will be added.";for(const file of files.slice(0,Math.max(0,window.MySpaceSubscriptions.portfolioLimit(email)-portfolio.length))){try{portfolio.push({image:await compressImage(file),caption:''});}catch{message.textContent='One image could not be read. Use JPG or PNG.';}}portfolioInput.value='';renderPortfolio();});
  portfolioGrid.addEventListener('input',e=>{const i=Number(e.target.dataset.caption);if(Number.isInteger(i)&&portfolio[i])portfolio[i].caption=e.target.value;});
  portfolioGrid.addEventListener('click',e=>{const b=e.target.closest('[data-remove-work]');if(!b)return;portfolio.splice(Number(b.dataset.removeWork),1);renderPortfolio();});
  function save(status){
    const values=Object.fromEntries(new FormData(form).entries());
    if(status==='pending_review'&&portfolio.length>window.MySpaceSubscriptions.portfolioLimit(email)){message.textContent='Your current plan allows '+window.MySpaceSubscriptions.portfolioLimit(email)+' portfolio images. Remove extra images or select a larger plan.';return false;}
    if(status==='pending_review'&&!form.reportValidity())return false;
    if(!Number.isFinite(Number(values.price))||Number(values.price)<0){message.textContent='Enter a valid non-negative rate.';return false;}
    values.deliveryModes=new FormData(form).getAll('deliveryModes');
    if(status==='pending_review'&&!values.deliveryModes.length){message.textContent='Choose at least one service format.';return false;}
    const services=values.services.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    const missing=[values.displayName,values.city,values.specialties,values.bio,values.services,values.price,values.availability].some(v=>!String(v||'').trim());
    if(status==='pending_review'&&(missing||!photo||portfolio.length===0)){message.textContent='Complete every required field, add a profile photo and at least one portfolio image before submitting.';return false;}
    for(const input of portfolioGrid.querySelectorAll('[data-caption]')) portfolio[Number(input.dataset.caption)].caption=input.value.trim();
    profile={...(profile||{}),...values,id:profile?.id||'PRO-'+Date.now(),email,name:values.displayName,role:values.role,city:values.city,location:values.city,bio:values.bio,description:values.bio,specialties:values.specialties.split(',').map(s=>s.trim()).filter(Boolean),tags:values.specialties.split(',').map(s=>s.trim()).filter(Boolean),services,price:Number(values.price),availability:values.availability,image:photo,portfolio,status,updatedAt:new Date().toISOString()};
    profiles=readProfiles();const index=profiles.findIndex(p=>String(p.email).toLowerCase()===email);if(index>=0)profiles[index]=profile;else profiles.push(profile);data.write(profileKey,profiles);
    if(account){account.professionalStatus=status;account.providerId=profile.id;data.write('myspace_users',accounts);}
    const current={...user,providerId:profile.id,professionalStatus:status};data.write('myspace_current_user',current);
    if(status==='pending_review')data.notify({recipientRole:'admin',type:'profile_submission',profileRole:profile.role,providerId:profile.id,title:'Professional profile ready for review',message:profile.name+' submitted a profile for approval.'});
    message.textContent=status==='draft'?'Draft saved. You can return and finish it later.':'Profile submitted. Listing requires admin approval and an active subscription.';renderStatus();return true;
  }
  document.getElementById('saveDraft').addEventListener('click',()=>save('draft'));
  form.addEventListener('submit',e=>{e.preventDefault();if(save('pending_review'))setTimeout(()=>location.href='professional-dashboard.html',1000);});
  fill();
  if(!profile) form.querySelector('[value=remote]').checked=true;
  const role = user.role || account?.role;
  if (!form.elements.displayName.value.trim()) {
    form.elements.displayName.value = user.name || account?.name || '';
  }
  if (!form.elements.role.value && ['Interior Designer', 'Designer'].includes(role)) {
    form.elements.role.value = 'Interior Designer';
  }
  if (!profile) document.getElementById('pageTitle').textContent = 'Complete your professional profile';
})();
