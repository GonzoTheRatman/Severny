// Free Roam garage state is persisted by save.js. Each regular
// upgrade has five levels. Paint and horns are separately owned options.
const upgradeList=[
 ['speed','Макс. скорость','Top speed','+8,6 км/ч на шоссе','+8.6 km/h on roads'],
 ['engine','Разгон','Acceleration','+13% к разгону','+13% acceleration'],
 ['terrain','Бездорожье','Off-road','+5,4 км/ч и лучшее сцепление вне дорог','+5.4 km/h and better grip off-road'],
 ['brakes','Тормоза','Brakes','+18% к силе торможения · Пробел','+18% braking force · Space'],
 ['nitro','Закись азота','Nitro','Shift + W · Самозарядка, дольше с каждым уровнем','Shift + W · Recharges automatically. Each tier lasts longer.'],
 ['handling','Подвеска','Handling','Меньше крен и тряска, точнее руль','Less roll and vibration, sharper steering'],
 ['fuel','Экономичность','Efficiency','−12% расхода топлива','−12% fuel consumption'],
 ['lamps','Фары','Headlights','+40% к яркости фар · F','+40% headlight brightness · F'],
 ['paint','Эмаль','Paint','Выберите цвет кузова','Choose a body colour'],
 ['horn','Сигнал','Horn','Сигнал в машине · H','Sound your horn · H']
];
function upgradeControlDescription(key,description){
 if(!usingPad)return description;
 if(key==='brakes')return description.replace(bi('Пробел','Space'),controlKey('Space','LB','L1'));
 if(key==='nitro')return description.replace('Shift + W',controlKey('Shift + W','B + RT','○ + R2'));
 if(key==='lamps')return description.replace(/F$/,controlKey('F','X','□'));
 if(key==='horn')return description.replace(/H$/,controlKey('H','D-pad →'));
 return description;
}
const finishes=[
 ['Заводская','Factory',0x8b948e],['Морская волна','Sea green',0x39847d],['Пломбир','Vanilla',0xf3ddad],
 ['Рябина','Rowan red',0xb5392d],['Голубая льдина','Glacier blue',0x89bacc],['Баклажан','Aubergine',0x57344d]
];
const horns=[['Штатный','Stock',330],['Бас','Bass',170,215],['Такси','Taxi',410,510],['Баржа','Barge',119,151],['Экспресс','Express',295,386,480]];
const freeplayAdmin={light:'',summer:false,audioV2:false,notices:false,freeUpgrades:false,maxSprint:false};
function newCarState(){return {
 level:Object.fromEntries(upgradeList.map(([key])=>[key,0])),
 owned:{paint:new Set([0]),horn:new Set([0])},fuel:100,nitro:100,boost:false
}}
const workshop={met:false,stock:[0,0,0]},emptyCarState=newCarState();
// Every day has a deterministic mix of stock, lightly tuned and rare fast cars.
function randomCarState(v){
 const replacements=v.npcCar?cars.filter(c=>c.npcId===v.id).length:0;
 const r=rng('freeplay car tuning',inventory.cycle,v.npcCar?'traffic':'parked',v.id,replacements);
 const state=newCarState(),roll=r();
 const ceiling=roll<.22?0:roll<.65?2:roll<.91?3:5;
 for(const [key] of upgradeList){
  if(state.owned[key])continue;
  const max=key==='nitro'&&roll<.8?0:ceiling;
  state.level[key]=Math.floor(r()*(max+1));
 }
 if(ceiling&&!Object.values(state.level).some(Boolean))state.level.engine=1;
 return state;
}
function carState(v){
 if(!v)return emptyCarState;
 if(!v.tune||v.npcCar&&v.tuneCycle!==inventory.cycle){
  v.factoryCol??=v.col;v.tune=randomCarState(v);v.tuneCycle=inventory.cycle;
 }
 return v.tune;
}
function resetCarUpgrades(){
 for(const v of cars){
  if(v===recentCar||!v.tune)continue;
  if(v.factoryCol!==undefined&&v.col!==v.factoryCol)respray(v.factoryCol,v);
  v.tune=null;
 }
}
for(const key of Object.keys(emptyCarState))Object.defineProperty(workshop,key,{
 get:()=>carState(driving||recentCar)[key],set:value=>{carState(driving||recentCar)[key]=value}
});
function serviceCar(v=driving||recentCar){
 if(!v)return;
 if(v===recentCar&&garageParked())setDents(v,0);
 const state=carState(v);state.fuel=state.nitro=100;state.boost=false;
}
function tuning(){
 return selectedMode==='free'&&driving?carState(driving).level:null;
}
// Bay markings are 9 by 16 metres. The car's centre must be inside one.
function atPump(){
 return selectedMode==='free'&&driving&&!tool&&Math.abs(player.z-pumpZ)<=8&&
  !sitesById.get('petrol').down&&pumpLanes.some(x=>Math.abs(player.x-x)<=4.5);
}
function pumpStopped(){
 return !keys.KeyW&&!keys.KeyS&&Math.abs(speed)<.45&&crashSlip.lengthSq()<.2;
}
function updatePump(dt){
 if(!keys.KeyE||!atPump()||!pumpStopped()||workshop.fuel>=100)return;
 speed=0;crashSlip.setScalar(0);
 workshop.fuel=Math.min(100,workshop.fuel+dt*12.5);
 if(workshop.fuel===100){
  pulse('triangle',690,930,1800,.13,.24);
  saveRoam();
 }
}
function pumpHint(){
 if(workshop.fuel>=100)return bi('Бак полон · 100%','Tank full · 100%');
 if(!pumpStopped())return bi('Остановитесь у колонки','Stop in the bay to refuel');
 if(keys.KeyE)return bi('Заправка','Refuelling')+' · '+Math.floor(workshop.fuel)+'%';
 const key=controlKey('E','A');
 return bi('Удерживайте '+key+' · Бесплатная заправка','Hold '+key+' · Refuel for free');
}
function upgradeCost(key,option){
 if(workshop.owned[key])return freeplayAdmin.freeUpgrades||workshop.owned[key].has(option)?[0,0,0]:[3+option,option>2?2:1,0];
 const n=workshop.level[key];
 if(n===5)return null;
 if(freeplayAdmin.freeUpgrades)return [0,0,0];
 return [[2,0,0],[4,1,0],[6,2,0],[8,3,1],[10,4,2]][n];
}
function affordable(cost){
 return cost&&cost.every((n,i)=>workshop.stock[i]>=n);
}
function installUpgrade(key,option){
 if(!garageParked()||tool!=='workshop'||order.page!=='garage'||!workshop.met)return false;
 const cost=upgradeCost(key,option);
 if(!affordable(cost))return false;
 cost.forEach((n,i)=>workshop.stock[i]-=n);
 if(workshop.owned[key]){
  workshop.owned[key].add(option);
  workshop.level[key]=option;
  if(key==='paint')respray(option?finishes[option][2]:recentCar.factoryCol);
  if(key==='horn')soundHorn();
 }else workshop.level[key]++;
 saveRoam();
 if(!fxPlay('ratchet'))for(const delay of [0,.12,.24]){
  pulse('noise',0,0,3500,.19,.09,delay);pulse('triangle',1470,620,1900,.09,.13,delay);
 }
 return true;
}
function respray(col,car=driving||recentCar){
 if(!car)return;
 car.col=col;
 redrawSedan(car);
 if(driving===car&&cockpit)cockpit.paint.color.setHex(col);
}
function maxUpgradeCar(v){
 if(!v)return;
 const state=carState(v);
 for(const [key] of upgradeList)if(!state.owned[key])state.level[key]=5;
 state.owned.paint=new Set(finishes.map((_,i)=>i));state.owned.horn=new Set(horns.map((_,i)=>i));
 serviceCar(v);saveRoam();
}
function spawnMaxCar(){
 const center=inside?exteriorDoor:player;
 if(!center)return false;
 const prototype={w:1.73,l:3.9};
 for(let distance=4;distance<=30;distance+=2)for(let i=0;i<16;i++){
  const a=yaw+i*TAU/16,x=center.x-Math.sin(a)*distance,z=center.z-Math.cos(a)*distance;
  if(!carFits(prototype,x,z,yaw))continue;
  const v=createNpcCar(-1-cars.length,x,z,yaw,0x39847d);
  maxUpgradeCar(v);return true;
 }
 return false;
}
function soundHorn(){
 for(const f of horns[workshop.level.horn].slice(2))pulse('sawtooth',f,f*.984,1100,.085,.48);
}
function updateMotor(dt,throttle,brake,level){
 const w=workshop;
 w.fuel=Math.max(0,w.fuel-dt*Math.abs(speed)*(1-.12*level.fuel)/47);
 const held=keys.ShiftLeft||keys.ShiftRight;
 const boost=!!(held&&level.nitro&&!brake&&throttle>0&&speed>=0&&w.nitro>0&&w.fuel>0);
 if(boost&&!w.boost)pulse('noise',0,0,900,.3,.68);
 w.boost=boost;
 if(boost)w.nitro=Math.max(0,w.nitro-dt*100/(2.4+.68*level.nitro));
 else if(!held)w.nitro=Math.min(100,w.nitro+dt*6);
 // Reserve power keeps the filling station reachable on an empty tank.
 return w.fuel>0?1:.53;
}
