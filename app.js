import {ready,route} from './routes.js'
import {chart} from './chart.js'
import {wellAt,landings,stairZ,run,wells} from './ship.js'
import {init,pose,world,events,water} from './engine.js'
import {PI,TAU,cos,sin,abs,max,min,atan2,clamp,plus,scale,unit,hypot,round,floor,ceil,mix} from './build.js'
import {decks,rooms,entry,current,width,level,stairRoom,wellsByName} from './plan.js'
import {elevation,heading,advice,journey,align} from './flights.js'
import {step} from './walk.js'
import {buildDeck} from './rooms.js'
const $=s=>document.getElementById(s)
const paths={
 camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 ship:'M3 14l1.8 4.4M21 14l-1.8 4.4M3 14l9-3 9 3M6 13V7h12v6M9 7V4h6v3M12 11v7M2 20q2 2 5 0 2 2 5 0 2 2 5 0 3 2 5 0',
 walk:'M14 4a1.65 1.65 0 1 1 0 .01M4 13l2-4 5-2 3 1 2 4 4 1M12 8l-2 6 5 3v5M10 14l-2 4-4 3',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 waves:'M2 6q2-3 5 0t5 0 5 0 5 0M2 12q2-3 5 0t5 0 5 0 5 0M2 18q2-3 5 0t5 0 5 0 5 0',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M4 20l1.6-1.6M18.4 5.6 20 4',
 dusk:'M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 3v3M3 8l2 2M21 8l-2 2',
 moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
 info:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M12 11v6M12 7v.4',
 full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',mute:'M11 4L5.5 9H2v6h3.5l5.5 5ZM16 9l6 6m-6 0 6-6',
 on:'M11 4L5.5 9H2v6h3.5l5.5 5ZM15 8q4 4 0 8M18 4q8 8 0 16',
 plus:'M12 5v14M5 12h14',minus:'M5 12h14',focus:'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M2 12h4m12 0h4M12 2v4m0 12v4M12 12v.1',
 close:'M6 6l12 12M6 18 18 6',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',pause:'M8 5v14M16 5v14',play:'M6 4v16l13-8Z',
 orbit:'M6 17C0 14 1 10 6 8M18 8c7 2 6 7 0 9M5 14l1 3-3 1M11 6h2a3 3 0 0 1 3 3v5a4 4 0 1 1-8 0V9a3 3 0 0 1 3-3ZM12 6v4'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
for(let b of document.querySelectorAll('[data-icon]'))b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon))
$('compassRose').innerHTML=['N','E','S','W'].map((v,i)=>'<g transform="rotate('+i*90+' 50 50)"><text x="50" y="19">'+v+'</text><path d="M50 25L53 50 50 47 47 50Z" opacity=".55"/><path d="M50 32L52 50 50 48 48 50Z" transform="rotate(45 50 50)" opacity=".65"/></g>').join('')
const canvas=$('world'),panel=$('panel'),content=$('panelContent'),touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let engine,walk=false,t=-1,running=false,speed=1,sky=1,prior=1,selected=0,worldTime=0,prev=performance.now(),lastDraw=-1000,dirty=true,quality=.92,lastInput=-1000,going=false,tid,audio=null,music=false,bob=0;
let on=null,guide=null,actions=""
let centerY=15,fixed=false;
let orbit=.766,el=.085,distance=256,focus=42,d=decks[0],px=32,pz=9.55,yaw=0,pitch=0,obstacles=[],gx=0,gz=0,where=null,starting=rooms[0],stick=[0,0],keys=new Set(),pointers=new Map(),lastPinch=0,place='',lastLod=-1,entered=false;
const modes=['sun','dusk','moon'],names=['Daylight','Sunset','Night'];
function toast(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(tid);tid=setTimeout(()=>$('toast').hidden=true,2250)}
function paint(){dirty=true;lastInput=performance.now()}
function hide(){panel.close();keys.clear();paint()}
function dialog(html,atlas=false){cancelWalk();keys.clear();stickOff();pointers.clear();panel.className=atlas?'atlas':'';content.innerHTML=html;if(!panel.open)panel.showModal();panel.scrollTop=0}
$('dismiss').onclick=hide;panel.onclick=e=>{if(e.target!==panel)return;let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hide()}
const artistLinks=$('artistLinks').innerHTML
$('artist').onclick=()=>dialog(artistLinks)
$('help').onclick=()=>dialog(`<div class="kicker">About the reconstruction</div><h2>Exploring Titanic</h2>
<p>Drag the ship to orbit it. Pinch or scroll to zoom. Tap the camera for views from the stern, at water level or above the decks. The crosshair restores the whole ship.</p>
<p>Choose <b>Walk aboard</b> to explore. Drag to look around and use the round pad to move. On a keyboard, use WASD or the arrow keys. Hold Shift to move faster.</p>
<p>The small map shows open doors, stair treads and your heading. Tap it to fold it away. The bow is to the right. Walk the stairs at either end of B Deck to reach the well decks and continue to the bow or stern. At the stairs, tap <b>Walk up</b> or <b>Walk down</b> to follow the whole flight. Touch the pad or drag to take control. Away from a staircase the chevrons jump between decks. In <b>Deck plans</b>, choose <b>Walk there</b> for a continuous walk to a room or <b>Go straight there</b> to jump to it. Follow the gold line on the walking map. Tap <b>Stairways</b> for a list of landings. Press M for the map or Esc to close it.</p>
${artistLinks}
<h3>What is reconstructed</h3>
<p>The hull, deck heights and principal rooms draw on published plans and the 1912 inquiry. The forward first-class staircase connects the Boat Deck with A through E, with a smaller flight to F. The aft one serves A, B and C. The main second-class staircase passes A Deck without an exit.</p>
<p>This is a walkable interpretation. Cabin numbers and positions, partitions, décor and individual flights are approximate. Similar cabins share a design. Crew routes and the lower machinery galleries are simplified, including a modelled service stair from G down to the tank top. Access is open across passenger classes. G and the Orlop are linked across machinery spaces for exploration. The Lower Orlop is confined to the forward hold.</p>
<p>The optional 160-minute sequence follows ship time. Flooding, trim, the break-up and the timing of individual boats are visual estimates. The ship is unoccupied in this reconstruction.</p>
<h3>Plans and historical sources</h3>
<p><a target="_blank" rel="noopener" href="https://titanic-cad-plans.website/titanic-plans/">Bob Read’s Titanic CAD drawings</a><br>
<a target="_blank" rel="noopener" href="https://www.rmstitanicdesign.co.uk/articles/the-private-promenade">RMS Titanic Design · Private promenades</a><br>
<a target="_blank" rel="noopener" href="https://titanicinquiry.org/BOTInq/BOTReport/botRepTitanic.php">British Wreck Commissioner’s Inquiry</a><br>
<a target="_blank" rel="noopener" href="https://www.encyclopedia-titanica.org/titanic-deckplans/">Bruce Beveridge’s deck plans</a><br>
<a target="_blank" rel="noopener" href="https://www.govinfo.gov/content/pkg/SERIALSET-06179_00_00-019-0933-0000/pdf/SERIALSET-06179_00_00-019-0933-0000.pdf#page=17">1912 inquiry · Deck descriptions and routes</a><br>
<a target="_blank" rel="noopener" href="https://www.encyclopedia-titanica.org/passenger-accommodation.html">The Shipbuilder · Passenger accommodation</a><br>
<a target="_blank" rel="noopener" href="https://www.encyclopedia-titanica.org/deck-plan-key.html">Encyclopedia Titanica’s deck key</a><br>
<a target="_blank" rel="noopener" href="https://titanicinternationalsociety.org/wp-content/uploads/2020/02/titanic-fact-sheet.pdf">Titanic International Society timeline</a></p>`)
function lighting(v){sky=v;$('light').innerHTML=icon(modes[sky]);$('light').title=names[sky]+' · Change lighting';paint()}
$('light').onclick=()=>{dialog('<div class="kicker">North Atlantic</div><h2>Lighting</h2><div id="lights">'+names.map((n,j)=>'<button class="'+(sky===j?'selected':'')+'">'+icon(modes[j])+n+'</button>').join('')+'</div>'+(t>=0?'<p><small>Lighting changes your view only. Ship time continues.</small></p>':''));[...$('lights').children].forEach((b,j)=>b.onclick=()=>{lighting(j);hide()})}
$('sound').onclick=async()=>{
 try{
 if(!audio){
 const C=window.AudioContext||window.webkitAudioContext,ctx=new C(),out=ctx.createGain(),waves=ctx.createGain(),motors=ctx.createGain();
 out.gain.value=0;out.connect(ctx.destination);waves.connect(out);motors.connect(out);
 let buf=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),data=buf.getChannelData(0);
 for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1;
 let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();src.buffer=buf;src.loop=true;filter.frequency.value=510;src.connect(filter).connect(waves);src.start();
 function tone(hz,volume,dest){let osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=hz;gain.gain.value=volume;osc.connect(gain).connect(dest);osc.start()}
 tone(.16,190,filter.frequency);tone(46,.16,motors);tone(47.63,.096,motors);tone(92,.043,motors);tone(67,.042,motors);audio={ctx,out,waves,motors}
 }
 await audio.ctx.resume();music=!music;audio.out.gain.setTargetAtTime(music?.5:0,audio.ctx.currentTime,.09);$('sound').innerHTML=icon(music?'on':'mute');$('sound').setAttribute('aria-label',music?'Mute sound':'Enable sound');toast(music?'Ship sounds on':'Sound off')
 }catch{toast('Audio is unavailable in this browser')}
}
if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)$('full').hidden=true
$('full').onclick=async()=>{try{if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);else await (document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement)}catch{toast('Full screen unavailable')}}
function reset(){orbit=.766;el=.094;distance=256;focus=t>128?8:42;centerY=15;fixed=false;paint()}
const angles=[
 ['Whole ship',0,0,0,0,0],
 ['Aft quarter',-1.08,.244,113,-97,12],
 ['Stern lettering',-1.50,-.045,42,-117,11.7],
 ['Above the decks',.21,1.235,297,4,13],
 ['Waterline',.83,-.091,172,74,15.4],
 ['Broadside',0,.018,265,0,15]
]
$('views').onclick=()=>{
 dialog('<div class="kicker">Exterior</div><h2>Camera views</h2><div id="angles">'+angles.map(([name])=>'<button>'+name+'</button>').join('')+'</div>')
 ;[...$('angles').children].forEach((b,j)=>b.onclick=()=>{
 hide();if(!j)return reset()
 ;[,orbit,el,distance,focus,centerY]=angles[j];fixed=true;paint()
 })
}
$('navigator').onclick=()=>{$('navigator').classList.toggle('fold');paint()}

