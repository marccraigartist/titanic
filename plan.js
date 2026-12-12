import {beam,sheer,boat,Blevel,wellAt} from './ship.js'
import {abs,min,max,sides,clamp,mix,PI} from './build.js'
export const decks=[
 ['Boat','Boat Deck',boat,-76,76,3.1],['A','Promenade',14.78,-76,76,2.9],['B','Bridge Deck',12.04,-133,132,2.74],['C','Shelter Deck',9.30,-123,121,2.74],['D','Saloon Deck',6.10,-122,120,3.2],['E','Upper Deck',3.35,-119,118,2.75],['F','Middle Deck',.76,-117,116,2.59],['G','Lower Deck',-1.68,-114,114,2.44],['Orlop','Orlop Deck',-4.12,-111,111,2.44],['Lower','Lower Orlop',-6.56,83,106,2.44],['Tank','Tank Top',-9,-94,96,11.4]
].map(([id,title,y,a,b,h],i)=>({id,title,y,a,b,h,i,rooms:[],places:[],structures:[],name:i>0&&i<8?id+' Deck':title}))
export const width=(d,x)=>d.i<2?13.58:min(d.i===10?10.8:13.84,beam(x)-.23)
export const level=(d,x,z=0)=>d.i===2||d.i===3&&wellAt(x)?Blevel(x,z):d.y
export const aperture=r=>min(r.num?.64:1.01,r.dx*.345)
export function portals(r,x){
 if(r.i===2&&r.type==='smoke'&&x===r.a)return [-5.1,0,5.1]
 return axial(r,x)?[r.c]:[]
}
export function axial(r,x){
 if(r.type==='wheel')return true
 if(r.type==='private')return x===r.b
 if(r.family)return x===r.a?r.family<3:r.family>1
 if(x===r.a&&['bridge','grand','stairs'].includes(r.type))return true
 return ['lounge','library','dining','cafe','smoke','cargo','mail','coal','engine','turbine','boiler','galley','wash','court','bath'].includes(r.type)
}
export const rooms=[]
function room(i,a,b,z,Z,name,type='lounge',door=0,num=''){
 let d=decks[i],r={i,a,b,z,Z,x:(a+b)/2,c:(z+Z)/2,name,type,door,num,id:rooms.length};
 r.entry=r.x;r.h=d.h-.07;r.dx=b-a;r.dz=Z-z;
 if(type==='grand'||type==='casing'||type==='stairs'||type==='dining'||type==='engine'||type==='pool'||type==='bridge'||type==='boiler'||type==='turbine')r.entry=a+min(2.1,(b-a)*.27)
 rooms.push(r);d.rooms.push(r);return r
}
function place(i,x,z,name,yaw=0){let p={id:rooms.length,i,x,c:z,name,yaw,type:'open'};decks[i].places.push(p);rooms.push(p)}
function central(i,a,b,n,t,w=4.53){return room(i,a,b,-w,w,n,t,0)}
function wing(i,a,b,n,t,s,k=6.65,w=11.5){return room(i,a,b,s<0?-w:k,s<0?-k:w,n,t,-s)}
const cNames=['Crew cabin','First-class stateroom','Second-class cabin','Third-class cabin'];
function cabins(i,a,b,category,first,last,rows=4,skip=true){
 let d=decks[i],nums=[];
 for(let j=first;j<=last;j++)if(!skip||j!==13)nums.push(j);
 let count=Math.ceil(nums.length/rows);
 for(let k=0;k<rows;k++){
 let list=nums.filter((v,j)=>j%rows===k);
 for(let [h,num] of list.entries()){
 // Reserve the same cross-passages in all four rows.
 let spans=Math.max(1,Math.ceil((b-a)/26)),gap=1.62
 let lane=Math.floor(h*spans/list.length)
 let start=Math.ceil(lane*list.length/spans),end=Math.ceil((lane+1)*list.length/spans)
 let span=(b-a-gap*(spans-1))/spans,fore=b-lane*(span+gap)
 let X=fore-span*(h-start)/(end-start),x=fore-span*(h-start+1)/(end-start);
 let lo=k<2?6.61:.055,hi=k<2?min(d.i===1?10.22:12.9,width(d,x)-.4,width(d,X)-.4):4.53;
 if(rows===2){lo=.055;hi=min(4.53,width(d,x)-2.36,width(d,X)-2.36)}
 if(rows===4&&x>87&&i>3){
 let p=min(5.56,min(width(d,x),width(d,X))*.48);
 if(k<2)lo=p+.86;else hi=p-.86;
 }
 let s=k%2?-1:1,code=(category===3?'№ ':category===0?'Crew ':d.id)+num;

 let r=room(i,x+.012,X-.012,s>0?lo:-hi,s>0?hi:-lo,code+' · '+cNames[category],'cabin',k<2&&rows!==2?-s:s,code);
 r.cat=category;
 }}}
