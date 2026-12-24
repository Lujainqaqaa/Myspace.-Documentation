const $=s=>document.querySelector(s);
const main=$('#main'), dialog=$('#dialog');
const read=(storage,key,fallback)=>{try{return JSON.parse(storage.getItem(key))??fallback}catch{return fallback}};
const db=read(localStorage,'myspace.v1',{users:[],rooms:[],designs:[],profiles:[],requests:[],items:[],exchanges:[],updates:[],mail:[],support:[],expenses:[]});
let userId=read(sessionStorage,'myspace.user',read(localStorage,'myspace.user',null));
let admin=read(sessionStorage,'myspace.admin','');
let pending=read(sessionStorage,'myspace.pending','');
let previews=read(sessionStorage,'myspace.previews',{});
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc=encodeURIComponent;
const me=()=>Workspace.user();
const active=u=>u&&u.until>Date.now();
const mine=key=>db[key].filter(x=>x.owner===userId);
const jod=value=>Number(value||0).toLocaleString('en-JO',{maximumFractionDigits:3})+' JOD';
const dateToday=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
const image=(key,lazy=true)=>'<img src="experience/assets/'+key+'.jpg" alt="'+esc(alt[key]||'Illustrative interior photograph')+'" '+(lazy?'loading="lazy"':'')+'>';
const link=(label,route,cls='btn')=>'<a class="'+cls+'" href="'+esc(Workspace.href(route))+'">'+esc(label)+'</a>';
const action=(label,route,cls='btn')=>'<button type="button" class="'+cls+'" data-action="'+esc(route)+'">'+esc(label)+'</button>';
const row=(...items)=>'<div class="row">'+items.join('')+'</div>';
const card=(title,copy,key='',buttons='',tag='',media='')=>'<article class="card">'+(media||(key?image(key):''))+'<div class="card-copy">'+(tag?'<span class="tag">'+esc(tag)+'</span>':'')+'<h3>'+esc(title)+'</h3><p>'+esc(copy)+'</p>'+buttons+'</div></article>';
const grid=(items,cls='')=>'<div class="grid '+cls+'">'+items.join('')+'</div>';
const heading=(label,title,copy='',extra='')=>'<div class="section-head"><div>'+(label?'<div class="eyebrow">'+esc(label)+'</div>':'')+'<h2>'+esc(title)+'</h2>'+(copy?'<p>'+esc(copy)+'</p>':'')+'</div>'+extra+'</div>';
const section=(id,body,cls='')=>'<section id="section-'+id+'" class="section '+cls+'"><div class="wrap">'+body+'</div></section>';
const page=(label,title,body,copy='')=>'<div class="section page"><div class="wrap">'+heading(label,title,copy)+body+'</div></div>';
const item=(title,body)=>'<article class="item"><h3>'+esc(title)+'</h3>'+body+'</article>';
const notice=message=>'<p class="notice">'+esc(message)+'</p>';
let timer;
function toast(message){$('#toast').textContent=message;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',4700)}
function commit(update,message='Saved.'){
 const before=JSON.stringify(db);
 try{update();localStorage.setItem('myspace.v1',JSON.stringify(db));if(message)toast(message);return true}
 catch{Object.assign(db,JSON.parse(before));toast('Storage is unavailable or full. Your changes were not saved.');return false}
}
function go(route){if(location.hash==='#'+route)render();else location.hash=route}
function guard(route,plan=true){
 if(me()&&(!plan||active(me())))return true;
 pending=route;sessionStorage.setItem('myspace.pending',JSON.stringify(route));go(me()?'plans':'register');return false;
}
function onward(route){const target=pending||route;pending='';sessionStorage.removeItem('myspace.pending');go(target)}
const field=(label,name,type='text',value='',extra='')=>'<label>'+esc(label)+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
const select=(label,name,options,value='')=>'<label>'+esc(label)+'<select name="'+name+'">'+options.map(o=>'<option'+(o===value?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select></label>';
const area=(label,name,value='')=>'<label>'+esc(label)+'<textarea name="'+name+'">'+esc(value)+'</textarea></label>';
const form=(id,body,label)=>'<form class="fields" data-form="'+esc(id)+'">'+body+'<div><button>'+esc(label)+'</button></div></form>';
const open=(title,body)=>{dialog.innerHTML='<div class="dialog-head"><h3 id="dialog-title">'+esc(title)+'</h3>'+action('Close','close','outline')+'</div>'+body;if(!dialog.open)dialog.showModal()};
const close=()=>{if(dialog.open)dialog.close()};
const homeNavigation = [
 ['How It Works','steps'],
 ['Room Collections','rooms'],
 ['AI Design','ai'],
 ['Find Furniture','furniture'],
 ['Meet the Designers','designers'],
 ['Reuse Furniture','reuse']
];
const destinations=[...homeNavigation.map(([label,id])=>[label,'home/'+id]),['About MySpace','about']];
const footerMapLocation = "Amman, Jordan";
const footerContact = {
 instagram: '', // Instagram username, without @
 whatsapp: '', // International number, including the country code
 phone: '' // International number, including the country code
};
function footerContactLinks(){
 const channels = [
  ['Instagram',footerContact.instagram && 'https://www.instagram.com/'+encodeURIComponent(footerContact.instagram)+'/', '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>'],
  ['WhatsApp',footerContact.whatsapp && 'https://wa.me/'+footerContact.whatsapp.replace(/\D/g,''), '<path d="M4 19l1-4a8 8 0 1 1 4 4z"/><path d="M9 8c0 4 2 6 6 7l1-2-2-1-1 1-3-3 1-1-1-2z"/>'],
  ['Phone',footerContact.phone && 'tel:+'+footerContact.phone.replace(/\D/g,''), '<path d="M7 3H4a1 1 0 0 0-1 1c0 9 8 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a14 14 0 0 1-7-7l2-2z"/>']
 ];
 return channels.map(([label,url,icon])=>{
  const accessibleLabel=url?label:label+' contact via support';
  return '<a class="site-footer-contact-link" href="'+esc(url||'#support')+'" aria-label="'+esc(accessibleLabel)+'">'+
   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icon+'</svg><span>'+label+'</span></a>';
 }).join('');
}
function footerLayout(){
 const mapQuery=encodeURIComponent(footerMapLocation);
 return '<div class="footer site-footer"><div class="wrap site-footer-layout">'+
  '<div class="site-footer-brand"><a class="brand" href="#home"><span class="mark" aria-hidden="true">◇</span> MySpace<span class="brand-dot">.</span></a>'+
  '<p>Room planning, furniture discovery and local design services in one place.</p></div>'+
  '<nav class="site-footer-nav" aria-label="Footer navigation"><h2>Explore MySpace</h2>'+
  destinations.map(([label,path])=>link(label,path,'')).join('')+
  link(Workspace.admin()?'Admin Console':'Admin Sign In','admin','')+'</nav>'+
  '<section class="site-footer-contact" aria-labelledby="footer-contact-title"><h2 id="footer-contact-title">Contact Me</h2><div class="site-footer-contact-links">'+footerContactLinks()+'</div></section>'+
  '<section class="site-footer-map" aria-label="Location"><iframe title="Google Maps · '+esc(footerMapLocation)+'" src="https://www.google.com/maps?q='+mapQuery+'&amp;output=embed" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>'+
  '</section></div></div>';
}
function removeRetiredLinks(activeRoute){
 const retiredGuides=new Set(Object.keys(topics).map(id=>'#'+id));
 const formerRoutes = Object.values(menuGroups).flat().map(([,route])=>route);
 const hrefs = new Set(formerRoutes.map(route=>Workspace.href(route)));
 const hashes = new Set(formerRoutes.filter(route=>!route.includes('/')).map(route=>'#'+route));
 main.querySelectorAll('a[href]').forEach(anchor=>{
  const href = anchor.getAttribute('href');
  if(activeRoute==='home' && anchor.closest('.studio-hero,#section-materials,#section-designers'))return;
  const route=href.split('/')[0];
  const formerMenuLink=['home','about'].includes(activeRoute)&&(hrefs.has(href)||hashes.has(route));
  const collectionButton=href==='#rooms'&&anchor.closest('#section-rooms .rooms-heading-action');
  if((formerMenuLink&&!collectionButton)||retiredGuides.has(route)){
   const parent = anchor.parentElement;
   anchor.remove();
   if(parent.matches('.row,.rooms-heading-action') && !parent.childElementCount && !parent.textContent.trim())parent.remove();
  }
 });
}
function nav(route){
 const u=me();

 const navigation=$('#nav');
 navigation.innerHTML=destinations.map(([label,path])=>link(label,path,'')).join('');
 const current=destinations.findIndex(([,path])=>path===route);
 if(current>=0)navigation.children[current].setAttribute('aria-current',route==='about'?'page':'location');
 $('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');
 $('#account').innerHTML=u?link(u.role==='Homeowner'?'My Home':'Dashboard','account','')+action('Log Out','logout','outline') :link('Log In','login','')+link('Admin','admin','')+link('Create Account','register','');
 const footer=$('#footer');
 if(!footer.firstElementChild)footer.innerHTML=footerLayout();
}
const roomCard=r=>card(r[1],r[3],r[2],row(link('Explore Room','room/'+enc(r[0]),'textlink')));
const designCards=()=>grid(styles.map(([title,key,copy])=>card(title,copy,key)));
const formats=()=>grid(serviceFormats.map((f,i)=>card(f,['Share photos and dimensions and receive recommendations remotely.','Request a visit and coordinate a time with your professional.','Agree the design scope and what you would like your professional to oversee.'][i])));
function faq(items=faqs,featured=false){
 return '<div class="faq">'+items.map(([question,answer],index)=>{
  const options=featured?' name="homepage-faq"'+(index===0?' open':''):'';
  return '<details'+options+'><summary>'+esc(question)+'</summary><p>'+esc(answer)+'</p></details>';
 }).join('')+'</div>';
}
const palette=()=>'<div aria-label="Illustrative palette"><span class="swatch" title="Warm ivory" style="background:#e9dac5"></span><span class="swatch" title="Pale olive" style="background:#86896d"></span><span class="swatch" title="Soft clay" style="background:#b9846e"></span><span class="swatch" title="Walnut" style="background:#594233"></span></div>';
const publicPros=()=>Workspace.spotlight();
const proCard=p=>card(p.name,p.category+' · '+p.city+(p.price?' · From '+jod(p.price):''),p.image||'',row(link('View Portfolio','professional/'+p.id,'textlink')),pros.includes(p)?'Demo Profile':'');
function designerSpotlightCards(){
 const designers=publicPros().slice(0,3);
 return grid(designers.length ? designers.map(spotlightCard) :
  pros.map((pro,index)=>spotlightCard(pro,index,true)));
}
function spotlightCard(p,index,isExample=false){
 const portrait='experience/assets/spotlight-profile-'+(index+1)+'.jpg';
 return '<article class="card designer-spotlight-card">'+image(p.image)+
  '<div class="card-copy"><div class="designer-spotlight-identity"><img class="designer-spotlight-portrait" src="'+portrait+'" alt="" loading="lazy">'+
  '<h3>'+esc(p.name)+'</h3></div>'+
  (isExample?'<p>'+esc(p.category)+'</p>':row(link('View Portfolio','professional/'+p.id,'textlink')))+ '</div></article>';
}
const imageAlt = {
 'style-modern-powder-blue':'Modern living room with a pale blue sofa',
 'style-classic-dusty-rose':'Classic living room with dusty rose upholstery and wall mouldings',
 'style-modern-classic-sage':'Sage-panelled living room with contemporary seating',
 'indoor-furniture-walnut':'A contemporary living room with timber shelving, a cream sofa, a rust-coloured chair and sculptural coffee tables',
 'hero-v2':'Amber lighting over a sculptural sofa in a walnut living room',
 'curated-living':'Sculptural sofa and dark coffee table in a warm living room',
 'chair-v2':'Rounded oatmeal bouclé lounge chair on a dark timber floor',
 'dining-v2':'Walnut dining table below a brass pendant',
 'office-v2':'Walnut home office with a backlit bookcase',
 'detail-v2':'Detail of walnut and bouclé upholstery',
 'villa-amber':'Double-height villa with a chandelier above the lounge',
 'lighting-amber':'Kitchen with brass pendants and under-cabinet lighting',
 'bedroom-layered-lighting':'Bedroom with an opal ceiling light, bedside reading sconces and a soft glow behind the headboard',
 'sage-wall-paint':'Sunlit sage and off-white walls with olive, ivory and clay paint sample boards',
 'table-amber':'Olive branches, ceramics, linen and a candle on travertine',
 'ai-design-beige-desk':'Beige drafting table with floor plans and a lamp casting warm yellow light',
 'plans-amber':'Paper floor plan and material samples on a design studio desk',
 'classic-amber':'Classic wall panelling with a clean-lined linen sofa',
 'plants-amber':'Indoor fig tree next to an arched window',
 'decor-amber':'Handcrafted ceramics, glass candle and textile on a console',
 'nursery-amber':'Walnut crib and soft olive walls in a nursery',
 'bath-amber':'Limestone vanity and amber wall lights',
 'kitchen-amber':'Curved natural stone island under pendant lighting',
 'terrace-amber':'Stone terrace with olive planters and hillside view',
 walnut:'Close-up of dark walnut grain',boucle:'Oat-coloured looped upholstery',
 limestone:'Veined natural limestone',bronze:'Amber reflection on brushed bronze',leather:'Cognac leather with a stitched seam'
};
Object.assign(alt,imageAlt);
const roomAssets={Kitchen:'fresh-sage-kitchen',Nursery:'nursery-amber',Bathroom:'bath-amber',Entryway:'room-balcony','Dining Room':'room-dining-cover','Home Office':'room-office-cover','Living Room':'room-living-cover','Bedroom':'room-bedroom-cover','Guest Room':'room-guest'};
rooms.forEach(r=>{r[2]=roomAssets[r[0]]||r[2]});
const topicAssets={lighting:'guide-lighting',paint:'guide-paint',decor:'guide-decor',table:'fresh-floral-centrepiece',plants:'guide-plants'};
const editorialAssets={lighting:'preview-lighting-layered',paint:'preview-wall-paint-palette','indoor-furniture':'indoor-furniture-walnut',plants:'plants-amber'};
Object.entries(topicAssets).forEach(([key,value])=>topics[key][2]=value);
styles[1][1]='style-classic-dusty-rose';
styles[2][1]='style-modern-classic-sage';
styles[0][1]='style-modern-powder-blue';
const roomNotes={
 'Living Room':['Map the route from the door before placing accent seating.','Repeat one timber tone across the coffee table and shelving.','Start with one rug large enough to sit under the front legs of the sofa.'],
 Kitchen:['Mark appliance doors and drawer clearances before planning the island.','Separate island pendants from worktop lighting.','Take cabinet samples into daylight to check the undertones.'],
 Nursery:['Keep everyday storage within reach of the changing area.','Use a dimmable secondary light for the night routine.','Check the paint next to the crib and curtains in morning light.'],
 Bedroom:['Leave access to the wardrobe and both sides of the bed where space allows.','Pair a standing mirror with a soft side light.','Choose textiles before deciding the final wall colour.'],
 'Dining Room':['Allow room to pull chairs out and pass behind them.','Hang a light that illuminates the table without blocking the view.','Use a low centrepiece when people will be seated.'],
 'Home Office':['Turn the desk across the window to reduce screen glare.','Reserve a charging point near the work surface.','Combine closed storage with one shelf for items you use often.']
};
function roomChecklist(name){
 const notes=roomNotes[name]||['Measure the route to doors, windows and storage.','Choose a material palette that works in natural light.','Check that task lighting reaches the areas you use most.'];
 return '<div class="guide-checklist"><div class="eyebrow">Room planning checklist</div><ol>'+notes.map(note=>'<li>'+esc(note)+'</li>').join('')+'</ol></div>';
}
function editorialTopics(){
 const entries=Object.entries(topics).filter(([id])=>!['table','decor'].includes(id));
 return '<div class="editorial-guide">'+entries.map(([id,t],index)=>section(id,'<article class="editorial-feature '+(index%2?'is-reversed':'')+'"><div class="editorial-photo">'+image(editorialAssets[id])+'</div><div class="editorial-copy">'+heading(t[0],t[1],t[3][0][1])+'<ul class="topic-details">'+t[3].map(([title])=>'<li>'+esc(title)+'</li>').join('')+'</ul>'+'</div></article>','editorial-section')).join('')+'</div>';
}

Object.assign(alt,{'styling-table-colour':'Cobalt ceramics, tangerine flowers and a coral tablecloth','styling-walls-colour':'Lilac bedroom wall beside a yellow lamp and blue headboard','styling-plants-colour':'Lush greenery, mint planters and a blue chair with a fuchsia cushion'});
const stylingStories=[
 ['Colourful rooms for children','kids-sage','Build around sleep, play and reading. Try sage joinery, a coral detail and a navy rug.','Kids’ Room Ideas','room/Kids%E2%80%99%20Room'],
 ['Interiors with a view','view-amman','Frame the skyline with low seating, olive planters and touches of dusty blue.','Explore the Views','views'],
 ['Candlelight & styling','fresh-taper-candles','Pair ivory tapers with dusty-rose and sage holders for a soft evening glow.','Explore Candle Styling','candles'],
 ['Table compositions','styling-table-colour','Balance a low vase with a tray or a small stack of books. Leave space to put down a cup.','Explore Table Styling','table'],
 ['Walls in warm light','styling-walls-colour','See a warm clay wall in daylight and under evening light, then compare it with olive and ivory.','Explore Paint & Colour','paint'],
 ['A corner for greenery','styling-plants-colour','Use the window light and choose a pot that leaves enough room to walk around it.' ,'Explore Indoor Plants','plants'],
 ['A sage kitchen','fresh-sage-kitchen','Try a soft green cabinet finish with creamy stone and opal lighting.','Explore Kitchen Ideas','room/Kitchen'],
 ['Flowers for the table','fresh-floral-centrepiece','Keep stems low and repeat a colour from your table linen.','Explore Floral Styling','table'],
 ['An afternoon on the balcony','makeover-balcony','Leave room around the coffee table and choose one small spot for shade.','Explore Outdoor Views','views'],
 ['Layered lighting','tour-kitchen','Pair general ceiling light with a warmer lamp close to where you sit.','Explore Lighting','lighting']
];
let stylingTimer;
function moveStylingCards(){
 const rail=$('#styling-rail'),cards=rail?.querySelectorAll('article');
 if(!cards||cards.length<2)return;
 const step=cards[1].offsetLeft-cards[0].offsetLeft;
 const end=rail.scrollWidth-rail.clientWidth;
 if(end<2)return;
 const edge=rail.scrollLeft>=end-4;
 rail.scrollTo({left:edge?0:rail.scrollLeft+step,behavior:edge?'instant':'auto'});
}
function setStylingMotion(play){
 clearInterval(stylingTimer);
 stylingTimer=null;
 const rail=$('#styling-rail');
 if(!rail)return;
 if(play)stylingTimer=setInterval(()=>{
  if(!document.hidden&&!rail.matches(':hover')&&!rail.matches(':focus-within')&&rail.getBoundingClientRect().bottom>0&&rail.getBoundingClientRect().top<innerHeight)moveStylingCards();
 },3600);
}
function stylingEdit(){
 return section('styling-edit',heading('The styling edit','Let a little colour in.','A coral cushion in a reading nook, a glimpse of the city, and candlelight as the evening settles in.')+
 '<div id="styling-rail" class="styling-grid story-rail" role="region" aria-label="Styling ideas, scroll horizontally" tabindex="0">'+stylingStories.map(([title,key,copy,label,route])=>card(title,copy,key,row(link(label,route,'textlink')))).join('')+'</div>','styling-section');
}
function kidsIdeas(){
 return grid([
 card('Sage & coral','Use closed sage storage for toys, a coral cushion for contrast and a navy rug to mark the reading area.','kids-sage',paletteFor([['Sage','#89937d'],['Coral','#c97b67'],['Navy','#293947']])),
 card('Dusty blue & rust','Pair blue panelling with birch shelves and a rust throw. Keep a clear patch of floor for play.','kids-blue',paletteFor([['Dusty blue','#7e9ba9'],['Rust','#b86c43'],['Birch','#d6b895']])),
 card('Soft olive nursery','Keep frequently used items at a convenient height, and use gentle light for nighttime routines.','nursery-style-detail',row(link('Explore Nurseries','room/Nursery','textlink')))
 ],'styling-grid');
}
function paletteFor(samples){
 return '<div class="inline-palette">'+samples.map(([name,color])=>'<span><span class="swatch" style="background:'+color+'" aria-hidden="true"></span>'+esc(name)+'</span>').join('')+'</div>';
}
function candleView(){
 return page('Candlelight & Styling','Set the mood with candlelight.','<div class="split editorial"><div class="editorial-photo">'+image('candles-colour')+'</div><div><p>Start with two heights of brass holders, then repeat a colour from the flowers or linens. For an evening look, pair ivory and burgundy tapers with blue glass.</p>'+paletteFor([['Burgundy','#70293b'],['Sage','#747d65'],['Glass blue','#497288']])+row(link('Explore Table Styling','table','btn outline'),link('Browse Lighting','lighting','textlink'))+'</div></div>'+
 grid([card('Dining table','Keep the centre arrangement low and leave space between settings. Choose unscented candles so they don’t compete with the meal.'),card('Coffee table','Anchor one holder on a stone tray. Leave space for drinks and keep the volume low enough for easy conversation.'),card('Entryway console','Set a holder near a mirror to reflect warm light. Try flameless candles when the console is near curtains or in a busy passage.')]));
}
function viewsPage(){
 return page('Interiors with a view','Give the view room to breathe.',grid([
 card('Amman skyline','Keep seating below the window line and frame the skyline with planters at the edges.','view-amman'),
 card('Terrace planting','Group two or three planters near a corner. Leave the walking path open and repeat the indoor palette in the outdoor textiles.','views-terrace'),
 card('From inside','Angle one chair toward the window and place a second across from it to keep the room useful for conversation.','views-window')
 ],'styling-grid')+row(link('Tour the Villa','villa'),link('Explore Indoor Plants','plants','btn outline')));
}
Object.assign(alt,{'kids-sage':'Sage and coral children’s room with a navy rug','kids-blue':'Dusty blue child’s room with a rust throw and birch shelves','view-amman':'Amman skyline seen from a terrace with plum flowers and blue cushions','candles-colour':'Burgundy and ivory candles in brass holders with flowers and blue glass'});
rooms.find(r=>r[0]==='Kids’ Room')[2]='fresh-kids-room';
roomNotes['Kids’ Room']=['Divide the room into sleep, play and reading zones.','Put frequently used toys in low storage and keep a clear path from the door.','Use a warm wall or reading light and a stronger general light for play.'];

const materialStudies=[
 ['Walnut','walnut','Deep grain adds movement to large pieces. Pair it with a muted fabric to let the grain stand out.'],
 ['Bouclé','boucle','Looped upholstery catches warm light and softens the silhouette of a chair or sofa.'],
 ['Limestone','limestone','Subtle veining brings texture to tables and surfaces. A honed finish gives a softer reflection.'],
 ['Brushed bronze','bronze','A directional brushed finish works well on fittings and lamps with a warm light source.'],
 ['Leather','leather','Cognac leather adds depth to an otherwise neutral room and develops its own patina over time.']
];
const featureStudies=[
 ['The Cove Lounge Chair','chair-v2','Looking for a curved lounge chair? Compare similar seats by upholstery and size to find one that fits your room.', 'Seating','Sofa'],
 ['The Alder Dining Table','dining-v2','Compare round dining tables by finish and dimensions, and leave enough room to move around the chairs.', 'Dining Room','Dining Room'],
 ['The Studio Workspace','office-v2','Look for a desk and storage that fit your available wall space and keep the work surface clear.', 'Home Office','Home Office'],
 ['Walnut & Bouclé','detail-v2','Use these finishes as a reference when comparing furniture for your room.', 'Material Library','materials']
];
let featureIndex=0;
function featureContent(index){
 const [title,key,desc,context,destination]=featureStudies[index];
 const target=index===0?'furniture/Sofa':index===3?'materials':'room/'+enc(destination);
 return '<div class="feature-visual">'+image(key,false)+'</div><div class="feature-copy"><div class="eyebrow">Find Furniture</div><h2>'+esc(title)+'</h2><p>'+esc(desc)+' In AI Design, choose Find Furniture from a room recommendation.</p>'+row(link(index===0?'Explore Similar Seating':index===3?'Explore Materials':'Explore '+context,target,'btn outline'))+'</div>';
}
const sampleFeedback=[
 ['A clearer room plan','Comparing two layouts helped me decide to keep the original sofa and change the rug.','Room Planning'],
 ['A different evening mood','I could see where a floor lamp and a small accent light would work together.','Lighting & Décor'],
 ['An easier way to pass it on','The exchange guide made it easy to understand what to include in my listing.','Furniture Reuse'],
 ['A colour worth trying','The olive shade looked different on each piece, which helped me narrow down my options.','Furniture Colour Studio']
];
let feedbackTimer=0;
let feedbackPlaying=false;
function feedbackPage(){
 const items=sampleFeedback.map(([name,copy,category])=>'<article class="feedback-card"><div class="eyebrow">'+esc(category)+'</div><h3>'+esc(name)+'</h3><p>'+esc(copy)+'</p><small>Sample feedback</small></article>').join('');
 return '<section class="feedback-hero"><div class="wrap"><div class="section-head"><div><div class="eyebrow">MySpace Feedback</div><h1>Tell us what felt right.</h1><p>What made planning easier? What would you change about the experience?</p></div></div>'+
 '<div class="row feedback-controls" aria-label="Feedback cards controls">'+action('Previous Card','feedback-prev','outline')+action('Next Card','feedback-next','outline')+action('Pause Motion','feedback-toggle','outline')+'</div>'+
 '<div class="feedback-track" id="feedback-track" dir="rtl" role="region" aria-label="Sample feedback cards, scroll right to left" tabindex="0">'+items+'</div></div></section>'+
 section('feedback-form',heading('Send feedback','Share your experience.','Your feedback is saved locally in this demo.')+form('feedback',select('What did you use?','area',['Room Planning','Furniture Colour Studio','Furniture Reuse','Design Services','Browsing Inspiration','Something Else'])+
 select('Rate the experience','rating',['5 · Excellent','4 · Good','3 · Fair','2 · Needs improvement','1 · Difficult to use'])+field('Name (optional)','name','text',me()?.name,'maxlength="80"')+area('What worked, or what could improve?','text'),'Send Feedback'));
}
function setFeedbackPlay(play){
 const rail=$('#feedback-track');
 clearInterval(feedbackTimer);
 feedbackPlaying=!!play&&!!rail;
 const button=$('[data-action="feedback-toggle"]');
 if(button)button.textContent=feedbackPlaying?'Pause Motion':'Play Motion';
 if(feedbackPlaying)feedbackTimer=setInterval(()=>{
  if(document.hidden||rail.matches(':hover')||rail.contains(document.activeElement))return;
  const end=Math.abs(rail.scrollLeft)+rail.clientWidth>=rail.scrollWidth-8;
  rail.scrollTo({left:end?0:rail.scrollLeft-rail.querySelector('article').offsetWidth-16});
 },4600);
}

function studioOpening(){
 const collection=[
  ['Living','collection-living','Room to unwind.'],
  ['Dining','collection-dining','A place to gather.'],
  ['Bedroom','bedroom','A quieter retreat.'],
  ['Workspace','collection-workspace','Space for focus.']
 ];
 const materials=materialStudies.map(([name,key])=>'<a class="material-tile" href="#materials/'+key+'">'+image(key)+'<span>'+esc(name)+'</span></a>').join('');
 return '<section class="hero studio-hero"><div class="wrap"><div class="eyebrow">The MySpace Room Collection</div><h1>Design the way<br>you live.</h1>'+row(link('Browse Furniture','furniture'),link('Start Planning','start','btn outline'))+'</div></section>'+ 
 section('steps',heading('How MySpace works','From room ideas to a plan you can use.')+steps()+row(link('Start Planning','start')),'tint')+
 section('furniture',heading('Find furniture','Find furniture that fits your plan.','Compare styles and check the retailer’s current dimensions and price.')+productGrid(products.slice(0,3)))+
 section('rooms','<div class="studio-heading"><div class="eyebrow">Room collections</div><h2>Designed for<br> modern living.</h2><div class="rooms-heading-action">'+link('View All Spaces','rooms','textlink')+'</div></div><div class="studio-collection"><div class="room-tiles" role="region" aria-label="Room collections" tabindex="0">'+collection.map(([label,key,desc])=>'<article class="room-tile">'+image(key)+'<span class="room-tile-copy"><strong>'+label+'</strong><small>'+desc+'</small></span></article>').join('')+'</div></div>','studio-rooms')+
 '<section class="feature-band" id="section-featured"><div class="wrap feature-inner"><div id="featured-study" aria-live="polite">'+featureContent(featureIndex)+'</div><div class="feature-controls" aria-label="Furniture studies">'+action('Previous','feature-prev','outline')+action('Next','feature-next','outline')+'</div></div></section>'+
 '<section class="materials-band" id="section-materials"><div class="wrap"><div><h2>Materials matter.</h2><p>Texture, colour and light.</p>'+row(link('Explore Materials','materials','btn outline'))+'</div><div class="material-tiles" role="region" aria-label="Material samples" tabindex="0">'+materials+'</div></div></section>';
}
function materialPage(key){
 const m=materialStudies.find(x=>x[1]===key);
 if(m)return page('Material Library',m[0],'<div class="split editorial">'+image(m[1])+'<div><p>'+esc(m[2])+'</p>'+row(link('All Materials','materials','btn outline'),link('Explore Furniture','furniture'))+'</div></div>');
 return page('Material Library','Materials matter.',grid(materialStudies.map(([name,k,copy])=>card(name,copy,k,row(link('View Material','materials/'+k,'textlink'))))),'Five textures for a room with depth.');
}

const cataloguePieces=[
 {id:'lune-chair',name:'Lune Lounge Chair',finish:'Ivory wool',material:'Looped wool · carved oak',sourceGrey:.75},
 {id:'sable-sideboard',name:'Sable Sideboard',finish:'Smoked oak',material:'Fluted timber · soft-close doors',sourceGrey:.23},
 {id:'form-sofa',name:'Form Modular Sofa',finish:'Slate linen',material:'Woven linen · modular seat',sourceGrey:.52}
];
const catalogueColours=[
 ['Pearl','#e6dfd3'],['Mushroom','#ada197'],['Eucalyptus','#889c90'],['Powder Blue','#8ba5b5'],
 ['Soft Mauve','#aa94a9'],['Rose Clay','#bc9388'],['Muted Teal','#6f9292'],['Honey Oat','#c4aa7d']
];
let colourStudio={piece:0,colour:null,shade:0,showOriginal:false};
const productPath=piece=>'experience/assets/'+piece.id+'.png';
function studioColour(){
 if(colourStudio.colour===null)return null;
 const [,hex]=catalogueColours[colourStudio.colour];
 const channels=hex.slice(1).match(/../g).map(value=>parseInt(value,16));
 const shade=colourStudio.shade/100;
 return channels.map(channel=>Math.round(shade>=0?channel+(255-channel)*shade:channel*(1+shade)));
}
function colourMatrix(piece,rgb){
 if(!rgb)return '1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0';
 const slope=.59;
 return rgb.map(channel=>[.2126*slope,.7152*slope,.0722*slope,0,channel/255-piece.sourceGrey*slope].join(' ')).concat('0 0 0 1 0').join(' ');
}
function colourPanel(){
 const piece=cataloguePieces[colourStudio.piece];
 const rgb=studioColour();
 const hex=rgb?'#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase():'';
 const colourName=rgb?catalogueColours[colourStudio.colour][0]:piece.finish;
 const shade=colourStudio.shade;
 return '<div class="colour-studio-preview">'+
 '<svg class="tone-filter" aria-hidden="true" focusable="false"><defs><filter id="product-tint" color-interpolation-filters="sRGB"><feColorMatrix id="product-matrix" type="matrix" values="'+colourMatrix(piece,rgb)+'"/></filter></defs></svg>'+
 '<img class="tinted-product'+(colourStudio.showOriginal?' show-original':'')+'" src="'+productPath(piece)+'" alt="'+esc(piece.name)+'">'+
 '<p class="colour-readout" aria-live="polite"><span id="colour-readout">'+esc(colourStudio.showOriginal?'Original finish · '+piece.finish:colourName+(hex?' · '+hex:''))+'</span></p></div>'+
 '<div class="colour-studio-controls"><div class="eyebrow">Finish preview</div><h3>'+esc(piece.name)+'</h3><p class="piece-material">'+esc(piece.material)+'</p><p>Choose a colour, then adjust how light or deep it looks.</p>'+
 '<div class="finish-colours" role="group" aria-label="Available colours">'+catalogueColours.map(([label,value],index)=>'<button class="finish-swatch outline" type="button" data-action="finish-colour/'+index+'" aria-pressed="'+(index===colourStudio.colour)+'"><span style="background:'+value+'" aria-hidden="true"></span>'+esc(label)+'</button>').join('')+'</div>'+
 '<label class="shade-control">Shade <strong id="shade-readout">'+shade+'%</strong><input id="finish-shade" type="range" min="-65" max="75" value="'+shade+'" '+(rgb?'':'disabled')+'><span><span>Darker</span><span>Lighter</span></span></label>'+
 row(...(rgb?[action(colourStudio.showOriginal?'Show Selected Colour':'Compare Original Finish','compare-finish','outline')]:[]),action('Reset Finish','reset-finish','outline'))+'<small class="finish-info">A visual preview. Check a material sample in your own lighting before choosing a finish.</small></div>';
}
function colourStudioContent(){
 return '<div class="colour-studio"><div class="finish-picker" role="group" aria-label="Choose an item">'+cataloguePieces.map((piece,index)=>'<button class="finish-piece outline" type="button" data-action="finish-piece/'+index+'" aria-pressed="'+(index===colourStudio.piece)+'"><img src="'+productPath(piece)+'" alt=""><span>'+esc(piece.name)+'</span><small>'+esc(piece.finish)+'</small></button>').join('')+'</div><div class="colour-studio-panel" id="colour-studio-panel">'+colourPanel()+'</div></div>';
}
function updateColourPanel(focusSelector){
 const panel=$('#colour-studio-panel');
 if(panel)panel.innerHTML=colourPanel();
 document.querySelectorAll('.finish-piece').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===colourStudio.piece)));
 if(focusSelector)$(focusSelector)?.focus({preventScroll:true});
}

