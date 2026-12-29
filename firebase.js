import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'
import {getFirestore,doc,collection,onSnapshot,runTransaction,serverTimestamp,addDoc} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js'
const app=initializeApp({
 apiKey:"AIzaSyBLxOi3O92VCoc6F-bF7XTGET2Y7pm2uZI",
 authDomain:"kitchen-sarpgencr09.firebaseapp.com",projectId:"kitchen-sarpgencr09",
 storageBucket:"kitchen-sarpgencr09.firebasestorage.app",messagingSenderId:"260670630798",
 appId:"1:260670630798:web:2df1f599b74c296ef392df"
})
const auth=getAuth(app),db=getFirestore(app),ref=(c,id)=>doc(db,c,id)
let stops=[]
function listen(c,apply){
 return onSnapshot(collection(db,c),s=>{
 apply(Object.fromEntries(s.docs.map(d=>[d.id,d.data()])))
 render()
 },e=>message(e.message))
}
listen('menuItems',v=>menu=v)
onAuthStateChanged(auth,user=>{
 stops.forEach(stop=>stop())
 admin=user?.uid==='bcygHxFkR2doau9oF7n4MQkJpVp2'
 stock={};orders={};cart={};page='Menu'
 if(admin)stops=[listen('stock',v=>stock=v),listen('orders',v=>orders=v)]
 else if(user){message('This account has no kitchen access.');signOut(auth)}
 render()
})
function movement(tx,ingredient,change,reason){
 tx.set(doc(collection(db,'stockMovements')),{ingredient,change,reason,createdAt:serverTimestamp()})
}
window.api={
 login:(email,password)=>signInWithEmailAndPassword(auth,email,password),
 logout:()=>signOut(auth),
 load:()=>runTransaction(db,async tx=>{
 const entries=[...Object.entries(menuSeed).map(([id,v])=>[ref('menuItems',id),v]),...Object.entries(stockSeed).map(([id,v])=>[ref('stock',id),v])]
 const snaps=await Promise.all(entries.map(([r])=>tx.get(r)))
 let count=0
 entries.forEach(([r,v],i)=>{
 if(!snaps[i].exists()){
 tx.set(r,v);count++
 if(r.parent.id==='stock')movement(tx,r.id,v.quantity,'Opening stock')
 }
 })
 return count+' new records added. Existing quantities preserved.'
 }),
 order:items=>addDoc(collection(db,'orders'),{items,status:'New',createdAt:serverTimestamp(),completedAt:null}),
 deliver:(id,n)=>runTransaction(db,async tx=>{
 if(!Number.isSafeInteger(n)||n<=0)throw Error('Enter a positive whole quantity.')
 const r=ref('stock',id),s=(await tx.get(r)).data()
 tx.update(r,{quantity:s.quantity+n});movement(tx,id,n,'Delivery')
 }),
 advance:(id,expected)=>runTransaction(db,async tx=>{
 const r=ref('orders',id),o=(await tx.get(r)).data()
 if(o.status!==expected)throw Error('Order already updated.')
 if(expected==='Preparing'){tx.update(r,{status:'Ready',completedAt:serverTimestamp()});return}
 if(expected!=='New')throw Error('Order already closed.')
 const dishes=await Promise.all(o.items.map(i=>tx.get(ref('menuItems',i.id))))
 const need=required(o.items,dishes.map(d=>d.data()))
 const records=await Promise.all(Object.keys(need).map(k=>tx.get(ref('stock',k))))
 for(const s of records){
 const v=s.data(),n=need[s.id]
 if(!v||v.quantity<n)throw Error('Cannot prepare. '+(v?.name||s.id)+' needs '+n+' '+(v?.unit||'')+', available '+(v?.quantity||0)+'.')
 }
 for(const s of records){
 const n=need[s.id]
 tx.update(s.ref,{quantity:s.data().quantity-n})
 movement(tx,s.id,-n,'Order '+id)
 }
 tx.update(r,{status:'Preparing',startedAt:serverTimestamp()})
 })
}
message('')