// Routes are keyed by their actual stops. A compartment cannot acquire
// a staircase simply by having a nearby room on another deck.
export const wellsByName={
 forward:{title:'Forward first class',stops:[0,1,2,3,4,5,6],start:32.32,run:3.09,turn:2.04,inner:1.76,outer:3.52,elaborate:true},
 aft:{title:'Aft first class',stops:[1,2,3],start:-28.36,run:2.86,turn:1.96,inner:1.56,outer:3.25,elaborate:true},
 second:{title:'Second class',stops:[0,2,3,4,5,6],start:-66.8,run:4.44,turn:1.61,inner:1.05,outer:2.47},
 after:{title:'Aft second class',stops:[2,3,4,5,6,7],start:-79.84,run:2.38,turn:1.46,inner:.88,outer:2.13},
 third:{title:'Aft third class',stops:[3,4,5,6,7],start:-108.84,run:2.53,turn:1.64,inner:1.13,outer:2.46},
 foreThird:{title:'Forward third class',stops:[3,4,5,6,7],start:99.64,run:2.48,turn:1.55,inner:.94,outer:2.16},
 service:{title:'Forward service access',stops:[7,8,9,10],start:87.25,run:2.38,turn:1.43,inner:.78,outer:1.94}
}
function structure(i,a,b,name,kind,w){
 decks[i].structures.push({i,a,b,name,kind,w,z:-w,Z:w})
}
function flanks(i,a,b,cat,first,last){
 let count=Math.ceil((last-first+1)/2)
 for(let j=first;j<=last;j++){
 let s=j%2?1:-1,h=Math.floor((j-first)/2)
 let x=mix(b,a,(h+1)/count),X=mix(b,a,h/count)
 let w=Math.min(12.8,width(decks[i],x)-.42,width(decks[i],X)-.42)
 let r=berth(i,x+.02,X-.02,s>0?6.7:-w,s>0?w:-6.7,j,cat)
 }
}
function stairs(key,i,a,b,name,w=4.53){
 const q=wellsByName[key],k=q.stops.indexOf(i)
 let r=central(i,a,b,name,q.elaborate&&k<=1?'grand':'stairs',w)
 r.well=key;r.up=q.stops[k-1];r.down=q.stops[k+1]
 r.entry=a+min(1.7,(q.start-a)*.47)
 return r
}
export const stairRoom=(key,i)=>decks[i]?.rooms.find(r=>r.well===key)
export function spec(r){
 const q=wellsByName[r.well]
 return {...q,join:q.start+q.run,end:q.start+q.run+q.turn}
}
// Use a modest single side flight between the baths and E deck.
export const single=(key,bottom)=>key==='forward'&&bottom===6
export function berth(i,a,b,z,Z,num,cat=1){
 let code=(cat===3?'№ ':decks[i].id)+num,r=room(i,a,b,z,Z,code+' · '+cNames[cat],'cabin',z>0?-1:1,code)
 r.cat=cat;return r
}
place(0,-28,9.34,'Starboard promenade',.024);place(0,-13,-10.7,'Port promenade',PI);place(0,-72,4.55,'Aft promenade',PI+.13)
central(0,68,75.4,'Navigation bridge','bridge',9.82)
central(0,60.54,67.4,'Wheelhouse','wheel',6.35)
central(0,49.8,58.6,'Forward funnel casing','casing',4.84)
central(0,41.5,48.8,'Marconi wireless room','radio',3.48)
stairs('forward',0,27.5,38.82,'First-class entrance',7.95)
central(0,14.9,25.3,'Second funnel casing','casing',4.85)
structure(0,1,13.6,'Raised roof of the reading room','roof',4.8)
structure(0,-9.6,.4,'Raised roof of the lounge','roof',5.6)
central(0,-20.8,-10,'Third funnel casing','casing',4.85)
structure(0,-33.25,-22,'Aft staircase skylight','skylight',4.84)
place(0,-28,7.72,'Aft staircase skylight',-PI/2)
central(0,-44.7,-35,'Tank room','cargo',4.53)
central(0,-55.6,-45.6,'Fourth funnel casing','casing',4.85)
stairs('second',0,-70.2,-59.8,'Second-class entrance',4.41)
for(let s of sides){
 wing(0,60.54,67.3,s>0?'Captain’s quarters':'Chief officer’s quarters','crew',s,7.24,9.16).door=s
 wing(0,49.8,58.6,s>0?'Officers’ quarters':'Chart room',s>0?'crew':'chart',s,5.76,8.5).door=s
 wing(0,39.48,48.98,s>0?'Gymnasium':'Officers’ mess',s>0?'gym':'dining',s,5,8.39).door=s
}
place(1,-4,11.9,'Open promenade',0);place(1,62,-11.83,'Enclosed promenade',PI)
cabins(1,42,74,1,1,35)
stairs('forward',1,27.5,40.9,'Grand Staircase',7.68)
wing(1,14,26.72,'Reading and writing room','library',-1,.58,8.65)
central(1,-13.3,12.9,'First-class lounge','lounge',8.83)
stairs('aft',1,-33.25,-22,'Aft Grand Staircase',5.25)
berth(1,-27,-22.14,-9.68,-6.68,36);berth(1,-27,-22.14,6.68,9.68,37)
central(1,-21.33,-14.1,'Third funnel casing','casing',4.4)
central(1,-60.8,-33.9,'First-class smoking room','smoke',8.73)
for(let s of sides)wing(1,-74,-61.5,s>0?'Verandah Café':'Palm Court','cafe',s,3.37,9.16)
structure(1,-69.75,-60.97,'Second-class stair enclosure','shaft',2.69)
place(2,124,1.3,'Forecastle · bow',PI);place(2,-126.54,5.1,'Poop deck · stern',0)
cabins(2,40.7,81.8,1,1,40);stairs('forward',2,27.5,39.94,'Grand Staircase')
// A pair of three-room suites, each alongside its own enclosed promenade.
// 50 by 15 ft, with a boarding entrance at the forward end.
for(let s of sides){
 const fore=26.78,a=fore-15.24,id=s>0?51:52
 const span=(x,X,z,Z,name,type,door=0,num='')=>room(2,x,X,s>0?z:-Z,s>0?Z:-z,name,type,door,num)
 for(let j=0;j<5;j++){
  let n='B'+(id-10+2*j)
  span(fore-3.048*(j+1)+.02,fore-3.048*j-.02,.08,2.94,n+' · First-class stateroom','cabin',s,n).cat=1
 }
 for(let j=0;j<3;j++){
  let n='B'+(id+2*j)
  const r=span(fore-5.08*(j+1)+.02,fore-5.08*j-.02,4.84,8.72,n+(j?' · Parlour suite bedroom':' · Parlour suite sitting room'),j?'suite':'parlour',j?-s:0,n)
  r.cat=1;r.family=j+1
 }
 const p=span(a,fore,8.8,13.372,(s>0?'Starboard':'Port')+' private promenade · B'+id,'private',-s)
 p.entry=fore-2.54
 place(2,28.62,10.68*s,(s>0?'Starboard':'Port')+' boarding entrance',PI)
}
cabins(2,-21.15,10.02,1,57,98)
stairs('aft',2,-33.25,-22,'Aft Grand Staircase',7.8)
for(let s of sides){
 wing(2,-53.6,-34,s>0?'Café Parisien':'À la Carte Restaurant',s>0?'cafe':'dining',s,1.1,12)
 wing(2,-59.4,-54.38,s>0?'Restaurant pantry':'Restaurant galley','galley',s,1.1,11.75)
}
stairs('second',2,-70.2,-59.8,'Second-class main staircase',4.41)
central(2,-75.16,-70.96,'Second-class smoking room','smoke',9.3)
place(3,87,3.23,'Forward well deck',.23);place(3,-88.4,3.45,'Aft well deck',PI-.19)
for(let s of sides)wing(3,105.42,112.5,s>0?'Firemen’s mess':'Seamen’s mess','dining',s,.23,4.62).door=s
central(3,113.44,119.82,'Crew galley','galley',2.76)
wing(3,96.65,100.04,'Lamp room','cargo',-1,5.57,8.39)
place(3,102.39,5.55,'Crew forecastle',0)
place(3,-65.5,10.6,'Second-class promenade',PI)
cabins(3,40.7,81.82,1,1,44)
stairs('forward',3,27.5,39.94,'Grand Staircase')
wing(3,28,33.3,'Purser’s office','office',1)
wing(3,34,39.48,'Enquiry office','office',1)
cabins(3,-21.15,26.78,1,45,124)
stairs('aft',3,-33.25,-22,'Aft Grand Staircase')
cabins(3,-59.2,-34,1,125,148)
stairs('second',3,-70.2,-59.8,'Second-class main staircase',4.41)
central(3,-75.24,-70.92,'Second-class library','library',8.5)
for(let s of sides)wing(3,-119,-112.84,s>0?'Third-class general room':'Third-class smoking room','lounge',s,.95,6.6)
central(4,105.42,117,'Firemen’s quarters','crew',4.1)
place(4,92.4,2.75,'Third-class covered promenade',0)
cabins(4,42,86,1,1,50)
stairs('forward',4,27.5,41,'First-class reception room',10.33)
central(4,-8.1,26.76,'First-class dining saloon','dining',12.52)
for(let s of sides)wing(4,-29.32,-8.78,s>0?'Main galley':'First-class pantry','galley',s,1.1,12.05)
wing(4,-36.2,-30.16,'Second-class pantry','galley',-1,1.1,12.05)
wing(4,-36.2,-30.16,'Ship’s hospital','hospital',1,1.1,12.05)
central(4,-59,-36.92,'Second-class dining saloon','dining',10.4)
for(let i of [4,5,6])stairs('second',i,-70.2,-59.8,'Second-class main staircase',4.41)
cabins(4,-94,-82.68,2,51,66)
cabins(4,-75.24,-71,2,67,70,2)
flanks(4,-81.99,-59.8,2,71,88)
cabins(4,-102.94,-94.72,3,104,115,4,false)
central(4,-118.02,-112.74,'Aft third-class lavatories','wash')
// The working passage runs down the port side; starboard serves the
// first- and second-class cabins. Room divisions within each group are estimates.
for(let k=0;k<3;k++)central(5,105.5+k*3.56,108.96+k*3.56,'Trimmers’ quarters · watch '+(k+1),'crew',4.16)
wing(5,86.85,95.6,'Seamen’s quarters','crew',-1,.16,7.2)
wing(5,86.85,95.6,'Forward lavatories','wash',1,.16,7.2)
place(5,83.87,-2.15,'Forward cross passage',-1.57)
place(5,26.98,-5.82,'Scotland Road',PI)
cabins(5,60,81.6,3,1,18,4,false)
central(5,42,59,'Crew mess','dining')
for(let [a,b,n] of [[42,59,'Deck crew'],[27.5,41,'Petty officers'],[6,26.78,'First-class stewards'],[-15.5,5.25,'Saloon stewards'],[-36,-16.25,'Bedroom stewards'],[-59.12,-46.3,'Second-class stewards']]){
 let count=Math.round((b-a)/3.48)
 for(let k=0;k<count;k++){
 let x=mix(a,b,k/count),X=mix(a,b,(k+1)/count)
 room(5,x+.02,X-.02,-12.74,-7.12,n+' · cabin '+(count-k),'crew',1)
 }
}
wing(5,-45.58,-36.72,'Engineers’ mess','dining',-1,7.12,12.74)
wing(5,-59.12,-36.72,'Engineers’ quarters','crew',-1,.08,4.48).door=-1
wing(5,-36,-16.25,'Engine casing','casing',-1,.08,4.48).door=-1
wing(5,-15.5,5.25,'Boiler casing','casing',-1,.08,4.48).door=-1
wing(5,6,26.78,'Linen stores','cargo',-1,.08,4.48).door=-1
for(let [a,b,first,count] of [[6,26.78,1,12],[-15.5,5.25,43,8],[-36,-16.25,51,6],[-59.12,-36.72,57,5]]){
 for(let k=0;k<count;k++){
 let j=Math.floor(k/2),n=Math.ceil(count/2)
 let r=berth(5,mix(b,a,(j+1)/n)+.02,mix(b,a,j/n)-.02,k%2?.08:6.61,k%2?4.53:12.74,first+k,first===1?1:2)
 r.door=k%2?1:-1
 if(first===1&&k>=4)r.name=r.num+' · First or second class'
 }
}
stairs('forward',5,27.5,41,'Grand Staircase')
cabins(5,-102.94,-82.67,3,116,147,4,false)
central(5,-115.6,-112.74,'Butcher’s shop','galley')
cabins(6,62,95.42,3,19,88,4,false)
central(6,105.5,114.7,'Firemen’s quarters','crew',4.32)
central(6,42,61,'Swimming bath','pool',6.44)
wing(6,25,40.9,'Turkish baths','bath',1,6.48,12.78)
wing(6,25,40.9,'Stewards’ quarters','crew',-1,6.48,12.78)
stairs('forward',6,25,41,'First-class landing',4.5)
central(6,8.9,24.25,'Third-class dining saloon · forward','dining',10.96)
central(6,-8,8.22,'Third-class dining saloon · aft','dining',10.96)
central(6,-23,-9,'Third-class galley','galley')
cabins(6,-59.13,-24,2,1,65)
cabins(6,-102.94,-82.75,3,148,185,4,false)
central(6,-115.48,-112.68,'Laundry','wash')
central(7,105.5,112,'Forward baggage room','cargo',3.77)
cabins(7,74.73,83.25,3,186,197,4,false)
flanks(7,53.3,74,3,198,209)
central(7,64,74,'Post office','mail')
central(7,53,63,'Squash court','court')
central(7,26,52,'Forward boiler casing','casing')
central(7,-28,25,'Stokers’ passage','passage')
central(7,-66,-29,'Engine-room gallery','engine',6.4)
cabins(7,-75.25,-67,3,210,221,4,false)
cabins(7,-102.94,-82.62,3,222,260,4,false)
for(let i of [2,3,4,5,6,7]){
 stairs('after',i,-82.08,-75.68,'Aft second-class staircase',3.58)
 if(i>=3)stairs('third',i,-112.08,-103.5,'Aft third-class staircase',3.56)
}
for(let i of [3,4,5,6,7])stairs('foreThird',i,96.65,104.7,'Forward third-class stairs',3.51)
for(let i of [7,8,9,10])stairs('service',i,84.3,92.7,'Forward service access',3.37)
for(let [a,b,n,t] of [[93.45,103,'Forward cargo hold','cargo'],[70,83.53,'Mail hold','mail'],[38,69,'Forward bunker','coal'],[1,37,'Boiler gallery','boiler'],[-26,0,'After bunker','coal'],[-54,-27,'Engine gallery','engine'],[-76,-55,'Condenser gallery','turbine'],[-100,-77,'Refrigerated stores','cargo']])central(8,a,b,n,t,min(7.6,beam(a)-2.65,beam(b)-2.65))
central(9,93.45,105,'No. 1 hold','cargo',5.13)
for(let k=0;k<6;k++)central(10,52-k*15,66.5-k*15,'Boiler room '+(6-k),'boiler',8.3)
central(10,-50,-24,'Reciprocating engine room','engine',8.3)
central(10,-65,-51,'Turbine room','turbine',8.3)
central(10,-78,-66,'Electrical generating room','engine',7.35)
central(10,-91,-79,'Propeller shaft tunnel','turbine',6.35)
central(10,68,82.5,'Firemen’s passage','passage')

export function contains(r,x,z,pad=0){return x>r.a-pad&&x<r.b+pad&&z>r.z-pad&&z<r.Z+pad}
export function current(d,x,z){return d.rooms.find(r=>contains(r,x,z))}
export function entry(r){
 if(r.type==='open')return [r.x,r.c,r.yaw]
 if(r.type==='private')return [r.b-1.3,r.c,PI]
 if(r.well){
 const q=spec(r)
 let z=r.up===undefined?(q.inner+q.outer)/2:0
 if(r.i===6&&r.well==='forward')return [q.end+1.72,-2.62,PI]
 return [r.entry,z,0]
 }
 if(['grand','stairs','bridge','boiler','engine','turbine','pool','dining'].includes(r.type))return [r.entry,r.c,0]
 let sign=r.door||1;
 return [r.entry,(sign===1?r.Z:r.z)-sign*.59,-sign*PI/2]
}