const designExamples={
 'Living Room':{length:5,width:4,budget:850,keep:'the existing sofa',needed:'an area rug and lamp',priority:'Clear circulation',light:'Mixed daylight',colours:'Oat, olive and charcoal'},
 Kitchen:{length:4.4,width:3.1,budget:640,keep:'the existing cabinets',needed:'lighting and a worktop finish',priority:'Lighting',light:'Limited daylight',colours:'Clay and warm ivory'},
 'Kids’ Room':{length:3.8,width:3.6,budget:520,keep:'the existing bed',needed:'low storage and a reading lamp',priority:'Storage',light:'Bright daylight',colours:'Sage, dusty blue and rust'}
};
const aiStages=[
 ['Describe the room','Choose a room and enter its length, width and budget. Add your style, colours, priorities, existing furniture and an optional reference photo.'],
 ['Generate three directions','MySpace uses the room area, available light and budget to suggest three arrangements. Each approach proposes different materials, lighting and budget splits.'],
 ['Compare what you get','Review layout and clearances, a palette, furniture to keep, curtains, rugs, storage and an indicative spending breakdown.'],
 ['Save and act on an idea','Save the directions you’d like to revisit. Open a saved version from My Projects or use Find This Piece for similar furniture, reuse listings and nearby shops.']
];
function aiStagesList(){
 return '<ol class="ai-stages">'+aiStages.map(([title,copy])=>'<li><h3>'+esc(title)+'</h3><p>'+esc(copy)+'</p></li>').join('')+'</ol>';
}
function aiExample(type){
 const r={...designExamples[type],type,style:type==='Kitchen'?'Modern Classic':'Modern'};
 const source='<div class="ai-example-input"><strong>'+esc(type)+'</strong><span>'+r.length+' × '+r.width+' m</span><span>'+jod(r.budget)+'</span><span>'+esc(r.light)+'</span><span>Keep '+esc(r.keep)+'</span></div>';
 return source+grid(buildDirections(r).map(d=>'<article class="item ai-output"><h3>'+esc(d.title)+'</h3><dl>'+[['Layout',d.layout],['Measurements',d.measure],['Palette & materials',d.palette],['Lighting',d.lighting],['Finishes & storage',d.finish],['Keep what you have',d.reuse],['Indicative budget',d.budget]].map(([label,copy])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(copy)+'</dd></div>').join('')+'</dl></article>'));
}
function aiGuide(){
 return page('AI Design','From your room to three design directions.','<div class="split editorial"><div class="editorial-photo">'+image('guide-planning')+'</div><div><p>Start with the room you already have. MySpace turns the dimensions, daylight, style and spending target into directions you can compare before choosing what to change.</p>'+row(link('Plan My Room','start'),link('How It Works','steps','btn outline'))+'</div></div>'+aiStagesList()+
 '<section class="ai-demo spaced" aria-labelledby="ai-demo-title">'+heading('Interactive sample','Compare three results for a sample room.','Change the sample room to see how the recommendations respond to its inputs.').replace('<h2>','<h2 id="ai-demo-title">')+'<div class="fields ai-select">'+select('Try a sample room','ai-demo-room',Object.keys(designExamples))+'</div><div id="ai-example-result" aria-live="polite">'+aiExample('Living Room')+'</div></section>'+
 notice('This demo uses local planning rules. An uploaded photo is shown as a reference. The demo produces written design recommendations and budget suggestions. No image is generated from the photo.')+row(link('Try It With Your Room','start')));
}
function homeAI(){
 return section('ai','<div class="split editorial"><div>'+heading('AI Design','See what your room could become.','Enter your measurements and budget. Compare three ways to arrange, light and furnish the same space.')+row(link('See How AI Design Works','ai'),link('Try AI Design','start','btn outline'))+'</div>'+image('ai-design-beige-desk')+'</div>'+aiStagesList(),'dark ai-section');
}

