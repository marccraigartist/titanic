import {sin,cos,PI,TAU,abs,max,min,hypot,round,floor,plus,sub,scale,clamp,mix,sides,tint,rng} from './build.js'
const white=0xf3f1e7,iron=0x23252b,brass=0xc9994a,teak=0x895335,win=0xffc778;
// One set of hull sections is shared by the skin, planking, bulwarks and rails.
export const stations=[...Array.from({length:15},(_,i)=>{
 let a=i*PI/28;return [-128.53-6*cos(a),6.64*sin(a)]
}),[-124,8.1],[-117,9.55],[-107,10.95],[-92,12.6],[-76,13.58],[-58,14.04],[-42,14.097],[38,14.097],[60,13.93],[75,13.2],[90,11.4],[102,9.25],[112,6.9],[125,3.1],[134.53,0]];
export function beam(x){for(let i=1;i<stations.length;i++){let [a,b]=stations[i-1],[c,d]=stations[i];if(x<=c)return mix(b,d,clamp((x-a)/(c-a)))}return 0}
export const sheer=x=>Math.pow(max(0,abs(x)-83)/(134.53-83),2)*(x>0?3.12:1.68);
export const boat=17.68,stacks=[55.3,20,-15.3,-50.6],boatX=[69,59.4,49.8,40.2,-39,-48.6,-58.2,-67.8];
export const boatSide=x=>x===69?13.16:11.87,boatLen=x=>x===69?7.3:9.05;
const cut=[-134.53,-103,-83,-76,-23,76,83.5,96,134.53]
const sections=[...new Set([...stations.map(v=>v[0]),...cut,...Array.from({length:135},(_,i)=>i*2-134)])].sort((a,b)=>a-b)
function pieces(a,b,fn){let p=a;for(let x of sections)if(x>a&&x<b){fn(p,x);p=x}if(p<b)fn(p,b)}
export const wells=[[-103,-83],[83.5,96]],landings=[[-103,1,8.42],[-83,-1,10.98],[83.5,1,2.56],[96,-1,2.12]];
export const stairZ=5.1,run=4.24;
export function wellAt(x){return wells.some(([a,b])=>x>a&&x<b)}
export function Blevel(x,z=0){
 if(!wellAt(x))return 12.04+sheer(x)
 if(abs(abs(z)-stairZ)<1.01)for(let [a,s] of landings){
 let t=(x-a)*s/run;if(t>=0&&t<1)return 9.30+(1-t)*(2.74+sheer(a))
 }
 return 9.30
}
function deck(m,a,b,y,curve=false){
 pieces(a,b,(p,x)=>{
 let z=beam(p),Z=beam(x),h=y+(curve?sheer(p):0),H=y+(curve?sheer(x):0)
 m.quad([p,h,-z],[x,H,-Z],[x,H,Z],[p,h,z],0xffffff,0,(x-p)/3,(z+Z)/5,(p+135)/3,-z/5)
 })
}
function fence(m,a,b,n){
 for(let j=0;j<=n;j++){
 let [x,y,z]=a.map((u,i)=>mix(u,b[i],j/n))
 m.box(x,y+.53,z,.062,1.06,.062,white)
 }
 for(let k=1;k<=4;k++){
 let off=[0,k*.268,0];m.wire(plus(a,off),plus(b,off),k===4?.052:.018,k===4?teak:white)
 }
}
export function rail(m,a,b,y,width=0){
 for(let s of sides){
 if(width){for(let x=a;x<b;x+=10)fence(m,[x,y,s*width],[min(b,x+10),y,s*width],6)}
 else pieces(a,b,(x,X)=>{
 let pt=t=>[t,y+sheer(t),s*max(0,beam(t)-.083)];fence(m,pt(x),pt(X),0+1)
 })
 }
}
function hull(m,walk=false){
 const rnd=rng(455)
 const levels=[[-10.54,.39],[-10.1,.76],[-9.25,.89],[-7.6,.97],[-5,1],[-2,1],[.35,1],[2.5,1],[4.76,1],[7.1,1],[9.05,1],[9.30,1]];
 function point(x,j,s){let [y,k]=levels[j],f=clamp((-x-86)/48.53),a=clamp((x-86)/48.53),end=clamp((9-y)/15);
 let counter=f*f*clamp((9-y)/14)
 return [x+counter*counter*(3-2*counter)*11-a*a*end*1.25,y+sheer(x)*clamp((y+6)/15),s*beam(x)*k*(1-.91*f*end-.37*a*end)]}
 pieces(-134.53,134.53,(prev,x)=>{
 let centre=(prev+x)*.5,well=wellAt(centre),upper=centre>=-83&&centre<=83.5
 for(let s of sides){
 if(!walk)for(let j=1;j<levels.length;j++){
 let a=point(prev,j,s),b=point(x,j,s),c=point(x,j-1,s),d=point(prev,j-1,s);
 if(j===11)m.quad(a,b,c,d,0xedb855)
 else if(j<=6)m.quad(a,b,c,d,tint(0xb44029,j<5?.73:.92))
 else m.quad(a,b,c,d,0x929eab,10,(x-prev)/6,(a[1]-d[1])/4,(prev+135)/6,-a[1]/4)
 }
 let Z=beam(x)*s,z=beam(prev)*s,Y=9.3+sheer(x),y=9.3+sheer(prev);
 let rise=well?.86:2.74
 m.quad([prev,y+rise,z],[x,Y+rise,Z],[x,Y,Z],[prev,y,z],upper||well?white:0x212630);
 if(well){
 m.quad([prev,y,z],[x,Y,Z],[x,9.28,Z],[prev,9.28,z],white);
 m.wire([prev,y+rise,z],[x,Y+rise,Z],.062,teak)
 }
 if(upper){
 m.quad([prev,14.78,z],[x,14.78,Z],[x,12.04,Z],[prev,12.04,z],white)
 for(let h of [12.04,14.69])m.wire([prev,h,z],[x,h,Z],.095,white);
 }
 }
 if(!walk)m.quad(point(prev,0,1),point(x,0,1),point(x,0,-1),point(prev,0,-1),0x802f25)
 })
 if(!walk){
 for(let s of sides)for(let x=-126;x<127;x+=2.77){
 for(let j=0;j<5;j++){
 let px=x+(j%2)*.62,upper=px>-82.3&&px<83;
 if((j<4&&rnd()<.12)||(j===0&&abs(px)>88)||(j===3&&wellAt(px))||(j===4&&!upper))continue
 let y=[1.9,4.48,7.24,10.55,13.42][j]+sheer(px),bright=rnd()>.12?win:0x563d29;
 if(j>=3&&upper){
 let w=j===4?.67:.44;
 for(let v of [0,1]){
 let u=w+.06*(1-v),z=(beam(px)+.05+v*.04)*s,dx=(beam(px+u)-beam(px-u))*.5*s
 m.wall(px-u,z-dx,px+u,z+dx,y-u*.8,u*1.76,v?bright:teak,v?-2:-1)
 }
 }else{
 // Portholes below the sheer strake follow the actual rows of plates.
 // At the counter, the lower rows are set in from the edge of the deck.
 let port=(dx,dy)=>{
 let X=px+dx
 if(j===3)return [X,y+dy,s*(beam(X)+.026)]
 let row=[6,7,9][j],low=point(X,row,s),high=point(X,row+1,s)
 let f=clamp(([1.9,4.48,7.24][j]+dy-levels[row][0])/(levels[row+1][0]-levels[row][0]))
 return [mix(low[0],high[0],f),mix(low[1],high[1],f),mix(low[2],high[2],f)+s*.029]
 }
 let p=a=>port(.19*cos(a),.19*sin(a)),c=port(0,0)
 for(let k=0;k<8;k++)m.tri(c,p(k*PI/4),p((k+1)*PI/4),bright,-2)
 }
 }
 }
 for(let s of sides){
 for(let i=0;i<40;i++){let x=118+i*.21,X=x+.21;
 let z=(beam(x)+.09)*s,Z=(beam(X)+.09)*s;
 m.quad([x,10.3+sheer(x),z],[X,10.3+sheer(X),Z],[X,5+sheer(X),Z],[x,5+sheer(x),z],0xfff4c1,11,s/40,1,s>0?i/40:1-i/40)}
 m.rod([126,9.1,2.8*s],[126,9.1,3.18*s],.66,iron,16);
 m.rod([-126,-5,4*s],[-102,-6.8,6.7*s],.54,iron,12);
 }
 // Lettering follows the curved transom. Each vertex stays just clear of its plate.
 for(let j=-7;j<7;j++){
 let P=(k,h)=>{let [x,z]=stations[abs(k)];return [x-.047,h+sheer(x),z*Math.sign(k)*1.005]}
 m.quad(P(j,11.99),P(j+1,11.99),P(j+1,9.4),P(j,9.4),0xfff0cb,48,1/14,1,(j+7)/14,0)
 }
 for(let z of [-5,0,5]){
 let x=z?-115:-122;
 m.rod([x-1,-6.3,z],[x+5,-6.3,z],.7,brass,14);
 for(let j=0;j<3;j++){let a=TAU*j/3,u=sin(a),v=cos(a);
 m.rod([x,-6.3,z],[x+.6,-6.3+u*3.5,z+v*3.5],.4,brass,10,-4,.8)}
 }
 m.box(-125,-4,0,3,11,.31,iron);
 }
}

