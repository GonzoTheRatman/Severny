// 09 · Weather. Continuous weights are shared by fog, flakes, wind and audio.
const climates=[
 ['clear frost',.0048,.12,0,.11],['overcast',.007,.88,0,.17],
 ['light snow',.009,.61,.225,.21],['blizzard',.032,1,1,1],['freezing fog',.045,.92,.035,.075]
];
const forecast=rng('forecast'),wx={from:2,to:2,age:0,duration:162,snow:.23,wind:.21};
function summerActive(){return selectedMode==='free'&&!!freeplayAdmin.summer}
const summerClimates=[
 ['clear',.0036,.09,0,.13],['overcast',.006,.76,0,.21],
 ['scattered clouds',.0043,.32,0,.24],['summer haze',.009,.52,0,.36],['mist',.015,.65,0,.11]
];
function daylightEdge(){return summerActive()?Math.min(hour-4.5,21-hour):Math.min(hour-9.5,16-hour)}
function cycleWeather(direction){
 const presets=[0,2,3]; // Clear, light snow, blizzard: matching snow and fog levels.
 const current=wx.to<=1?0:wx.to===2?1:2;
 const next=presets[(current+direction+presets.length)%presets.length];
 // Apply the chosen weather immediately, then resume the usual forecast.
 wx.from=wx.to=next;wx.age=150;wx.duration=312;
 weather(0);window.onWeatherChange((summerActive()?summerClimates:climates)[next][0]);saveWalk();
}
function weather(dt){
 const season=summerActive()?summerClimates:climates;
 wx.age+=dt;
 if(wx.age>wx.duration){
  wx.age=0;wx.from=wx.to;wx.to=(wx.to+1+Math.floor(forecast()*4))%5;
  wx.duration=120+forecast()*180;window.onWeatherChange(season[wx.to][0]);
 }
 const a=season[wx.from],b=season[wx.to],t=smooth(0,39,wx.age);
 U.density.value=mix(a[1],b[1],t);U.cloud.value=mix(a[2],b[2],t);
 wx.snow=mix(a[3],b[3],t);wx.wind=U.wind.value=mix(a[4],b[4],t);
 if(season===climates&&(!selectedMode||story.step==='buy'||story.step==='car')&&wx.age<150&&civilDay===0){
  const w=1-smooth(120,150,wx.age);
  wx.snow=mix(wx.snow,.49,w);U.density.value=mix(U.density.value,intro?.009:.016,w);U.cloud.value=mix(U.cloud.value,.78,w);
 }
}
// Integrate an optical air column on an equirectangular LUT. The dome, lake,
// wet pavement, aerial perspective and ambient probe all use the same sky.
const skyEquation=`
uniform sampler2D air;
uniform vec3 solar,sun,ambient;
uniform float day,moon,night,cloud,clock;
uniform vec2 cloudDrift;
varying vec2 st;
float airMass(float y){
 float alt=degrees(asin(clamp(y,0.,1.)));
 return 1./(max(.0,y)+.50572*pow(alt+6.07995,-1.6364));
}
void main(){
 float lat=(st.y-.5)*3.14159265,lon=(st.x-.5)*6.2831853;
 vec3 v=vec3(cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon));
 float h=max(v.y,.001),mu=dot(solar,v);
 // Sea-level scattering coefficients integrated over scale heights of 8 and 1.2 km.
 vec3 rayleigh=vec3(.005802,.013558,.03310)*8.;
 vec3 mie=vec3(.021)*1.2;
 vec3 ozone=vec3(.013,.036,.0018);
 vec3 ext=rayleigh+mie+ozone;
 float path=airMass(h),sunPath=airMass(solar.y);
 float g=.78;
 float pR=.0596831*(1.+mu*mu);
 float pM=.0795775*(1.-g*g)/pow(max(.0001,1.+g*g-2.*g*mu),1.5);
 vec3 trans=exp(-ext*path);
 vec3 scatter=(1.-trans)/ext*(rayleigh*pR+mie*pM);
 vec3 direct=exp(-ext*sunPath*.59);
 vec3 light=day*scatter*direct*10.4;
 light+=ambient*(.37+.53*pow(1.-h,3.));
 light+=vec3(.027,.043,.115)*(1.-day)*(.54+pow(1.-h,4.));
 // Two advected octaves on a high cloud layer, with continuous full overcast.
 vec2 p=v.xz/(h+.068)*vec2(.036,.054)+cloudDrift;
 float n=.67*texture2D(air,p*.51).r+.33*texture2D(air,p*1.38+vec2(.32,.23)).g;
 // Below the horizon the cloud projection flattens into vertical streaks
 // in the fog lookup. Fade to mean cloud brightness at grazing angles.
 n=mix(.5,n,smoothstep(.012,.16,v.y));
 float cover=smoothstep(.88-cloud,.88-cloud+.46,n)*smoothstep(.0,.56,cloud);
 cover=mix(cover,1.,smoothstep(.7,.87,cloud));
 vec3 blanket=ambient*(.87+.85*n+.62*pow(1.-h,2.))+day*vec3(.62,.4,.24)*pow(max(0.,mu),8.);
 light=mix(light,blanket,cover*.96);
 light+=vec3(1.,.52,.23)*pow(max(0.,mu),46.)*day*(1.-smoothstep(.38,1.,cloud))*.58;
 light+=vec3(.18,.28,.49)*pow(max(dot(sun,v),0.),52.)*moon*(1.-cloud);
 light=mix(light,ambient*.81,smoothstep(0.,.24,-v.y));
 gl_FragColor=vec4(max(light,vec3(.0005)),0.);
}`;
const sky=new T.Mesh(new T.SphereGeometry(480,38,22),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:U,
 vertexShader:`varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 uniform vec3 solar,sun;
 uniform float night,cloud,day,moon;
 varying vec3 D;
 ${skySample}
 float star(vec2 p){return fract(sin(dot(p,vec2(34.56,732.77)))*4153.63);}
 void main(){
  vec3 d=normalize(D);
  vec3 sky=atmosphere(d);
  float veil=1.-smoothstep(.16,.88,cloud);
  float disc=smoothstep(.999915,.999955,dot(d,solar));
  sky+=disc*vec3(12.,7.,3.)*day*veil;
  sky+=vec3(1.7,2.1,2.8)*smoothstep(.99994,.999976,dot(d,sun))*moon*veil;
  vec2 uv=vec2(atan(d.z,d.x),asin(d.y))*310.;
  sky+=step(.996,star(floor(uv)))*(1.-smoothstep(.04,.31,length(fract(uv)-.5)))*night*veil*smoothstep(.07,.34,d.y);
  gl_FragColor=vec4(sky,0.);
 }`
}));
sky.renderOrder=-5;scene.add(sky);
// Soft six-vertex quads, camera-relative wrap with world-anchored trajectories.
const flakes=21500,flakeData=new Float32Array(flakes*4),snowR=rng('flakes');
for(let i=0;i<flakeData.length;i++)flakeData[i]=snowR();
const fg=new T.InstancedBufferGeometry().copy(quad);
fg.setAttribute('particle',new T.InstancedBufferAttribute(flakeData,4));
const fall=uni(new V()),flurry=new T.Mesh(fg,new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{...U,fall},
 vertexShader:`
 attribute vec4 particle;
 uniform vec3 fall;uniform float clock,inCar;uniform vec2 gust;
 varying float alpha;varying vec2 localUV;
 void main(){
  vec3 p=particle.xyz*vec3(48.,24.,48.)+fall;
  p.y-=clock*(particle.w-.5)*.8;
  p.xz+=.5*vec2(sin(clock*1.5+particle.y*255.),cos(clock*1.12+particle.x*93.));
  p=mod(p-cameraPosition,vec3(48.,24.,48.))-vec3(24.,12.,24.);
  vec3 site=p+cameraPosition;
  if((abs(site.x-35.5)<23.8&&abs(site.z-294.)<9.32&&site.y<13.7)||(abs(site.x-30.)<18.34&&abs(site.z-271.5)<13.7&&site.y<8.9)||(abs(site.x+213.)<12.1&&abs(site.z+250.)<8.15&&site.y<4.68)||(abs(site.x+73.)<60.14&&abs(site.z+266.)<16.1&&site.y<(site.x< -67.?34.:17.))||(abs(site.x-121.)<22.6&&abs(site.z+263.)<8.57&&site.y<8.2)||(abs(site.x-35.)<11.57&&abs(site.z+91.)<5.55&&site.y<4.4)||(abs(site.x-35.)<14.1&&abs(site.z-119.)<17.15&&site.y<10.35)||(abs(site.x+29.)<7.1&&abs(site.z-75.)<10.58&&site.y<4.86)||abs(site.x+365.)<6.12&&site.z>237.9&&site.z<268.&&site.y<2.87){
   gl_Position=vec4(2.,2.,2.,1.);alpha=0.;localUV=vec2(0.);return;
  }
  vec4 v=viewMatrix*vec4(p+cameraPosition,1.);
  localUV=uv*2.-1.;
  v.xy+=localUV*(.036+.045*particle.w);
  gl_Position=projectionMatrix*v;
  alpha=(.19+.45*particle.z)*(1.-smoothstep(15.,24.,length(p)))*smoothstep(.8+inCar*1.1,2.9+inCar*.6,length(p))*smoothstep(-.03,.22,p.y+cameraPosition.y);
 }`,
 fragmentShader:`
 varying float alpha;varying vec2 localUV;uniform vec3 ambient;
 void main(){float a=1.-smoothstep(.04,1.,dot(localUV,localUV));gl_FragColor=vec4(.25+ambient*1.55,alpha*a);}`
}));
flurry.frustumCulled=false;scene.add(flurry);
let refreshVapour=()=>{};
function vapour(){
 const data=[];for(const p of town.steam)for(let i=0;i<44;i++)data.push(p.x,p.y,p.z,i/44);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(data),4));
 refreshVapour=()=>{
  const pos=g.attributes.position;
  town.steam.forEach((v,i)=>{
   for(let j=0;j<44;j++)pos.setY(i*44+j,v.site?.down?-500:v.y);
  });
  pos.needsUpdate=true;
 };
 const steamCloud=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,
  vertexShader:`uniform float clock,wind;varying float a;
  void main(){
   float k=fract(float(gl_VertexID)*.022727+clock*(position.y>20.?.038:.17));
   float r=position.y>20.?6.:1.;
   vec3 p=position+vec3(k*k*(6.+wind*16.)+sin(k*12.)*.3,k*6.,cos(k*9.)*.4)*r;
   vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
   gl_PointSize=clamp((.55+k*3.)*r*600./max(-v.z,.1),1.,240.);
   a=(1.-k)*.21*(1.-smoothstep(130.,250.,-v.z));
  }`,fragmentShader:`varying float a;uniform vec3 haze;void main(){gl_FragColor=vec4(haze*1.22,a*(1.-smoothstep(.0,.5,length(gl_PointCoord-.5))));}`}));
 steamCloud.frustumCulled=false;steamCloud.userData.blastHide=true;scene.add(steamCloud);
}
// 10 · Low winter sun, twilight and moon. One day is 1200 seconds of walking.
const ambNight=rgb(0x121f40),ambDay=rgb(0x94bbf3),ambDusk=rgb(0x526fa1);
const keyWarm=new V(1,.72,.42),moonlight=new V(.11,.18,.35);
const summerAmbient=rgb(0x9ec5ed),summerSun=new V(1,.88,.66);
function daylight(dt){
 if(selectedMode==='free'&&freeplayAdmin.light)hour=freeplayAdmin.light==='day'?12.75:0;
 else {if(hour+dt*.02>=24)civilDay++;hour=(hour+dt*.02)%24}
 const summer=summerActive(),edge=daylightEdge();
 U.summer.value=summer?1:0;
 const sunUp=smooth(-1.16,.85,edge),day=smooth(-.04,1.55,edge),dusk=smooth(-1.36,-.13,edge)*(1-day);
 U.night.value=1-smooth(-.9,.88,edge);
 const moon=smooth(-.59,-1.82,edge),a=(hour-16)*TAU/24-.025;
 const arc=summer?48*sat(Math.sin((hour-4.5)*PI/16.5)):7*sat(Math.sin((hour-9.5)*PI/6.5));
 const altitude=(8+arc-22*(1-smooth(-1.16,0,edge)))*PI/180;
 U.solar.value.set(Math.sin(a)*Math.cos(altitude),Math.sin(altitude),-Math.cos(a)*Math.cos(altitude));
 U.day.value=smooth(-1.08,.64,edge);U.moon.value=moon;
 U.sun.value.copy(U.solar.value);U.sun.value.y=mix(U.sun.value.y,.32,moon);U.sun.value.normalize();
 U.ambient.value.copy(ambNight).lerp(ambDusk,Math.max(dusk,sunUp)).lerp(summer?summerAmbient:ambDay,day);
 U.haze.value.copy(U.ambient.value).multiplyScalar(1.6);
 U.sunTint.value.copy(keyWarm);
 if(summer)U.sunTint.value.lerp(summerSun,day);
 U.sunTint.value.multiplyScalar((2.8+1.6*day)*U.day.value).lerp(moonlight,moon)
   .multiplyScalar(1-.965*smooth(.28,.92,U.cloud.value));
 U.inCar.value=driving?1:0;
 U.lampPower.value=1+.4*(tuning()?.lamps||0);
 if(driving)U.chassis.value.copy(player);
 if(driving&&headlights)U.headlamps.value.set(player.x-Math.sin(yaw)*1.48,player.y+.809,player.z-Math.cos(yaw)*1.48,8+yaw%TAU);
 else U.headlamps.value.w=0;
 U.inFlat.value=flat?1:0;U.indoor.value=inside?1:0;U.torch.value=flash&&!driving?1:0;U.clock.value=time;
 U.temperature.value=summer?12+13*day-4*U.cloud.value:-13-U.night.value*12+U.cloud.value*3;
 U.accumulation.value=mix(U.accumulation.value,.69+wx.snow*.26,1-Math.exp(-dt*.035));
 U.gust.value.set(wx.wind*(1+Math.sin(time*.4)*.16),wx.wind*.32);
 sky.position.copy(camera.position);
 const visualDt=active?dt:inside?0:frameDelta;
 fall.value.x+=visualDt*U.gust.value.x*9;fall.value.z+=visualDt*U.gust.value.y*9;
 fall.value.y-=visualDt*3.2;
 U.cloudDrift.value.addScaledVector(U.gust.value,visualDt*.00053);
 fg.instanceCount=Math.floor(flakes*wx.snow);
}
const distances=new Float32Array(16),best=new Int32Array(16);
function illumination(w,pos=player){
 const dark=w===inside&&buildingServices().power;
 U.blackout.value=dark?1:0;
 const limit=w!==town&&flat?16:8;
 distances.fill(2600);best.fill(-1);
 for(let i=0;i<w.lights.length;i++){
  const l=w.lights[i];if(l.site?.down||dark&&l.s>0||l.block&&buildingServices(l.block).power)continue;const d=(l.x-pos.x)**2+(l.z-pos.z)**2+(l.y-pos.y-1.6)**2;
  if(d>=distances[limit-1])continue;
  let j=limit-1;
  while(j>0&&d<distances[j-1]){distances[j]=distances[j-1];best[j]=best[j-1];j--}
  distances[j]=d;best[j]=i;
 }
 for(let j=0;j<16;j++){
  const l=w.lights[best[j]];
  if(!l){lights[j].set(0,0,0,0);continue}
  let f=l.flicker&&Math.sin(time*2.7+l.x)>.953&&Math.sin(time*40)<0?.44:1;
  lights[j].set(l.x,l.y,l.z,l.s*f*(w===town?Math.sqrt(U.night.value):1));
 }
}
