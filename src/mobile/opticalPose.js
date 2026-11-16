import * as THREE from "three";
import {landscapeProfile} from "../exploration/holographicCloud.js";
export function placeOpticalCamera(cam,state) {
 const {planet,area,sector,camera,overview=false}=state;
 const reference=planet==="inkfall"&&area===0?sector*2+camera:-1;
 const {ground}=landscapeProfile(planet,area);
 const angle=sector*Math.PI/2+camera*.36;const radius=overview?100:camera?32:78;const x=Math.sin(angle)*radius,z=Math.cos(angle)*radius;cam.position.set(x,ground(x,z)+(overview?65:camera?4:35),z);const targetAngle=sector*Math.PI/2;const tx=Math.sin(targetAngle)*45,tz=Math.cos(targetAngle)*45;cam.lookAt(tx,ground(tx,tz)+(camera?8:12),tz);
 if(reference===0){cam.position.set(24,6,0);cam.lookAt(-55,3,0);}
 if(reference===1){cam.position.set(12,85,12);cam.lookAt(8,0,-5);}
 if(reference===2){cam.position.set(0,12,115);cam.lookAt(0,43,0);}
 if(reference===3){cam.position.set(55,42,65);cam.lookAt(-15,15,-30);}
 if(reference===4){cam.position.set(45,65,95);cam.lookAt(-25,52,-40);}
 if(reference===5){cam.position.set(0,4,24);cam.lookAt(0,13,-20);}
}
