let menu={},stock={},orders={},cart={},admin=false,page='Menu',filter='All',busy=false
const el=id=>document.getElementById(id)
function required(items,dishes){
 const need={}
 items.forEach((item,i)=>dishes[i].recipe.forEach(r=>need[r.ingredient]=(need[r.ingredient]||0)+item.quantity*r.quantity))
 return need
}
const message=s=>el('notice').textContent=s
const money=n=>'€'+n.toFixed(2)
const stamp=t=>t?.toDate().toLocaleString('en-GB')||'—'
const btn=(name,action,cls='')=>`<button class="${cls}" onclick="${action}">${name}</button>`
function go(p){page=p;filter='All';message('');render();scrollTo(0,0)}
function change(id,n){
 cart[id]=(cart[id]||0)+n
 if(!cart[id])delete cart[id]
 render()
}
async function act(fn,success=''){
 if(busy)return
 busy=true;message('Saving…')
 try{const out=await fn();message(success||String(out||''))}
 catch(e){message(e.message)}
 finally{busy=false;render()}
}
el('auth').onclick=()=>admin?act(()=>api.logout()):el('login').showModal()
el('signin').onsubmit=e=>{
 e.preventDefault()
 el('login').close()
 act(async()=>{try{await api.login(el('email').value,el('pass').value)}finally{el('pass').value=''}})
}
function submitOrder(){
 const items=Object.entries(cart).map(([id,quantity])=>({id,quantity,name:menu[id].name,price:menu[id].price}))
 act(async()=>{await api.order(items);cart={};go('Kitchen')},'Order received.')
}
function render(){
 const entries=Object.entries(stock).sort((a,b)=>a[1].name.localeCompare(b[1].name))
 const low=entries.map(x=>x[1]).filter(s=>s.quantity<s.minLevel)
 const all=Object.entries(orders).sort((a,b)=>(b[1].createdAt?.toMillis()||0)-(a[1].createdAt?.toMillis()||0))
 el('auth').textContent=admin?'Sign out':'Staff sign in'
 el('tabs').innerHTML=admin?['Menu','Kitchen','Stock','Reports'].map(p=>btn(p,"go('"+p+"')",p===page?'active':'')).join('')+btn('Load data','act(()=>api.load())'):''
 el('alertBox').innerHTML=low.length?'<p class="warn">Low stock · '+low.map(s=>s.name+' '+s.quantity+' '+s.unit).join(', ')+'</p>':''
 let html=''
 el('basket').innerHTML=''
 if(page==='Menu'){
 const list=Object.entries(Object.keys(menu).length?menu:menuSeed)
 html=`<div class="hero"><small>Vienna &nbsp; / &nbsp; Austrian kitchen</small><h1>Lindenhof Wien</h1><p>${about}</p></div>`
 if(!Object.keys(menu).length)html+='<p>Menu preview · '+(admin?'Click Load data to start taking orders.':'Waiting for the kitchen to publish the menu.')+'</p>'
 html+='<nav>'+['All',...new Set(list.map(([,d])=>d.category))].map(c=>btn(c,"filter='"+c+"';render()",filter===c?'active':'')).join('')+'</nav><div class="grid">'
 for(const [id,d] of list){
 if(filter!=='All'&&filter!==d.category)continue
 html+=`<article><img src="${d.photoPath}" alt="${d.name}"><div class="row"><small>${d.category} · ${d.prepTime} min</small><b>${money(d.price)}</b></div><h3>${d.name}</h3><p>${d.description}</p><details><summary>Recipe · 1 portion</summary>${ingredients(d)}<br><br>${d.method}</details>`
 if(admin&&menu[id])html+=cart[id]?`<div class="row">${btn('−',"change('"+id+"',-1)")} ${cart[id]} portions ${btn('+',"change('"+id+"',1)")}</div>`:btn('+ Add to order',"change('"+id+"',1)",'primary')
 html+='</article>'
 }
 html+='</div>'
 if(Object.keys(cart).length)el('basket').innerHTML='<div class="row">'+Object.entries(cart).map(([id,n])=>n+' × '+menu[id].name).join(' · ')+'<b>'+money(Object.entries(cart).reduce((a,[id,n])=>a+n*menu[id].price,0))+'</b>'+btn('Clear','cart={};render()')+btn('Send to kitchen','submitOrder()')+'</div>'
 }else if(page==='Kitchen'){
 html='<h2>Kitchen tickets</h2><div class="grid">'
 for(const status of ['New','Preparing','Ready']){
 const tickets=all.filter(([,o])=>o.status===status)
 html+='<div><h3>'+status+' · '+tickets.length+'</h3>'
 for(const [id,o] of tickets)html+=`<section><small>Ticket #${id.slice(-5)}</small><p>${o.items.map(i=>i.quantity+' × '+i.name).join('<br>')}</p>Received · ${stamp(o.createdAt)}<br>Completed · ${stamp(o.completedAt)}<p>${status==='Ready'?'':btn(status==='New'?'Start preparing':'Mark ready',"act(()=>api.advance('"+id+"','"+status+"'))",'primary')}</p></section>`
 html+='</div>'
 }
 html+='</div>'
 }else if(page==='Stock'){
 html=`<h2>Stock room</h2><section><h3>Receive a delivery</h3><form id="supply"><select required name="item">${entries.map(([id,s])=>'<option value="'+id+'">'+s.name+' ('+s.unit+')</option>').join('')}</select> <input style="width:145px" required name="amount" type="number" min="1" placeholder="Quantity"> <button class="primary">Add delivery</button></form></section><section><table><tr><th>Ingredient</th><th>On hand</th><th>Minimum</th><th>Storage</th></tr>${entries.map(([,s])=>`<tr class="${s.quantity<s.minLevel?'warn':''}"><td>${s.name}</td><td>${s.quantity} ${s.unit}</td><td>${s.minLevel} ${s.unit}</td><td>${s.storageArea}</td></tr>`).join('')}</table></section>`
 }else{
 const counts={}
 for(const [,o] of all)if(o.status!=='New')for(const i of o.items)counts[i.name]=(counts[i.name]||0)+i.quantity
 html='<h2>All-time reports</h2><section><h3>Completed orders · '+all.filter(([,o])=>o.status==='Ready').length+'</h3></section><section><h3>Most prepared dishes</h3><p>Portions started or ready</p>'+(Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([name,n])=>'<p class="row">'+name+'<b>'+n+'</b></p>').join('')||'No dishes prepared yet.')+'</section><section><h3>Below minimum · '+low.length+'</h3>'+low.map(s=>'<p>'+s.name+' · '+s.quantity+' / '+s.minLevel+' '+s.unit+'</p>').join('')+'</section>'
 }
 el('view').innerHTML=html
 if(el('supply'))el('supply').onsubmit=e=>{
 e.preventDefault()
 const data=new FormData(e.target)
 act(()=>api.deliver(data.get('item'),Number(data.get('amount'))),'Delivery recorded.')
 }
}
render()
setTimeout(()=>{if(!window.api)message('Firebase unavailable. Check your connection and open the published site.')},9000)