function house(m,a,b,w,y,h,windows=2,c=white){
 m.box((a+b)/2,y+h/2,0,b-a,h,w*2,c);
 m.box((a+b)/2,y+h,0,b-a+.32,.24,w*2+.34,white);
 if(!windows)return;
 for(let s of sides){
 for(let x=a+windows*.6;x<b-.38;x+=windows){
 let z=(w+.025)*s,dx=windows*.245;
 m.wall(x-dx-.08,z,x+dx+.08,z,y+.76,1.3,teak);
 m.wall(x-dx,z+.02*s,x+dx,z+.02*s,y+.83,1.14,win,-2)
 }
 for(let z=-w+.84;z<w-.3;z+=1.43){let x=s>0?b+.04:a-.04;
 m.wall(x,z-.44,x,z+.44,y+.78,1.23,win,-2)}
 }}
function davit(m,x,z){
 let s=Math.sign(z);
 for(let v of [-3.7,3.7]){
 let a=x+v,b=z+s*1.18;
 m.rod([a,boat,b],[a,boat+2.5,b],.135,white,7,-1,.095);
 m.rod([a,boat+2.5,b],[a,boat+3.6,z+.4*s],.11,white,7);
 m.rod([a,boat+3.6,z+.4*s],[a,boat+3.6,z-.28*s],.085,white,7);
 m.wire([a,boat+3.6,z],[a,boat+.51,z],.038,0x4b3b27);
 m.wire([a,boat+.6,b],[a+1,boat,b],.052,white)
 }}
