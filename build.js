// Dimensions in metres. +x is forward, +z is starboard, y=0 is the sea surface.
export const {sin,cos,PI,sqrt,abs,max,min,hypot,floor,ceil,round,atan2}=Math,TAU=PI*2;
export const clamp=(v,a=0,b=1)=>max(a,min(b,v)), mix=(a,b,t)=>a+(b-a)*t;
export const plus=(a,b)=>a.map((e,i)=>e+b[i]),sub=(a,b)=>a.map((e,i)=>e-b[i]),scale=(a,s)=>a.map(e=>e*s),unit=a=>scale(a,1/(hypot(...a)||1)),cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
export const sides=[-1,1];
export function rng(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
export function tint(c,t){return min(255,(c>>16)*t)<<16|min(255,(c>>8&255)*t)<<8|min(255,(c&255)*t)}
export function makeTextures(w){
 const rnd=rng(701),can=document.createElement('canvas');can.width=can.height=512;
 let ctx=can.getContext('2d',{willReadFrequently:true}),all={};
 function save(i){new Uint8Array(w.memory.buffer,w.texture(i),512*512*4).set(ctx.getImageData(0,0,512,512).data);w.mipmap(i)}
 function rect(x,y,dx,dy,c){ctx.fillStyle=c;ctx.fillRect(x,y,dx,dy)}
 function oval(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
 function base(c){ctx.clearRect(0,0,512,512);if(c)rect(0,0,512,512,c)}
 function texture(t){let p=ctx.getImageData(0,0,512,512),d=p.data;for(let i=0;i<d.length;i+=4){let z=(rnd()-.5)*t;d[i]+=z;d[i+1]+=z;d[i+2]+=z}ctx.putImageData(p,0,0)}
 function row(c,space,h){base(c);for(let i=0;i<512;i+=space){
 rect(i,0,space,512,'rgba(0,0,0,'+rnd()*.14+')');
 rect(i,0,2,512,'#20170998');rect(i+2,0,2,512,'#ffecc543');
 for(let j=0;j<space*1.7;j++)rect(i+rnd()*space,rnd()*512,1,rnd()*210,'#2a1a0f16');
 if(h){let p=rnd()*500;rect(i,p,space,2,'#130b04ba');for(let j of [-6,7])for(let k of [6,space-6])oval(i+k,p+j,1.8,'#473423')}
 }texture(13)}
 row('#ddb37d',32,true);save(0);
 row('#93532d',128,false);save(1);
 for(let slot of [2,3,4]){
 base(slot==2?'#83472a':slot==3?'#fff2db':'#24505a');
 for(let i=0;i<512;i++){
 rect(i,0,1,512,'rgba(26,11,0,'+rnd()*(slot==2?.14:.05)+')');
 for(let j=0;j<4;j++)rect(i,rnd()*512,1,100*rnd(),'#28140b10');
 }
 for(let i=0;i<512;i+=256)for(let [y,h] of [[14,297],[342,155]]){
 let a=slot==2?'#321506':slot==3?'#af9976':'#0b2633',b=slot==2?'#c08b54':slot==3?'#fffcef':'#578486';
 for(let k of [3,11,20]){
 rect(i+k,y+k,256-2*k,3,b);rect(i+k,y+k,3,h-2*k,b);rect(i+k,y+h-k,256-2*k,4,a);rect(i+256-k,y+k,4,h-2*k,a)}
 if(slot==2)for(let x=i+28;x<i+224;x+=4)rect(x,y+28,1,h-53,'#260e0614');
 }
 rect(0,321,512,10,'#19060060');rect(0,322,512,3,'#ffdea6a0');
 let g=ctx.createLinearGradient(0,0,0,512);g.addColorStop(0,'#280e009c');g.addColorStop(.14,'#00000000');g.addColorStop(.64,'#00000000');g.addColorStop(1,'#1b0b00a9');rect(0,0,512,512,g);texture(8);save(slot);
 }
 for(let t of [5,6,7]){
 base(['#811d21','#2b5145','#1d374b'][t-5]);
 ctx.strokeStyle='#d3a860';ctx.lineWidth=2;
 for(let x=0;x<=512;x+=64)for(let y=0;y<=512;y+=64){
 ctx.save();ctx.translate(x,y);ctx.rotate(PI/4);ctx.strokeRect(-21,-21,42,42);ctx.strokeRect(-19,-19,38,38);ctx.restore();
 for(let a=0;a<8;a++)oval(x+cos(a*PI/4)*7,y+sin(a*PI/4)*7,3,'#c19a59');oval(x,y,4,'#f0da9f')
 }texture(40);save(t)
 }
 base('#f5edd7');for(let i=0;i<=512;i+=128)for(let j=0;j<=512;j+=128){
 rect(i,j,128,2,'#bea881');rect(i,j,2,128,'#bea881');ctx.save();ctx.translate(i,j);ctx.rotate(PI/4);rect(-24,-24,48,48,'#27262b');rect(-17,-17,34,34,'#d0ad6a');rect(-13,-13,26,26,'#2a2821');ctx.restore()
 }texture(15);save(8);
 base('#e4ece2');for(let i=0;i<512;i+=32)for(let j=0;j<512;j+=32){rect(i,j,30,30,'rgba(6,81,96,'+(rnd()*.25+.13)+')')}texture(9);save(9);
 base('#363c44');for(let j=0;j<512;j+=128)for(let k=-128;k<512;k+=256){let i=k+((j/128)%2)*128;rect(i,j,255,126,'rgba(0,0,0,'+rnd()*.18+')');rect(i,j,256,3,'#555a5d');rect(i,j,2,128,'#2a2d32');for(let x=4;x<256;x+=8){oval(i+x,j+6,1.4,'#17191d');oval(i+x,j+7,1,'#595559')}}texture(10);save(10);
 base();ctx.fillStyle='#edbc58';ctx.textAlign='center';ctx.font='bold 88px Georgia';ctx.fillText('T I T A N I C',256,292,500);save(11);
 base();oval(256,256,253,'#a1702a');oval(256,256,240,'#f9ebbc');oval(256,256,229,'#3b2315');oval(256,256,220,'#ffefdc');
 ctx.font='bold 45px Georgia';ctx.fillStyle='#2b1e15';
 'XII I II III IV V VI VII VIII IX X XI'.split(' ').forEach((t,i)=>ctx.fillText(t,256+sin(i*PI/6)*181,270-cos(i*PI/6)*181));
 for(let i=0;i<60;i++){ctx.save();ctx.translate(256,256);ctx.rotate(PI*i/30);rect(-2,38,4,11,'#201312');ctx.restore()}
 for(let [a,b] of [[-.18,120],[-2.094,161]]){ctx.save();ctx.translate(256,256);ctx.rotate(a);rect(-5,-b,10,b+18,'#301e0a');ctx.restore()}oval(256,256,15,'#a87a35');save(12);
 base('#10212d');for(let i=0;i<512;i+=32){rect(i,0,1,512,'#f0d7aa55');rect(0,i,512,1,'#f0d7aa55')}for(let j=0;j<10;j++){ctx.beginPath();ctx.moveTo(512*rnd(),0);ctx.bezierCurveTo(512*rnd(),512*rnd(),512*rnd(),512*rnd(),512*rnd(),512);ctx.strokeStyle='#eddfaf';ctx.stroke()}save(13);
 base('#8fb7c9');for(let i=0;i<240;i++)oval(rnd()*512,200*rnd(),rnd()*54,'#ffffff20');rect(0,240,512,272,'#496e79');for(let i=0;i<300;i++)rect(rnd()*512,240+rnd()*272,10+rnd()*85,3,'#ffe4be44');ctx.fillStyle='#242128';ctx.beginPath();ctx.moveTo(85,270);ctx.lineTo(420,270);ctx.lineTo(385,309);ctx.lineTo(136,309);ctx.fill();rect(239,60,5,245,'#403629');ctx.fillStyle='#fffadf';ctx.beginPath();ctx.moveTo(230,77);ctx.lineTo(103,246);ctx.lineTo(230,246);ctx.fill();ctx.beginPath();ctx.moveTo(253,110);ctx.lineTo(253,243);ctx.lineTo(389,243);ctx.fill();texture(23);save(14);
 base('#f0cf95');for(let y=0;y<512;y+=128)for(let x=0;x<512;x+=16){let h=rnd()*49;rect(x,y+h,15,128-h,['#342515','#7f3727','#3d4e46','#833f24','#503020'][floor(rnd()*5)]);for(let j of [5,9,68,72])rect(x,y+j+h,14,2,'#d7b473')}texture(15);save(15)
 base('#a31d25');ctx.fillStyle='white';ctx.beginPath();for(let i=0;i<10;i++){let t=i*PI/5,r=i%2?74:190;ctx.lineTo(189+sin(t)*r*.55,256-cos(t)*r)}ctx.fill();ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.moveTo(512,0);ctx.lineTo(352,256);ctx.lineTo(512,512);ctx.fill();ctx.globalCompositeOperation='source-over';save(16);
 base('#415359');for(let i=0;i<512;i+=32)for(let j=0;j<512;j+=32){ctx.save();ctx.translate(i,j);ctx.rotate((i+j)%64?PI/4:-PI/4);rect(-11,-2,22,5,'#22282c');rect(-11,-3,22,2,'#899393');ctx.restore()}texture(10);save(17)
 base('#d0ac76');for(let i=0;i<512;i+=5)for(let j=0;j<512;j+=128)rect(i,j,2,128,'#4b241c29');texture(24);save(18);
 base('#d8ebf2');for(let i=0;i<512;i+=128)for(let j=0;j<512;j+=128){rect(i,j,126,126,'#006d8666');for(let a=0;a<8;a++){let t=a*PI/4;oval(i+64+cos(t)*34,j+64+sin(t)*34,14,'#115370');oval(i+64+cos(t)*36,j+64+sin(t)*36,9,'#e3cca1')}oval(i+64,j+64,16,'#89422b')}save(19)
 base();ctx.fillStyle='#f8d58a';ctx.font='bold 172px Georgia';ctx.fillText('T I T A N I C',256,235,462);ctx.font='bold 106px Georgia';ctx.fillText('L I V E R P O O L',256,393,320);save(48)
 base('#b32630');rect(0,0,256,256,'#1b315b');
 for(let d of [0,1]){
 ctx.save();ctx.translate(128,128);ctx.rotate((d-.5)*PI*.5);rect(-200,-23,400,46,'#fff9eb');rect(-200,-9,400,18,'#bf2a2d');ctx.restore()
 }
 rect(256,0,256,256,'#b32630');rect(0,256,512,256,'#b32630');rect(92,0,72,256,'#fff');rect(0,92,256,72,'#fff');rect(108,0,40,256,'#b32630');rect(0,108,256,40,'#b32630');save(49)
 // Reuse nearby plaques on consecutive geometry updates.
 let known=[]
 return (n,s)=>{if(known[n]===s)return;known[n]=s;base('#1c2c30');ctx.strokeStyle='#f1ca79';ctx.lineWidth=6;ctx.strokeRect(9,16,494,480);ctx.font='bold 122px Georgia';ctx.fillStyle='#ffdc90';ctx.fillText(s,256,300,470);save(20+n)}
}
export class Mesh {
 constructor(data){this.a=data;this.n=0;this.flag=0;this.oy=0}
 tri(a,b,c,col,tex=-1,uv=[0,0,1,0,1,1]){
 let i=this.n++*20,d=this.a;if(i+20>d.length)throw Error('Model capacity exceeded');
 for(let p of [a,b,c]){let k=(i%20)/5*2;d[i++]=p[0];d[i++]=p[1]+this.oy;d[i++]=p[2];d[i++]=uv[k];d[i++]=uv[k+1]}
 d[i++]=col>>16;d[i++]=col>>8&255;d[i++]=col&255;d[i++]=tex;d[i++]=this.flag
 }
 quad(a,b,c,d,col,t=-1,u=1,v=1,ux=0,vy=0){
 this.tri(a,b,c,col,t,[ux,vy,u+ux,vy,u+ux,v+vy]);this.tri(a,c,d,col,t,[ux,vy,u+ux,v+vy,ux,v+vy])
 }
 box(x,y,z,l,h,b,c,t=-1,u=1,v=1){
 let x0=x-l/2,x1=x+l/2,y0=y-h/2,y1=y+h/2,z0=z-b/2,z1=z+b/2;
 let a=[x0,y1,z0],d=[x0,y0,z0],e=[x0,y1,z1],j=[x0,y0,z1],f=[x1,y1,z0],g=[x1,y0,z0],k=[x1,y1,z1],m=[x1,y0,z1];
 this.quad(a,f,k,e,c,t,u,v);this.quad(d,g,m,j,c,t,u,v);
 this.quad(e,k,m,j,c,t,u,v);this.quad(f,a,d,g,c,t,u,v);
 this.quad(a,e,j,d,c,t,u*b/l,v);this.quad(k,f,g,m,c,t,u*b/l,v)
 }
 rod(a,b,r,c,n=7,t=-1,r2=r){
 let dir=unit(sub(b,a)),rt=unit(cross(dir,abs(dir[1])>.9?[0,0,1]:[0,1,0])),up=cross(dir,rt);
 let p,q;
 for(let i=0;i<=n;i++){let s=TAU*i/n,o=plus(scale(rt,cos(s)),scale(up,sin(s))),e=plus(a,scale(o,r)),f=plus(b,scale(o,r2));if(i){this.quad(p,e,f,q,c,t);if(n>=6){this.tri(a,e,p,c,t);this.tri(b,q,f,c,t)}}p=e;q=f}
 }
 cyl(x,y,z,r,h,c,n=12,t=-1,r2=r){this.rod([x,y-h/2,z],[x,y+h/2,z],r,c,n,t,r2)}
 wire(a,b,r,c){let u=unit(sub(a,b)),v=scale(unit(cross(u,abs(u[2])<.88?[0,0,1]:[0,1,0])),r),w=cross(u,v);for(let o of [v,w])this.quad(sub(a,o),plus(a,o),plus(b,o),sub(b,o),c)}
 floor(a,b,c,d,y,col,t=-1,u=1,v=1){this.quad([a,y,c],[b,y,c],[b,y,d],[a,y,d],col,t,(b-a)/u,(d-c)/v)}
 wall(x,z,X,Z,y,h,col,t=-1,u=1,v=1){this.quad([x,y+h,z],[X,y+h,Z],[X,y,Z],[x,y,z],col,t,u,v)}
}

