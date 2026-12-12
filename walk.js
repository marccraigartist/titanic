import {decks,current,level} from './plan.js'
import {valid} from './rooms.js'
import {wellAt} from './ship.js'
import {enter,exitFlight,elevation} from './flights.js'
const {abs,min,sign}=Math
export const floorAt=({d,x,z,on})=>on?elevation(on,x,z):level(d,x,z)
export function step(w,dx,dz,nudge=true){
 let {d,x,z,on,obs}=w
 if(valid(d,obs,x+dx,z,on))x+=dx
 if(valid(d,obs,x,z+dz,on))z+=dz
 else if(nudge&&!on&&abs(dz)>abs(dx)){
  // Give a touch joystick a little assistance at the jamb.
  for(let room of d.rooms){
   let edge=room.door===1?room.Z:room.door===-1?room.z:abs(room.Z-z)<abs(room.z-z)?room.Z:room.z
   if(abs(edge-z)>.27||abs(room.entry-x)>(room.num?.73:1.04))continue
   let X=x+sign(room.entry-x)*min(.044,abs(dz))
   if(valid(d,obs,X,z,on))x=X
   break
  }
 }
 w.x=x;w.z=z
 if(!on)w.on=enter(current(d,x,z),x,z)
 else{
  const i=exitFlight(on,x,z)
  if(i!==null){w.on=null;w.d=decks[i]}
 }
 if((d.i===2||d.i===3)&&wellAt(x))w.d=decks[level(d,x,z)>9.302?2:3]
 return w
}
