/* Room planning from saved preferences and predefined design options. */
(() => {
 const params=new URLSearchParams(location.search),rooms=window.MySpaceData.rooms();
 let room=rooms.find(r=>String(r.id)===params.get('id'))||(params.has('id')?null:rooms[0])||null;
 const status=document.getElementById('statusMessage'),heading=document.querySelector('.page-heading h1'),subtitle=document.querySelector('.page-heading .subtitle');
 const dl=document.querySelector('.room-details'),photo=document.querySelector('.sofa-image'),conceptImg=document.querySelector('.concept-image img'),conceptTitle=document.querySelector('.concept-caption h2'),conceptText=document.querySelector('.concept-caption p');
 const recommendations=document.querySelector('.recommendation-grid');
 const saveButton=document.getElementById('saveButton');
 const regenerateButton=document.getElementById('regenerateButton');
 let currentDesign=null;

 const stylingIdeas=[
  {id:'sage-coral',name:'Sage & coral',photo:'fresh-kids-room.jpg',alt:'Playful children’s room',copy:'A soft green base with a coral accent for a playful corner.',colors:[['Sage','#8e9a81'],['Coral','#c7806f'],['Ivory','#eee4d5']]},
  {id:'blue-linen',name:'Blue & natural linen',photo:'makeover-balcony.jpg',alt:'Balcony seating in daylight',copy:'Use dusty blue with natural linen for a calm seating area.',colors:[['Dusty blue','#7792a5'],['Linen','#ded0ba'],['Olive','#777b58']]},
  {id:'rose-candlelight',name:'Soft rose & candlelight',photo:'fresh-taper-candles.jpg',alt:'Ivory candles in rose and green holders',copy:'Pair dusty rose and ivory with muted green for an evening palette.',colors:[['Dusty rose','#b9868e'],['Ivory','#eee4d5'],['Eucalyptus','#87998c']]}
 ];
 const stylingRail=document.querySelector('#workspaceStylingCards');
 const plannerEmpty=document.getElementById('plannerEmpty');
 const plannerWorkspace=document.getElementById('plannerWorkspace');
 const plannerPalettes=document.getElementById('plannerPalettes');
 if(plannerEmpty)plannerEmpty.hidden=Boolean(room)||rooms.length>0;
 if(plannerWorkspace)plannerWorkspace.hidden=!room;
 if(plannerPalettes)plannerPalettes.hidden=!room;
 for(const idea of stylingIdeas){
  const card=document.createElement('article');
  card.className='workspace-styling-card';
  card.innerHTML='<img src="experience/assets/'+idea.photo+'" alt="'+idea.alt+'"><div class="workspace-styling-copy"><h3>'+idea.name+'</h3>'+
   '<ul class="workspace-styling-swatches" aria-label="Palette">'+idea.colors.map(([label,hex])=>'<li><i style="--swatch:'+hex+'" aria-hidden="true"></i>'+label+'</li>').join('')+'</ul>'+
   '<button type="button" class="button button-outline" data-styling-idea="'+idea.id+'" aria-pressed="false">Apply Colours</button></div>';
  const button=card.querySelector('button');
  button.disabled=!room;
  button.addEventListener('click',()=>{
   generate(idea);
   document.querySelector('#workspaceStylingStatus').textContent=idea.name+' applied.';
   document.getElementById('plannerResultsTitle')?.focus();
  });
  stylingRail.append(card);
 }
 const flow=window.MySpaceFlows, pieces=window.MySpaceFurniture;
 const draftKey=window.MySpaceData.scopedKey("myspace_shop_design");
 const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const upholstery=['Bouclé','Leather'];
 const surfaces=['Walnut','Limestone','Brushed Bronze'];
 const materialOptions={
  sofa:upholstery,chair:[...upholstery,'Walnut'],bed:[...upholstery,'Walnut'],
  storage:['Walnut'],desk:['Walnut','Brushed Bronze'],'dining table':surfaces,
  table:surfaces,rug:[],lighting:['Brushed Bronze']
 };
 const newDesignId=()=>'AD-'+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2));
 const money=n=>(room?.details?.currency||'JOD')+' '+Number(n||0).toLocaleString('en-US');
 const savedPanel=document.createElement('section');
 savedPanel.className='panel';
 savedPanel.setAttribute('aria-label','Saved designs');
 status.after(savedPanel);
 function savedDesigns(){const list=window.MySpaceData.read('myspace_saved_designs',[]);return Array.isArray(list)?list:[];}
 function renderSaved(){
  savedPanel.replaceChildren();
  const title=document.createElement('h3');title.textContent='Saved Designs';savedPanel.append(title);
  const list=savedDesigns().filter(d=>String(d.roomId)===String(room?.id));
  if(!list.length){const p=document.createElement('p');p.textContent='No saved designs for this room yet.';savedPanel.append(p);}
  list.forEach(d=>{const b=document.createElement('button');b.type='button';b.className='button button-outline full-width';b.textContent=(d.name||d.style||'Design')+' · '+new Date(d.savedAt).toLocaleString();b.addEventListener('click',()=>{currentDesign=d;renderDesign();status.textContent='Saved design opened. Try another option to compare.';});savedPanel.append(b);});
 }
 const piecePreviews={sofa:['form-sofa',.52],chair:['lune-chair',.75],storage:['sable-sideboard',.23]};
 const finishColours=[
  ['Pearl','#e6dfd3'],['Mushroom','#ada197'],['Eucalyptus','#889c90'],['Powder Blue','#8ba5b5'],
  ['Soft Mauve','#aa94a9'],['Rose Clay','#bc9388'],['Muted Teal','#6f9292'],['Honey Oat','#c4aa7d']
 ];
 const colourDialog=document.querySelector('#pieceColourDialog');
 const colourOptions=document.querySelector('#pieceColourOptions');
 const colourImage=document.querySelector('#pieceColourImage');
 const shadeInput=document.querySelector('#pieceColourShade');
 let previewPiece=null;
 let previewColour=0;
 function editPiece(index,changes){
  const selected=pieces.forDesign(currentDesign,room).map((entry,i)=>i===index?{...entry,...changes}:entry);
  const edited={...currentDesign,pieces:selected};
  if(savedDesigns().some(design=>design.id===edited.id)){
   edited.id=newDesignId();
   delete edited.savedAt;
  }
  currentDesign=edited;
  renderDesign();
 }
 function paintPiecePreview(){
  const [,hex]=finishColours[previewColour];
  const shade=Number(shadeInput.value);
  const rgb=hex.slice(1).match(/../g).map(channel=>{
   const value=parseInt(channel,16);
   return shade>=0?value+(255-value)*shade/100:value*(1+shade/100);
  });
  const grey=piecePreviews[previewPiece.category][1];
  const matrix=rgb.map(value=>[.125,.422,.043,0,value/255-grey*.59].join(' ')).concat('0 0 0 1 0').join(' ');
  document.querySelector('#workspace-piece-matrix').setAttribute('values',matrix);
  document.querySelector('#pieceColourAmount').textContent=(shade>0?'+':'')+shade+'%';
  for(const button of colourOptions.children)button.setAttribute('aria-pressed',String(Number(button.dataset.colour)===previewColour));
 }
 finishColours.forEach(([name,hex],index)=>{
  const button=flow.node('button',name,'button button-outline');
  button.type='button';
  button.dataset.colour=index;
  button.style.setProperty('--piece-swatch',hex);
  button.addEventListener('click',()=>{previewColour=index;paintPiecePreview();});
  colourOptions.append(button);
 });
 shadeInput.addEventListener('input',paintPiecePreview);
 document.querySelector('#applyPieceColour').addEventListener('click',()=>{
  const [name]=finishColours[previewColour],index=previewPiece.index;
  colourDialog.close();
  editPiece(index,{color:name,colourOverride:name,colourShade:Number(shadeInput.value)});
  recommendations.querySelector('[data-preview-piece="'+index+'"]')?.focus();
  status.textContent=name+' applied to the furniture recommendation. Save the design to keep it.';
 });
 function openPieceColour(piece,index){
  previewPiece={category:piece.category,index};
  previewColour=Math.max(0,finishColours.findIndex(([name])=>name===(piece.colourOverride||piece.color)));
  shadeInput.value=piece.colourShade||0;
  colourImage.src='experience/assets/'+piecePreviews[piece.category][0]+'.png';
  colourImage.alt='Sample '+piece.name+' colour preview';
  document.querySelector('#pieceColourTitle').textContent='Preview colours for '+piece.name;
  paintPiecePreview();
  colourDialog.showModal();
 }
 function renderDesign(){
  if(!currentDesign)return;
  document.querySelector('.concept-badge').textContent='Room photo · reference';
  document.querySelector('.color-chips').textContent=(currentDesign.inputs?.colors||room.details?.colors||['Ivory','Beige']).join(' · ');
  for(const button of stylingRail.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.stylingIdea===currentDesign.stylingIdea));
  conceptTitle.textContent=currentDesign.name||currentDesign.style+' concept';
  const original=room.details?.photo||room.image||'';
  conceptImg.hidden=!original;
  if(original)conceptImg.src=original;
  const imageId = currentDesign.generatedImageId;
  if (imageId) {
   conceptImg.hidden = true;
   window.MySpaceDesignImages.access(imageId).then(blob => {
    if (currentDesign?.generatedImageId !== imageId) return;
    if (!blob) {
     status.textContent = 'The saved image is unavailable in this browser.';
     return;
    }
    const url = URL.createObjectURL(blob);
    conceptImg.addEventListener('load', () => URL.revokeObjectURL(url), {once:true});
    conceptImg.src = url;
    conceptImg.alt = 'Generated room design';
    conceptImg.hidden = false;
    document.querySelector('.concept-badge').textContent = 'Generated room design';
   }).catch(() => { status.textContent = 'Could not open the saved design image.'; });
  }
  conceptImg.alt='Original room photo';
  conceptText.textContent=currentDesign.description||'Saved room recommendations.';
  recommendations.innerHTML=currentDesign.suggestions.map(r=>'<article class="recommendation"><span class="rec-icon" aria-hidden="true">✧</span><div><h3>'+escape(r.title)+'</h3><p>'+escape(r.text)+'</p></div></article>').join('');
  const items=flow.node('div','','ai-piece-list');
  const recommended=pieces.forDesign(currentDesign,room);
  const area=window.MySpaceData.currentUser().location||'Amman, Jordan';
  const external=(label,href)=>{
   const link=flow.link(label,href,'button button-outline');
   link.target='_blank';
   link.rel='noopener noreferrer';
   return link;
  };
  for (const [index,piece] of recommended.entries()) {
    const href=flow.url('find-furniture.html',{id:room.id,design:currentDesign.id,piece:index});
    const link=flow.link('Find '+piece.name,href,'button button-outline');
    link.addEventListener('click',()=>{
      try { sessionStorage.setItem(draftKey,JSON.stringify(currentDesign)); }
      catch { status.textContent='Save the design before shopping if this browser blocks session storage.'; }
    });
    const group=flow.node('div','','ai-piece-choice');
    const label=flow.node('label','Material for '+piece.name);
    const select=document.createElement('select');
    select.name='furniture-material-'+index;
    const choices=materialOptions[piece.category]||surfaces;
    select.add(new Option('Automatic',''));
    for(const material of choices)select.add(new Option(material,material.toLowerCase()));
    const savedMaterial=piece.materialOverride||'';
    if(savedMaterial&&!choices.some(material=>material.toLowerCase()===savedMaterial)){
      select.add(new Option(savedMaterial+' (saved)',savedMaterial));
    }
    select.value=savedMaterial;
    select.addEventListener('change',()=>{
      const material=select.value;
      editPiece(index,{materialOverride:material,material:material||(piece.category==='sofa'?'fabric':'')});
      recommendations.querySelector('select[name="'+select.name+'"]')?.focus();
      status.textContent=material?'Furniture material updated to '+material+'. Save the design to keep it.':'Automatic material restored.';
    });
    label.append(select);
    if(choices.length||savedMaterial)group.append(label);
    if(piecePreviews[piece.category]){
      const preview=flow.node('button','Preview colours','button button-outline');
      preview.type='button';
      preview.dataset.previewPiece=index;
      preview.addEventListener('click',()=>openPieceColour(piece,index));
      group.append(preview);
    }
    group.append(link);
    if(currentDesign.aiModel){
      const areaQuery=piece.name+' furniture stores in '+area;
      group.append(external('Stores near '+area,flow.url('https://www.google.com/maps/search/',{api:1,query:areaQuery})));
      const shop=flow.node('div','','ai-piece-choice');
      group.append(shop);
      pieces.catalogue().then(catalogue=>{
        const match=pieces.rank(catalogue,piece)[0]?.item;
        const url=match?.url||flow.url('https://www.ikea.com/jo/en/search/',{q:piece.name});
        shop.append(external(match?'Similar at '+match.store:'Search IKEA Jordan',url));
      }).catch(()=>{
        shop.append(external('Search IKEA Jordan',flow.url('https://www.ikea.com/jo/en/search/',{q:piece.name})));
      });
    }
    items.append(group);
  }
  recommendations.append(items);
  saveButton.textContent=savedDesigns().some(d=>d.id===currentDesign.id)?'Design Saved ✓':'Save Design';
 }
 function generate(idea=stylingIdeas.find(item=>item.id===currentDesign?.stylingIdea)){
  const d=room.details||{},style=d.style||room.style||'Modern',colors=idea?idea.colors.map(([label])=>label):d.colors?.length?d.colors:['Ivory','Beige'];
  const variant=(Number(currentDesign?.variant??-1)+1)%3;
  const themes=['Airy comfort','Layered warmth','Clean balance'];
  const material=({Modern:['oak and metal','walnut and glass','light wood and linen'],Classic:['carved wood','walnut and brass','painted wood'],Minimal:['light oak','matte wood','simple metal'],Scandinavian:['pale oak','birch and wool','ash and linen'],Industrial:['steel and reclaimed wood','dark metal','concrete and wood']}[style]||['natural wood','warm wood','light wood'])[variant];
  const compact=Number(d.size)>0&&Number(d.size)<16;
  const type=room.type||room.name||'';
  const size=/bedroom|kids/i.test(type)?'a bed and storage sized to the measured floor plan; allow bedside access':/kitchen/i.test(type)?'cabinets and counters fitted to measured walls, with clear appliance-door access':/office/i.test(type)?'a desk around 100–140 cm wide with space to pull out the chair':/dining/i.test(type)?'a table scaled to the room with space to move chairs':compact?'compact pieces; seating around 140–180 cm wide':'pieces scaled to the measured floor plan; seating around 180–220 cm wide';
  const furniture=(d.furniture||[]).join(', ')||'room-appropriate furniture';
  const suggestions=[
   {title:'Furniture & size',text:'Prioritize '+furniture+' in '+material+'. Choose '+size+'. Verify dimensions and leave circulation space before buying.'},
   {title:'Layout',text:['Keep the center open and place the main furniture along the longest usable wall.','Create a focal point with the main furniture facing it and group smaller pieces nearby.','Use distinct activity zones with multi-purpose furniture and clear walkways.'][variant]},
   {title:'Color palette',text:'Use '+colors[variant%colors.length]+' as the dominant tone, with '+colors.join(', ')+' accents in a '+style+' scheme.'},
   {title:'Wall colors',text:'Test a '+colors[variant%colors.length]+' paint sample in daylight and evening lighting; use a washable matte finish.'},
   {title:'Lighting',text:(d.lighting||'Warm ambient')+'. '+['Combine ceiling light with a task lamp.','Use indirect lighting and focused reading lights.','Combine dimmable general light with wall lighting.'][variant]},
   {title:'Curtains',text:['Light-filtering linen curtains','Layered sheers and blackout curtains','Simple textured full-height curtains'][variant]+'. Measure window width and ceiling height before ordering.'},
   {title:'Rugs',text:['A flat-weave rug','A soft textured rug','A low-pile geometric rug'][variant]+' in the selected palette. Size it to the furniture group and keep doors clear.'},
   {title:'Storage ideas',text:['Closed vertical cabinets','Multi-purpose furniture with concealed storage','Floating shelves with baskets'][variant]+' to preserve usable floor space.'},
   {title:'Decoration ideas',text:(d.decoration?d.decoration+'. ':'')+['Use plants and a single large artwork.','Use a mirror and a small ceramic collection.','Use restrained wall art and textured cushions.'][variant]},
   {title:'Budget plan',text:'Maximum '+money(room.budget)+'. Reserve '+money(Number(room.budget)*0.1)+' (10%) for contingency; compare quotes before allocating the rest. '+(d.budgetPriority||'Stay within budget')+'.'},
   {title:'Existing furniture',text:d.hasExistingFurniture==='Yes'?'Keep and measure your existing pieces first. '+(d.existingFurnitureNotes||'Build the layout around reusable furniture.'):'Prioritize the essentials before adding decorative purchases.'}
  ];
  const previousPieces=new Map((currentDesign?.pieces||[]).map(piece=>[piece.category,piece]));
  currentDesign={id:newDesignId(),roomId:room.id,roomName:room.name,style,budget:Number(room.budget||0),currency:d.currency||'JOD',variant,name:style+' · '+themes[variant],description:'Option '+(variant+1)+' for '+room.name+' using '+material+' and '+colors.join(', ')+'. Suggestions are based on your saved preferences. The photo shows the original room.',stylingIdea:idea?.id,inputs:JSON.parse(JSON.stringify({...d,colors,photo:undefined})),suggestions,generatedAt:new Date().toISOString()};
  currentDesign.pieces=pieces.forDesign(currentDesign,room).map(piece=>{
   const previous=previousPieces.get(piece.category);
   if(!previous)return piece;
   if(previous.materialOverride)Object.assign(piece,{materialOverride:previous.materialOverride,material:previous.material});
   if(previous.colourOverride)Object.assign(piece,{colourOverride:previous.colourOverride,colourShade:previous.colourShade,color:previous.color});
   return piece;
  });
  renderDesign();
 }

 function update(){
  if(!room){
   heading.textContent='Start with Your Room';
   subtitle.textContent=rooms.length?'Choose a saved room to generate furnishing ideas.':'Add a room, then generate and save furnishing ideas.';
   dl.innerHTML=rooms.length?'<p>This room is unavailable. Choose another room above or <a href="myhome.html">return to My Home</a>.</p>':'<p>No room selected. <a href="room.html">Add your first room</a></p>';
   photo.hidden=true;conceptImg.hidden=true;conceptTitle.textContent='Your room design workspace';
   conceptText.textContent='Choose a room from My Home to get started.';recommendations.replaceChildren();return;
  }
  const d=room.details||{};
  heading.textContent='AI Design';subtitle.textContent='Build a furnishing plan for '+room.name+' and save it in My Projects.';
  dl.innerHTML=[['Room type',room.type||room.name],['Style',d.style||room.style||'Modern'],['Size',d.size?d.size+' m²':'Not provided'],['Budget',money(room.budget)],['Lighting',d.lighting||'Not specified']].map(([label,value])=>'<div><dt>'+escape(label)+'</dt><dd>'+escape(value)+'</dd></div>').join('');
  const source=d.photo||room.image||'';photo.hidden=!source;conceptImg.hidden=!source;
  if(source){photo.src=source;photo.alt='Original photo of '+room.name;conceptImg.src=source;conceptImg.alt='Original room photo, not a generated makeover';}
 }
 function persist(){
  if(!room||!currentDesign){status.textContent='Add a room and generate a design first.';return;}
  try{
   const designs=savedDesigns();
   if(designs.some(d=>d.id===currentDesign.id)){location.href='myprojects.html?roomId='+encodeURIComponent(room.id);return;}
   window.MySpaceData.write('myspace_saved_designs',[{...currentDesign,savedAt:new Date().toISOString()},...designs]);
   location.href='myprojects.html?roomId='+encodeURIComponent(room.id);
  }catch(error){status.textContent='Could not save the design. Browser storage may be full or unavailable. Your current design is still displayed; free storage and retry.';}
 }
 saveButton.addEventListener('click',persist);
 async function encodeRoomImage(file,maxEdge){
  const bitmap=await createImageBitmap(file);
  try{
   const scale=Math.min(1,maxEdge/Math.max(bitmap.width,bitmap.height));
   const canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));
   canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   const context=canvas.getContext('2d',{alpha:false});
   context.fillStyle='#fff';
   context.fillRect(0,0,canvas.width,canvas.height);
   context.drawImage(bitmap,0,0,canvas.width,canvas.height);
   return canvas.toDataURL('image/jpeg',0.82);
  }finally{bitmap.close();}
 }

 function chooseOption(){
  const latest=window.MySpaceData.rooms().find(r=>String(r.id)===String(room?.id));
  if(!latest){status.textContent='Add or select a room from My Home first.';return;}
  room=latest;
  update();
  generate();
  status.textContent='See the result under Your furnishing plan. Select Save Design to keep it.';
 }
 regenerateButton.addEventListener('click',chooseOption);
 document.getElementById('designerButton').addEventListener('click',()=>location.href='desinger.html');
 document.getElementById('shopButton').addEventListener('click',()=>location.href='shop.html');
 const chooser=document.getElementById('designRoomSelect');
 chooser.innerHTML=rooms.length?(!room?'<option value="" selected disabled>Choose a room</option>':'')+rooms.map(r=>'<option value="'+escape(r.id)+'"'+(String(r.id)===String(room?.id)?' selected':'')+'>'+escape(r.name)+'</option>').join(''):'<option>No rooms yet</option>';
 chooser.disabled=!rooms.length;
 chooser.addEventListener('change',()=>{if(chooser.value)location.href='ai.html?id='+encodeURIComponent(chooser.value);});
 const roomLink=document.getElementById('editRoomLink');
 roomLink.href=room?'room-details.html?id='+encodeURIComponent(room.id):rooms.length?'myhome.html':'room.html';
 roomLink.textContent=room?'Edit room details':rooms.length?'View my rooms':'Add a room';
 const generateButton=document.getElementById('generateButton');generateButton.disabled=!room;generateButton.addEventListener('click',chooseOption);
 const input=document.getElementById('roomImageInput'),preview=document.getElementById('roomUploadPreview'),img=document.getElementById('uploadedRoomImage');
 if(input){
  const feedback=document.getElementById('uploadFeedback');
  const remove=document.getElementById('removeRoomImage');
  const savePhoto=value=>{
   const updated={...room,image:value,details:{...room.details,photo:value}};
   window.MySpaceData.saveRooms(window.MySpaceData.rooms().map(item=>String(item.id)===String(room.id)?updated:item));
   room=updated;
   if(value)img.src=value;
   else img.removeAttribute('src');
   preview.hidden=!value;
   update();
  };
  if(room?.details?.photo){img.src=room.details.photo;preview.hidden=false;}
  input.addEventListener('change',async()=>{
   const file=input.files?.[0];
   if(!file)return;
   input.value='';
   if(!room){feedback.textContent='Create a room in My Home first.';return;}
   if(file.type&&!file.type.startsWith('image/')){feedback.textContent='Choose a JPEG, PNG or WebP photo.';return;}
   input.disabled=remove.disabled=true;
   feedback.textContent='Preparing your photo…';
   try{
    let value;
    try { value=await encodeRoomImage(file,1280); }
    catch { feedback.textContent='This image could not be opened. Try a JPEG, PNG or WebP photo.';return; }
    savePhoto(value);
    feedback.textContent='Room photo saved to the selected room.';
   }catch{feedback.textContent='Could not save the photo. Free some browser storage and try again.';}
   finally{input.disabled=remove.disabled=false;}
  });
  remove.addEventListener('click',()=>{
   if(!room)return;
   try{savePhoto('');feedback.textContent='Photo removed from this room.';}
   catch{feedback.textContent='Could not remove the photo. Try again.';}
  });
 }
 update();
 document.querySelector('.concept-badge').textContent='Room photo · reference';
 regenerateButton.disabled=!room;
 if(room){
  const colors=room.details?.colors||['Ivory','Beige'];
  document.querySelector('.color-chips').textContent=colors.join(' · ');
  const roomDesigns=savedDesigns().filter(d=>String(d.roomId)===String(room.id));
  const draft=pieces.draft();
  const requested=params.get('designId');
  currentDesign=(requested?roomDesigns.find(d=>String(d.id)===requested)||(draft?.id===requested&&String(draft.roomId)===String(room.id)?draft:null):roomDesigns[0])||null;
  if(params.has('designId')&&!currentDesign)status.textContent='The requested saved design is unavailable. Showing a new preview.';
  if(currentDesign)renderDesign();else generate();
 }
 renderSaved();
 saveButton.disabled=!currentDesign;
})();

