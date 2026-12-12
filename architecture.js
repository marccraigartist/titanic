import {abs,max,min,ceil,cos,sin,PI,TAU,sides,mix} from './build.js'
import {decks,spec,stairRoom,single} from './plan.js'
import {strip,half} from './flights.js'
const oak=0x774025,walnut=0x512916,iron=0x201c18,bronze=0xc3904f,gold=0xe4bb77,milk=0xffebbe
export function hole(r,ceiling=false){
 const q=spec(r)
 if(ceiling&&r.up===undefined)return null
 if(ceiling&&single(r.well,r.i))return [q.start,q.end,strip-half,strip+half]
 return [q.start,q.end,-q.outer,q.outer]
}
// Cut all layers, including the supporting planks under the decorative floor.
export function surface(m,a,b,l,h,y,col,t,u,v,holes){
 let parts=[[a,b,l,h]]
 for(const [x,X,z,Z] of holes){
 let next=[]
 for(const [p,q,j,k] of parts){
 if(p>=X||q<=x||j>=Z||k<=z){next.push([p,q,j,k]);continue}
 let i=max(p,x),e=min(q,X)
 if(p<i)next.push([p,i,j,k])
 if(q>e)next.push([e,q,j,k])
 if(j<z)next.push([i,e,j,z])
 if(k>Z)next.push([i,e,Z,k])
 }
 parts=next
 }
 for(let [p,q,j,k] of parts)m.quad([p,y,j],[q,y,j],[q,y,k],[p,y,k],col,t,(q-p)/u,(k-j)/v,p/u,j/v)
}
export function drawWell(m,r,lamp,chandelier){
 const q=spec(r),{start:a,join:b,end:c,outer:W,inner:w,elaborate:fine}=q
 const polished=fine||['second','after'].includes(r.well),wood=polished?oak:0x485258,cap=polished?walnut:iron
 const box=m.box.bind(m),wire=m.wire.bind(m),rod=m.rod.bind(m),wall=m.wall.bind(m),cyl=m.cyl.bind(m),plane=m.floor.bind(m)
 const pos=i=>decks[i].y-decks[r.i].y
 function newel(x,y,z,glass=false){
 box(x,y+.48,z,.17,.96,.17,wood,polished?1:-1)
 for(let h of [.085,.84,.958])box(x,y+h,z,.217,.057,.217,h===.84?bronze:cap)
 if(glass){
 cyl(x,y+1.053,z,.068,.19,bronze,8,-4)
 cyl(x,y+1.205,z,.142,.194,milk,10,-3,.103)
 cyl(x,y+1.315,z,.094,.056,gold,8,-4,.041)
 }else cyl(x,y+1.042,z,.086,.12,bronze,8,-4,.035)
 }
 function balustrade(x,Y,z,X,y,Z,ornate=false){
 let L=Math.hypot(X-x,Z-z),n=ceil(L/.272)
 const p=(k,h)=>[mix(x,X,k),mix(Y,y,k)+h,mix(z,Z,k)]
 for(let h of [.11,.82,.91])wire(p(0,h),p(1,h),h===.91?.061:.026,h===.91?cap:h===.11?wood:bronze)
 for(let k=0;k<n;k++){
 let s=k/n,e=(k+1)/n,t=(s+e)*.5
 wire(p(s,.1),p(s,.86),.024,iron)
 if(ornate){
 let last
 for(let j=0;j<=10;j++){
 let angle=j*TAU/10,v=p(t+.49*cos(angle)/n,.46+.285*sin(angle))
 if(j)wire(last,v,.013,j%5===0?bronze:iron)
 last=v
 }
 box(...p(t,.46),.058,.089,.058,bronze,-4)
 }else wire(p(s,.25),p(e,.65),.015,iron)
 }
 }
 function flight(x,X,z,Z,y,Y,n){
 const dx=(X-x)/n,rise=(Y-y)/n
 for(let j=0;j<n;j++){
 let u=x+dx*j,H=y+(j+1)*rise,M=u+dx*.5
 box(M,H-.068,(z+Z)*.5,abs(dx)+.012,.107,Z-z,wood,polished?1:-1)
 box(u,H-rise*.5-.06,(z+Z)*.5,.038,rise+.1,Z-z,wood)
 box(M,H-.014,(z+Z)*.5,abs(dx)+.027,.041,Z-z-.132,polished?0xe8ce9d:0x7c8585)
 box(u,H+.005,(z+Z)*.5,.028,.024,Z-z,bronze,-4)
 }
 m.quad([x,y-.19,z],[X,Y-.19,z],[X,Y-.19,Z],[x,y-.19,Z],wood)
 for(let k of [z,Z])wire([x,y-.07,k],[X,Y-.07,k],.11,cap)
 }
 function dial(x,y){
 box(x+.076,y,0,.13,2.19,2*w-.04,oak,2)
 for(let s of sides){
 cyl(x-.155,y,s*(w-.24),.11,2.18,wood,10)
 for(let h of [-1,.96,1.07])cyl(x-.155,y+h,s*(w-.24),.157,.076,bronze,10,-4)
 }
 for(let j=0;j<24;j++)for(let R of [.88,1.01]){
 let pt=k=>[x-.106,y+.52+R*sin(k*PI/24),R*cos(k*PI/24)]
 wire(pt(j),pt(j+1),.042,R<1?bronze:wood)
 }
 rod([x-.157,y,0],[x-.065,y,0],.714,bronze,32,-4)
 wall(x-.169,-.69,x-.169,.69,y-.69,1.38,0xffffff,12)
 }
 function dome(y){
 const cx=a+.7,R=fine&&r.well==='forward'?3.97:3.64,H=1.72
 function point(t,k){return [cx+R*cos(t)*cos(k),y+H*sin(k),R*sin(t)*cos(k)]}
 for(let j=0;j<32;j++){
 let u=TAU*j/32,v=TAU*(j+1)/32
 for(let k=0;k<8;k++){
 let l=k*PI/16,m1=(k+1)*PI/16
 m.quad(point(u,l),point(v,l),point(v,m1),point(u,m1),j%2?0xe8d6ae:0xffefc4,-3)
 wire(point(u,l),point(v,l),.036,iron);wire(point(u,l),point(u,m1),.037,iron)
 }
 for(let h of [-.06,-.17])wire([cx+R*cos(u),y+h,R*sin(u)],[cx+R*cos(v),y+h,R*sin(v)],.07,h<-.1?bronze:wood)
 }
 chandelier(cx,y+.02,0,.88)
 rod([cx,y-.04,0],[cx,y+H,0],.042,bronze,8,-4)
 for(let s of sides){
 let z=s*(R+.24)
 for(let x of [cx-2.84,cx+2.84]){
 cyl(x,y-1.41,z,.116,2.82,wood,10)
 for(let h of [.12,2.48,2.62])cyl(x,y-2.8+h,z,.169,.086,gold,9,-4)
 }
 }
 }
 // Near landings on adjacent levels are part of this same volume. Render
 // their outer walls closed until the visitor reaches the connected storey.
 const here=q.stops.indexOf(r.i),top=q.stops[0],last=q.stops.at(-1)
 let first=max(here-1,0),final=min(here+1,q.stops.length-1)
 for(let k=first;k<=final;k++){
 let i=q.stops[k],Y=pos(i),other=stairRoom(r.well,i),floor=Y+.018
 let next=q.stops[k-1],height=k?pos(next)-Y:decks[i].h
 let topRoom=k===0&&fine
 if(i!==r.i){
 let A=a-3.91,B=c+.55,U=W+1.15
 surface(m,A,B,-U,U,floor,0xfff9ec,fine?8:0,2.35,2.35,k===final?[]:[hole(other)])
 for(let s of sides){
 wall(A,s*U,B,s*U,Y,height,0xfff2dd,polished?2:10,(B-A)/2.4,1)
 wall(s>0?B:A,-U,s>0?B:A,U,Y,height,0xfff2dd,polished?2:10,U*.75,1)
 }
 if(k===first&&!topRoom)plane(A,B,-U,U,Y+height-.1,0xfff2db,3,4,4)
 for(let Z of [-1,1])lamp(a-1.8,Y+height-.13,Z*(W+.1))
 }
 if(topRoom){
 // Ceiling cut for the glazed dome and its surrounding cornice.
 let cx=a+.7,R=r.well==='forward'?3.97:3.64,H=Y+2.79
 let A=i===r.i?r.a:a-3.91,B=i===r.i?r.b:c+.55,U=i===r.i?r.Z:W+1.15
 surface(m,A,B,-U,U,H+.09,0xf3dfba,3,4,4,[[cx-R,cx+R,-R,R]])
 for(let j=0;j<64;j++){
 let p=(t,f)=>[cx+R*cos(t)*f,H+.082,R*sin(t)*f]
 let pp=t=>p(t,1/max(abs(sin(t)),abs(cos(t))))
 let j0=TAU*j/64,j1=TAU*(j+1)/64
 m.quad(p(j0,.99),p(j1,.99),pp(j1),pp(j0),0xf2ddbb)
 }
 dome(H)
 }
 if(single(r.well,i)){
 for(let s of sides){
 let z=strip+s*half
 balustrade(a,Y,z,c,Y,z)
 newel(c,Y,z)
 }
 balustrade(a,Y,strip-half,a,Y,strip+half)
 continue
 }
 // Railings guard the outer edges on every occupied deck.
 for(let s of sides){
 let z=W*s
 balustrade(a,Y,z,c,Y,z,fine&&k===0)
 newel(a,Y,z,polished);newel(c,Y,z)
 }
 if(k===0){
 balustrade(a,Y,-w,a,Y,w,fine)
 for(let s of sides)newel(a,Y,s*w,true)
 }
 if(i===last)for(let s of sides)balustrade(a,Y,s*w,a,Y,s*W)
 if(k>=final)continue
 let l=q.stops[k+1],y=pos(l),mid=(y+Y)*.5
 if(single(r.well,l)){
 flight(c,a,strip-half,strip+half,y,Y,16)
 for(let s of sides)balustrade(a,Y,strip+s*half,c,y,strip+s*half)
 balustrade(a,Y,w,a,Y,W)
 continue
 }
 let n=ceil((mid-y)/.176)
 // A wide centre flight meets both return flights at a half landing.
 flight(a,b,-w,w,y,mid,n)
 for(let s of sides){
 let z=s*w,Z=s*W
 flight(b,a,min(z,Z),max(z,Z),mid,Y,n)
 balustrade(a,y,z,b,mid,z,fine)
 balustrade(b,mid,z,a,Y,z,fine)
 newel(a,y,z,fine);newel(b,mid,z)
 wire([b,mid+.91,Z],[a,Y+.91,Z],.054,cap)
 }
 box((b+c)*.5,mid-.093,0,c-b+.01,.19,W*2,wood,polished?1:-1)
 plane(b,c,-W,W,mid+.008,0xffedd1,polished?8:17,2.2,2.2)
 wall(c,-W,c,W,mid-.18,Y-mid+1.87,0xffeeee,polished?2:10,W*.8,1)
 if(k===0&&fine)dial(c-.184,mid+1.48)
 else{
 box(c-.061,mid+1.47,0,.1,1.12,1.84,bronze,-4)
 wall(c-.12,-.807,c-.12,.807,mid+.991,.95,0xffffff,polished?14:13)
 }
 for(let s of sides){
 let z=W*s
 wall(a,z,c,z,y,Y-y,0xffe7cc,polished?2:10,2,1)
 cyl(c-.168,mid+1.72,z*.77,.103,.31,milk,8,-3)
 }
 }
}

