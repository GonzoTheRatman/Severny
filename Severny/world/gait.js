// One cycle is the distance between two heel strikes of the same foot.
// All offsets are in the unscaled actor's space, +Z forwards.
function walkingCycle(id,job,k=1){
 const look=Math.imul(id^871,2654435761)>>>0;
 const kid=job==='child'||job==='pupil'||job==='junior';
 const old=!kid&&id%7===1;
 const size=k*(kid?.761+((look>>>15)%9)*.011:.914+((look>>>11)%13)*.011);
 const length=(old?1.079:kid?1.225:1.236)+(look%7-3)*.016;
 return {look,kid,old,size,length};
}

function walkingFoot(cycle,side,length,weight){
 const phase=(cycle+(side<0?.5:0))%1;
 // Both soles touch briefly as weight transfers. During stance Z cancels
 // the forward movement of the root exactly. The swing rejoins at road speed.
 const stance=.55,u=sat((phase-stance)/(1-stance));
 const travel=length*(stance/2-phase+u*u*(3-2*u));
 const lift=.065*Math.sin(PI*u)**2*(1.16-.32*u);
 const heel=1-smooth(0,.103,phase)+smooth(.847,1,phase);
 const toe=smooth(.427,.625,phase)*(1-smooth(.625,.878,phase));
 const pitch=weight*(.366*toe-.126*heel);
 const c=Math.cos(pitch),s=Math.sin(pitch);
 // Rotate the shoe and its sole around the ankle. Account for the elliptical
 // sole's extent so neither heel nor toe passes through a level pavement.
 const contact=.066*c+.065*s+Math.hypot(.028*c,.16*s);
 return {
  z:mix(.039*side,travel,weight)+.065*(1-c)+.066*s,
  y:contact+weight*lift,pitch,lift:weight*lift
 };
}

function walkingKnee(hip,ankleY,ankleZ){
 // Intersect two equal-length leg segments in the sagittal plane.
 // The perpendicular offset moves the knee up as well as forward.
 const dy=hip-ankleY,len=Math.hypot(dy,ankleZ);
 const bend=Math.sqrt(Math.max(0,.418**2-len*len*.25))/len;
 return {y:hip-dy*.5+ankleZ*bend,z:ankleZ*.5+dy*bend};
}

// Turn through a half-circle at a patrol endpoint. Speed eases to zero
// at the pivot, then returns to the scheduled speed on the next leg.
function patrolTurn(distance,length){
 const leg=Math.floor(distance/length),along=distance-leg*length,back=leg%2===1;
 const edge=Math.min(along,length-along),radius=Math.min(.43,length*.25);
 const t=sat(edge/radius),offset=radius*t*(1-t)*(1-t);
 const step=along+(along<length/2?-offset:offset);
 const yaw=PI*.5*(1-smooth(0,1,t))*(along<length/2?-1:1);
 return {position:back?length-step:step,dist:leg*length+step,turn:(back?PI:0)+yaw,stride:smooth(0,1,t)};
}