export function lifeboat(m,x,y,z,l=8.95,w=1.38){
 let prev;
 for(let i=0;i<=14;i++){let f=i/7-1,h=y+.26*f*f,X=x+f*l/2,W=w*(1-f*f*.95);
 if(prev){let [p,q,r]=prev;
 for(let s of sides){
 m.quad([p,q,z+s*r],[X,h,z+s*W],[X,h-.42,z+s*W*.77],[p,q-.42,z+s*r*.77],0xf6eedf);
 m.quad([p,q-.42,z+s*r*.77],[X,h-.42,z+s*W*.77],[X,h-.9,z+s*W*.27],[p,q-.9,z+s*r*.27],0xddd2b9);
 m.wire([p,q,z+s*r],[X,h,z+s*W],.059,teak);
 m.quad([p,q,z+s*r],[X,h,z+s*W],[X,h+.19,z],[p,q+.19,z],0xbca584)
 }
 if(i%3===0)m.wire([X,h,z-W],[X,h+.07,z+W],.05,teak)
 }prev=[X,h,W]}
}
export function boatGear(m,walking=false){
 rail(m,-76,76,boat,13.59);
 let idx=0;
 for(let s of sides){
 for(let x of boatX){
 let z=boatSide(x)*s;davit(m,x,z);m.flag=10+idx++;
 lifeboat(m,x,boat+1.89,z,boatLen(x));m.flag=0;
 }
 for(let j=0;j<2;j++){m.flag=10+idx++;lifeboat(m,62-j*8,21.35,s*5.4,7.8,1.05);m.flag=0}
 for(let j=-33;j<34;j+=8){
 for(let k=0;k<5;k++){
 m.box(j,boat+.44,s*(12.34+.13*k),2,.069,.11,teak);
 m.box(j,boat+.58+.099*k,s*(12.86+k*.018),2,.084,.062,teak)
 }
 for(let v of sides){
 m.box(j+.91*v,boat+.55,s*12.6,.073,.26,.077,iron)
 m.box(j+.91*v,boat+.71,s*12.61,.097,.054,.59,teak)
 }
 for(let v of sides)m.box(j+.81*v,boat+.2,s*12.55,.1,.42,.43,iron)
 }
 }
 for(let [idx,x] of stacks.entries()){
 let y=boat+3.25;
 if(!walking)m.box(x,boat+1.5,0,9,3.1,10,white);
 for(let s of sides){
 if(!walking)for(let j=0;j<8;j++)m.box(x,boat+1+j*.147,s*5.13,6,.084,.21,0x57616a);
 for(let v of sides){
 let z=s*5.75,X=x+v*3.75;
 m.cyl(X,y-1.3,z,.56,4.4,white,12);
 m.rod([X,y+.88,z],[X+v*1.12,y+1.03,z],.58,white,12,-1,.91);
 m.rod([X+v*1.12,y+1.03,z],[X+v*1.15,y+1.03,z],.78,0x3a3333,12);
 }
 }
 function ring(h,r,a){return [x+4.41*r*cos(a)-h*.189,y+h,3.6*r*sin(a)]}
 for(let j=0;j<42;j++){
 let a=TAU*j/42,b=TAU*(j+1)/42;
 for(let [h,H,c] of [[0,.32,iron],[.32,12.47,0xe5a451],[12.47,17.46,0x232327],[17.46,17.64,0x181721]]){
 m.quad(ring(h,1,a),ring(h,1,b),ring(H,1,b),ring(H,1,a),c)}
 m.tri(ring(17.6,1,a),ring(17.6,1,b),ring(17.6,0,0),0x101114)
 for(let h=1;h<17;h+=2)m.wire(ring(h,1.003,a),ring(h,1.003,b),.021,h<12?0xc48d48:iron)
 }
 for(let s of sides)for(let v of sides){
 for(let i=0;i<2;i++){
 let X=x+v*(8+i*4),Z=s*(8.65-i*.4)
 m.wire([x-2.25+v*(2.7-i),y+12.38+i*.2,s*(2.85+i*.34)],[X,boat+.07,Z],.048,0x363132)
 m.box(X,boat+.055,Z,.28,.11,.22,iron)
 }
 }
 m.rod([x+4.6,y,0],[x+1.65,y+17.6,0],.24,0xa77137,9);
 for(let v of sides){m.rod([x+2.4,y+11.7,v*.63],[x+2.4,y+13.8,v*.63],.18,brass,8);m.cyl(x+2.4,y+13.65,v*.63,.29,.42,brass)}
 }
 for(let x of [-61,-32,-3,25.74]){
 for(let s of sides){m.cyl(x,boat+1,s*6.4,.38,2,white);m.rod([x,boat+2,s*6.4],[x,boat+2,s*7.1],.37,white,10,-1,.49);m.rod([x,boat+2,s*7.1],[x,boat+2,s*7.14],.43,iron,10)}
 }}
