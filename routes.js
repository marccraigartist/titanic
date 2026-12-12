import {decks,rooms,entry} from './plan.js'
import {journey} from './flights.js'
import {landings,run,stairZ} from './ship.js'
const {abs,hypot,round,min,max,floor}=Math
export const scale=5,columns=270*scale+1,rows=30*scale+1
const size=columns*rows,N=size*decks.length,ox=(columns-1)/2,oz=(rows-1)/2
const encode=(i,x,z)=>i*size+(round(x*scale)+ox)*rows+oz+round(z*scale)
const decode=n=>[(floor(n%size/rows)-ox)/scale,(n%rows-oz)/scale,floor(n/size)]
const neighbours=[rows,1,-rows,-1]
let cell,prev,cost,edges,loaded
export function ready(){
 return loaded??=fetch('./passages.bin').then(r=>r.arrayBuffer()).then(buf=>setup(new Uint8Array(buf))).catch(e=>{loaded=null;throw e})
}
export function setup(data){
 cell=new Uint8Array(N);prev=new Int32Array(N);cost=new Int32Array(N);edges=new Map()
 let pos=0
 for(let n=0;n<N;n+=rows){
  while(data[pos]!==255){
   if(pos>=data.length)throw Error('Incomplete route data')
   cell.fill(1,n+data[pos++],n+data[pos++])
  }
  pos++
 }
 if(pos!==data.length)throw Error('Inconsistent route data')
 // Prefer the middle of a passage to skimming doors or furniture.
 for(let n=0;n<N;n++)if(cell[n]){
  if(!cell[n-rows]||!cell[n+rows]||!cell[n-1]||!cell[n+1])cell[n]=6
  else if(!cell[n-2*rows]||!cell[n+2*rows]||!cell[n-2]||!cell[n+2])cell[n]=2
 }
 function add(i,j,path){
  const p=encode(i,...path[0]),q=encode(j,...path.at(-1))
  if(!cell[p]||!cell[q])throw Error('Missing landing '+[i,j,path])
  let length=0
  for(let u=1;u<path.length;u++)length+=hypot(path[u][0]-path[u-1][0],path[u][1]-path[u-1][1])
  function insert(v,w,points){
   if(!edges.has(v))edges.set(v,[])
   edges.get(v).push({to:w,points,weight:round((length*1.3+2)*scale)})
  }
  insert(p,q,path);insert(q,p,path.slice().reverse())
 }
 for(let r of rooms)if(r.well&&r.down!==undefined){
  add(r.i,r.down,journey(r,1))
  if(journey(r,1).length>2)add(r.i,r.down,journey(r,1,-1))
 }
 for(let [x,s] of landings)for(let z of [-stairZ,stairZ])add(2,3,[[x-s*.58,z],[x+s*(run+.65),z]])
}
function nearest(i,x,z){
 const p=encode(i,x,z)
 if(cell[p])return p
 let best=Infinity,id=-1
 for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
  const n=p+j*rows+k
  if(!cell[n])continue
  const [X,Z]=decode(n),m=hypot(X-x,Z-z)
  if(m<best){best=m;id=n}
 }
 return best<.36?id:-1
}
// Integer-weight Dijkstra. Cost buckets let us reuse the same arrays on a tablet.
// Stairways are edges between precise landing coordinates on separate decks.
export function search(i,x,z,target){
 const start=nearest(i,x,z),end=target?nearest(target.i,...entry(target)):-2
 if(start<0||end===-1)return false
 cost.fill(2147483647);prev.fill(-1);prev[start]=start;cost[start]=0
 const buckets=[[start]]
 for(let t=0;t<buckets.length;t++){
  const batch=buckets[t]
  if(!batch)continue
  for(let n of batch){
   if(n===end)return true
   if(t!==cost[n])continue
   for(let dir of neighbours){
    const m=n+dir
    if(!cell[m])continue
    const price=t+cell[m]
    if(price<cost[m]){
     prev[m]=n;cost[m]=price
     ;(buckets[price]??=[]).push(m)
    }
   }
   if(edges.has(n))for(let {to,weight} of edges.get(n)){
    const price=t+weight
    if(price<cost[to]){
     prev[to]=n;cost[to]=price
     ;(buckets[price]??=[]).push(to)
    }
   }
  }
  buckets[t]=null
 }
 return !target
}
function clear(a,b){
 // Walk the supercover of the line. A diagonal cannot cut across a corner.
 let n=a,dx=floor(b/rows)-floor(a/rows),dz=b%rows-a%rows
 const sx=dx>0?rows:-rows,sz=dz>0?1:-1
 dx=abs(dx);dz=abs(dz)
 let u=0,v=0
 while(u<dx||v<dz){
  const delta=(1+2*u)*dz-(1+2*v)*dx
  if(delta===0&&(!cell[n+sx]||!cell[n+sz]))return false
  if(delta<=0){n+=sx;u++}
  if(delta>=0){n+=sz;v++}
  if(!cell[n]||cell[n]>2&&n!==b&&abs(n-b)>rows+1)return false
 }
 return true
}
export function trace(room){
 const [x,z]=entry(room)
 let p=nearest(room.i,x,z)
 if(p<0||prev[p]<0)return null
 let chain=[p],path=[]
 while(p!==prev[p]){p=prev[p];chain.push(p)}
 chain.reverse()
 for(let i=0;i<chain.length;){
  const n=chain[i],next=chain[i+1]
  const pt=decode(n)
  path.push(pt)
  if(!next)break
  if(floor(n/size)!==floor(next/size)){
   const e=edges.get(n).find(e=>e.to===next),dir=Math.sign(next-n)
   for(let [u,v] of e.points)path.push([u,v,pt[2],dir])
   i++;continue
  }
  let j=i+1
  // Limit each sight line to a single level, including when a route
  // crosses a well deck and immediately climbs back to B.
  while(j+1<chain.length&&floor(n/size)===floor(chain[j+1]/size)&&clear(n,chain[j+1]))j++
  i=j
 }
 path.push([x,z,room.i])
 return path
}
export function route(i,x,z,room){
 return search(i,x,z,room)?trace(room):null
}
