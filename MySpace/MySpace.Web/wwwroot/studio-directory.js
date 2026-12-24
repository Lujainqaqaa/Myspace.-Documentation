(() => {
 const grid=document.getElementById('providerGrid');
 if(!grid)return;
 const covers={1:'portfolio-wadi',2:'detail-v2',3:'portfolio-noor',4:'classic-amber',5:'collection-workspace',6:'tour-suite'};
 function decorate(){
  for(const card of grid.querySelectorAll('.provider-card')){
   const id=card.querySelector('[data-action="profile"]')?.dataset.id;
   const name=covers[id];
   const photo=card.querySelector('.card-photo');
   if(!name||!photo||photo.classList.contains('studio-cover'))continue;
   photo.style.setProperty('--directory-cover','url("experience/assets/'+name+'.jpg")');
   photo.classList.add('studio-cover');
   const portrait=photo.querySelector('img');
   portrait.loading='eager';
   const ready=()=>{if(portrait.naturalWidth)photo.classList.add('studio-portrait-ready');};
   if(portrait.complete)ready();else portrait.addEventListener('load',ready,{once:true});
  }
 }
 decorate();
 new MutationObserver(decorate).observe(grid,{childList:true});
})();

