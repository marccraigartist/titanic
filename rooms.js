import {hole,surface,drawWell} from './architecture.js'
import {permitted} from './flights.js'
import {PI,TAU,cos,sin,floor,ceil,abs,max,min,clamp,mix,rng,tint,sides} from './build.js'
import {decks,entry,current,contains,width,level,axial,portals,aperture} from './plan.js'
import {boatGear,surrounds,rail,beam,sheer,boatX,boatSide,boatLen,stairZ,run,landings,wellAt,approaches} from './ship.js'
const oak=0x6e3820,gold=0xd2a258,ice=0xf7f2dd,linen=0xe6dec2,brass=0xb68443,wood=0x804929,steel=0x3e484b,black=0x1b2021,light=0xffe3a1,red=0x802829;
export function buildDeck(e,d,px,pz){
 let {m}=e;m.n=0;m.flag=0;m.oy=d.y;
 const h=d.h,i=d.i,obs=[],rnd=rng(235+i);
 const box=m.box.bind(m),cyl=m.cyl.bind(m),wall=m.wall.bind(m),rod=m.rod.bind(m),wire=m.wire.bind(m),plane=m.floor.bind(m),quad=m.quad.bind(m);
 function block(x,z,l,b){obs.push([x-l/2,x+l/2,z-b/2,z+b/2])}
 function disc(x,y,z,r,c,side=0){
 let p=[x,y,z];for(let j=0;j<20;j++){let a=j*TAU/20,b=(j+1)*TAU/20;m.tri(p,[x+(side?0:r*cos(a)),y+r*sin(a),z+(side?r*cos(a):0)],[x+(side?0:r*cos(b)),y+r*sin(b),z+(side?r*cos(b):0)],c)}
 }
 function lamp(x,y,z,r=.14){
 cyl(x,y-.058,z,r*.57,.13,brass,8,-4);cyl(x,y-.16,z,r,.114,light,8,-3,r*.64);cyl(x,y-.244,z,r*.58,.064,brass,8,-4,r)
 }
 function chandelier(x,y,z,r=.66){
 rod([x,y,z],[x,y-.56,z],.035,brass,7,-4);cyl(x,y-.54,z,.21,.23,gold,9,-4,.126);
 for(let j=0;j<8;j++){let a=j*PI/4,X=x+r*cos(a),Z=z+r*sin(a);
 wire([x,y-.47,z],[X,y-.72,Z],.029,gold);cyl(X,y-.64,Z,.042,.17,brass,6,-4);
 cyl(X,y-.48,Z,.1,.19,0xffedb9,7,-3,.076);cyl(X,y-.36,Z,.07,.05,light,6,-3,.03)}
 }
 function pillar(x,z,H){
 cyl(x,H/2,z,.13,H,ice,10);for(let y of [.15,H-.15]){cyl(x,y,z,.22,.27,linen,10);cyl(x,y+.14,z,.225,.049,gold,10,-4);cyl(x,y-.14,z,.234,.06,gold,10,-4)}
 block(x,z,.25,.25)
 }
 function pic(x,z,y,w=1.16,H=.78,dir=1,tex=14){
 box(x,y,z,w+.13,H+.13,.069,brass,-4);wall(x-w/2,z+.045*dir,x+w/2,z+.045*dir,y-H/2,H,0xffffff,tex)
 }
 function palm(x,z){
 block(x,z,.45,.45)
 cyl(x,.21,z,.19,.42,0x96603c,10,-1,.27);cyl(x,.41,z,.29,.08,brass,10,-4);cyl(x,.71,z,.055,.67,0x655331,7);
 for(let j=0;j<17;j++){let a=j*2.4,y=1.4+rnd()*.86,r=.45+rnd()*.37,X=x+cos(a)*r,Z=z+sin(a)*r,k=.105;
 quad([x,.82,z],[mix(x,X,.5)+k*sin(a),y,mix(z,Z,.5)-k*cos(a)],[X,y-rnd()*.64,Z],[mix(x,X,.5)-k*sin(a),y-.09,mix(z,Z,.5)+k*cos(a)],tint(0x417243,.6+rnd()*.7))}
 }
 function seat(x,z,dir=1,c=0x6b2621,w=.55){
 block(x,z,w,.51)
 box(x,.46,z,w,.17,.51,c);box(x,.77,z+.23*dir,w,.63,.11,c);
 for(let s of sides){box(x+s*(w/2-.048),.24,z,.064,.46,.46,oak);box(x+s*(w/2-.05),.68,z,.086,.12,.47,wood)}
 box(x,1.08,z+.23*dir,w,.056,.12,brass)
 }
 function dining(x,z,small=false){
 cyl(x,.4,z,.12,.8,oak,8);cyl(x,.06,z,.31,.08,brass,10);
 cyl(x,.77,z,.78,.1,wood,12);cyl(x,.84,z,.796,.085,small?linen:ice,14);block(x,z,1.4,1.4);
 for(let s of sides){block(x,z+s*1.08,.53,.5);seat(x,z+s*1.08,s,small?0x2e5741:0x79362a);for(let b of sides){
 cyl(x+s*.36,.901,z+b*.4,.157,.029,0xf8fbf3,9);cyl(x+s*.49,.953,z+b*.19,.052,.13,0xc8bda1,7);
 }}cyl(x,1.004,z,.086,.23,gold,8,-4);cyl(x,1.19,z,.16,.17,0xffdd9c,8,-3,.09)
 }
 function desk(x,z,w=1.3){
 block(x,z,w,.59)
 box(x,.78,z,w,.1,.59,wood);for(let s of sides)box(x+s*(w*.5-.13),.39,z,.19,.78,.5,oak);
 box(x-.22,.842,z,.34,.02,.36,ice);cyl(x+.27,1.02,z,.036,.4,brass,8,-4);cyl(x+.27,1.24,z,.16,.182,0x2c5945,10,-1,.097)
 }
 function bunk(x,z,cat,y,dir,len=2.03,w=.87){
 box(x,y,z,w+.06,.148,len,cat===1?oak:steel);box(x,y+.13,z,w,.156,len-.05,linen);box(x,y+.225,z-dir*.26,w+.012,.085,len-.59,cat===1?0xa57144:cat===2?0x557074:0x7a8277);
 box(x,y+.27,z+dir*(len*.5-.31),w*.86,.18,.41,0xfffcf1);for(let s of sides)box(x,y+.16,z+s*(len*.5),w+.05,.56,.062,cat===1?wood:steel)
 }
 function cabin(r){
 let {x,c:z,a,b,dx,dz,door:s,cat=0,z:low,Z:high}=r;s=s||1;
 let face=s===1?low:high,L=min(1.98,dz-.32),w=min(.97,dx*.33),cx=a+w/2+.14,cz=face+s*(L/2+.13);
 bunk(cx,cz,cat,.41,-s,L,w);block(cx,cz,w,L);
 let count=cat!==1;
 if(count){
 bunk(cx,cz,cat,1.42,-s,L,w);for(let f of sides)for(let v of sides)cyl(cx+f*w*.5,.96,cz+v*L*.5,.025,1.92,steel,5);
 if(dx>2.96&&dz>3.2){let X=b-w*.5-.17;bunk(X,cz,cat,.41,-s,L,w);bunk(X,cz,cat,1.42,-s,L,w);block(X,cz,w,L)}
 }
 if(dx>2.68&&dz>2.85){
 let X=b-.43,Z=face+s*(dz-.89);
 box(X,.9,Z,.7,1.8,.82,cat===1?0xe9d7ad:wood,cat===1?3:1);block(X,Z,.7,.82);
 if(!count){let p=b-.58;desk(p,face+s*.42,.94);seat(p,face+s*1.12,s,0x6b3527,.49)}
 }
 if(dx>2.55&&dz>2.8)plane(x-.47,x+.47,z-.92,z+.92,.036,0xffffff,5+r.id%3,1.5,1.5)
 if(cat===1||r.type==='crew'){pic(x,face+s*.085,1.63,min(1.15,dx*.35),.7,s);lamp(x,h-.08,z,.18)}
 if(r.type==='suite'){
 chandelier(x,h-.07,z,.41);palm(b-.68,z+.12);
 for(let s0 of sides){box(a+.08,1.52,z+s0*.79,.13,2.21,.31,red);box(a+.16,.93,z+s0*.79,.13,.084,.31,gold)}
 }
 if(cat===1&&dz>4.3){box(a+.43,.39,face+s*3.25,.68,.41,1.54,0x703530);box(a+.18,.71,face+s*3.25,.16,.71,1.55,oak)}
 if(cat===3||cat===2){let X=b-.23;box(X,.75,z,.36,.19,.48,ice);cyl(X,.83,z,.145,.07,linen,10)}
 }
 function instruments(r){
 let {x,c:z,b,a,dz}=r;
 for(let t=-floor(dz*.40);t<=floor(dz*.4);t+=2){if(r.type==='wheel')wall(b-.12,z+t-.84,b-.12,z+t+.84,1.03,1.37,0x9cc7d6,-3);for(let s of sides)box(b-.17,1.7,z+t+s*.86,.106,1.55,.081,wood)}
 for(let s of sides){let Z=z+s*min(3.55,dz*.28);block(x,Z,.53,.74);
 cyl(x,.59,Z,.18,1.18,brass,10,-4);cyl(x,.14,Z,.37,.25,gold,12,-4);rod([x-.21,1.3,Z],[x+.19,1.3,Z],.365,gold,20,-4);
 disc(x-.22,1.3,Z,.31,ice,1);
 for(let j=0;j<11;j++){let a=j*TAU/11;wire([x-.24,1.3+.23*cos(a),Z+.23*sin(a)],[x-.24,1.3+.28*cos(a),Z+.28*sin(a)],.017,black)}
 wire([x-.28,1.3,Z],[x-.28,1.62,Z+.23*s],.033,red)}
 if(r.type==='wheel')z+=1.88;
 let X=x+.68;
 box(X,.59,z,.43,1.18,.46,wood);rod([X-.4,1.15,z],[X+.47,1.15,z],.115,gold,10,-4);
 for(let j=0;j<32;j++){let t=j*TAU/32,n=t+TAU/32;
 let pt=(t,r)=>[X-.42,1.15+r*cos(t),z+r*sin(t)];rod(pt(t,.56),pt(n,.56),.046,wood,6);
 if(j%4===0){rod(pt(t,.08),pt(t,.73),.031,oak,6);rod(pt(t,.59),pt(t,.727),.048,brass,6,-4)}}
 block(X,z,.54,1.26)
 }
 function machines(r){
 let {a,b,c:z,type,dx,dz}=r,H=r.i===10?8:h-.26;
 if(type==='boiler'){
 let R=min(2.02,dz*.112,H*.39);
 for(let s of sides)for(let j=0;j<(H>5?2:1);j++){
 let Z=z+s*(R+1.52+j*R*2.1),X=a+dx*.41,Y=R+.34;
 rod([X,Y,Z],[b-.43,Y,Z],R,steel,22,10);for(let t of [0,.42,1.13])rod([X+t-.07,Y,Z],[X+t+.03,Y,Z],R+.05,black,20);
 disc(X-.085,Y,Z,R*.95,0x474039,1);
 for(let k=-1;k<2;k++){let G=Z+k*R*.53;disc(X-.14,Y*.77,G,R*.237,black,1);disc(X-.156,Y*.77,G,R*.169,0xff7731,1);
 for(let j=-1;j<=1;j++)box(X-.17,Y*.77,G+j*.095,.06,.32,.04,black)}
 cyl(X+1.1,(Y+H)/2,Z,.2,H-Y,brass);block((X+b)/2,Z,b-X,R*2)
 }}else{
 for(let X=a+4;X<b-1.3;X+=3.6)for(let s of sides){
 let Z=z+s*min(dz*.28,3.61),R=min(1.18,dz*.13);
 cyl(X,H*.76,Z,R,H*.33,steel,14,10);cyl(X,H*.6,Z,R+.08,.18,brass,14,-4);
 for(let v of sides)rod([X+v*1.31,.1,Z],[X+v*.83,H*.68,Z],.16,steel,8);
 cyl(X,H*.36,Z,.2,H*.62,brass,10,-4);box(X,.23,Z,2.92,.45,1.93,black);block(X,Z,2.66,2.23)
 }}
 for(let s of sides)for(let j=0;j<3;j++){let Z=z+s*(dz/2-.34-j*.31);rod([a+.13,H-.36,Z],[b-.11,H-.36,Z],.112,j===1?0x984b30:steel,8)}
 }
 function furnish(r){
 let {x,a,b,c:z,z:lo,Z:hi,type,dz,dx}=r;
 switch(type){
 case 'cabin':case 'suite':case 'crew':cabin(r);break;
 case 'parlour':{
 const side=Math.sign(z)
 chandelier(x,h-.1,z,.52)
 seat(a+1.38,z+1.18*side,side,0x40554b,1.69)
 seat(a+1.38,z-1.18*side,-side,0x40554b,1.69)
 plane(x-1.63,x+1.63,z-1.51,z+1.51,.043,0xffffff,6,1,1)
 box(b-.21,.63,z,.38,1.2,1.92,0x77432e,1)
 box(b-.426,.44,z,.055,.85,1.16,black)
 box(b-.29,1.25,z,.57,.104,2.07,linen)
 wall(b-.077,z-.65,b-.077,z+.65,1.44,.84,0xffffff,14)
 block(b-.23,z,.46,2)
 break
 }
 case 'private':{
 const s=Math.sign(z),inboard=z-s*(dz/2-.12),outboard=z+s*(dz/2-.12)
 for(let j=0;j<12;j++){
  let xx=a+.56+(dx-1.12)*j/11
  cyl(xx,h-.12,z,.089,.21,brass,8,-4)
  cyl(xx,h-.27,z,.135,.138,light,9,-3,.084)
 }
 for(let j=0;j<=6;j++){
  let t=a+.07+(dx-.14)*j/6
  box(t,h-.108,z,.139,.205,dz,oak,1)
  for(let Z of [inboard,outboard])if(Z===outboard||abs(t-r.entry)>1.15)box(t,h/2,Z,.119,h,.16,oak,1)
 }
 for(let j=0;j<3;j++){
  let t=a+1.91+3.72*j,u=inboard+s*.52
  seat(t,u,-s,0xb08a51,1.82)
  let c=u+s*.81
  box(t,.69,c,.75,.058,.75,teak,1);cyl(t,.34,c,.072,.67,brass,8)
  block(t,c,.75,.75)
 }
 for(let j=0;j<4;j++)seat(a+1.95+j*3.23,outboard-s*.41,s,0xb18a54,.85)
 for(let u of [outboard,inboard]){
  palm(a+.62,u-s*Math.sign(u*s-z*s)*.58);palm(b-.62,u-s*Math.sign(u*s-z*s)*.58)
 }
 for(let j=0;j<10;j++){
  let t=a+.76+j*1.52
  box(t,.49,outboard,1.46,.85,.093,0x24493e)
  box(t,.95,outboard,1.48,.067,.16,oak)
  box(t,1.75,outboard,1.32,1.32,.08,oak)
  box(t,1.75,outboard-.051*s,1.21,1.2,.044,0xb6d4da,-2)
  box(t,1.92,outboard-.092*s,1.22,.043,.046,linen)
 }
 break
 }
 case 'stairs':case 'grand':drawWell(m,r,lamp,chandelier);break;
 case 'passage':for(let s of sides)rod([a+.06,h-.44,z+s*(dz/2-.38)],[b-.06,h-.44,z+s*(dz/2-.38)],.12,steel,8);break;
 case 'bridge':case 'wheel':instruments(r);break;
 case 'engine':case 'casing':case 'turbine':case 'boiler':machines(r);break;
 case 'dining':case 'cafe':
 for(let X=a+4;X<b-1.15;X+=3.32)for(let Z=lo+1.82;Z<hi-1.46;Z+=3.62){
 if(abs(Z-z)<2.35||abs(X-r.entry)<1.72)continue;
 dining(X,Z,type==='cafe'||i>4);if((X-a)%6.64<4.1&&Z<hi-3.54&&abs(Z+1.76-z)>1.28)pillar(X+1.57,Z+1.76,h-.04)}
 if(i<=4){for(let X=a+2;X<b;X+=5)chandelier(X,h-.04,z,.49);palm(b-.78,lo+.65);palm(b-.78,hi-.65)}break;
 case 'pool':
 plane(a+3,b-.8,lo+2,hi-2,.105,0x4cbbda,9,2,2);
 for(let s of sides){let Z=z+s*(dz*.5-2);box(x+1.1,.19,Z,dx-2,.34,.27,ice);for(let X=a+2;X<b-.3;X+=2.6)pillar(X,Z+s*1.06,h-.12)}
 for(let X of [a+3,b-.8]){box(X,.165,z,.27,.32,dz-4,ice);for(let s of sides)rod([X,.1,z+s*.4],[X,1.12,z+s*.4],.037,brass,7,-4)}break;
 case 'bath':
 for(let s of sides)for(let X=a+1.7;X<b;X+=2.3){let Z=z+s*(dz*.5-1.7);block(X,Z,1.83,.98);box(X,.26,Z,1.83,.51,.98,0xa14d32);box(X,.56,Z,1.87,.16,1,0xffdba3);pillar(X-.98,Z,h-.11)}
 chandelier(x,h-.06,z,.54);break;
 case 'gym':
 for(let X=a+1;X<b-1;X+=3){block(X,lo+.7,1.43,.64);box(X,.75,lo+.7,1.43,.54,.54,wood);for(let k of sides)rod([X+.61*k,.1,lo+.67],[X+.47*k,.71,lo+.71],.073,brass,7);
 rod([X+.6,.7,lo+.68],[X+.79,1.28,lo+.67],.18,oak,8)}break;
 case 'mail':case 'cargo':case 'coal':
 for(let X=a+1;X<b-.7;X+=1.25)for(let Z=lo+.83;Z<hi-.7;Z+=1.42){
 if(abs(X-x)<1.65||abs(Z-z)<1.41)continue;
 let y=.5+rnd()*.97;box(X,y*.5,Z,1.16,y,1.26,type==='coal'?0x443936:0xd19e68,18);block(X,Z,1.16,1.26);for(let s of sides)box(X+s*.4,y*.5,Z,.057,y+.038,1.29,steel)}
 break;
 case 'radio':case 'office':case 'chart':
 for(let s of sides){let Z=z+s*(dz*.5-.88);if(s!==r.door)desk(a+1.47,Z,2.56);pic(a+1.56,Z+s*.78,1.67,2.1,1.39,-s,13);
 if(type==='radio'){box(a+1.2,1.15,Z,1.16,.61,.52,black);for(let j=0;j<3;j++){disc(a+.86+j*.34,1.2,Z-.271*s,.127,ice);cyl(a+1.82+j*.18,1.06,Z,.06,.49,brass,7,-4)}}}break;
 case 'galley':case 'wash':
 for(let s of sides){let Z=z+s*(dz*.5-.88);for(let k of sides){
 let l=dx/2-1.81,X=x+k*(1.29+l/2)
 box(X,.46,Z,l,.88,1.08,steel);box(X,.92,Z,l+.1,.1,1.18,ice);block(X,Z,l,1.12)
 for(let j=0;j<l-.84;j+=1.37)cyl(X-l/2+j+.45,1.19,Z,.33,.45,brass,10,-4)
 }}break;
 case 'hospital':for(let X=a+1;X<b;X+=2.3)if(abs(X-x)>1)bunk(X,lo+1.23,2,.43,-1);break;
 case 'court':box(b-.07,1.51,z,.09,.043,dz,red);plane(a,b,-.025,.025,.06,red);break;
 default:
 for(let s of sides){
 let Z=z+s*(dz*.5-1.31);
 for(let X=a+1.59;X<b-1;X+=3.34){
 if(abs(X-r.entry)<2.24)continue;
 if(type==='library'){block(X,Z+s*.91,2.62,.43);box(X,1.18,Z+s*.91,2.62,2.31,.43,0xffebd7,15);desk(X,Z,1.75);seat(X,Z-s*.65,-s)}
 else{seat(X,Z,s,type==='smoke'?0x75251c:0x2a554c,1.97);cyl(X,.34,Z-s*.94,.41,.08,wood,12);cyl(X,.17,Z-s*.94,.15,.34,brass,8);pic(X,Z+s*1.19,1.69,1.64,.91,-s)}
 }
 palm(b-.91,Z);palm(a+.81,Z)
 }
 for(let X=a+2;X<b;X+=4.74)chandelier(X,h-.08,z,.57)
 }
 }
 // The deck is generated around the walker. Distant cabins retain their outer walls.
 let labels=0;
 function shell(r,near){
 let {a,b,c:z,z:lo,Z:hi,dx,dz,x,door:s,entry:X,type,cat}=r;
 let industrial=['engine','boiler','casing','turbine','cargo','coal','mail','galley','wash'].includes(type);
 let grand=type==="grand",H=r.h;
 let stair=!!r.well;
 let bath=type==='bath'||type==='pool',fine=cat===1||grand||['lounge','smoke','bridge','wheel','library','stairs','office','radio'].includes(type);
 let wallMat=bath?(type==='pool'?9:19):industrial?10:fine?2:3;
 let col=industrial?0xebf0f0:cat===1?[0xffeee1,0xffdfcb,0xfff8ed,0xe8ebcd][r.id%4]:0xffffff;
 if(cat===1&&r.id%3===0)wallMat=3;
 let rug=grand||type==='stairs'||type==='dining'?8:industrial?17:bath?9:fine&&type!=='bridge'?5+r.id%3:0;
 let y=.019;
 if(stair){
 surface(m,a,b,lo,hi,y,0xffffff,rug,2.18,2.18,[hole(r)])
 let cut=hole(r,true)
 if(cut)surface(m,a,b,lo,hi,H,linen,3,4,4,[cut])
 else if(type!=='grand')plane(a,b,lo,hi,H,linen,3,4,4)
 for(let s of sides){
 let Z=s*(min(4.08,dz*.5-.41))
 for(let t=a+.43;t<b-.1;t+=2.58){
 if(abs(t-X)<1.39)continue
 box(t,H*.5,s*(hi-.09),.19,H,.15,wood,1)
 for(let k of [.15,H-.234,H-.113])box(t,k,s*(hi-.134),.29,.081,.26,brass,-4)
 }
 if(type!=='grand')lamp(a+1.34,H,Z*.59,.17)
 }
 }else{
 plane(a,b,lo,hi,y,0xffffff,rug,rug===0?2.7:2.2,rug===0?3.3:2.2)
 plane(a,b,lo,hi,H,industrial?0x969591:0xf9e4bd,industrial?17:3,5.5,4)
 }
 for(let XX of [a,b]){
 if(type==='bridge'&&XX===b){
 wall(b,lo,b,hi,0,1.03,col,2,dz/2.7,1);wall(b,lo,b,hi,2.4,H-2.4,col,2,dz/2.7,.25);
 for(let y of [1.035,2.41])box(b-.08,y,z,.25,.106,dz,wood)
 }else if(axial(r,XX)){
 let radius=.98,from=lo
 for(let z of portals(r,XX)){
 wall(XX,from,XX,z-radius,0,H,col,wallMat,(z-radius-from)/2.62,grand?2:1)
 from=z+radius
 wall(XX,z-radius,XX,z+radius,2.22,H-2.22,col,wallMat,1,1)
 if(near){
 for(let s of sides){
 box(XX,1.1,z+s*radius,.17,2.2,.108,industrial?steel:oak)
 box(XX,1.1,z+s*(radius-.056),.173,2.2,.021,gold,-4)
 }
 box(XX,2.22,z,.185,.143,2.16,industrial?steel:oak)
 box(XX,2.32,z,.193,.044,2.23,gold,-4)
 }
 }
 wall(XX,from,XX,hi,0,H,col,wallMat,(hi-from)/2.62,grand?2:1)
 }else wall(XX,lo,XX,hi,0,H,col,wallMat,dz/2.7,grand?2:1)
 }
 for(let side of sides){
 let Z=side===1?hi:lo,radius=aperture(r);
 if(!s||s===side){
 wall(a,Z,X-radius,Z,0,H,col,wallMat,(X-radius-a)/2.45,grand?2:1);
 wall(X+radius,Z,b,Z,0,H,col,wallMat,(b-X-radius)/2.45,grand?2:1);
 wall(X-radius,Z,X+radius,Z,2.16,H-2.16,col,wallMat,1,1);
 if(near){
 for(let j of sides)box(X+j*radius,1.09,Z,.086,2.18,.158,industrial?steel:oak);
 box(X,2.16,Z,2*radius+.16,.135,.18,industrial?steel:oak);
 if(!r.num&&labels<28&&abs(X-px)<16&&H>=2.59){
 e.label(labels,r.name)
 let w=min(1.98,.084*r.name.length+.4)
 box(X,2.406,Z,w+.085,.297,.113,brass,-4)
 for(let f of sides)wall(X-w*.5*f,Z+.069*f,X+w*.5*f,Z+.069*f,2.285,.245,0xffffff,20+labels)
 labels++
 }
 if(r.num&&labels<28&&abs(X-px)<12){
 let sign=r.num.replace('Crew ','C').replace('№ ','');e.label(labels,sign);
 let L=min(b-.183,X+radius+.23);wall(L-.173*side,Z+.035*side,L+.173*side,Z+.035*side,1.38,.174,0xffffff,20+labels++);
 }
 }
 }else wall(a,Z,b,Z,0,H,col,wallMat,dx/2.57,1)
 if(near){
 box(x,H-.11,Z,dx,.183,.2,industrial?steel:wood);
 if(!industrial&&(!r.num||abs(z)>6)&&(!s||s!==side))for(let t=a+1.37;t<b-.84;t+=2.92){
 if(type==='private'||type==='library'||type==='lounge'||type==='smoke'||type==='office'||type==='radio')continue;
 if(i<3){box(t,1.58,Z,.99,1.24,.12,oak);box(t,1.58,Z,.85,1.1,.14,0x94c7d0,-2);box(t,1.58,Z,.058,1.1,.16,wood);box(t,1.58,Z,.86,.055,.16,wood)}
 else if(i<7){disc(t,1.72,Z-.064*side,.25,brass);disc(t,1.72,Z-.071*side,.198,0x92acac)}
 }
 }}
 if(i===0){
 // The exposed faces have their own weather finish and glazed lights.
 m.flag=0;
 for(let side of sides){
 let Z=(side>0?hi:lo)+side*.028;
 let intervals=s&&side!==s?[[a,b]]:[[a,X-aperture(r)],[X+aperture(r),b]]
 if(!s||side===s)wall(X-aperture(r),Z,X+aperture(r),Z,2.16,H-2.16,0xf6f2e6)
 for(let [u,v] of intervals){
 wall(u,Z,v,Z,0,H,0xf6f3e8)
 box((u+v)/2,.152,Z,v-u,.304,.104,0x755142)
 if(industrial){
 for(let j=0;j<10;j++)if(v-u>.95)box((u+v)/2,1+j*.109,Z,v-u-.59,.073,.131,0x47505a)
 }else for(let xx=u+1;xx<v-.54;xx+=1.84){
 box(xx,1.61,Z,.902,1.26,.13,oak)
 box(xx,1.61,Z+.074*side,.786,1.13,.03,light,-2)
 box(xx,1.73,Z+.098*side,.816,.05,.04,wood)
 }
 }
 box(x,H,Z,dx+.21,.174,.32,ice)
 if(near&&(!s||side===s)){
 for(let k of sides){
 let X1=X+k*(aperture(r)+.24)
 if(X1<a+.11||X1>b-.11)continue
 cyl(X1,1.88,Z+side*.119,.102,.266,light,8,-3)
 for(let j of sides)cyl(X1,1.88+j*.163,Z+side*.119,.127,.073,brass,8,-4)
 }
 }
 }
 m.flag=2
 }
 if(!near)return;
 for(let xx=a+.2;xx<b;xx+=3.4)if(!stair&&type!=='private')box(xx,H-.071,z,.15,.136,dz,industrial?steel:linen);
 if(!stair&&type!=='private')for(let xx=r.num?x:a+1.61;xx<b;xx+=4.09)lamp(xx,H,z);
 furnish(r)
 }
 const halls=d.rooms.filter(r=>r.well),floorHoles=halls.map(r=>hole(r)),ceilingHoles=halls.map(r=>r.type==='grand'&&r.up===undefined?[r.a,r.b,r.z,r.Z]:hole(r,true)).filter(Boolean)
 if(i<=3){
 m.oy=0;surrounds(m,i,block);m.oy=d.y
 }
 if(i===0){
 for(let [a,b] of [[-76,-23],[-23,76]])surface(m,a,b,-13.74,13.74,0,0xffffff,0,2.5,4,floorHoles);
 m.oy=0;boatGear(m,true);
 for(let x of [-75.88,75.88])for(let j=-13.5;j<13;j+=1.5){
 wire([x,d.y,j],[x,d.y+1.07,j],.039,ice);for(let k of [.26,.53,.81,1.07])wire([x,d.y+k,j],[x,d.y+k,j+1.5],.035,k===1.07?wood:ice)
 }
 for(let s of sides){
 for(let x of boatX){
 let z=boatSide(x)*s,L=boatLen(x)
 // Shorter end sections follow the tapered bows of the lifeboats.
 block(x,z,L*.65,2.74);block(x,z,L*.91,1.86);block(x,z,L,1.04)
 }
 for(let x=-33;x<34;x+=8)block(x,s*12.62,2,.64)
 for(let x of [-61,-32,-3,25.74])block(x,s*6.4,.73,.73)
 }
 m.oy=d.y
 }else{
 m.flag=i<=3?0:2;
 let start=i===2?-83:d.a,finish=i===2?83.5:d.b
 for(let x=start;x<finish;){
 let X=min(finish,x+1);if(x===83)X=83.5
 if(i===3&&wellAt((x+X)/2)){x=X;continue}
 let u=width(d,x),v=width(d,X)
 const overlaps=holes=>holes.some(o=>o[0]<X&&o[1]>x)
 if(overlaps(floorHoles))surface(m,x,X,-u,u,0,0xffffff,i>7?17:0,2.5,4,floorHoles)
 else quad([x,0,-u],[X,0,-v],[X,0,v],[x,0,u],0xffffff,i>7?17:0,(X-x)*.4,(u+v)/4,(x%5)*.4,-u/4)
 if(overlaps(ceilingHoles))surface(m,x,X,-u,u,h,linen,3,4,3,ceilingHoles)
 else quad([x,h,-u],[X,h,-v],[X,h,v],[x,h,u],0xf7ebd3,3,.3,(u+v)/3,x*.3,-u/3);
 for(let s of sides){
 let z=s*u,Z=s*v;
 if(i===1){
 for(let k of [.29,.55,.82,1.06])wire([x,k,z],[X,k,Z],k>1?.05:.024,k>1?teak:ice);
 if(x%2===0)box(x,1.5,z,.123,3,.113,ice);
 wall(x,z,X,Z,2.51,.4,ice);if(x>13){wall(x,z,X,Z,0,.8,ice);box(x,1.48,z,.052,2.9,.053,ice)}
 }else{
 wall(x,z,X,Z,0,h,0xf4e3c6,i>=8?10:3,.5,1);
 if(i<7&&x%3===0){disc(x,1.56,z-s*.08,.27,brass);disc(x,1.56,z-s*.094,.216,0x8fbcd4)}
 }
 }
 x=X
 }
 if(i!==2)for(let x of [d.a,d.b]){
 let w=width(d,x)
 if(i===1){
 for(let z=-13.5;z<13.45;z+=1.5)box(x,.52,z,.058,1.04,.058,ice)
 for(let k of [.28,.56,.84,1.07])wire([x,k,-w],[x,k,w],k>1?.055:.022,k>1?teak:ice)
 }else wall(x,-w,x,w,0,h,ice,3,w*.7,1)
 }
 }

 for(let {a,b,w,kind} of d.structures){
 let x=(a+b)/2,L=b-a,H=kind==='shaft'?h:kind==='skylight'?1.63:.92
 block(x,0,L,2*w)
 box(x,H/2,0,L,H,2*w,ice)
 if(kind==='shaft')continue
 for(let k of [.125,H])box(x,k,0,L+.126,.102,2*w+.14,wood)
 if(kind==='skylight'){
 for(let s of sides){
 let z=s*w
 for(let j=0;j<14;j++){
 let t=a+j*L/14,v=t+L/14
 wall(t,z+s*.049,v,z+s*.049,.67,.84,0xa2c7d1,-2)
 box(t,1.14,z,.085,1,.16,ice)
 quad([t,H,z],[v,H,z],[v,H+.71,0],[t,H+.71,0],0xb0d1db)
 wire([t,H,z],[t,H+.71,0],.048,ice)
 }
 m.tri([x+s*L/2,H,-w],[x+s*L/2,H,w],[x+s*L/2,H+.71,0],ice)
 }
 wire([a,H+.71,0],[b,H+.71,0],.059,ice)
 }else plane(a,b,-w,w,H+.064,0xffffff,0,2,4)
 }
 m.flag=2;
 for(let x=-80;x<83;x+=4.3)for(let s of sides)if(i>0&&i<8&&!current(d,x+2.15,5.58*s)&&x>=d.a&&x+4.3<d.b){
 lamp(x,h,5.56*s,.132);if(i===5&&s<0&&x>=-68){
 plane(x,x+4.3,-6.51,-4.73,.014,0xb19878,0,3.15,3.12)
 for(let z of [-5.05,-5.23,-6.21])rod([x,h-.22,z],[x+4.3,h-.22,z],.063,steel,8)
 }else if(i>1)plane(x,x+4.3,5.55*s-.69,5.55*s+.69,.014,0xfff4ec,i<5?5:7,2.11,2.11)
 }
 for(let r of d.rooms){
 let near=px>=r.a-9&&px<=r.b+9&&pz>r.z-10&&pz<r.Z+10;

 shell(r,near)
 }
 m.oy=0;m.flag=0;
 if(i<4)e.w.shadows(m.n,roundPos(px),d.y,0,28)
 return obs
}
const teak=0x98562d,roundPos=x=>Math.round(x/4)*4;
export function valid(d,obs,x,z,on=null){
 if(x<d.a+.29||x>d.b-.29||abs(z)>width(d,x)-.33)return false;
 if(d.i===2||d.i===3){
 for(let [a,s] of landings){
 let on=(x-a)*s,w=abs(abs(z)-stairZ)
 if(on>-.145&&on<run-.02&&abs(w-.98)<.157)return false
 if(abs(on)<.17&&(d.i===2?w>.81:!approaches(a).some(p=>abs(p-z)<.74)))return false
 }}
 for(let r of d.rooms){
 if(!contains(r,x,z,.195))continue;
 if(r.well&&!permitted(r,x,z,on))return false;
 for(let side of [r.a,r.b])if(abs(x-side)<.195&&!portals(r,side).some(c=>abs(z-c)<.81))return false;
 for(let k of [-1,1]){
 if(abs(z-(k<0?r.z:r.Z))<.195&&((r.door&&r.door!==k)||abs(x-r.entry)>aperture(r)-.155))return false;
 }}
 for(let [a,b,c,f] of obs)if(x>a-.095&&x<b+.095&&z>c-.095&&z<f+.095)return false;
 return true
}

