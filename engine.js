import {makeTextures,Mesh,cos,sin,PI,TAU,clamp,mix,plus,sub,scale,cross,unit,min,max,abs,sqrt,hypot,rng} from './build.js'
import {ship,stacks,iceberg} from './ship.js'
export const events=[[0,'Iceberg collision'],[20,'Midnight · 15 April'],[25,'Lifeboats are uncovered'],[35,'First wireless distress call'],[65,'First lifeboat lowered'],[120,'Last distress rocket'],[145,'Last lifeboat lowered'],[150,'Final wireless signal'],[158,'The lights fail'],[158.35,'The hull breaks apart'],[160,'Titanic has foundered']]
export const times=[65,75,80,95,105,115,121,127,72,83,96,112,117,124,130,134,140,158,145,158];
const poseKeys=[[0,0,0,0],[5,.2,1.7,.15],[20,1.1,2,.55],[40,1.7,1.2,1],[62,2.4,.1,1.44],[84,3.4,-1.9,1.8],[110,4.1,-3,2.8],[130,5.3,-4,3.8],[143,6.3,-4.6,4.6],[150,8.9,-3.7,5.8],[155,11.8,-3.2,7.6],[157,15.1,-2.8,9.2],[158.28,19,-1.9,11.9],[158.7,26,-1.1,29],[159.1,35,0,60],[160,53,0,166]]
export function tween(keys,t){
 for(let i=1;i<keys.length;i++)if(t<=keys[i][0])return keys[i].map((v,j)=>mix(keys[i-1][j],v,clamp((t-keys[i-1][0])/(keys[i][0]-keys[i-1][0]))))
 return keys[keys.length-1]
}
export function pose(t){let [_,tilt,list,drop]=tween(poseKeys,t),p=-tilt*PI/180,r=list*PI/180;
 let [T,ang,Y,X]=tween([[158.28,19,-11.9,0],[158.54,6,-5.5,-1],[158.77,10,-8,-1],[159.25,29,-28,-6],[159.62,53,-77,-28],[159.88,66,-117,-52],[160,69,-145,-63]],t),b=-ang*PI/180;
 return {p,r,y:-drop,b,Y,X,broken:t>158.28}}
export function world([x,y,z],P,back=false){let {p,r,b}=P,a=back&&P.broken?b:p,d=y*cos(r)-z*sin(r);return [x*cos(a)-d*sin(a)+(back&&P.broken?P.X:0),x*sin(a)+d*cos(a)+(back&&P.broken?P.Y:P.y),z*cos(r)+y*sin(r)]}
export function water(t,x,y,P){
 let sea=world([x,y,0],P,x<-23)[1];
 if(t<0)return -800;
 let start=tween([[-135,157],[-89,155],[-68,152],[-35,144],[-20,136],[0,120],[24,91],[42,50],[62,18],[78,6],[101,0],[135,0]],x)[1];
 let delay=max(0,sea+6)*.36;
 return mix(min(sea-3,-2),0,clamp((t-start-delay)/max(2,10-.045*start))) 
}
export async function init(canvas){
 let {instance:{exports:w}}=await WebAssembly.instantiate(await (await fetch('./atlantic.wasm')).arrayBuffer());
 w.init();let label=makeTextures(w),a=new Float32Array(w.memory.buffer,w.parameters(),200);
 let m=new Mesh(new Float32Array(w.memory.buffer,w.triangles(),5500000));let ctx=canvas.getContext('2d',{alpha:false});
 const rnd=rng(845),puffs=[],spray=[];
 let smoke=document.createElement('canvas');smoke.width=smoke.height=128;let sc=smoke.getContext('2d');
 for(let i=0;i<70;i++){let x=35+rnd()*58,y=35+rnd()*58,r=10+rnd()*24;let g=sc.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(48,44,44,.3)');g.addColorStop(1,'rgba(101,108,112,0)');sc.fillStyle=g;sc.fillRect(x-r,y-r,2*r,2*r)}
 for(let i=0;i<60;i++)puffs.push([rnd(),rnd(),rnd(),rnd()]);
 for(let i=0;i<1000;i++)spray.push([rnd(),rnd(),rnd(),rnd()]);
 let mem,wid=0,ht=0,eye,F,R,U,f;
 function project(p){
 let [x,y,z]=sub(p,eye),d=x*F[0]+y*F[1]+z*F[2];if(d<.25)return null;
 let k=f/d;return [wid*.5+k*(x*R[0]+y*R[1]+z*R[2]),ht*.5-k*(x*U[0]+y*U[1]+z*U[2]),k]
 }
 function exterior(){m.n=0;m.oy=0;m.flag=0;ship(m);iceberg(m);w.shadows(m.n,0,11,0,7.3)}
 exterior()
 function render({width,height,cam,aim,up=[0,1,0],fov=33,night=0,dusk=0,time=0,t=-1,P=pose(t),inside=false,line=0,walk=false,gear=false}){
 let W=width,H=height;
 if(wid!==W||ht!==H){wid=canvas.width=W;ht=canvas.height=H;mem=new ImageData(new Uint8ClampedArray(w.memory.buffer,w.bitmap(),W*H*4),W,H)}
 f=H*.5/Math.tan(fov*PI/360);
 eye=cam;F=unit(sub(aim,eye));R=unit(cross(F,up));U=cross(R,F);
 let on=t>=158?0:t>=157.88&&sin(t*94)<-.4?.24:1;
 let moving=t<0?1:clamp(1-t/5);
 a.set([...eye,...R,...U,...F,f,night,dusk,on,time,moving,t,line,+inside,walk?420:2400,cos(P.p),sin(P.p),cos(P.r),sin(P.r),P.y,+P.broken,cos(P.b),sin(P.b),P.Y,P.X]);
 a.set(times,60);
 w.render(W,H,m.n);
 ctx.putImageData(mem,0,0);
 if((!walk||gear)&&eye[1]>17){
 for(let i=0;i<3&&t<9;i++){
 for(let [s,o,v,j] of puffs){let k=(time*.063+s)%1,l=k*125;
 let p=world([stacks[i]-3.2-l,38.02+sqrt(k)*17+k*15*(v-.5),(j-.5)*k*9],P);
 let pt=project(p);if(!pt)continue;
 let [x,y,r]=pt,D=(6+k*27)*r;
 ctx.globalAlpha=(1-k)*(.07+.035*o)*clamp(1-t/9)*clamp(k*38);
 ctx.drawImage(smoke,x-D*.61,y-D*.55,D*1.22,D);
 }}
 ctx.globalAlpha=1;
 if(!walk&&moving>.1&&eye[0]>-35){
 ctx.fillStyle=night>.6?'#6391a9':'#efffff';
 for(let [l,j,u,d] of spray){let k=(l+time*.65)%1;let x=135-k*16,q=(135-x)*.33+.26+j*1.7*k;
 let p=project([x,Math.pow(u,4)*1.36*sin(PI*k)+.1,q*(d>.5?1:-1)]);if(!p)continue;
 ctx.globalAlpha=(1-k)*moving*.8;ctx.fillRect(p[0],p[1],.2*p[2]+.55,.14*p[2]+.36)}
 ctx.globalAlpha=1;
 }
 }
 if(t>=65&&t<120&&(t-65)%7<.15&&!inside){
 let k=((t-65)%7)/.15;
 let p=project([-15,45+60*k,-35]);if(p){let [x,y,d]=p;ctx.save();ctx.globalCompositeOperation='lighter';let r=7*d;let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fffce8');g.addColorStop(1,'#ffeed000');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
 }
 }
 return {render,m,w,label,exterior,project}
}

