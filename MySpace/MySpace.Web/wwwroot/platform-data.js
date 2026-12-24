/* Shared MySpace demo data. All pages read the same provider directory and local records. */
(() => {
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (_) { return fallback; } };
  if(localStorage.getItem('myspace_remember_session')==='false'&&!sessionStorage.getItem('myspace_tab_session'))localStorage.removeItem('myspace_current_user');
  document.documentElement.dataset.theme=read('myspace_current_user',null)?.preferences?.theme||'Warm';
  const providers = [
    {id:1,name:'Nour Design Studio',role:'Interior Designer',city:'Amman',price:45,rating:4.9,reviews:87,category:'Interior Designers',tags:['Modern','Minimal'],image:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=700&q=85',bio:'Interior designer focused on calm, modern living spaces and thoughtful layouts.',services:['Full Room Design','Design Consultation (1 hour)','3D Room Visualization','Furniture & Styling Plan']},
    {id:2,name:'Craft & Care',role:'Furniture Maker',city:'Irbid',price:30,rating:4.8,reviews:62,category:'Furniture Makers',tags:['Custom','Wood'],image:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=85',bio:'Custom furniture maker specializing in natural wood and made-to-measure pieces.',services:['Custom Furniture Design','Made-to-measure Table','Wood Restoration','Shelving & Storage']},
    {id:3,name:'Studio Terra',role:'Lighting Expert',city:'Amman',price:40,rating:5.0,reviews:44,category:'Lighting',tags:['Ambient','Smart'],image:'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=700&q=85',bio:'Lighting consultant for warm, layered, energy-conscious residential spaces.',services:['Lighting Consultation','Room Lighting Plan','Smart Lighting Setup','Fixture Selection']},
    {id:4,name:'Rana Odeh',role:'Interior Designer',city:'Irbid',price:42,rating:4.7,reviews:118,category:'Interior Designers',tags:['Classic','Luxury'],image:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=700&q=85',bio:'Interior designer creating elegant classic rooms with luxurious finishes.',services:['Classic Room Design','Consultation (1 hour)','Luxury Styling Plan','Color & Material Selection']},
    {id:5,name:'BrightFix',role:'Carpenter',city:'Zarqa',price:28,rating:4.9,reviews:53,category:'Carpentry',tags:['Built-in','Custom'],image:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=85',bio:'Carpenter specializing in fitted storage, shelves, and custom woodwork.',services:['Carpentry Consultation','Built-in Wardrobe','Custom Shelves','Furniture Repair']},
    {id:6,name:'Mira Interiors',role:'Curtains & Textiles',city:'Zarqa',price:25,rating:4.8,reviews:39,category:'Curtains',tags:['Luxury','Handmade'],image:'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=85',bio:'Textile specialist offering curtains and soft furnishings tailored to your room.',services:['Curtain Consultation','Made-to-measure Curtains','Cushions & Soft Furnishings','Fabric Selection']}
  ];
  if(localStorage.getItem('myspace_clean_workspace'))providers.length=0;
  const categoryMap = {'Interior Designer':'Interior Designers','Furniture Maker':'Furniture Makers','Lighting Specialist':'Lighting','Curtain Provider':'Curtains','Carpenter':'Carpentry','Decoration Service':'Decoration'};
  read('myspace_professional_profiles', []).filter(p => p && p.status === 'approved' && (window.MySpaceSubscriptions?.eligible(p.email) !== false) && !read('myspace_users',[]).some(u=>String(u.email).toLowerCase()===String(p.email).toLowerCase()&&u.status==='Suspended')).forEach(p => {
    providers.push({id:p.id,name:p.displayName||p.name||'MySpace Professional',email:p.email,role:p.role||'Interior Designer',city:p.city||p.location||'',location:p.city||p.location||'',price:Number(p.price||0),rating:Number(p.rating||0),reviews:Number(p.reviews||0),category:categoryMap[p.role]||'Interior Designers',tags:p.specialties||p.tags||[],image:p.image||'',bio:p.bio||'',services:Array.isArray(p.services)?p.services:[],availability:p.availability||'',portfolio:p.portfolio||[],deliveryModes:p.deliveryModes,professionalProfile:true});
  });
  const publishedReviews = id => id==null?[]:read('myspace_reviews',[]).filter(review=>review.status==='Published'&&String(review.providerId)===String(id));
  providers.forEach(provider=>{
    const reviews=publishedReviews(provider.id);
    if(!reviews.length)return;
    const previous=Number(provider.reviews)||0;
    provider.reviews=previous+reviews.length;
    provider.rating=(previous*(Number(provider.rating)||0)+reviews.reduce((sum,review)=>sum+Number(review.rating),0))/provider.reviews;
  });
  const workspacePages={
    shared:['desinger.html','profile.html','myprojects.html','project-detail.html','chat.html','setting.html','shop.html','service-details.html','provider-tools.html','subscription-account.html','subscription-checkout.html'],
    homeowner:['myhome.html','room.html','room-details.html','ai.html','find-furniture.html','budget.html','service-options.html','service-request.html','my-requests.html','post-furniture.html','request-reuse.html'],
    professional:['professional-dashboard.html','professional-profile.html']
  };
  window.MySpaceData = {
    workspacePages,
    signOut() {
      for(const key of ['myspace_current_user','loggedInUser','currentUser','mySpaceCurrentUser','user','loggedInEmail','myspace_selected_project'])localStorage.removeItem(key);
      sessionStorage.removeItem('myspace_tab_session');
      location.assign('login.html?switch=1');
    },
    signOutAdmin() {
      localStorage.removeItem('myspace_admin_session');
      location.assign('admin-login.html');
    },
    workspaceReturn(value,user) {
      if(!value || !/^[a-z-]+\.html(?:[?#]|$)/i.test(value))return '';
      const path=value.split(/[?#]/,1)[0].toLowerCase();
      return [...workspacePages.shared,...workspacePages[this.isProfessional(user)?'professional':'homeowner']].includes(path)?value:'';
    },
    publishedReviews,
    providers,
    read(key, fallback=[]) { return read(key, fallback); },
    write(key, value) { localStorage.setItem(key, JSON.stringify(value)); if(key==='myspace_notifications')window.dispatchEvent(new Event('myspace:notifications')); },
    currentUser() { return read('myspace_current_user', null) || read('loggedInUser', null) || {name:'Homeowner'}; },
    email() { return String(read('myspace_current_user',null)?.email||'').toLowerCase(); },
    isProfessional(user=read('myspace_current_user',null)) { return ['Interior Designer','Service Provider','Designer','Provider'].includes(user?.role); },
    allRooms() { return read('myspace_rooms',[]); },
    rooms() { const email=this.email(); return this.allRooms().filter(r=>r.ownerEmail===email); },
    saveAllRooms(rooms) { this.write('myspace_rooms',rooms); },
    saveRooms(rooms) {
      const email=this.email();if(!email)throw new Error('Sign in first.');
      const others=this.allRooms().filter(r=>r.ownerEmail!==email);
      this.saveAllRooms([...others,...rooms.map(r=>({...r,ownerEmail:email}))]);
    },
    scopedKey(key) { return key+':'+encodeURIComponent(this.email()); },
    notify(note) { const notes=this.read('myspace_notifications',[]);notes.unshift({id:'NT-'+crypto.randomUUID(),read:false,createdAt:new Date().toISOString(),...note});this.write('myspace_notifications',notes); },
    providerId() { const email=this.email();return this.read('myspace_professional_profiles',[]).find(p=>String(p.email).toLowerCase()===email)?.id||this.currentUser().providerId; },
    providerOwns(record) {
      const email = this.email();
      if (!email || !record || !this.isProfessional()) return false;
      const assigned = String(record.providerEmail || record.designerEmail || '').trim().toLowerCase();
      if (assigned) return assigned === email;
      const providerId = this.providerId();
      return Boolean(providerId && String(record.providerId || record.designerId) === String(providerId));
    },
    // Single source of truth for room status and overall progress (used by My Home, My Projects, Room Details).
    statusFor(progress) { const p = Number(progress) || 0; return p >= 100 ? 'Completed' : p >= 90 ? 'Near Complete' : p >= 25 ? 'In Progress' : p > 0 ? 'Planning' : 'Not Started'; },
    overallProgress(list) {
      const items = Array.isArray(list) ? list : this.rooms();
      if (!items.length) return 0;
      const weight = r => Math.max(0, Number(r.budget) || 0);
      const clamp = r => Math.max(0, Math.min(100, Number(r.progress) || 0));
      const totalBudget = items.reduce((s, r) => s + weight(r), 0);
      if (!totalBudget) return Math.round(items.reduce((s, r) => s + clamp(r), 0) / items.length);
      return Math.round(items.reduce((s, r) => s + clamp(r) * weight(r), 0) / totalBudget);
    },
    requests() { return read('myspace_service_requests', []); },
    allProjects() { return read('myspace_projects', []); },
    // A display name does not identify the account that owns a record.
    isMine(record) {
      const u = read('myspace_current_user', null);
      if (!u || !record) return false;
      const email = String(u.email || '').toLowerCase();
      return !!email && String(record.customerEmail || '').trim().toLowerCase() === email;
    },
    myRequests() { return this.requests().filter(r => this.isMine(r)); },
    myProjects() { return this.allProjects().filter(p => this.isMine(p)); }
  };
  // Legacy room records are assigned once, without making them visible to later accounts.
  const u=read('myspace_current_user',null);
  if(u?.email&&!window.MySpaceData.isProfessional(u)&&!localStorage.getItem('myspace_room_ownership_migrated')){
    window.MySpaceData.saveAllRooms(window.MySpaceData.allRooms().map(r=>r.ownerEmail?r:{...r,ownerEmail:String(u.email).toLowerCase()}));
    localStorage.setItem('myspace_room_ownership_migrated','true');
  }
})();

/* Add clearly identified sample records once for each signed-in account. */
(() => {
 const data=window.MySpaceData;
 const email=data.email();
 if(!email||location.protocol==='file:'||data.read('myspace_admin_session',null))return;
 const account=data.read('myspace_users',[]).find(user=>String(user.email).toLowerCase()===email);
 if(!account||account.status==='Suspended'||!window.MySpaceSubscriptions?.active(window.MySpaceSubscriptions.get(email)))return;
 const marker=data.scopedKey('myspace_account_samples_v5');
 if(data.read(marker,false))return;
 const prefix='sample-'+encodeURIComponent(email)+'-';
 const today=new Date().toISOString();
 const day=today.slice(0,10);
 const asset=name=>'experience/assets/'+name;
 const add=(key,samples)=>{
  const records=data.read(key,[]);
  const ids=new Set(records.map(row=>row.id));
  data.write(key,[...records,...samples.filter(row=>!ids.has(row.id))]);
 };
 const professional=data.isProfessional(account);
 const profile=data.read('myspace_professional_profiles',[]).find(row=>String(row.email).toLowerCase()===email);
 const demoAccounts = {
  'home@myspace.example':'Lina Haddad',
  'salma@myspace.example':'Salma Nasser',
  'studio@myspace.example':'Atelier Cedar',
  'review@myspace.example':'Rim Lighting'
 };
 const demo = Object.hasOwn(demoAccounts,email);
 const other = demo ? (email==='salma@myspace.example' || email==='review@myspace.example'
  ? 'home@myspace.example' : 'salma@myspace.example') : 'sample-homeowner@myspace.example';
 const demoProfessional = email==='salma@myspace.example' ? 'review@myspace.example' : 'studio@myspace.example';
 const provider=professional?{
  id:profile?.id,email,name:profile?.displayName||account.name
 }:(demo ? data.providers.find(row=>row.email===demoProfessional) ||
  {email:demoProfessional,name:demoAccounts[demoProfessional]} :
  data.providers.find(row=>row.email==='studio@myspace.example')||data.providers[0]);
 const customer=professional?(demoAccounts[other]||'Sample homeowner'):account.name;
 const customerEmail=professional?other:email;
 const ownRooms=professional?[]:data.rooms();
 const examples=[
  {id:prefix+'living',name:'Sample · Living room',type:'Living Room',image:asset('room-living-cover.jpg'),budget:950,spent:120,expenseTotal:120,progress:50,status:'In Progress'},
  {id:prefix+'kitchen',name:'Sample · Sage kitchen',type:'Kitchen',image:asset('fresh-sage-kitchen.jpg'),budget:1300,spent:0,progress:100,status:'Completed'},
  {id:prefix+'kids',name:'Sample · Kids’ room',type:'Kids Room',image:asset('fresh-kids-room.jpg'),budget:650,spent:0,progress:10,status:'Planning'}
 ];
 const requests=examples.map((room,index)=>({
  id:prefix+'request-'+index,customer,customerEmail,provider:provider.name,providerId:provider.id,providerEmail:provider.email,
  room:room.name,roomId:professional?undefined:room.id,service:'Sample · Lighting & layout',deliveryMode:'remote',
  description:'Sample request to review the layout and choose practical lighting.',date:day,budget:room.budget,createdAt:today,
  status:index===2?'Pending':'Accepted'
 }));
 const projects=requests.slice(0,2).map((request,index)=>({
  ...request,id:prefix+'project-'+index,requestId:request.id,name:request.room,designer:provider.name,designerId:provider.id,
  status:index?'Completed':'In Progress',progress:examples[index].progress,spent:professional?0:examples[index].spent,started:day
 }));
 try {
  if(!professional&&!ownRooms.length){
   add('myspace_rooms',examples.map((room,index)=>({...room,ownerEmail:email,
    details:{style:'Modern',colors:['Sage','Ivory'],currency:'JOD',width:4,length:5},
    acceptedProjectId:projects[index]?.id,pendingServiceRequestId:index===2?requests[index].id:'',
    designer:projects[index]?.designer,designerId:projects[index]?.designerId
   })));
   add('myspace_saved_designs',[{id:prefix+'design',roomId:examples[0].id,name:'Sample · Quiet living concept',style:'Modern',variant:0,
    savedAt:today,description:'Keep the window corner open for reading.',suggestions:[{title:'Reading corner',text:'Pair a lounge chair with a warm task lamp.'}]}]);
   add(data.scopedKey('myspace_expenses'),[{id:prefix+'expense',roomId:examples[0].id,room:examples[0].name,name:'Sample · Reading lamp',category:'Furniture',planned:140,actual:120,date:day}]);
  } else if(!professional){
   requests.forEach((request,index)=>{request.roomId=undefined;if(projects[index])projects[index].roomId=undefined;});
  }
  const closedRequests = ['Rejected', 'Cancelled'].map(status => ({
   ...requests[0],
   id: prefix + 'request-' + status.toLowerCase(),
   service: status === 'Rejected' ? 'Sample · Entryway consultation' : 'Sample · Lighting consultation',
   status,
   respondedAt: today
  }));
  add('myspace_service_requests',[...requests,...closedRequests]);
  add('myspace_projects',projects);
  const toolsKey = 'myspace_provider_tools_v1';
  const tools = data.read(toolsKey,{}) || {};
  const mergeSamples = (existing, samples) => {
   const rows = Array.isArray(existing) ? existing : [];
   const ids = new Set(rows.map(row => row.id));
   return [...rows,...samples.filter(row => !ids.has(row.id))];
  };
  const due = new Date(Date.now() + 14 * 86400000).toISOString().slice(0,10);
  const quotes = requests.map((request,index) => ({
   id:prefix+'quote-'+index,requestId:request.id,customerEmail,customer,
   providerEmail:provider.email,providerName:provider.name,
   title:'Sample · '+['Living room layout','Kitchen finishes','Children’s room lighting'][index],
   scope:'Sample quote for concept development and a furniture or materials shortlist.',
   amountFils:[180000,240000,95000][index],currency:'JOD',validUntil:due,
   status:['accepted','declined','sent'][index],createdAt:today
  }));
  const milestones = projects.map((project,index) => ({
   id:prefix+'milestone-'+index,projectId:project.id,providerEmail:provider.email,
   customerEmail,title:index?'Sample · Final design delivery':'Sample · First layout review',
   dueDate:due,completed:!!index,completedAt:index?today:null,createdAt:today
  }));
  data.write(toolsKey,{...tools,quotes:mergeSamples(tools.quotes,quotes),
   milestones:mergeSamples(tools.milestones,milestones)});
  if(!professional||provider.id||demo){
   add('myspace_messages',[{id:prefix+'message',providerId:provider.id,providerEmail:provider.email,customerEmail,
    senderEmail:professional?customerEmail:provider.email||'studio@myspace.example',
    text:'Sample message · Can we include a warm reading light by the window?',createdAt:today}]);
  }
  if(!professional){
   const listingId=prefix+'listing';
   add('mySpaceFurniturePosts',[{id:listingId,ownerEmail:email,owner:account.name,mode:'Exchange',title:'Sample · Lounge chair',
    category:'Chair',condition:'Good',city:account.location||'Amman',contact:email,price:0,
    description:'Sample listing for practicing an exchange.',status:'Pending',createdAt:today}]);
   add('mySpaceFurnitureRequests',[{id:prefix+'exchange',listingId,ownerEmail:email,customerEmail:other,
    item:{name:'Sample · Lounge chair'},mode:'Exchange',message:'Sample request · I can offer a small rug.',status:'Pending',createdAt:today}]);
  }
  add('myspace_complaints',[
   {id:prefix+'support-open',customer:account.name,email,
    issue:'Sample · How can I share a saved room plan?',createdAt:today,status:'Open'},
   {id:prefix+'support-resolved',customer:account.name,email,
    issue:'Sample · Update the contact preference on my account',createdAt:today,status:'Resolved'}
  ]);
  add('myspace_reviews',[{
   id:prefix+'review-hidden',projectId:projects[1].id,requestId:requests[1].id,
   customer,customerEmail,provider:provider.name,providerId:provider.id,
   providerEmail:provider.email,rating:5,
   review:'Sample · The layout kept the walkway clear and the lighting notes were easy to follow.',
   status:'Hidden',createdAt:today
  }]);
  add('myspace_notifications',[{id:prefix+'notice',recipientEmail:email,recipientRole:professional?'professional':'homeowners',
   title:'Sample records ready',message:'Use the sample projects and requests to explore MySpace.',read:false,createdAt:today}]);
  data.write(marker,true);
 } catch {
  // Leave the marker unset so a later page can retry without duplicating records.
 }
})();

/* Keep generated image binaries separate from the saved-design metadata. */
window.MySpaceDesignImages = {
  access(id, image) {
    const key = JSON.stringify([window.MySpaceData.email(), id]);
    return new Promise((resolve, reject) => {
      const open = indexedDB.open('MySpaceGeneratedDesigns', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('images');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        const transaction = db.transaction('images', image ? 'readwrite' : 'readonly');
        const store = transaction.objectStore('images');
        const request = image ? store.put(image, key) : store.get(key);
        transaction.oncomplete = () => { db.close(); resolve(request.result); };
        transaction.onabort = () => { db.close(); reject(transaction.error); };
      };
    });
  }
};
