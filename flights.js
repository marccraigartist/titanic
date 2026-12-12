// Each flight joins two specific landings. Use the same dimensions for the
// cut in the deck, the treads, the live map and the walker's height.
import {spec,stairRoom,decks,single} from './plan.js'
import {abs,clamp,mix} from './build.js'
export const strip=-2.62,half=.78
export function inside(r,x,z){
 if(!r?.well)return false
 const q=spec(r)
 return x>=q.start&&x<=q.end&&(single(r.well,r.i)?abs(z-strip)<half:abs(z)<q.outer)
}
function pair(key,lo){
 const lower=stairRoom(key,lo)
 if(!lower||lower.up===undefined)return null
 return {key,lo,hi:lower.up,straight:single(key,lo),...spec(lower)}
}
export function enter(r,x,z){
 if(!inside(r,x,z))return null
 if(single(r.well,r.i)||single(r.well,r.down)&&abs(z-strip)<half){
 return abs(z-strip)<half?pair(r.well,6):null
 }
 const q=spec(r)
 return abs(z)<q.inner?pair(r.well,r.i):pair(r.well,r.down)
}
export function permitted(r,x,z,on){
 if(!r.well)return true
 const q=spec(r)
 const singleBottom=single(r.well,r.i)
 const singleTop=single(r.well,r.down)
 const inRun=x>q.start-.13&&x<q.end+.13
 const dz=abs(z)
 if(!inRun)return true
 if(singleBottom){
 if(abs(abs(z-strip)-half)<.155)return false
 if(abs(z-strip)<half&&x<q.start+.16&&!on)return false
 return true
 }
 if(abs(dz-q.outer)<.16)return false
 if(dz>=q.outer)return true
 if(x>q.end-.17&&!on?.straight)return false
 if(on?.straight||singleTop&&!on&&dz>=q.inner){
 return abs(z-strip)<half-.16
 }
 if(x<q.join+.14&&abs(dz-q.inner)<.155)return false
 if(!on&&x>=q.start-.11){
 if(dz<q.inner&&r.up===undefined)return false
 if(dz>q.inner&&r.down===undefined)return false
 }
 return true
}
export function exitFlight(on,x,z){
 if(on.straight)return x<on.start?on.hi:x>on.end?on.lo:null
 if(x>=on.start)return null
 return abs(z)<on.inner?on.lo:on.hi
}
export function elevation(on,x,z){
 let y=decks[on.lo].y,Y=decks[on.hi].y
 if(on.straight)return mix(Y,y,clamp((x-on.start)/(on.end-on.start)))
 return mix(abs(z)<on.inner?y:Y,(y+Y)/2,clamp((x-on.start)/on.run))
}
export function heading(r){
 if(r.up===undefined)return -.35
 if(single(r.well,r.i))return .17
 return r.type==='grand'?.19:.035
}
export function advice(r,on,x,z){
 if(!r?.well)return ''
 if(on){
 if(on.straight)return 'Single flight · E and F Decks'
 if(x>=on.join-.13)return 'Half landing · Turn round and take the other flight'
 return abs(z)<on.inner?'Climb to the landing, then turn to either side':'Descend to the landing, then turn to the centre'
 }
 if(single(r.well,r.i))return 'Single flight up to E Deck'
 if(r.up===undefined)return 'Use either side to descend to '+decks[r.down].name
 if(r.down===undefined)return 'Climb the centre flight to '+decks[r.up].name
 if(single(r.well,r.down))return 'Centre up · Port side down to F Deck'
 return 'Centre flight up · Side flights down'
}


// Waypoints only. Both the walking pad and the guided walk must pass the
// same collision checks, actually reach the landing and leave via the steps.
export function journey(r,dir,side=1){
 const target=dir<0?r.up:r.down
 if(target===undefined)return []
 const q=spec(r),lower=Math.max(target,r.i)
 if(single(r.well,lower)){
 const e=[[q.start-.77,strip],[q.end+.77,strip]]
 return dir<0?e.reverse():e
 }
 const turn=q.join+q.turn*.44,front=q.start-.77,outer=side*(q.outer+q.inner)/2
 const e=[[front,0],[turn,0],[turn,outer],[front,outer]]
 return dir<0?e:e.reverse()
}
export function align(r,x,z,dir){
 const q=spec(r),back=single(r.well,r.i)
 const [[X]]=journey(r,dir)
 // Walk around the side rail when starting behind the stair.
 if(back&&x<q.start-.13&&abs(z-strip)<half+.16)return [[x,0],[X,0]]
 if(!back&&x>=q.end+.13&&abs(z)<q.outer+.16){
  const flank=(z<0?-1:1)*(q.outer+.39)
  return [[x,flank],[X,flank]]
 }
 return [[X,z]]
}
