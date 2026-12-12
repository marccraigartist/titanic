import {width,portals,aperture,current,spec,single} from './plan.js'
import {strip,half} from './flights.js'
import {stairZ,landings,run,approaches} from './ship.js'
const {abs,cos,sin,min,max,PI}=Math
export function chart(canvas,d,px,pz,yaw,obstacles,path){
 const g=canvas.getContext('2d'),W=canvas.width,H=canvas.height,K=12
 g.resetTransform();g.clearRect(0,0,W,H)
 g.save();g.translate(W/2,H/2);g.scale(K,K);g.translate(-px,-pz)
 function line(x,z,X,Z,c='#e9dbc1',w=.20){
 g.beginPath();g.moveTo(x,z);g.lineTo(X,Z);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function fill(x,z,X,Z,c){g.fillStyle=c;g.fillRect(x,z,X-x,Z-z)}
 g.beginPath()
 for(let s of [-1,1]){
 let a=max(d.a,px-19),b=min(d.b,px+19)
 for(let i=0;i<=72;i++){let x=a+(b-a)*(s>0?1-i/72:i/72);g.lineTo(x,width(d,x)*s)}
 }
 g.closePath();g.fillStyle='#476774';g.fill();g.lineWidth=.25;g.strokeStyle='#d9e9e5';g.stroke()
 const here=current(d,px,pz)
 for(let r of d.rooms){
 if(r.b<px-18||r.a>px+18)continue
 const k=aperture(r)
 fill(r.a,r.z,r.b,r.Z,r===here?'#875939':r.type==='stairs'||r.type==='grand'?'#776247':'#1f3847')
 for(let side of [-1,1]){
 let x=side>0?r.b:r.a,z=side>0?r.Z:r.z
 let p=r.z;for(let c of portals(r,x)){line(x,p,x,c-.98);p=c+.98}line(x,p,x,r.Z)
 if(!r.door||r.door===side){
 line(r.a,z,r.entry-k,z);line(r.entry+k,z,r.b,z)
 }else line(r.a,z,r.b,z)
 }
 if(r.well){
 const {start,run,join,end,outer,inner}=spec(r)
 function steps(z,Z,length,up){
 fill(start,z,start+length,Z,'#152a39')
 let n=Math.round(length/.34)
 for(let k=0;k<n;k++){
  let x=start+length*(k+.5)/n
  line(x,z,x,Z,up?'#f7d792':'#a2c6d6',.145)
 }
 }
 if(single(r.well,r.i))steps(strip-half,strip+half,end-start,true)
 else{
 if(r.up!==undefined)steps(-inner,inner,run,true)
 else line(start,-inner,start,inner)
 if(single(r.well,r.down))steps(strip-half,strip+half,end-start,false)
 else for(let s of [-1,1]){
 if(r.down!==undefined)steps(inner*s,outer*s,run,false)
 else line(start,inner*s,start,outer*s)
 }
 line(join,-outer,end,-outer);line(end,-outer,end,outer);line(end,outer,join,outer)
 }
 }
 }
 for(let [a,b,z,Z] of obstacles)fill(a,z,b,Z,'#0f212ddd')
 if(d.i===2||d.i===3)for(let [x,s] of landings){
 if(abs(x-px)>22)continue
 let slots=[-stairZ,stairZ,...(d.i===3?approaches(x):[])].sort((a,b)=>a-b)
 let p=-width(d,x);for(let z of slots){if(p<z-.9)line(x,p,x,z-.9);p=max(p,z+.9)}
 line(x,p,x,width(d,x))
 for(let k of [-1,1])for(let j=0;j<9;j++){
 let u=x+s*run*j/9;line(u,stairZ*k-.92,u,stairZ*k+.92,'#f8cd80',.21)
 }
 }
 if(path){
  let u=px,v=pz
  for(let [x,z,i] of path){
   if(i!=null&&i!==d.i)break
   line(u,v,x,z,'#ffda7d',.31);u=x;v=z
  }
 }
 g.translate(px,pz);g.rotate(yaw)
 let grad=g.createLinearGradient(0,0,6,0);grad.addColorStop(0,'#fff2b0ba');grad.addColorStop(1,'#ffda6a00')
 g.beginPath();g.moveTo(0,0);g.arc(0,0,6,-.68,.68);g.fillStyle=grad;g.fill()
 g.beginPath();g.moveTo(1.21,0);g.lineTo(-.7,.7);g.lineTo(-.36,0);g.lineTo(-.7,-.7);g.closePath()
 g.strokeStyle='#142736';g.lineWidth=.43;g.stroke();g.fillStyle='#ffdf86';g.fill();g.restore()
 g.font='bold 20px system-ui';g.fillStyle='#fff5dd';g.shadowColor='#082334';g.shadowBlur=5;g.fillText('AFT',17,28);g.fillText('BOW',W-65,28);g.shadowBlur=0
}