function sampleExperiences(){
 return section('stories',heading('Sample experiences','A room comes together.','Three ways to use MySpace.')+
 '<div class="story-spread"><article class="story-lead">'+image('story-layout')+'<div class="story-lead-copy"><h3>Find the right layout</h3><p>Compare two plans before moving a piece.</p></div></article>'+
 '<div class="story-spread-side"><article class="story-brief">'+image('story-designer')+'<div><h3>Ask a designer</h3><p>Book a visit to review your kitchen.</p></div></article>'+
 '<article class="story-brief">'+image('story-exchange')+'<div><h3>Pass a piece on</h3><p>Offer a swap and track the request.</p></div></article></div></div>','experiences-section');
}
function home(){ return studioOpening()+homeAI()+stylingEdit()+section('colour-studio',heading('Furniture Colour Studio','See the piece in your colour.','Choose an ivory, charcoal or grey piece. Try a new colour and adjust the shade directly on the preview.')+colourStudioContent(),'colour-studio-section')+
 section('villa','<video class="villa-motion" muted loop playsinline preload="none" poster="experience/assets/villa-orbit-poster.jpg" aria-hidden="true"><source src="experience/assets/villa-orbit.webm" type="video/webm"></video><div class="villa-glass">'+heading('Inside remarkable homes','Step inside distinctive homes.','Tour a contemporary villa and see how its rooms come together.')+link('Tour the Villa','villa')+'</div>','dark')+
 section('styles',heading('Find your style','See how style changes the feel of a room.')+designCards())+
 section('designers',heading('Meet the designers','Find a designer whose work feels right.', '',link('Browse Designers','directory/Interior%20Design','btn outline'))+designerSpotlightCards())+
 section('services',heading('Choose a design service','Get help for the part you’re working on.')+formats()+row(link('Find Professionals','directory')),'tint')+
 reuseEditorial()+
 sampleExperiences()+
 editorialTopics()+
 section('about',heading('About MySpace','Better rooms begin with better decisions.','Room planning, furniture discovery, and local design services together, at your own pace.')+link('Learn About MySpace','about'),'dark')+
 section('faq',heading('MySpace FAQ','Before you begin.')+faq(faqs.slice(0,4),true),'faq-editorial')+
 section('newsletter',heading('Newsletter','Good ideas for the rooms you live in.','Get room ideas, furniture finds, and updates from MySpace.')+form('newsletter',field('Email address','email','email','','required'),'Subscribe'),'tint');
}
function steps(){return grid([card('Add Your Room','Enter your measurements, budget, and the pieces you want to keep.','planning-measure'),card('Compare Design Directions','Review three approaches and save the ones you like.','planning-compare'),card('Bring It Together','Find furniture, ask for professional help, and track the budget.','planning-consult')])}
let villaObserver;
function watchVillaMotion(){
 villaObserver?.disconnect();
 const video=document.querySelector('.villa-motion');
 if(!video||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 video.playbackRate=.87;
 if(!('IntersectionObserver' in window)){video.play().catch(()=>{});return;}
 villaObserver=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting)video.play().catch(()=>{});
  else video.pause();
 },{threshold:.2});
 villaObserver.observe(video);
}
alt['makeover-balcony']='Contemporary balcony with a curved sofa, olive lounge chair, travertine table and a plain parasol';
function productGrid(list){return grid(list.map(([name,type,key,info,url])=>card(name,info+' · IKEA Jordan',key,row('<a class="btn outline" href="'+url+'" target="_blank" rel="noopener noreferrer">Search at Retailer</a>'),type+' · Illustrative image')),'product-cards')}
const reuseEditorialPhotos=[
 ['reuse-harmony-sofa','Full ivory linen sectional with sage cushions and lightly creased upholstery'],
 ['reuse-harmony-cabinet','Modern slate-blue full-height cabinet with a fluted front and brass handles'],
 ['reuse-harmony-chandelier','Rounded oak dining table and ivory chairs beneath an opal chandelier'],
 ['reuse-harmony-cushions','Gently used sage, dusty blue and oatmeal cushions'],
 ['reuse-harmony-lamp','Table lamp with a sage ceramic base and an ivory linen shade'],
 ['reuse-harmony-vases','Cream and muted dusty rose stoneware vases'],
 ['reuse-harmony-mirror','Arched champagne-brass mirror against a pale sage wall'],
 ['reuse-harmony-candles','Partly burned ivory and sage candles beside frosted dusty-rose holders']
];
reuseEditorialPhotos.forEach(([key,description])=>{alt[key]=description});
const reuseModes=[
 ['Donate','Give a usable piece or décor item away for free when you no longer need it.'],
 ['Exchange','Offer your item in return for another piece. Agree on both items and their condition before the handover.'],
 ['Sell','Use a priced Reuse listing to sell a pre-owned piece. State the price and describe any visible wear.'],
 ['Borrow','Lend a piece for a set period. Agree on the dates and how it will be returned.']
];
function reuseEditorial(){
 const modes='<dl class="reuse-modes">'+reuseModes.map(([title,copy])=>'<div><dt>'+esc(title)+'</dt><dd>'+esc(copy)+'</dd></div>').join('')+'</dl>';
 const cards=reuseEditorialPhotos.map(([key])=>'<figure class="reuse-image-card">'+image(key)+'</figure>').join('');
 return section('reuse',heading('Furniture reuse','Give good pieces another home.','Give gently used, contemporary pieces another place to live. Choose the kind of listing that suits the piece and agree on the handover.')+
 modes+'<p class="reuse-condition"><strong>Condition:</strong> Like new means little or no visible wear. Good means light signs of use. Fair means noticeable wear that should be described. Reuse includes each of the four options above.</p>'+
 '<div class="reuse-stack-runway" data-reuse-stack><div class="reuse-stack-board">'+cards+'</div></div>','reuse-editorial');
}
let stopReuseStack;
function watchReuseEditorial(){
 stopReuseStack?.();
 stopReuseStack=null;
 const track=document.querySelector('[data-reuse-stack]');
 if(!track||!window.matchMedia||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const board=track.firstElementChild;
 const cards=[...board.children];
 let raf=0;
 let step=96;
 let restTop=24;
 let lastCount=-1;
 function update(){
  raf=0;
  if(!track.classList.contains('is-stacked'))return;
  const travelled=restTop-track.getBoundingClientRect().top;
  const count=Math.max(0,Math.min(cards.length,Math.floor(travelled/step)));
  if(count===lastCount)return;
  lastCount=count;
  cards.forEach((card,rank)=>{
   const placed=rank<count;
   card.classList.toggle('is-placed',placed);
   card.classList.toggle('is-in-stack',!placed&&rank<count+3);
   card.style.zIndex=String(placed?1:cards.length-rank+2);
  });
 }
 function requestUpdate(){if(!raf)raf=window.requestAnimationFrame(update)}
 function measure(){
  const height=board.offsetHeight;
  const canStack=height+48<=window.innerHeight;
  track.classList.toggle('is-stacked',canStack);
  lastCount=-1;
  if(!canStack)return;
  restTop=Math.max(24,(window.innerHeight-height)/2);
  step=window.innerWidth<836?80:96;
  track.style.setProperty('--reuse-board-top',restTop+'px');
  track.style.setProperty('--reuse-scroll-length',(height+cards.length*step+restTop+18)+'px');
  cards.forEach((card,rank)=>{
   card.style.setProperty('--stack-x',((board.clientWidth-card.offsetWidth)/2-card.offsetLeft)+'px');
   card.style.setProperty('--stack-y',((board.clientHeight-card.offsetHeight)/2-card.offsetTop+Math.min(rank,4)*4)+'px');
  });
  requestUpdate();
 }
 measure();
 window.addEventListener('scroll',requestUpdate,{passive:true});
 window.addEventListener('resize',measure);
 stopReuseStack=()=>{
  window.removeEventListener('scroll',requestUpdate);
  window.removeEventListener('resize',measure);
  if(raf)window.cancelAnimationFrame(raf);
 };
}

const reuseStages=[
 ['Choose the type','Select Donate to give a piece away for free, Exchange to swap it for another item, or Borrow to lend it for a set period.'],
 ['Describe the piece','Add the condition, city, contact method and an optional photo. Describe marks or wear the next owner should know about.'],
 ['Send it for review','Your listing appears under your own listings as Pending Review. Once approved it appears in the public reuse gallery.'],
 ['Review incoming requests','For a donation, look at the recipient’s message. For a swap, review the item they offered. For borrowing, check the requested number of days.'],
 ['Agree on handover','Accept or decline from Reuse Requests. Both sides can see the response and use the contact details to agree on collection or return.']
];
function reuseGuide(){
 const steps=reuseStages.map(([title,copy],i)=>'<article class="reuse-stage"><div class="reuse-stage-count" aria-hidden="true">'+(i+1)+'</div><h3>'+esc(title)+'</h3><p>'+esc(copy)+'</p></article>').join('');
 return '<section id="section-reuse-guide" class="reuse-guide"><h2>Pass a good piece on.</h2><p>Start on the right and move left to see what happens from listing to handover.</p>'+
 '<div class="row reuse-scroll-controls">'+action('Previous Step','reuse-prev','outline')+action('Next Step','reuse-next','outline')+'</div>'+
 '<div id="reuse-stages" class="reuse-stages" dir="rtl" role="region" aria-label="How furniture reuse works, scroll right to left" tabindex="0">'+steps+'</div>'+
 row(link('Post Furniture','post'),link('View Reuse Requests','exchanges','btn outline'),link('Browse Reuse Furniture','reuse','textlink'))+'</section>';
}
function watchReuseStages(){
 const rail=document.getElementById('reuse-stages');
 if(!rail||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   entry.target.classList.add('stage-entered');
   observer.unobserve(entry.target);
  }
 },{root:rail,threshold:.55});
 rail.querySelectorAll('.reuse-stage').forEach(stage=>observer.observe(stage));
}