function changeZoom(n){distance=clamp(distance*n,fixed?35:53,740);paint()}
$('reset').onclick=reset;$('closer').onclick=()=>changeZoom(.81);$('farther').onclick=()=>changeZoom(1.23)
function hud(){
 $('camera').hidden=walk;$('compass').hidden=walk;$('navigator').hidden=!walk;
 $('stick').hidden=$('location').hidden=!walk;$('board').classList.toggle('selected',walk);$('ext').classList.toggle('selected',!walk);
 $('up').disabled=d.i===0;$('down').disabled=d.i===decks.length-1;
 $('hint').innerHTML=walk?(touch?'Use the pad to move <b>·</b> Drag to look':'WASD to walk <b>·</b> Drag to look'):(icon('orbit')+'Drag to orbit <b>·</b> '+(touch?'Pinch':'Scroll')+' to zoom')
 $('hint').hidden=t>=0;$('timebar').hidden=t<0;$('sink').classList.toggle('active',t>=0);document.body.classList.toggle('ticking',t>=0)
 if(walk)updateRoom();else $('steps').hidden=true
 paint()
}
function updateRoom(){
 let room=current(d,px,pz);where=room;
 let title=room?.name||(d.i===0?(pz>0?'Starboard':'Port')+' promenade':d.i===1?'Promenade':(d.i===2||d.i===3)&&wellAt(px)?(px>0?'Forward':'Aft')+' well deck':d.i===2&&abs(px)>84?px>0?'Forecastle':'Poop deck':d.i===5&&pz< -4.4&&pz> -7.18&&px> -68&&px<83?'Scotland Road':'Passageway');
 if(place!==title){place=title;$('room').textContent=title}
 $('where').textContent=d.name
 const stairs=!!room?.well
 const up=on?on.hi:room?.up,down=on?on.lo:room?.down
 $('up').disabled=!!guide||(stairs?up===undefined:!d.i)
 $('down').disabled=!!guide||(stairs?down===undefined:d.i===decks.length-1)
 const action=guide?'stop':stairs?String(up)+'/'+down:''
 $('steps').hidden=!action
 if(action!==actions){
  actions=action
  const link=(i,dir,label,ic)=>i===undefined?'':'<button data-walk="'+dir+'">'+icon(ic)+'Walk '+label+' to '+decks[i].name+'</button>'
  $('steps').innerHTML=guide?'<button data-walk="0">'+icon('pause')+'Stop walking</button>':link(up,-1,'up','up')+link(down,1,'down','down')
 }
 const hint=guide?guide.hint:stairs?advice(room,on,px,pz):(touch?'Use the pad to move  ·  Drag to look':'WASD to walk  ·  Drag to look')
 if($('hint').textContent!==hint)$('hint').textContent=hint
}
$('steps').onclick=e=>{const b=e.target.closest('button');if(!b)return;const dir=+b.dataset.walk;if(!dir)cancelWalk();else switchDeck(dir)}
function cancelWalk(){
 if(guide){guide=null;updateRoom();paint()}
}
function follow(points,target,dir,label){
 keys.clear();stickOff()
 guide={points,target,dir,hint:label,stuck:0}
 updateRoom();paint()
}
function stairPath(dir){
 const target=on?(dir<0?on.hi:on.lo):(dir<0?where.up:where.down)
 if(target===undefined)return
 const r=on?stairRoom(on.key,dir<0?on.lo:on.hi):where
 const path=journey(r,dir,pz<0?-1:1)
 if(on){
  if(on.straight||px<on.join+.16&&((abs(pz)<on.inner)===(dir>0)))path.splice(0,path.length-1)
  else if(px>=on.join+.16)path.splice(0,2)
  else path.shift()
 }else path.unshift(...align(r,px,pz,dir))
 return {path,target}
}
function takeStairs(dir){
 const plan=stairPath(dir)
 if(!plan)return
 const {path,target}=plan
 follow(path,target,dir,'Walking to '+decks[target].name+'  ·  Drag to take control')
}
function build(){obstacles=buildDeck(engine,d,px,pz);gx=px;gz=pz}
function visit(r){
 if(!engine)return;
 if(t>=160){if(panel.open)hide();toast('Reset the timeline to go aboard');return}
 on=null;guide=null;keys.clear();stickOff();starting=r;d=decks[r.i];[px,pz,yaw]=entry(r);pitch=r.well?heading(r):r.name==='Aft promenade'?-.32:r.name.includes('stern')?-.16:r.type==='grand'?.24:r.type==='cabin'||r.type==='suite'?-.18:r.type==='engine'&&d.i===10?.22:-.075;
 walk=true;entered=true;build();updateRoom();hud();if(panel.open)hide()
}
function outside(){
 if(!engine)return;guide=null;if(walk)engine.exterior();walk=false;reset();hud()
}
function switchDeck(dir){
 if(where?.well)return takeStairs(dir)
 let dest=decks[d.i+dir];if(!dest)return;
 let main=dest.rooms.filter(v=>['stairs','grand'].includes(v.type));
 if(!main.length)main=[...dest.places,...dest.rooms.filter(v=>!v.num)];
 let pick=main.sort((a,b)=>abs(a.x-px)-abs(b.x-px))[0];
 visit(pick);toast(dest.name+' · '+pick.name)
}
$('up').onclick=()=>switchDeck(-1);$('down').onclick=()=>switchDeck(1);
$('board').onclick=()=>{if(t>=160){toast("Reset the timeline to go aboard");return}if(walk){visit(starting)}else if(entered){let x=px,z=pz,Y=yaw,p=pitch,flight=on;visit(starting);px=x;pz=z;yaw=Y;pitch=p;on=flight;build();updateRoom()}else visit(rooms[0])}
$('ext').onclick=outside
async function leadTo(room){
 const source=walk?d.i:0
 let x=walk?px:rooms[0].x,z=walk?pz:rooms[0].c,i=source
 let prefix=[]
 if(walk&&on){
  const dir=room.i<=on.hi?-1:1
  const {path,target}=stairPath(dir)
  prefix=path.map(([x,z])=>[x,z,i,dir])
  ;[x,z]=path.at(-1);i=target
 }else if(walk&&d.i===2&&wellAt(x)){
  const [a,s]=landings.find(([a,s])=>(x-a)*s>0&&(x-a)*s<=run)
  x=a-s*.58;z=stairZ*Math.sign(z)
  prefix.push([x,z,2,-1])
 }
 try{
  await ready()
  if(!panel.open)return
  const points=route(i,x,z,room)
  if(!points){hide();toast('Step into the passage and choose the room again');return}
  if(t>=160){hide();toast('Reset the timeline to go aboard');return}
  if(!walk)visit(rooms[0]);else hide()
  follow([...prefix,...points],room.i,0,'To '+decks[room.i].name+'  ·  '+room.name)
  guide.room=room
 }catch(e){hide();toast('Route unavailable. Try reopening the deck plan.');console.error(e)}
}
function map(){
 selected=walk?d.i:0
 dialog(`<div class="kicker">Explore the ship</div><h2>Deck plans</h2><div id="levels"></div><canvas id="plan" width="1500" height="272" aria-label="Interactive deck diagram, bow to the right"></canvas><div id="lookup"><input autocomplete="off" id="directory" type="search" placeholder="Search all decks for a room or cabin" aria-label="Search all decks"><button id="stairList" aria-pressed="false">Stairways</button></div><div id="travel"><button class="selected" id="jump" aria-pressed="true">Go straight there</button><button id="lead" aria-pressed="false">Walk there</button></div><div class="summary" id="summary"></div><div id="list"></div>`,true)
 const plan=$('plan'),search=$('directory'),list=$('list'),lev=$('levels'),g=plan.getContext('2d');
 lev.innerHTML=decks.map(q=>'<button title="'+q.name+'">'+q.id+'</button>').join('');
 function norm(s){return s.toLowerCase().replace(/[- .’'·]/g,'')}
 let stairFilter=false,guided=false
 function show(r){if(guided)leadTo(r);else visit(r)}
 function choose(v){
  guided=v
  for(let id of ['lead','jump']){
   let active=v===(id==='lead')
   $(id).classList.toggle('selected',active);$(id).setAttribute('aria-pressed',active)
  }
  update()
 }
 $('lead').onclick=()=>choose(true);$('jump').onclick=()=>choose(false)
 $('stairList').onclick=()=>{stairFilter=!stairFilter;search.value='';update()}
 function textOf(r){return norm(r.name+' '+decks[r.i].name+(r.well?' stairway '+wellsByName[r.well].title:''))}
 const X=x=>60+(x+135)/270*1380,Z=z=>132+z*6.08
 function update(focus){
 let q=decks[selected],match=norm(search.value),typed=match.length>0;
 let items=typed?rooms.filter(r=>textOf(r).includes(match)):[...q.places,...q.rooms.filter(r=>!r.num),...q.rooms.filter(r=>r.num).sort((a,b)=>a.num.localeCompare(b.num,'en',{numeric:true}))];
 if(stairFilter)items=items.filter(r=>r.well)
 $('stairList').classList.toggle('selected',stairFilter);$('stairList').setAttribute('aria-pressed',stairFilter)
 if(typed)items.sort((a,b)=>Number(norm(b.name).startsWith(match))-Number(norm(a.name).startsWith(match)))
 $('summary').textContent=guided?('Walking from '+(walk?d.name+' · '+place:'the Boat Deck promenade')):typed?(items.length+(items.length===1?' match':' matches')+' across all decks'):(q.name+'  ·  '+items.length+' destinations  ·  Approximate layout')
 list.innerHTML=items.map(r=>'<button data-id="'+r.id+'">'+r.name+'<small>'+decks[r.i].name+'</small></button>').join('')||((stairFilter&&!typed)?'<p>No interior landing on this level.</p>':'<p>Try “Grand”, “boiler” or “B52”.</p>');list.scrollTop=0;
 [...lev.children].forEach((b,j)=>{b.className=j===selected?'selected':''});
 g.clearRect(0,0,1500,272)
 g.beginPath()
 for(let x=-134;x<=134;x++)g.lineTo(X(x),Z(-width(decks[2],x)))
 for(let x=134;x>=-134;x--)g.lineTo(X(x),Z(width(decks[2],x)))
 g.closePath();g.lineWidth=2;g.strokeStyle='#7492a288';g.stroke()
 g.beginPath();for(let x=q.a;x<=q.b;x++)g.lineTo(X(x),Z(-width(q,x)));for(let x=q.b;x>=q.a;x--)g.lineTo(X(x),Z(width(q,x)));g.closePath();g.fillStyle='#2a4354';g.fill();g.lineWidth=3;g.strokeStyle='#e7d4a6';g.stroke()
 for(let r of q.structures){g.fillStyle='#122837';g.fillRect(X(r.a),Z(r.z),X(r.b)-X(r.a),Z(r.Z)-Z(r.z))}
 if(q.i===2||q.i===3){
  for(let [a,b] of wells){g.fillStyle=q.i===2?'#112634':'#426271';g.fillRect(X(a),Z(-9),X(b)-X(a),Z(9)-Z(-9))}
  for(let [x,s] of landings)for(let j of [-1,1]){g.fillStyle='#f3d69e';g.fillRect(X(x),Z(j*stairZ-1.1),X(x+s*run)-X(x),13.2)}
 }
 for(let r of q.rooms){g.fillStyle=focus===r||(typed||stairFilter)&&items.includes(r)?'#ffcb68':stairFilter?'#435d6b':r.num?'#7596a4':r.type==='grand'||r.type==='stairs'?'#caa166':'#adc4c0';g.fillRect(X(r.a),Z(r.z),X(r.b)-X(r.a)-2,Z(r.Z)-Z(r.z)-1)}
 for(let r of q.places){g.fillStyle='#edc479';g.beginPath();g.arc(X(r.x),Z(r.c),7,0,TAU);g.fill()}
 if(walk&&q===d){g.beginPath();g.arc(X(px),Z(pz),10,0,TAU);g.fillStyle='#cf4341';g.fill();g.strokeStyle='white';g.stroke()}
 g.font='600 22px sans-serif';g.fillStyle='#f0d8a1';g.fillText('STERN',55,257);g.fillText('BOW',1385,257);g.textAlign='center';g.fillText(q.title.toUpperCase(),750,257);g.textAlign='left'
 }
 lev.onclick=ev=>{let j=[...lev.children].indexOf(ev.target);if(j>=0){selected=j;search.value='';update()}};
 list.onclick=ev=>{let b=ev.target.closest('button');if(b)show(rooms[+b.dataset.id])};
 search.oninput=()=>{let match=norm(search.value),r=rooms.find(v=>norm(v.name).startsWith(match));if(r&&match)selected=r.i;update()};
 search.onkeydown=ev=>{if(ev.key==='Enter')list.querySelector('button')?.click()}
 plan.onclick=ev=>{
 let q=decks[selected],rect=plan.getBoundingClientRect(),x=-135+((ev.clientX-rect.left)*1500/rect.width-60)/1380*270,z=((ev.clientY-rect.top)*272/rect.height-132)/6.08;
 if(x<q.a-1||x>q.b+1)return
 let candidates=stairFilter?q.rooms.filter(r=>r.well):[...q.places,...q.rooms],dist=r=>hypot(r.x-x,r.c-z);
 if(candidates.length)show((!stairFilter&&current(q,x,z))||candidates.sort((a,b)=>dist(a)-dist(b))[0])
 }
 update();lev.children[selected].scrollIntoView({block:'nearest',inline:'nearest'})
}
$('map').onclick=$('here').onclick=map
function clock(){
 let n=floor(max(0,t)*60+.0001),mid=(85200+n)%86400;
 $('clock').textContent=[floor(mid/3600),floor(mid/60)%60,mid%60].map(k=>String(k).padStart(2,'0')).join(':');
 $('date').textContent=t>=20?'15 APRIL 1912':'14 APRIL 1912'
 $('event').textContent=events.filter(v=>v[0]<=t).at(-1)?.[1]||'';
 $('scrub').value=n;$('speed').textContent=speed+'×';
 $('pause').innerHTML=icon(running?'pause':'play');$('pause').setAttribute('aria-label',running?'Pause timeline':'Play timeline')
}
function end(){t=-1;speed=1;running=false;lighting(prior);clock();hud();if(!walk)reset()}
function begin(){
 hide();if(t<0){prior=sky;lighting(2);t=0;speed=1}running=true;clock();hud();toast('11.40 pm · Real time')
}
$('sink').onclick=()=>{
 if(t>=0){dialog('<div class="kicker">14–15 April 1912</div><h2>The sinking</h2><p>Follow the ship from the iceberg collision to the final plunge. Choose a time or return to the intact ship.</p><div id="chapters"></div><button class="primary" id="finish">Return to the intact ship</button>');
 $('chapters').innerHTML=events.map(([k,n])=>'<button style="width:100%;justify-content:space-between;border-bottom:1px solid #fff2;font-size:.85rem"><span>'+new Date((85200+k*60)*1000).toISOString().slice(11,19)+'</span>'+n+'</button>').join('');
 [...$('chapters').children].forEach((b,j)=>b.onclick=()=>{seek(events[j][0]);hide()});$('finish').onclick=()=>{end();hide()};return}
 dialog(`<div class="kicker">14–15 April 1912 · Ship time</div><h2>The sinking</h2><p>At 11.40 pm, Titanic struck an iceberg. She disappeared beneath the North Atlantic at 2.20 am.</p><p>The next <b>2 hours 40 minutes</b> play in real time. Stay on board or watch from outside. Pause, drag the timeline, or tap the speed to advance faster.</p><p><small>The flooding and break-up are approximate. Select The sinking again for key moments, or use × on the timeline to reset.</small></p><button class="primary" id="begin">Begin in real time</button>`);$('begin').onclick=begin
}
function seek(v){t=clamp(v,0,160);if(t>=160){running=false;if(walk)outside()}clock();paint()}
$('scrub').oninput=e=>seek(+e.target.value/60)
$('stop').onclick=end
$('pause').onclick=()=>{if(t>=160)t=0;running=!running;prev=performance.now();clock();paint()}
$('speed').onclick=()=>{let speeds=[1,5,20,60,240];speed=speeds[(speeds.indexOf(speed)+1)%speeds.length];clock();toast(speed===1?'Real time':speed+'× speed')}

function separation(){
 let [u,v]=[...pointers.values()];return hypot(u.x-v.x,u.y-v.y)
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2)lastPinch=separation()}
canvas.onpointermove=e=>{
 let p=pointers.get(e.pointerId);if(!p)return;
 let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(pointers.size===2&&!walk){let dist=separation();changeZoom(lastPinch/max(1,dist));lastPinch=dist;return}
 if(walk){cancelWalk();yaw-=dx*.0054;pitch=clamp(pitch+dy*.0048,-1.32,1.32)}
 else{orbit-=dx*.0055;el=clamp(el+dy*.0045,-.22,1.42);if(!fixed)focus=clamp(42*sin(orbit),-45,45)}
 paint()
}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onwheel=e=>{e.preventDefault();if(!walk)changeZoom(Math.exp(clamp(e.deltaY*.0014,-.49,.49)))}
function stickOff(){stick=[0,0];$('knob').style.transform='none'}
function stickMove(e){cancelWalk();let s=$('stick'),r=s.getBoundingClientRect(),x=e.clientX-r.left-r.width*.5,y=e.clientY-r.top-r.height*.5;
 let r0=r.width*.33,m=max(r0,hypot(x,y));stick=[x/m,-y/m];$('knob').style.transform='translate('+stick[0]*r0+'px,'+(-stick[1]*r0)+'px)';paint()}
$('stick').onpointerdown=e=>{$('stick').setPointerCapture(e.pointerId);stickMove(e)}
$('stick').onpointermove=e=>{if($('stick').hasPointerCapture(e.pointerId))stickMove(e)}
$('stick').onlostpointercapture=$('stick').onpointerup=$('stick').onpointercancel=stickOff
window.onkeydown=e=>{
 if(panel.open)return;
 let k=e.key.toLowerCase();if(k==='m'){map();return}
 if(!walk)return;
 if(k==='escape')cancelWalk();
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(k)){e.preventDefault();cancelWalk();keys.add(k)}
}
window.onkeyup=e=>keys.delete(e.key.toLowerCase());window.onblur=()=>{keys.clear();stickOff();pointers.clear()}
window.onresize=paint
function move(dt){
 let f=stick[1]+Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown')),r=stick[0]+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))
 let dx=f*cos(yaw)-r*sin(yaw),dz=f*sin(yaw)+r*cos(yaw),speed=keys.has('shift')?5.35:2.68
 if(guide){
  while(guide.points.length&&hypot(guide.points[0][0]-px,guide.points[0][1]-pz)<.002)guide.points.shift()
  if(!guide.points.length){
   if(guide.target===d.i&&!on){
    if(guide.room){starting=guide.room;toast(decks[d.i].name+' · '+starting.name);yaw=entry(starting)[2];pitch=starting.well?heading(starting):-.09}
    else pitch=-.085
   }
   cancelWalk();return false
  }
  const [X,Z]=guide.points[0]
  dx=X-px;dz=Z-pz;speed=on?1.82:2.35
  let diff=atan2(dz,dx)-yaw
  diff=atan2(sin(diff),cos(diff))
  yaw+=diff*(1-Math.exp(-dt*6.2))
  let dir=guide.points[0][3]??guide.dir
  pitch+=((dir>0?-.41:dir<0?.11:-.09)-pitch)*(1-Math.exp(-dt*4.8))
  if(abs(diff)>1.24)speed*=.25
 }
 const s=hypot(dx,dz)
 if(s<(guide ? .0001 : .04))return false
 let dist=guide?min(s,speed*min(.15,dt)):min(1,s)*speed*min(.19,dt)
 const n=max(1,ceil(dist/.054)),w={d,obs:obstacles,x:px,z:pz,on}
 for(let j=0;j<n;j++){
  step(w,dx/s*dist/n,dz/s*dist/n,!guide)
  if(w.d!==d){
   d=w.d;px=w.x;pz=w.z;on=w.on
   starting=current(d,px,pz)||d.places[px>0?0:1]||d.rooms[0]
   build();w.obs=obstacles;hud()
  }
 }
 if(guide){
  guide.stuck=hypot(w.x-px,w.z-pz)<.0005?guide.stuck+dt:0
  if(guide.stuck>.65){cancelWalk();toast('Walk clear of the rail and try again')}
 }
 px=w.x;pz=w.z;on=w.on
 bob+=dist*3.1
 if(abs(gx-px)>5.9||abs(gz-pz)>6.8)build()
 updateRoom()
 paint();return true
}
let timer=0,tt=-1,prevFull=false
function frame(now){
 let dt=max(0,(now-prev)*.001);prev=now;
 if(running){
 t=min(160,t+dt*speed/60);if(t===160){running=false;if(walk)outside()}
 if(floor(t*60)!==tt||!running){clock();tt=floor(t*60)}
 }
 let moving=walk&&!panel.open&&move(dt),busy=now-lastInput<195||moving||pointers.size>0;
 let full=!busy,still=walk&&d.i>0&&where&&t<0;
 if(!dirty&&!moving&&prevFull===full&&(still||panel.open||now-lastDraw<(full?93:16))){requestAnimationFrame(frame);return}
 dirty=false;prevFull=full;worldTime=now*.001;lastDraw=now;
 let aspect=innerWidth/innerHeight,W=innerWidth,H=innerHeight;
 let factor=min(devicePixelRatio||1.2,sqrtBudget((busy?360000:1260000)*quality,W,H));
 W=round(W*factor);H=round(H*factor)
 let P=pose(t),args={width:W,height:H,time:worldTime,t,P,walk,night:sky===2?1:0,dusk:sky===1?1:.085};
 if(walk){
 if(!$('navigator').classList.contains('fold'))chart($('local'),d,px,pz,yaw,obstacles,guide?.points)
 let baseY=on?elevation(on,px,pz):level(d,px,pz),localY=baseY+1.57+(moving?sin(bob)*.028:0),back=px< -23,loc=[px,localY,pz],cp=cos(pitch);
 args.cam=world(loc,P,back);args.aim=world(plus(loc,[cp*cos(yaw),sin(pitch),cp*sin(yaw)]),P,back);
 let top=world([0,1,0],P,back),base=world([0,0,0],P,back);args.up=top.map((q,j)=>q-base[j]);
 args.fov=clamp(74/aspect**.29,54,90);args.inside=Boolean(where)||d.i>=4||d.i>=2&&abs(px)<82;
 args.gear=d.i===0&&!where;
 args.line=args.inside&&where?.type!=='bridge'?water(t,px,baseY,P):0;
 if(args.inside&&t<0&&where?.type!=='bridge')args.line=-800
 if($('where').textContent!==d.name)$('where').textContent=d.name
 if(t>=0&&args.cam[1]<args.line-.25){$('where').textContent=d.name+' · Submerged'}
 }else{
 let az=orbit,dist=distance,focusX=focus;
 if(fixed&&el<.57){
 // Avoid backing a close-up camera into the ship while orbiting.
 let side=32/max(.001,abs(cos(az))),end=(150-Math.sign(sin(az))*focusX)/max(.001,abs(sin(az)))
 dist=max(dist,min(side,end)/cos(el))
 }
 if(t>=0&&t>138&&!fixed){let k=clamp((t-138)/20);focusX=mix(focusX,-32,k);dist+=k*21;focusX-=clamp((t-158.28)/1.48)*53}
 let focalY=centerY,dy=sin(el)*dist;
 args.aim=[focusX,focalY,0];args.cam=[focusX+sin(az)*cos(el)*dist,max(1.27,focalY+dy),cos(az)*cos(el)*dist];
 let fit=clamp((abs(cos(az))-.71)*.65,0,.22);
 args.fov=fixed&&distance<150?max(32,Math.atan(.39/aspect)*360/PI):max(24.6,Math.atan((.392+fit)/aspect)*360/PI)
 }
 $('compassRose').style.transform='rotate('+((walk?-yaw:orbit)*180/PI-90)+'deg)'
 if(audio&&music){let T=audio.ctx.currentTime;audio.waves.gain.setTargetAtTime((args.inside?.16:.57)*(.84+.15*sin(now*.00152)),T,.21);audio.motors.gain.setTargetAtTime((d.i>7&&walk?1.55:.53)*clamp(1-t/12),T,.25)}
 timer=performance.now();engine.render(args);
 let cost=performance.now()-timer;
 if(busy&&cost>83)quality=max(.49,quality*.89);else if(!busy||cost<46)quality=min(1.04,quality+.035)
 requestAnimationFrame(frame)
}
function sqrtBudget(p,w,h){return Math.sqrt(p/(w*h))}
async function main(){
 engine=await init(canvas);lighting(sky);hud();$('loading').hidden=true;lastInput=-500;requestAnimationFrame(frame)
}
main().catch(err=>{$('loading').innerHTML='<span>Unable to load the ship. Reload this page to try again.</span>';console.error(err)})
