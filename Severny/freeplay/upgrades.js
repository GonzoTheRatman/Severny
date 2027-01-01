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
 ['armor','Защита кузова','Body armor','−15% урона при столкновениях','−15% collision damage'],
 ['lamps','Фары','Headlights','+40% к яркости фар · F','+40% headlight brightness · F'],
 ['paint','Эмаль','Paint','Выберите цвет кузова','Choose a body colour'],
 ['horn','Сигнал','Horn','Сигнал в машине · H','Sound your horn · H']
];
const finishes=[
 ['Заводская','Factory',ownCar?.col],['Морская волна','Sea green',0x39847d],['Пломбир','Vanilla',0xf3ddad],
 ['Рябина','Rowan red',0xb5392d],['Голубая льдина','Glacier blue',0x89bacc],['Баклажан','Aubergine',0x57344d]
];
const horns=[['Штатный','Stock',330],['Бас','Bass',170,215],['Такси','Taxi',410,510],['Баржа','Barge',119,151],['Экспресс','Express',295,386,480]];
const workshop={
 met:false,stock:[0,0,0],level:Object.fromEntries(upgradeList.map(([key])=>[key,0])),
 owned:{paint:new Set([0]),horn:new Set([0])},fuel:100,condition:100,nitro:100,boost:false
};
function serviceCar(){
 workshop.fuel=workshop.condition=workshop.nitro=100;
 workshop.boost=false;
}
function tuning(){
 return selectedMode==='free'&&driving&&driving===ownCar&&workshop.met?workshop.level:null;
}
function upgradeCost(key,option){
 if(workshop.owned[key])return workshop.owned[key].has(option)?[0,0,0]:[3+option,option>2?2:1,0];
 const n=workshop.level[key];
 if(n===5)return null;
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
  if(key==='paint')respray(finishes[option][2]);
  if(key==='horn')soundHorn();
 }else workshop.level[key]++;
 saveRoam();
 for(const delay of [0,.12,.24]){
  pulse('noise',0,0,3500,.19,.09,delay);pulse('triangle',1470,620,1900,.09,.13,delay);
 }
 return true;
}
function respray(col){
 const car=ownCar,old=rgb(car.col),next=rgb(col);
 car.col=col;car.revision=(car.revision||0)+1;
 for(const p of car.group.parts.values()){
  const c=p.colors;
  for(let i=0;i<c.length;i+=3){
   if(Math.abs(c[i]-old.x)+Math.abs(c[i+1]-old.y)+Math.abs(c[i+2]-old.z)<.001)next.toArray(c,i);
  }
  p.batch.dirty=true;
  if(p.reflection)p.reflection.dirty=true;
 }
 cockpit.paint.color.setHex(col);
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
 // A reserve gear always gets the car back to Ivan, even after a crash.
 return (w.fuel>0?1:.53)*(.7+.003*w.condition);
}