const seeds=[
 {id:'chair',owner:'studio',title:'Walnut lounge chair',category:'Chair',city:'Amman',condition:'Good',kind:'Exchange',price:0,image:'reuse-lounge-chair',status:'Approved'},
 {id:'lamp',owner:'noor',title:'Brass floor lamp',category:'Lighting',city:'Amman',condition:'Like new',kind:'Borrow',price:0,image:'reuse-brass-lamp',status:'Approved'},
 {id:'bench',owner:'saha',title:'Oak entryway bench',category:'Storage',city:'Salt',condition:'Good',kind:'Reuse',price:35,image:'reuse-oak-bench',status:'Approved'}
];
const listings=()=>[...seeds,...db.items.filter(x=>x.status==='Approved')];
function reuseGrid(list=listings()){
 return grid(list.map(x=>{
  const photo=x.photo?'<img class="user-photo" src="'+esc(x.photo)+'" alt="'+esc(x.title)+'">':'';
  const cost=x.kind==='Donate'?'Free donation':Number(x.price)>0?jod(x.price):'No fee shown';
  const copy=[x.condition,x.city,cost,x.notes].filter(Boolean).join(' · ');
  return card(x.title,copy,x.image||'',row(link(x.kind==='Donate'?'Request Donation':'Request '+x.kind,'exchange/'+x.id,'textlink')),x.kind,photo);
 }),'product-cards reuse-cards');
}
const roles=['Homeowner','Interior Designer','Service Provider'];
const plans=[['Essential',9,86.4,'Room planning and saved designs. Professionals can list up to 8 portfolio images after approval.'],['Professional',19,182.4,'Up to 16 portfolio images and service quotes.'],['Business',39,374.4,'Up to 32 images, quotes, milestones and a manual payment log.']];
function plansPage(pro){
 const u=me(), list=pro||(u&&u.role!=='Homeowner')?plans:plans.slice(0,1);
 return page('Membership','Choose your plan',grid(list.map(([key,m,y,copy])=>card(key,copy,'',row(link(jod(m)+' / month','checkout/'+key+'/monthly'),link(jod(y)+' / year','checkout/'+key+'/annual','btn outline')))))+row(link('Compare Professional Plans','plans/pro','textlink'),link('Subscription Account','subscription','textlink'))+notice('Annual plans include a 20% discount. Demo activation requires no card and has no automatic renewal.'));
}
function roomPage(r){
 const name=r[0], target=enc(name);
 const cover=name==='Entryway'?'room-entry-cover':r[2];
 return page('Room inspiration',r[1],'<div class="split editorial">'+image(cover)+'<div><p>'+esc(r[3])+'</p>'+row(link('Plan a '+name,'start/'+target),link('Explore '+(name==='Kitchen'?'Kitchen ':'')+'Lighting','lighting/'+target,'btn outline'),link('Explore '+name+' Colours','paint/'+target,'btn outline'))+row(link('Furniture Ideas','furniture','textlink'),link('Table Styling','table/'+target,'textlink'))+'</div></div>'+roomChecklist(name)+(name==='Kids’ Room'?kidsIdeas():''));
}
function roomForm(type){
 const nursery=type==='Nursery';
 return form('room',field('Room name','name','text',nursery?'Baby’s Nursery':type,'required')+select('Room type','type',[...starterRooms,...rooms.map(r=>r[0]).filter(t=>t!=='Nursery'&&!starterRooms.includes(t))],nursery?'Kids’ Room':type)+field('Length (m)','length','number','','required min="0.5" max="100" step=".01"')+field('Width (m)','width','number','','required min="0.5" max="100" step=".01"')+field('Height (m, optional)','height','number','','min="1" max="30" step=".01"')+field('Budget (JOD)','budget','number','','required min="0" max="1000000" step=".01"')+select('Style','style',styles.map(s=>s[0]))+field('Preferred colours','colours')+select('Available light','light',['Bright daylight','Mixed daylight','Limited daylight'])+field('Furniture to keep','keep')+field('Furniture needed','needed')+select('Priority','priority',['Clear circulation','Storage','Lighting','Budget'])+field('Reference photo','photo','file','','accept="image/png,image/jpeg,image/webp"')+area('Notes','notes'),'Generate Directions');
}
function buildDirections(r){
 const width=Number(r.width), size=Number(r.length)*width, maxSeat=Math.max(.5,Math.min(3,width-.85)).toFixed(1);
 const subject={Kitchen:'worktop',Bedroom:'bed', 'Kids’ Room':'play area','Dining Room':'table','Home Office':'desk',Bathroom:'vanity',Entryway:'console'}[r.type]||'sofa';
 const compact=size<16;
 return ['Quiet & Natural','Layered Warmth','Structured Contrast'].map((title,i)=>{
  const layouts=['Put the '+subject+' along the longest uninterrupted wall.','Create two zones around the '+subject+' and the main activity.','Align the '+subject+' with the main sightline and keep the entrance open.'];
  const colours=[r.colours||'Warm ivory and olive','Clay and dark walnut','Stone and charcoal'];
  const shares=[[.55,.18,.27],[.45,.30,.25],[.60,.15,.25]][i];
  return {title,layout:layouts[i]+' '+(compact?'Choose compact pieces or wall storage.':'Leave circulation between zones.'),measure:'Reference area: '+size.toFixed(1)+' m². A piece across the width could be up to '+maxSeat+' m, subject to openings and circulation.',palette:colours[i]+' · '+r.style+' · '+['linen and pale oak','brass and textured wool','honed stone and oak'][i],lighting:(r.light==='Limited daylight'?'Add general lighting and two task light points. ':'Keep the window zone clear. ')+['Use a soft floor lamp.','Layer an accent light and a task lamp.','Use directed task light and a dimmable accent.'][i],finish:['Light linen curtains, flatwoven rug, baskets and ceramics.','Full-height textured curtains, wool rug, closed storage and warm metals.','Tailored curtains, a graphic rug, modular storage and restrained accessories.'][i],reuse:r.keep?'Keep '+r.keep+' as a reference for layout and colour.':'Measure your existing pieces before replacing them.',budget:'Furniture '+jod(r.budget*shares[0])+' · lighting '+jod(r.budget*shares[1])+' · finishes and reserve '+jod(r.budget*shares[2]),priority:'Priority: '+r.priority+(r.needed?' · Looking for '+r.needed:''),piece:r.type==='Living Room'?'Sofa':r.type==='Kitchen'?'Lighting':r.type==='Bedroom'?'Storage':'Rug'};
 });
}
const getRoom=id=>mine('rooms').find(x=>x.id===id);
function getDesign(id,index){return mine('designs').find(x=>x.room===id&&x.id===index)?.direction||(getRoom(id)?.owner===userId?previews[id]?.find(d=>d.previewId===index):null)}
function review(r,direction,key,buttons=true){
 return item(direction.title,'<div class="stack">'+[direction.layout,direction.measure,direction.palette,direction.lighting,direction.finish,direction.reuse,direction.budget,direction.priority].map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>'+(buttons?row(action('Save Design','save/'+r.id+'/'+key),link('Find This Piece','match/'+r.id+'/'+key,'btn outline')):row(link('Find This Piece','match/'+r.id+'/'+key),link('Back to Room','design/'+r.id,'textlink'))));
}
function design(r){
 const all=previews[r.id]||buildDirections(r).map(d=>({...d,previewId:uid()}));previews[r.id]=all;const list=all.slice(-3);rememberPreviews();
 return page('AI Design',r.name,notice('Three local rule-based suggestions. Your photo stays as a reference.')+(r.photo?'<img class="reference" src="'+esc(r.photo)+'" alt="Your room reference">':'')+row(action('Regenerate Directions','regenerate/'+r.id,'outline'),link('Budget Planner','budget','textlink'))+grid(list.map(d=>review(r,d,d.previewId))));
}
function match(r,key,city='Amman',cap=''){
 const d=getDesign(r.id,key);
 if(!d)return page('Furniture matching','Direction unavailable',row(link('Back to Room','design/'+r.id)));
 const q=d.piece;
 const map='https://www.google.com/maps/search/?api=1&query='+enc(q+' furniture '+city+' Jordan');
 return page('Find This Piece',q+' for '+r.name,notice('Similar results use the category as a starting point. Check the retailer or listing for dimensions, material, price, and availability.')+
 '<p>'+esc(d.palette)+' · '+esc(d.measure)+'</p>'+
 form('match/'+r.id+'/'+key,field('City or neighbourhood','city','text',city,'required')+field('Maximum price (JOD, optional)','cap','number',cap,'min="0" step=".01"'),'Update Search')+
 row('<a class="btn" href="'+map+'" target="_blank" rel="noopener noreferrer">Nearby Stores</a>',link('Back to AI Design','design/'+r.id+'/'+key,'btn outline'))+
 '<h3 class="spaced">Similar Products Online</h3>'+(cap?notice('Online prices require confirmation at the retailer. The ceiling filters local listings.'): '')+productGrid(products.filter(x=>x[1]===q))+
 '<h3 class="spaced">Reuse Furniture</h3>'+reuseGrid(listings().filter(x=>x.category===q&&(!cap||Number(x.price)<=Number(cap))&&x.city.toLowerCase().includes(city.toLowerCase())))+row(link('Browse All Reuse Furniture','reuse','textlink')));
}
function account(){
 const u=me();
 return page('Your workspace',u.role==='Homeowner'?'My Home':'Professional Dashboard',row(link('Add Room','start'),link('My Projects','projects','btn outline'),link('My Requests','requests','btn outline'),link('Messages','messages','btn outline'),link('Budget Planner','budget','btn outline'),link('Updates','updates','btn outline'),link('Settings','settings','btn outline'),link('Reuse Requests','exchanges','btn outline'),...(u.role!=='Homeowner'?[link('Professional Profile','profile','btn outline')]:[]))+
 (!active(u)?notice('Your membership is inactive. Activate a plan to resume your work.'): '')+
 '<div class="stack spaced">'+(mine('rooms').map(r=>item(r.name,'<p>'+esc(r.type)+' · '+jod(r.budget)+'</p>'+row(link('Open Room','design/'+r.id,'textlink')))).join('')||notice('No rooms yet. Add a room to start planning.'))+'</div>');
}
function budget(){
 const list=mine('rooms'), expenses=mine('expenses');
 const total=list.reduce((s,r)=>s+Number(r.budget),0), spent=expenses.reduce((s,r)=>s+r.cost,0);
 const service=db.requests.filter(x=>x.owner===userId&&x.status!=='Rejected').reduce((s,x)=>s+Number(x.budget||0),0);
 return page('Planning','Budget Planner',item('Home total','<p>Planned '+jod(total)+' · Actual '+jod(spent)+' · Remaining '+jod(total-spent)+'</p><p>Service budgets tracked separately: '+jod(service)+'</p>')+
 '<div class="stack spaced">'+list.map(r=>{const used=expenses.filter(x=>x.room===r.id).reduce((s,x)=>s+x.cost,0);return item(r.name,'<p>Planned '+jod(r.budget)+' · Actual '+jod(used)+' · Remaining '+jod(r.budget-used)+'</p>'+form('expense/'+r.id,field('Expense','label','text','','required')+field('Actual cost (JOD)','cost','number','','required min="0" step=".01"'),'Add Expense'))}).join('')+'</div>'+(!list.length?row(link('Add Room','start')):''));
}
const findPro=id=>publicPros().find(p=>p.id===id);
function directory(filter='',query='',order='Name'){
 let list=publicPros().filter(p=>(!filter||filter==='All services'||p.category===filter)&&(p.name+' '+p.city+' '+p.category).toLowerCase().includes(query.toLowerCase()));
 list.sort((a,b)=>order==='Price'?(a.price||0)-(b.price||0):a.name.localeCompare(b.name));
 return page('Designers & Services','Find your professional',form('directory',select('Service','category',['All services','Interior Design','Lighting','Carpentry','Curtains','Furniture Making','Décor','Painting & Finishes'],filter)+field('Search by name, city, or speciality','query','text',query)+select('Sort by','sort',['Name','Price'],order),'Filter Directory')+'<div class="spaced">'+(list.length?grid(list.map(proCard)):notice('No profiles match these filters.'))+'</div>');
}
function professional(p){
 return page(p.category,p.name,'<div class="split editorial professional-detail">'+(p.image?image(p.image):'')+'<div class="professional-detail-info">'+(pros.includes(p)?notice('Demo Profile'): '')+'<p>'+esc(p.city)+' · '+(p.price?'From '+jod(p.price):'Contact for pricing')+'</p><p>'+esc(p.about)+'</p><p>'+esc(p.availability||'Availability by request')+'</p><p>'+esc(p.formats.join(' · '))+'</p>'+row(link('Request Service','request/'+p.id))+'</div></div>'+((p.gallery||[]).length?grid(p.gallery.map(src=>'<img class="reference" src="'+esc(src)+'" alt="Portfolio photograph">')):''));
}
function requestForm(p){
 return form('request/'+p.id,select('Format','format',p.formats)+select('Room','room',['General Project',...mine('rooms').map(x=>x.name)])+field('Service budget (JOD)','budget','number','','required min="0" step=".01"')+field('Proposed appointment (visits only)','date','date','','min="'+dateToday()+'"')+field('City or neighbourhood (required for visits)','city')+area('Project description','description'),'Send Request');
}
const myRequests=()=>db.requests.filter(r=>r.owner===userId||r.pro===userId);
const manage=r=>r.pro===userId||(r.owner===userId&&pros.some(p=>p.id===r.pro)&&read(sessionStorage,'myspace.simulate',false));
function requestDetails(r){
 const u=me(), professionalMode=manage(r), quote=r.quote;
 const qAllowed=professionalMode&&(u.plan==='Professional'||u.plan==='Business'||pros.some(p=>p.id===r.pro));
 const quoteView=quote?item('Quote · '+quote.status,'<p>'+esc(quote.scope)+' · '+jod(quote.amount)+' · Valid until '+esc(quote.expires)+'</p>'+(r.owner===userId&&quote.status==='Pending'&&quote.expires>=dateToday()?row(action('Accept Quote','quote-accept/'+r.id),action('Decline Quote','quote-decline/'+r.id,'outline')):'')):'';
 const thread=(r.messages||[]).map(m=>item(m.sender,'<p>'+esc(m.text)+'</p>'+(m.photo?'<img class="reference" src="'+esc(m.photo)+'" alt="Message attachment">':''))).join('');
 return page('Service Details',r.format,'<div class="stack">'+item(r.status,'<p>'+esc(r.room)+' · '+jod(r.budget)+' · '+esc(r.city)+'</p><p>'+esc(r.description)+'</p>'+(r.date?'<p>'+ (r.status==='Accepted'?'Confirmed appointment: ':'Proposed appointment: ')+esc(r.date)+'</p>':'')+
 (professionalMode&&r.status==='Pending'?row(action('Accept Request','accept/'+r.id),action('Reject Request','reject/'+r.id,'outline')):'')+
 (r.owner===userId&&pros.some(p=>p.id===r.pro)?row(action('Toggle Demo Professional Controls','simulate/'+r.id,'outline')):'')+
 (r.project?row(link('Open Project','project/'+r.id)):'') )+
 quoteView+
 (qAllowed?item('Send a quote',form('quote/'+r.id,area('Scope','scope')+field('Amount (JOD)','amount','number','','required min="0" step=".01"')+field('Valid until','expires','date','','required min="'+dateToday()+'"'),'Send Quote')):'')+
 '<h3>Messages</h3>'+thread+form('message/'+r.id,area('Message','text')+field('Image','photo','file','','accept="image/jpeg,image/png,image/webp"'),'Send Message')+'</div>');
}
function project(r){
 const p=r.project, business=manage(r)&&me().plan==='Business';
 return page('Project',r.room,item(p.status,'<p>'+esc(p.notes||'No project notes yet.')+'</p>'+row(link('Service Details and Messages','request-details/'+r.id,'textlink'))) +
 (manage(r)?'<div class="spaced">'+form('project/'+r.id,select('Project status','status',['Accepted','In Progress','Completed'],p.status)+area('Project notes','notes',p.notes)+(business?area('Delivery milestones','milestones',p.milestones)+area('Manual payment log','payments',p.payments):''),'Update Project')+'</div>':'')+
 (p.milestones?item('Delivery Milestones','<p>'+esc(p.milestones)+'</p>'):'')+
 (p.payments?item('Manual Payment Log','<p>'+esc(p.payments)+'</p>'):''));
}


function profile(){
 const p=db.profiles.find(x=>x.id===userId)||{};
 return page('Professional Dashboard','Public profile',notice(p.status||'Draft')+form('profile',field('Studio or display name','name','text',p.name||me().name,'required')+field('City','city','text',p.city,'required')+select('Service','category',['Interior Design','Lighting','Carpentry','Curtains','Furniture Making','Décor','Painting & Finishes'],p.category)+field('Starting price (JOD)','price','number',p.price,'min="0" step=".01"')+field('Availability','availability','text',p.availability)+area('About','about',p.about)+serviceFormats.map((v,i)=>'<label><input type="checkbox" name="format'+i+'" '+(p.formats?.includes(v)?'checked':'')+'> '+esc(v)+'</label>').join('')+field('Add portfolio images','photos','file','','multiple accept="image/jpeg,image/webp,image/png"')+select('Action','mode',['Save Draft','Submit for Review']),'Save Profile'));
}
function adminPage(){
 if(!admin)return page('Local demo','Admin Sign In',notice('Select a simulated staff role. This console operates in this browser only.')+form('admin',select('Staff role','role',['Admin','Moderator','Support']),'Open Console'));
 const records=(list,template,empty)=>list.map(template).join('')||notice(empty);
 const moderation=admin!=='Support'?'<h3>Professional Profiles</h3>'+records(db.profiles,p=>item(p.name,'<p>'+esc(p.status)+'</p>'+row(action('Approve','moderate-profile/'+p.id),action('Reject','reject-profile/'+p.id,'outline'))),'No profiles to review.')+'<h3>Furniture Listings</h3>'+records(db.items,p=>item(p.title,'<p>'+esc(p.status)+'</p>'+row(action('Approve','moderate-item/'+p.id),action('Reject','reject-item/'+p.id,'outline'))),'No listings to review.'):'';
 const accounts=admin==='Admin'?'<h3>Accounts & Subscriptions</h3>'+records(db.users,u=>item(u.name,'<p>'+esc(u.role)+' · '+esc(u.plan||'No plan')+' · '+(u.suspended?'Suspended':active(u)?'Active':'Inactive')+'</p>'+row(action(u.suspended?'Restore Account':'Suspend Account','suspend/'+u.id,'outline'))),'No accounts.'):'';
 return page('Staff console',admin,action('Sign Out of Console','admin-out','outline')+'<div class="stack spaced">'+accounts+moderation+(admin!=='Moderator'?'<h3>Support Inbox</h3>'+records(db.support,t=>item(t.email,'<p>'+esc(t.text)+'</p>'),'No support tickets.'):'')+'<h3>Activity Overview</h3><p>'+db.requests.length+' service requests · '+db.requests.filter(r=>r.project).length+' projects · '+db.items.length+' local listings</p></div>');
}
function settings(){
 return page('Your workspace','Settings',form('settings',field('Display name','name','text',me().name,'required')+field('New demo password','password','password','','minlength="6"')+select('Email preferences','emails',['Project updates only','All updates','None'],me().emails),'Save Settings')+row(link('Subscription Account','subscription'),link('Support','support','btn outline')));
}
function aboutMySpace(){
 const features=[
  ['Plan your rooms','Create a room in My Home and record its dimensions, photos and needs. Use those details as a reference when comparing layouts and checking whether furniture fits.'],
  ['Explore design ideas','Browse room collections, styles and materials. Use AI Design to explore a direction for your room, and try different colours on sample pieces in the Furniture Colour Studio.'],
  ['Find furniture','Browse seating, lighting and other pieces to see what could work in your room. Compare dimensions, finishes and prices on the retailer’s listing before making a decision.'],
  ['Work with a professional','Browse designers and service providers by specialty. Depending on the professional, you can request remote design, an on-site visit or design and implementation supervision. Follow the request in your workspace.'],
  ['Keep your project on track','Use My Projects and the Budget Planner to keep track of saved designs, service projects and planned expenses as you make decisions about each room.'],
  ['Give furniture a second life','Browse Reuse Furniture when you need a piece or have one to pass on. Depending on the listing, you can explore reuse, donation, exchange or borrowing.']
 ];
 return section('about-overview',
  '<div class="eyebrow">About MySpace</div><h1>Make a plan for the way you live.</h1>'+
  '<p>MySpace brings room planning, furniture discovery and local design services together. Whether you’re furnishing your first room or updating a home you already live in, you can go from collecting ideas to planning what to change, what to buy and who can help.</p>'+
  row(link('Explore Room Ideas','rooms'),link('Start Planning','start','outline')),'dark')+
  section('about-features',heading('','What you can do with MySpace')+grid(features.map(([title,copy])=>card(title,copy))))+
  section('about-workflow',heading('','From a room idea to a project')+
   '<ol class="stack"><li>Start with the room you want to change. Record its dimensions and what you need it to do.</li><li>Choose a style and explore layouts, materials and colours that suit the space.</li><li>Compare furniture against your room measurements and plan your spending in the Budget Planner.</li><li>When you need help, choose a professional and follow the request from your workspace.</li></ol>'+
   row(link('Find a Professional','designers'),link('Explore Membership Plans','plans','outline')));
}
const originalHomeStyles = [
 ['experience/styles.css', 'experience/home-original-styles.css'],
 ['experience/studio.css', 'experience/home-original-studio.css?v=coastal-beige-left'],
 ['reference-palette.css', 'home-original-palette.css']
].map(([source, home]) => {
 const link = document.querySelector('link[rel="stylesheet"][href^="' + source + '"]');
 return {link, current: link?.getAttribute('href'), home};
});

function syncHomeStyles(isHome) {
 for (const {link, current, home} of originalHomeStyles) {
  const href = isHome ? home : current;
  if (link && href && link.getAttribute('href') !== href) link.setAttribute('href', href);
 }
}

function render(){
 if(Workspace.redirect(location.hash.slice(1)))return;
 const path=(location.hash.slice(1)||'home').split('/').map(x=>{try{return decodeURIComponent(x)}catch{return x}});
 const [r,id='',key='']=path;
 const route=location.hash.slice(1)||'home';
 nav(route);close();
 const protectedRoutes=['choose','new-room','design','match','budget','projects','request','request-details','requests','messages','project','post','exchange','exchanges','profile'];
 if(protectedRoutes.includes(r)&&!guard(route))return;
 if(['account','settings','updates','subscription','checkout'].includes(r)&&!guard(route,false))return;
 const u=me();
 let html;
 document.body.classList.toggle('studio-home',r==='home');
 syncHomeStyles(r==='home');
 if(r==='home')html=home();
 else if(r==='about')html=aboutMySpace();
 else if(r==='materials')html=materialPage(id);
 else if(r==='colour-studio')html=page('Furniture Colour Studio','See the piece in your colour.',colourStudioContent(),'Pick a piece, choose a colour and adjust its shade.');
 else if(r==='candles')html=candleView();
 else if(r==='views')html=viewsPage();
 else if(r==='feedback')html=feedbackPage();
 else if(r==='start'){
  if(!guard(route))return;
  go(id?'new-room/'+enc(id):'choose');return;
 }
 else if(r==='rooms')html=page('Explore by room','Find a starting point for every room.',grid(rooms.map(roomCard),'gallery'));
 else if(r==='room'&&rooms.some(x=>x[0]===id))html=roomPage(rooms.find(x=>x[0]===id));
 else if(r==='styles')html=page('Find Your Style','Find an interior style that feels right.',designCards());
 else if(r==='villa')html=page('Villa tour','A contemporary home in Amman',grid([
  card('Entry','Use a slender console to preserve room for circulation.','tour-entry'),
  card('Living Hall','Define two seating areas with separate rugs under a high ceiling.','tour-hall'),
  card('Kitchen','Hang the pendants low enough to light the island without blocking sightlines.','tour-kitchen'),
  card('Main Suite','Repeat the timber tone in the headboard and side tables.','tour-suite'),
  card('Terrace','Group planters to frame views and keep the walking path clear.','terrace-amber')
 ]),'Illustrative architectural study');
 else if(r==='steps')html=page('How it works','From room ideas to a plan you can use.',steps()+row(link('Start Planning','start')));
 else if(r==='ai')html=aiGuide();
 else if(r==='designers'||r==='directory')html=directory(r==='designers'?'Interior Design':id,key,path[3]);
 else if(r==='services')html=page('Service formats','Get help where you need it.',formats()+row(link('Find Professionals','directory')));
 else if(r==='professional'&&findPro(id))html=professional(findPro(id));
 else if(r==='furniture')html=page('Furniture catalogue','Find furniture that fits your plan.',row(...['All','Sofa','Rug','Lighting','Storage'].map(x=>link(x,'furniture'+(x==='All'?'':'/'+x),'btn outline')))+'<div class="spaced">'+productGrid(products.filter(x=>!id||x[1]===id))+'</div>');
 else if(r==='find-piece')html=page('Furniture matching','Find a sofa from a room design.',formatsOfSearch()+row(link('Browse Similar Sofas','furniture/Sofa'),link('Start Your Room','start/Living%20Room','btn outline'),link('Browse Reuse Listings','reuse','textlink'),'<a class="textlink" href="https://www.google.com/maps/search/?api=1&amp;query=sofa+shops+Amman+Jordan" target="_blank" rel="noopener noreferrer">Nearby Stores</a>'));
 else if(r==='reuse')html=page('Reuse Furniture','Give good furniture another home.',reuseGuide()+reuseGrid(listings().filter(x=>!id||x.kind===id))+row(...['All','Donate','Exchange','Borrow','Reuse'].map(k=>link(k,'reuse'+(k==='All'?'':'/'+k),'btn outline'))));
 else if(r==='reuse-guide')html=page('Furniture Reuse Guide','Donate, swap or lend furniture.',reuseGuide());
 else if(r==='faq')html=page('Help & FAQ','Questions before you start?',faq()+row(link('Contact Demo Support','support','btn outline')),'Answers about the site, memberships, requests and your project data.');
 else if(r==='register')html=page('MySpace account','Create your demo account',form('register',field('Name','name','text','','required autocomplete="name"')+field('Email','email','email','','required autocomplete="email"')+field('Demo password','password','password','','required minlength="6" autocomplete="new-password"')+select('Account type','role',id==='pro'?roles.slice(1):roles),'Create Account')+row(link('Already registered? Log In','login','textlink')),'Use a password created only for this browser-local demo.');
 else if(r==='login')html=page('MySpace account','Welcome back',form('login',field('Email','email','email','','required autocomplete="email"')+field('Password','password','password','','required autocomplete="current-password"')+'<label><input type="checkbox" data-show-password> Show password</label><label><input type="checkbox" name="remember"> Remember this session</label>','Log In')+row(link('Forgot Password','support','textlink'),link('Create Account','register','textlink')));
 else if(r==='plans')html=plansPage(id==='pro');
 else if(r==='checkout'&&plans.some(x=>x[0]===id)&&(u.role!=='Homeowner'||id==='Essential')){
  const p=plans.find(x=>x[0]===id);
  html=page('Demo Checkout',p[0],notice('Total for the '+key+' period: '+jod(key==='annual'?p[2]:p[1])+'. No payment is collected.')+form('checkout/'+id+'/'+key,'<label><input type="checkbox" name="consent" required> I agree to activate this plan for the demo.</label>','Activate Demo Membership'));
 }
 else if(r==='subscription')html=page('Membership', 'Subscription Account',item(u.plan||'No plan','<p>'+ (active(u)?'Active until '+new Date(u.until).toLocaleDateString('en-JO'):'Inactive')+'</p>'+(u.cancelled?'<p>Ends at the close of this period.</p>':'')+(u.history||[]).map(x=>'<p>'+esc(x.plan)+' · '+esc(x.period)+' · '+new Date(x.at).toLocaleDateString('en-JO')+'</p>').join(''))+row(link('View Plans','plans'),...(active(u)&&!u.cancelled?[action('End at Period Close','cancel-plan','outline')]:[])));
 else if(r==='choose')html=page('Choose a room','What are you planning?',grid(starterRooms.map(t=>{const x=rooms.find(a=>a[0]===t);return card(t,x[3],x[2],row(link('Choose '+t,'new-room/'+enc(t),'textlink')))})));
 else if(r==='new-room')html=page('Room details',id==='Nursery'?'Plan a Nursery':'Add your room',roomForm(id));
 else if(r==='design'&&getRoom(id)){
  const room=getRoom(id), d=key?getDesign(id,key):null;
  html=d?page('AI Design',room.name,review(room,d,key,!!previews[id]?.some(x=>x.previewId===key))):design(room);
 }
 else if(r==='match'&&getRoom(id))html=match(getRoom(id),key,path[3]||'Amman',path[4]);
 else if(r==='account')html=account();
 else if(r==='settings')html=settings();
 else if(r==='budget')html=budget();
 else if(r==='projects')html=page('Your workspace','My Projects','<div class="stack">'+(mine('designs').map(d=>item(d.direction.title,'<p>'+esc(getRoom(d.room)?.name)+'</p>'+row(link('Open Design','design/'+d.room+'/'+d.id)))).join('')+myRequests().filter(x=>x.project).map(x=>item(x.room,'<p>'+esc(x.project.status)+'</p>'+row(link('Open Project','project/'+x.id)))).join('')||notice('No saved designs or service projects yet.'))+'</div>');
 else if(r==='request'&&findPro(id))html=page('Request Service',findPro(id).name,requestForm(findPro(id)));
 else if(['requests','messages'].includes(r))html=page('Your workspace',r==='requests'?'My Requests':'Messages','<div class="stack">'+(myRequests().map(x=>item(x.room,'<p>'+esc(x.format)+' · '+esc(x.status)+'</p>'+row(link(r==='messages'?'Open Conversation':'Service Details','request-details/'+x.id)))).join('')||notice('No conversations or service requests yet.'))+'</div>');
 else if(r==='request-details'&&myRequests().some(x=>x.id===id))html=requestDetails(myRequests().find(x=>x.id===id));
 else if(r==='project'&&myRequests().some(x=>x.id===id&&x.project))html=project(myRequests().find(x=>x.id===id));
 else if(r==='profile'&&u.role!=='Homeowner')html=profile();
 else if(r==='post')html=page('Reuse Furniture','Post furniture',form('post',field('Listing title','title','text','','required')+select('Category','category',['Chair','Sofa','Rug','Lighting','Storage','Table'])+select('Condition','condition',['Like new','Good','Fair'])+select('Listing type','kind',['Reuse','Donate','Exchange','Borrow'])+field('City','city','text','','required')+field('Contact method','contact','text','','required')+field('Price (JOD, zero for free)','price','number','0','required min="0" step=".01"')+field('Photo','photo','file','','accept="image/jpeg,image/png,image/webp"')+area('Condition notes','condition-notes'),'Submit for Review')+'<div class="stack spaced">'+mine('items').map(x=>item(x.title,'<p>'+esc(x.status)+'</p>')).join('')+'</div>');
 else if(r==='exchange'&&listings().some(x=>x.id===id)){
  const x=listings().find(a=>a.id===id);
  html=page(x.kind,x.title,x.owner===userId?notice('This is your listing.'):form('exchange/'+id,field('Contact method','contact','text','','required')+field('Your city','city','text','','required')+(x.kind==='Exchange'?field('Piece you’re offering','offer','text','','required'):x.kind==='Borrow'?field('Borrowing duration in days','duration','number','','required min="1" max="365"'):'')+area('Message','text'),'Send Request'));
 }
 else if(r==='exchanges')html=page('Reuse Furniture','Reuse Requests','<div class="stack">'+(db.exchanges.filter(x=>x.owner===userId||x.recipient===userId).map(x=>item(x.title,'<p>'+esc(x.kind)+' · '+esc(x.status)+' · '+esc(x.city)+'</p><p>'+esc(x.offer||x.duration||'')+' '+esc(x.text)+'</p><p>'+esc(x.contact)+'</p>'+(x.status==='Pending'&&x.recipient===userId?row(action('Accept','exchange-accept/'+x.id),action('Decline','exchange-decline/'+x.id,'outline')):''))).join('')||notice('No reuse requests yet.'))+'</div>');
 else if(r==='updates')html=page('Your workspace','Updates','<div class="stack">'+(mine('updates').slice().reverse().map(x=>item(x.text,row(link('View Details',x.route,'textlink')))).join('')||notice('You’re all caught up.'))+'</div>');
 else if(r==='support'){
  const owner=Workspace.user();
  const tickets=Workspace.supportTickets();
  html=page('Help','Support',form('support',(owner?'':field('Email address','email','email','','required'))+area('How can we help?','text'),'Send support request')+
   (owner?'<section class="stack spaced" id="supportTickets"><h3>My support tickets</h3>'+
    (tickets.map(ticket=>item(ticket.status||'Open','<p>'+esc(ticket.issue)+'</p><small>'+esc(ticket.id)+'</small>')).join('')||notice('No support tickets yet.'))+'</section>':''),'Send a request to the MySpace support team.');
 }
 else if(r==='admin')html=adminPage();
 else html=page('MySpace','This page is unavailable.',row(link('Back to Home','home')));
 main.innerHTML=html;
 removeRetiredLinks(r);
 if(r==='home'){
  const sections=main.querySelectorAll(':scope > section:not(.studio-hero), :scope > .editorial-guide > section');
  const toneBreaks=['section-rooms','section-colour-studio'].map(id=>Array.from(sections).findIndex(section=>section.id===id));
  sections.forEach((section,index)=>{
   if(['section-rooms','section-plants','section-paint','section-materials','section-steps','section-designers'].includes(section.id))section.dataset.homeTone='ivory';
   else section.dataset.homeTone=(index+toneBreaks.filter(start=>start>=0&&index>=start).length) % 2 ? 'walnut' : 'ivory';
  });
 }
 watchVillaMotion();
 setStylingMotion(r==='home'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 watchReuseEditorial();
 setFeedbackPlay(r==='feedback'&&!!window.matchMedia&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 if(r==='home')observeReveals();
 if(r==='reuse'||r==='reuse-guide')watchReuseStages();
 document.title=(main.querySelector('h1,h2')?.textContent.trim()||'Home')+' — MySpace';
 if(r==='home'&&(['spaces','featured','about','styling'].includes(id)||homeNavigation.some(([,sectionId])=>sectionId===id)))document.getElementById(id==='spaces'?'section-rooms':id==='styling'?'section-styling-edit':'section-'+id)?.scrollIntoView(); else window.scrollTo(0,0);
}
function formatsOfSearch(){return grid([card('Nearby Stores','Search local shops on Google Maps.'),card('Similar Products Online','Browse examples in the same furniture category.'),card('Reuse Furniture','Check approved local furniture listings.')])}


const notify=(owner,text,route)=>db.updates.push({owner,text,route});
function setUser(id,remember=false){
 userId=id;
 if(id)sessionStorage.setItem('myspace.user',JSON.stringify(id));else sessionStorage.removeItem('myspace.user');
 if(remember&&id)localStorage.setItem('myspace.user',JSON.stringify(id));else localStorage.removeItem('myspace.user');
}
async function credential(password,salt){
 if(!globalThis.crypto?.subtle)throw Error('Open the demo in a browser with a secure origin, such as localhost.');
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
 const result=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:100000,hash:'SHA-256'},material,256);
 return Array.from(new Uint8Array(result),v=>v.toString(16).padStart(2,'0')).join('');
}
function fileData(file){
 if(!file?.size)return Promise.resolve('');
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>1250000)throw Error('Use a JPG, PNG, or WebP image smaller than 1.25 MB.');
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('The image could not be read.'));reader.readAsDataURL(file)});
}
function rememberPreviews(){
 try{sessionStorage.setItem('myspace.previews',JSON.stringify(previews))}
 catch{toast('The current preview is available until you reload.')}
}
async function submit(f){
 const [kind,id,key]=f.dataset.form.split('/');
 const input=new FormData(f);
 const v=name=>String(input.get(name)||'').trim();
 const photo=()=>fileData(input.get('photo'));
 const u=me();
 const save=(fn,message,destination)=>{if(commit(fn,message)){if(destination)go(destination);else render()}};
 if(kind==='register'){
  const email=v('email').toLowerCase();
  if(db.users.some(x=>x.email===email))return toast('An account already uses this email.');
  const account={id:uid(),name:v('name'),email,role:v('role'),salt:uid(),history:[]};
  account.pass=await credential(v('password'),account.salt);
  if(commit(()=>db.users.push(account),'Demo account created.')){setUser(account.id);go(account.role==='Homeowner'?'plans':'plans/pro')}
 }else if(kind==='login'){
  const account=db.users.find(x=>x.email===v('email').toLowerCase());
  if(!account||account.suspended||await credential(v('password'),account.salt)!==account.pass)return toast('Check the email and password. Suspended accounts cannot sign in.');
  setUser(account.id,input.has('remember'));
  onward('account');
 }else if(kind==='checkout'&&u&&input.has('consent')&&plans.some(p=>p[0]===id)&&(u.role!=='Homeowner'||id==='Essential')){
  const months=key==='annual'?12:1, now=new Date(), until=new Date(now.getFullYear(),now.getMonth()+months,1,now.getHours(),now.getMinutes(),now.getSeconds());
  until.setDate(Math.min(now.getDate(),new Date(until.getFullYear(),until.getMonth()+1,0).getDate()));
  if(commit(()=>{u.until=+until;u.plan=id;u.cancelled=false;u.history.push({plan:id,period:key,at:Date.now()})},'Demo membership activated.'))onward(u.role==='Homeowner'?'choose':'account');
 }else if(kind==='feedback'){
  if(!v('text')||v('text').length>1800)return toast('Enter a comment of up to 1,800 characters.');
  if(commit(()=>{db.feedback??=[];db.feedback.push({owner:userId,name:v('name'),area:v('area'),rating:v('rating'),text:v('text'),created:Date.now()})},'Thanks for sharing your feedback.'))f.reset();
 }else if(kind==='newsletter'){
  if(Workspace.subscribe(v('email'))){toast('Your email has been saved for this demo.');f.reset();}
 }else if(kind==='support'){
  if(!v('text'))return toast('Enter a message for support.');
  if(Workspace.support(v('email'),v('text'))){render();toast('Support request saved.');}
 }else if(kind==='directory')go('directory/'+enc(v('category'))+'/'+enc(v('query'))+'/'+enc(v('sort')));
 else if(kind==='admin'){
  admin=v('role');sessionStorage.setItem('myspace.admin',JSON.stringify(admin));render();
 }else if(kind==='settings'&&u){
  const pass=v('password')?await credential(v('password'),u.salt):u.pass;
  save(()=>Object.assign(u,{name:v('name'),emails:v('emails'),pass}),'Settings saved.');
 }else if(!active(u))toast('Activate a demo membership to continue.');
 else if(kind==='room'){
  const named=['name','type','style','colours','keep','needed','notes','light','priority'];
  const r=Object.fromEntries(named.map(k=>[k,v(k)]));
  Object.assign(r,{id:uid(),owner:u.id,length:Number(v('length')),width:Number(v('width')),height:Number(v('height')),budget:Number(v('budget')),photo:await photo()});
  save(()=>db.rooms.push(r),'Room saved.','design/'+r.id);
 }else if(kind==='match'&&getRoom(id))go('match/'+id+'/'+key+'/'+enc(v('city'))+'/'+enc(v('cap')));
 else if(kind==='expense'&&getRoom(id))save(()=>db.expenses.push({room:id,owner:userId,label:v('label'),cost:Number(v('cost'))}),'Expense added.');
 else if(kind==='profile'&&u.role!=='Homeowner'){
  const current=db.profiles.find(x=>x.id===userId), max={Essential:8,Professional:16,Business:32}[u.plan];
  const gallery=[...(current?.gallery||[]),...(await Promise.all(input.getAll('photos').map(fileData))).filter(Boolean)];
  const formats=serviceFormats.filter((_,i)=>input.has('format'+i));
  if(gallery.length>max)return toast('Your plan supports up to '+max+' portfolio images.');
  if(!formats.length)return toast('Select at least one service format.');
  const profile={id:userId,name:v('name'),city:v('city'),category:v('category'),price:Number(v('price')),about:v('about'),availability:v('availability'),formats,gallery,status:v('mode')==='Save Draft'?'Draft':'Pending Review'};
  save(()=>{if(current)Object.assign(current,profile);else db.profiles.push(profile)},'Profile saved.');
 }else if(kind==='request'){
  const p=findPro(id), visit=v('format')===serviceFormats[1];
  if(!p||p.id===userId||!p.formats.includes(v('format')))return toast('This service is unavailable.');
  if(visit&&(!v('city')||!v('date')||v('date')<dateToday()))return toast('Enter a city or neighbourhood and a date from today onwards.');
  if(!v('description'))return toast('Describe what you need help with.');
  const r={id:uid(),owner:userId,pro:id,format:v('format'),room:v('room'),city:v('city'),date:visit?v('date'):'',budget:Number(v('budget')),description:v('description'),status:'Pending',messages:[]};
  save(()=>{db.requests.push(r);notify(id,'New service request','request-details/'+r.id)},'Request submitted.','request-details/'+r.id);
 }else if(['quote','message','project'].includes(kind)){
  const r=myRequests().find(x=>x.id===id);
  if(!r)return;
  if(kind==='message'){
   const src=await photo();
   if(!v('text')&&!src)return toast('Enter a message or attach a photo.');
   save(()=>{r.messages.push({sender:u.name,text:v('text'),photo:src});notify(r.owner===userId?r.pro:r.owner,'New project message','request-details/'+id)},'Message saved.');
  }else if(kind==='quote'&&manage(r)&&(u.plan==='Professional'||u.plan==='Business'||pros.some(p=>p.id===r.pro))){
   if(!v('scope')||v('expires')<dateToday())return toast('Enter a scope and valid expiry date.');
   if(r.quote?.status==='Accepted')return toast('The accepted quote has been recorded.');
   save(()=>{r.quote={scope:v('scope'),amount:Number(v('amount')),expires:v('expires'),status:'Pending'};notify(r.owner,'Service quote ready','request-details/'+id)},'Quote sent.');
  }else if(kind==='project'&&r.project&&manage(r)){
   save(()=>{Object.assign(r.project,{status:v('status'),notes:v('notes')});if(u.plan==='Business')Object.assign(r.project,{milestones:v('milestones'),payments:v('payments')});notify(r.owner,'Project updated','project/'+id)},'Project updated.');
  }
 }else if(kind==='post'){
  const x={id:uid(),owner:userId,title:v('title'),category:v('category'),city:v('city'),contact:v('contact'),condition:v('condition'),notes:v('condition-notes'),kind:v('kind'),price:v('kind')==='Donate'?0:Number(v('price')),photo:await photo(),status:'Pending Review'};
  save(()=>db.items.push(x),'Submitted for review.');
 }else if(kind==='exchange'){
  const listing=listings().find(x=>x.id===id);
  if(!listing||listing.owner===userId)return;
  const x={id:uid(),owner:userId,recipient:listing.owner,title:listing.title,kind:listing.kind,contact:v('contact'),city:v('city'),offer:v('offer'),duration:v('duration'),text:v('text'),status:'Pending'};
  save(()=>{db.exchanges.push(x);notify(x.recipient,'New reuse request','exchanges')},'Reuse request sent.','exchanges');
 }
}
function clicked(route){
 const [kind,id,key]=route.split('/');
 if(kind==='feature-prev'||kind==='feature-next'){featureIndex=(featureIndex+featureStudies.length+(kind==='feature-next'?1:-1))%featureStudies.length;document.querySelector('#featured-study').innerHTML=featureContent(featureIndex);return}
 if(kind==='finish-piece'&&cataloguePieces[Number(id)]){
  colourStudio={piece:Number(id),colour:null,shade:0,showOriginal:false};updateColourPanel();return;
 }
 if(kind==='finish-colour'&&catalogueColours[Number(id)]){
  colourStudio.colour=Number(id);colourStudio.showOriginal=false;updateColourPanel('[data-action="finish-colour/'+id+'"]');return;
 }
 if(kind==='compare-finish'&&colourStudio.colour!==null){colourStudio.showOriginal=!colourStudio.showOriginal;updateColourPanel('[data-action="compare-finish"]');return}
 if(kind==='reset-finish'){
  colourStudio={piece:colourStudio.piece,colour:null,shade:0,showOriginal:false};updateColourPanel('[data-action="reset-finish"]');return;
 }
 if(kind==='feedback-toggle'){setFeedbackPlay(!feedbackPlaying);return}
 if(kind==='feedback-prev'||kind==='feedback-next'){
  const rail=document.querySelector('#feedback-track');
  if(rail){setFeedbackPlay(false);rail.scrollBy({left:(kind==='feedback-next'?-1:1)*(rail.querySelector('article').offsetWidth+16)});}
  return;
 }
 if(kind==='reuse-prev'||kind==='reuse-next'){const rail=document.getElementById('reuse-stages');if(rail)rail.scrollBy({left:(kind==='reuse-next'?-1:1)*(rail.querySelector('article').offsetWidth+16)});return}
 if(kind==='close'){close();return}
 if(kind==='logout'){Workspace.logout();return;}
 if(kind==='local-logout'){setUser(null);pending='';previews={};sessionStorage.removeItem('myspace.pending');sessionStorage.removeItem('myspace.previews');sessionStorage.removeItem('myspace.simulate');go('home');return}
 if(kind==='admin-out'){admin='';sessionStorage.removeItem('myspace.admin');render();return}
 const u=me();
 const update=(fn,message)=>{if(commit(fn,message))render()};
 if(['moderate-profile','reject-profile','moderate-item','reject-item'].includes(kind)&&['Admin','Moderator'].includes(admin)){
  const p=db[kind.endsWith('profile')?'profiles':'items'].find(x=>x.id===id);
  if(p)update(()=>{p.status=kind.startsWith('reject')?'Rejected':'Approved';notify(p.owner||p.id,p.status+' after review',kind.endsWith('profile')?'profile':'post')},'Review saved.');
  return;
 }
 if(kind==='suspend'&&admin==='Admin'){const target=db.users.find(x=>x.id===id);if(target)update(()=>target.suspended=!target.suspended,'Account updated.');return}
 if(!active(u))return toast('Activate a demo membership to continue.');
 if(kind==='cancel-plan'){
  open('End at period close?',notice('Access continues until the end of the current period.')+row(action('Confirm Cancellation','confirm-cancel')));return;
 }
 if(kind==='confirm-cancel'){update(()=>u.cancelled=true,'Membership will end at period close.');return}
 if(kind==='regenerate'&&getRoom(id)){
  const list=buildDirections(getRoom(id));
  previews[id]=[...(previews[id]||[]),...list.slice(1).concat(list[0]).map(d=>({...d,previewId:uid()}))];
  rememberPreviews();render();return;
 }
 if(kind==='save'&&getRoom(id)){
  const direction=getDesign(id,key);
  if(direction)commit(()=>db.designs.push({id:uid(),owner:userId,room:id,direction}),'Design saved in My Projects.');
  return;
 }
 if(kind==='simulate'&&myRequests().some(r=>r.id===id&&r.owner===userId&&pros.some(p=>p.id===r.pro))){
  sessionStorage.setItem('myspace.simulate',JSON.stringify(!read(sessionStorage,'myspace.simulate',false)));render();return;
 }
 const r=myRequests().find(x=>x.id===id);
 if(r&&['accept','reject'].includes(kind)&&manage(r)&&r.status==='Pending'){
  update(()=>{r.status=kind==='accept'?'Accepted':'Rejected';if(kind==='accept')r.project??={id:uid(),status:'Accepted'};notify(r.owner,'Service request '+r.status.toLowerCase(),'request-details/'+id)},'Request updated.');
 }else if(r&&kind.startsWith('quote-')&&r.owner===userId&&r.quote?.status==='Pending'&&r.quote.expires>=dateToday()){
  update(()=>{r.quote.status=kind==='quote-accept'?'Accepted':'Declined';notify(r.pro,'Quote '+r.quote.status.toLowerCase(),'request-details/'+id)},'Quote response saved.');
 }else if(kind.startsWith('exchange-')){
  const x=db.exchanges.find(e=>e.id===id&&e.recipient===userId&&e.status==='Pending');
  if(x)update(()=>{x.status=kind==='exchange-accept'?'Accepted':'Declined';notify(x.owner,'Reuse request '+x.status.toLowerCase(),'exchanges');notify(x.recipient,'Reuse response saved','exchanges')},'Reuse request updated.');
 }
}
$('#menu').addEventListener('click',()=>$('#menu').setAttribute('aria-expanded',String($('#nav').classList.toggle('open'))));
document.addEventListener('click',event=>{
 const target=event.target.closest('[data-action]');
 if(target)clicked(target.dataset.action);
 if(event.target.closest('#nav a')&&$('#nav').classList.contains('open'))$('#menu').click();
});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!dialog.open){
  if($('#nav').classList.contains('open')){$('#menu').click();$('#menu').focus()}
 }
});
document.addEventListener('input',event=>{
 const f=event.target;
 if(f.name==='ai-demo-room'&&Object.hasOwn(designExamples,f.value))document.querySelector('#ai-example-result').innerHTML=aiExample(f.value);
 if(f.id==='finish-shade'){
  colourStudio.shade=Number(f.value);
  if(colourStudio.showOriginal){colourStudio.showOriginal=false;document.querySelector('.tinted-product').classList.remove('show-original');document.querySelector('[data-action="compare-finish"]').textContent='Compare Original Finish';}
  const rgb=studioColour(), matrix=document.querySelector('#product-matrix');
  if(rgb&&matrix){
   matrix.setAttribute('values',colourMatrix(cataloguePieces[colourStudio.piece],rgb));
   document.querySelector('#shade-readout').textContent=colourStudio.shade+'%';
   document.querySelector('#colour-readout').textContent=catalogueColours[colourStudio.colour][0]+' · #'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
  }
 }
 if(f.matches('[data-show-password]'))f.form.elements.password.type=f.checked?'text':'password';
});
document.addEventListener('submit',async event=>{
 const f=event.target;
 if(!f.matches('[data-form]'))return;
 event.preventDefault();
 const b=f.querySelector('button');b.disabled=true;
 try{await submit(f)}catch(error){toast(error.message||'Unable to complete this action.')}
 finally{b.disabled=false}
});
window.addEventListener('hashchange',render);
render();









function observeReveals(){
 if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let remaining=0;
 const observer=new IntersectionObserver(records=>{
  records.forEach(record=>{
   if(!record.isIntersecting)return;
   record.target.classList.add('is-visible');
   observer.unobserve(record.target);
   if(--remaining===0)observer.disconnect();
  });
 },{threshold:.11});
 const blocks=main.querySelectorAll('.room-tile,.material-tile,.editorial-feature,.studio-home .section-head');
 remaining=blocks.length;
 blocks.forEach(block=>observer.observe(block));
}












