// Doors open directly onto C Deck when that interior is in memory.
export function approaches(x){
 const z=landings.find(v=>v[0]===x)[2]
 return x===-103?[-z,0,z]:[-z,z]
}
export function endDecks(m,i=-1,block=()=>{}){
 for(let [a,b] of [[-134.53,-103],[96,134.53]]){
 deck(m,a,b,12.04,true);rail(m,a,b,12.04);
 let f=a>0?1:-1;
 for(let x of (f>0?[103,113,119]:[-112,-120])){
 let h=12.04+sheer(x),w=x>=113?1.69:3.2;
 m.box(x,h+.42,0,4.8,1.05,2*w,white);
 for(let z=-w+.28;z<w;z+=.56)m.box(x,h+.98,z,4.9,.12,.55,teak,1);
 for(let z of sides)m.box(x,h+1,z*w*.68,5,.09,.11,brass,-4)
 if(i===2)block(x,0,4.92,2*w+.1)
 for(let s of sides){
 if(x===119)continue;let z=s*(beam(x)-1.32);m.cyl(x,h+.48,z,.38,.91,iron);m.cyl(x,h+1,z,.54,.16,iron)
 if(i===2)block(x,z,.87,.87)
 }
 }
 }
 // A raised docking platform, stays, helm and compact engine telegraphs.
 const bx=-108.3,by=12.04+sheer(bx)
 m.box(bx,by+2.52,0,2.4,.21,17.8,white);m.floor(bx-1.2,bx+1.2,-8.9,8.9,by+2.63,0xffffff,0,3,5)
 for(let s of sides){
 fence(m,[bx+s*1.14,by+2.63,-8.84],[bx+s*1.14,by+2.63,8.84],12);
 fence(m,[bx-1.14,by+2.63,s*8.84],[bx+1.14,by+2.63,s*8.84],2)
 for(let z of [-7.5,-2.45,2.45,7.5]){
 let x=bx+s*.83;m.box(x,by+1.16,z,.17,2.63,.17,white)
 for(let v of sides)m.wire([x,by+1.32,z],[x,by+2.47,z+v*1.15],.063,white)
 if(i===2)block(x,z,.22,.22)
 }
 m.cyl(bx,by+3.16,s*6.2,.135,1.08,brass,10,-4)
 m.rod([bx-.17,by+3.71,s*6.2],[bx+.17,by+3.71,s*6.2],.31,brass,14,-4)
 }
 m.box(bx,by+3.13,0,.38,1,.33,teak)
 for(let j=0;j<24;j++){
 let pt=(j,r)=>[bx-.25,by+3.7+r*sin(j*PI/12),r*cos(j*PI/12)]
 m.wire(pt(j,.54),pt(j+1,.54),.05,teak);if(j%3===0)m.wire(pt(j,0),pt(j,.72),.035,brass)
 }
 for(let x of [-129,-125,124])for(let s of sides){
 let z=s*min(beam(x)-1.35,3.4),y=12.04+sheer(x)
 m.box(x,y+.07,z,1.86,.19,.84,iron)
 for(let u of sides){m.cyl(x+.51*u,y+.45,z,.24,.76,iron,10);m.cyl(x+.51*u,y+.85,z,.296,.132,iron,10)}
 if(i===2)block(x,z,1.86,.84)
 for(let j=0;j<5;j++)for(let k=0;k<16;k++){
 let p=t=>[x+.52*cos(t*PI/8),y+.22+j*.071,z+.33*sin(t*PI/8)]
 m.wire(p(k),p(k+1),.045,0xc59c66)
 }
 }
 const pole=-133.28,py=12.04+sheer(pole);
 m.rod([pole,py,0],[pole-1.34,py+6.28,0],.106,teak,8,-1,.048)
 m.cyl(pole-1.34,py+6.33,0,.12,.16,brass,9,-4)
 for(let k=0;k<18;k++){
 let p=(u,h)=>[pole-1.28-u*4.3+h*.39,py+6.13-h*2.12-u*.55,.19*sin(11*u+.75*h)]
 m.quad(p(k/18,0),p((k+1)/18,0),p((k+1)/18,1),p(k/18,1),0xffffff,49,1/18,1,k/18)
 }
 for(let [a,b] of wells){
 deck(m,a,b,9.3)
 let x=(a+b)/2
 m.box(x,9.75,0,4,.89,3.54,white)
 for(let j=0;j<8;j++)m.box(x,10.26,-1.57+j*.45,4.1,.14,.44,teak)
 if(i>=2)block(x,0,4.15,3.6)
 }
 for(let [x,f] of landings){
 let w=beam(x),y=12.04+sheer(x),H=y-9.30;
 let p=-w,open=approaches(x);
 for(let z of open){
 m.wall(x,p,x,z-.91,9.30,H,white);p=z+.91
 m.wall(x,z-.91,x,z+.91,11.54,H-2.24,white)
 for(let s of sides)m.box(x,10.41,z+s*.91,.19,2.22,.1,teak)
 m.box(x,11.53,z,.2,.13,1.92,teak)
 if(i!==3){
 for(let s of sides){
 m.box(x,10.41,z+s*.44,.1,2.22,.87,0xffdfbc,2)
 m.box(x+f*.08,10.88,z+s*.44,.07,.7,.54,win,-2)
 }
 }
 }
 m.wall(x,p,x,w,9.30,H,white)
 if(abs(x)<90){
 // End of the bridge deck superstructure.
 if(i!==2){
 m.wall(x,-w,x,w,12.04,2.74,white)
 for(let z=-11.4;z<=11.5;z+=1.63){
 m.box(x+f*.05,13.5,z,.11,1.46,1.03,teak);
 m.box(x+f*.11,13.5,z,.05,1.27,.9,win,-2)
 m.box(x+f*.14,13.5,z,.03,1.27,.055,white)
 }
 }else{
 // Twin open portals between the enclosed passage and the stairs.
 for(let [a,b] of [[-w,-6.11],[-4.09,4.09],[6.11,w]]){
 m.wall(x,a,x,b,12.04,2.74,white,3,(b-a)/2.65,1)
 }
 for(let s of sides)m.box(x,14.52,s*stairZ,.27,.52,2.04,teak)
 }
 m.box(x-f*.11,14.7,0,.36,.16,2*w+.08,white)
 deck(m,min(x,76*Math.sign(x)),max(x,76*Math.sign(x)),14.78)
 fence(m,[x,14.78,-w],[x,14.78,w],14)
 for(let s of sides)fence(m,[x,14.78,s*w],[76*Math.sign(x),14.78,s*beam(76*Math.sign(x))],5)
 }else{
 for(let [a,b] of [[-w,-6.11],[-4.09,4.09],[6.11,w]])fence(m,[x,y,a],[x,y,b],Math.ceil((b-a)/1.48))
 }
 for(let s of sides){
 let z=s*stairZ,N=16;
 for(let k=0;k<N;k++){
 let t=(k+.5)/N,q=x+f*t*run,h=y-k*H/N
 m.box(q,h-.088,z,run/N+.018,.182,1.94,white)
 m.box(q,h+.011,z,run/N+.024,.039,1.9,teak)
 }
 for(let v of sides){
 let Z=z+v*.984
 m.wire([x,y-.1,Z],[x+f*run,9.29,Z],.133,white)
 for(let k of [.48,1.02])m.wire([x,y+k,Z],[x+f*run,9.3+k,Z],.045,k>.7?teak:white)
 for(let k=0;k<=4;k++)m.box(x+f*run*k/4,y+.45-k*H/4,Z,.07,1.15,.07,white)
 }
 }
 }
 for(let x of [-93,89.75])for(let s of sides){
 let z=8*s;
 m.cyl(x,10.9,z,1.24,3.2,white);m.cyl(x,13.7,z,.76,3.6,white);m.box(x,15.1,z,2.6,1.9,1.8,white);
 if(i>=2)block(x,z,2.48,2.48)
 m.box(x,15.34,z+s*.92,2.17,.56,.051,win,-2)
 for(let v of sides){
 m.wire([x,15.6,z+v*.6],[x+4,18,z*.4],.128,0xb88650)
 m.wire([x,16.52,z+v*.42],[x+4,18,z*.4],.043,iron)
 m.wire([x,15.6,z+v*.56],[x,16.52,z+v*.42],.086,iron)
 }
 m.wire([x+4,18,z*.4],[x+4,13.7,z*.4],.027,iron)
 m.cyl(x+4,13.53,z*.4,.135,.34,iron,8)
 }

 for(let [x,h] of [[99,48.8],[-99,48.3]]){
 if(i===2||i===3&&x<0)block(x-.22,0,1.32,1.17);
 m.rod([x,x>0?12.04:9.3,0],[x-5,h,0],.52,0x9f6937,14,-1,.14);
 m.rod([x-5,h-.12,0],[x-5,h+1,0],.11,white,8);
 m.rod([x-4,h-4,-4],[x-4,h-4,4],.11,0x80451e,8);
 for(let s of sides)for(let f of sides){
 m.wire([x-4,h-4,0],[x+f*16,12.18+sheer(x+f*16),s*min(beam(x+f*16)-.43,8.7)],.043,iron);
 m.wire([x-4,h-8,0],[x+f*14,12.11+sheer(x+f*14),s*min(beam(x+f*14)-.51,9.17)],.035,iron)}
 m.wire([x-5,h,0],[x>0?132:-133,x>0?16:15,0],.041,iron)
 if(x>0){m.cyl(x-2.5,30,0,1.03,1.23,0xb78d5f,16);m.cyl(x-2.5,30.6,0,1.09,.13,teak)}
 else m.wall(x-5,0,x-10,0,h-2.2,2.32,0xffffff,16)
 }
 for(let s of [-2.7,-.83,.83,2.7])for(let j=0;j<12;j++){
 let k=j/12,t=(j+1)/12;m.wire([-103+198*k,44.6-1.92*sin(PI*k),s],[-103+198*t,44.6-1.92*sin(PI*t),s],.029,0x403e37)}

}
export function surrounds(m,i,block){
 if(i!==2)hull(m,true);
 else for(let [a,b] of wells)pieces(a,b,(x,X)=>{
 for(let s of sides){
 let y=10.16+sheer(x),Y=10.16+sheer(X),z=s*beam(x),Z=s*beam(X)
 m.quad([x,y,z],[X,Y,Z],[X,9.28,Z],[x,9.28,z],white)
 m.wire([x,y,z],[X,Y,Z],.055,teak)
 }
 })
 endDecks(m,i,block)
 if(i===0)promenade(m,true)
 if(i>0){
 if(i>1){
 for(let s of sides){
 let x=s*74
 m.wall(x,-9.42,x,9.42,14.78,2.9,white)
 m.wall(-74,9.42*s,74,9.42*s,14.78,2.9,white)
 for(let z=-9;z<9;z+=1.72)m.wall(x+s*.05,z,x+s*.05,z+.99,15.51,1.32,win,-2)
 }
 for(let [a,b] of [[-76,-67],[-60,76]])m.floor(a,b,-13.65,13.65,boat,0xffffff,0,3,5)
 }
 for(let x of [-76,76])m.box(x,boat-.12,0,.24,.24,27.36,white)
 for(let [idx,x] of stacks.entries()){
 m.box(x,boat+1.55,0,9,3.15,10,white);
 m.rod([x,boat+3,0],[x-2.35,boat+15.72,0],4,0xe5a451,24)
 m.rod([x-2.35,boat+15.72,0],[x-3.3,boat+20.76,0],4,iron,24)
 }
 rail(m,-76,76,boat,13.59)
 }
 iceberg(m)
}
function promenade(m,walking=false){
 if(!walking)deck(m,-76,76,14.78);
 for(let x of [-76,76])m.box(x,boat-.11,0,.25,.22,27.37,white);
 if(!walking)house(m,-73.8,74,9.42,14.77,2.765,2.12);
 else for(let x of [-73.8,74])m.wall(x,-9.42,x,9.42,14.78,2.88,white);
 for(let s of sides){
 let z=s*13.48;
 m.box(0,15.12,z,152,.79,.19,white);m.box(0,17.5,z,152,.44,.22,white);
 for(let i=0;i<=92;i++){let x=-76+i*152/92;
 m.box(x,16.32,z,i%3?.093:.16,2.41,.14,white);
 if(x>14&&i<92){m.wall(x,z,x+1.66,z,15.4,1.98,0x84704c,-2);m.box(x+.84,16.4,z+s*.05,.06,2,.1,white)}
 if(x<15)for(let j=0;j<2;j++)m.box(x+.8,15.65+j*.21,z,1.67,.047,.047,white)
 }
 for(let y of [14.74,17.61])m.box(0,y,z,152,.19,.22,white);
 for(let j=0;j<14;j++){let z=-12.9+1.98*j;m.wall(74.2,z,74.2,z+1.61,15.5,1.4,win,-2);m.box(74.58,16,z,.25,2.87,.17,white)}
 }
}
export function ship(m){
 hull(m);endDecks(m);promenade(m);
 for(let [a,b] of [[-76,-23],[-23,76]])m.floor(a,b,-13.65,13.65,boat,0xffffff,0,3,5);
 for(let x of [-76,76])fence(m,[x,boat,-13.65],[x,boat,13.65],16);

 for(let [a,b,w,h] of [[-74,-59,6,2.63],[-58,-42,6.8,2.78],[-33.25,-22,4.84,1.8],[-20,-10,5,2.96],[-9.6,13.6,5.6,.92],[14.9,25.3,5,2.85],[27.5,38.8,7.95,3.11],[39.48,68,8.38,2.78],[68,75,10.04,2.85]])house(m,a,b,w,boat,h,1.86);
 for(let s of sides){m.box(74.15,19,s*12.59,2,2.74,3.03,white);m.wall(73.35,s*14.15,74.95,s*14.15,19,1.24,win,-2)}
 boatGear(m);
 m.flag=5;for(let x of [-23.2,-22.8])m.box(x,2.8,0,.2,24,26,0x331f19);m.flag=0
}

// An interpretive berg to starboard, moving astern as the ship loses way.
export function iceberg(m){
 let rand=rng(191214),last;
 m.flag=6;
 for(let tier=0;tier<7;tier++){
 let row=[];
 for(let j=0;j<31;j++){
 let a=TAU*j/31,r=[1.05,1,.94,.88,.62,.56,.07][tier]*(.94+.14*rand());
 let y=[-3,1,5.7,8.4,11,13,15.5][tier]+(rand()-.5)*2.34+sin(a*3+.35)*clamp(tier-2)*2.2;
 row.push([105+22.5*cos(a)*r-tier*.7,y,31+15.4*sin(a)*r])
 }
 if(last)for(let j=0;j<31;j++){
 let k=(j+1)%31;
 m.tri(row[j],last[j],row[k],tint(0xdff7fb,.96+rand()*.16));m.tri(row[k],last[j],last[k],tint(0xdffbff,.95+rand()*.13))
 if(tier===6)m.tri(row[j],row[k],[101,15.87,31],0xf0fcff)
 }
 last=row
 }
 m.flag=0
}
