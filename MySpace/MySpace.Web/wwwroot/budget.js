/* Account budgets and room allocations share the same room records as My Home and Projects. */
(() => {
 const d=window.MySpaceData,key=d.scopedKey('myspace_expenses'),budgetKey=d.scopedKey('myspace_home_budget'),$=id=>document.getElementById(id);
 let expenses=d.read(key,[]);const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const money=n=>'JD '+Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2});
 const allocation=document.createElement('section');allocation.className='ms-card budget-allocations';$('expenseForm').closest('section').before(allocation);
 const plannedCard=document.createElement('article');plannedCard.className='ms-card';plannedCard.innerHTML='<p>Planned Spending</p><strong id="plannedTotal">JD 0</strong><span>Purchases and services you have planned</span>';document.querySelector('.ms-grid').append(plannedCard);
 const savedBudget=localStorage.getItem(budgetKey);$('homeBudget').value=savedBudget??String(d.rooms().reduce((s,r)=>s+Number(r.budget||0),0));
 function render(){
  const rooms=d.rooms();$('expenseRoom').innerHTML='<option value="">General / unassigned</option>'+rooms.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.name)+'</option>').join('');
  const budget=Number($('homeBudget').value||0),spent=rooms.reduce((s,r)=>s+Number(r.spent||0),0)+expenses.filter(e=>!rooms.some(r=>String(r.id)===String(e.roomId))).reduce((s,e)=>s+Number(e.actual||0),0),planned=expenses.reduce((s,e)=>s+Number(e.planned||0),0);
  $('totalBudget').textContent=money(budget);$('actualTotal').textContent=money(spent);$('plannedTotal').textContent=money(planned);$('remaining').textContent=money(budget-spent);$('budgetProgress').style.width=Math.min(100,budget?spent/budget*100:0)+'%';
  allocation.innerHTML='<h2>Room budgets</h2><p class="workflow-note">Allocate your budget per room. These amounts also appear in My Home and My Projects.</p>'+rooms.map(r=>'<label class="room-budget-row"><span>'+esc(r.name)+'</span><input type="number" min="0" step="0.01" data-room-budget="'+esc(r.id)+'" aria-label="'+esc(r.name)+' budget" value="'+Number(r.budget||0)+'"><span>Spent '+money(r.spent)+'</span></label>').join('')+(rooms.length?'<button class="ms-btn" id="saveRoomBudgets">Save room budgets</button>':'<a class="ms-btn" href="room.html">Add your first room</a>')+'<p id="allocationStatus" role="status"></p>';
  $('saveRoomBudgets')?.addEventListener('click',()=>{const rooms=d.rooms();for(const input of allocation.querySelectorAll('[data-room-budget]')){const value=Number(input.value);if(!Number.isFinite(value)||value<0){$('allocationStatus').textContent='Enter valid, non-negative amounts.';return;}rooms.find(r=>String(r.id)===input.dataset.roomBudget).budget=value;}d.saveRooms(rooms);render();$('allocationStatus').textContent='Room budgets saved.';});
  $('expenseRows').innerHTML=expenses.map((e,i)=>'<tr><td>'+esc(e.name)+'</td><td>'+esc(e.room)+'</td><td>'+esc(e.category)+'</td><td>'+money(e.planned)+'</td><td>'+money(e.actual)+'</td><td>'+esc(e.date||'—')+'</td><td><button type="button" class="ms-btn secondary" data-delete="'+i+'">Delete</button></td></tr>').join('');$('emptyExpenses').hidden=expenses.length>0;
 }
 function saveExpenses(){
  const rooms=d.rooms(),projects=d.read('myspace_projects',[]);
  for(const r of rooms){const total=expenses.filter(e=>String(e.roomId)===String(r.id)).reduce((s,e)=>s+Number(e.actual||0),0);r.spent=Math.max(0,Number(r.spent||0)-Number(r.expenseTotal||0))+total;r.expenseTotal=total;const p=projects.find(p=>String(p.id)===String(r.acceptedProjectId));if(p)p.spent=r.spent;}
  d.write(key,expenses);d.saveRooms(rooms);d.write('myspace_projects',projects);render();
 }
 $('homeBudget').addEventListener('input',()=>{localStorage.setItem(budgetKey,String(Math.max(0,Number($('homeBudget').value||0))));render();});
 $('expenseForm').addEventListener('submit',e=>{e.preventDefault();const roomId=$('expenseRoom').value,r=d.rooms().find(r=>String(r.id)===roomId);const name=$('expenseName').value.trim();
  if(!name){$('expenseName').setCustomValidity('Enter an expense name.');$('expenseName').reportValidity();return;}
  for(const field of [$('plannedCost'),$('actualCost')]){
   if(field.validity.badInput||(field.value&&(!Number.isFinite(field.valueAsNumber)||field.valueAsNumber<0))){field.reportValidity();return;}
  }
  expenses.push({id:crypto.randomUUID(),name,roomId,room:r?.name||'General',category:$('expenseCategory').value,planned:Number($('plannedCost').value||0),actual:Number($('actualCost').value||0),date:$('purchaseDate').value});const homeBudget=$('homeBudget').value;e.target.reset();$('homeBudget').value=homeBudget;saveExpenses();});
 $('expenseName').addEventListener('input',()=> $('expenseName').setCustomValidity(''));
 $('expenseRows').addEventListener('click',e=>{const b=e.target.closest('[data-delete]');if(!b)return;expenses.splice(Number(b.dataset.delete),1);saveExpenses();});render();
})();
