// A second page in the existing inventory ledger, including pad navigation.
function noticeAddress(id){
 if(id==='post0')return bi('Почта','Post office');
 const [block,entry]=id.split(':');
 return bi('Дом ','Block ')+block+bi(' · подъезд ',' · entrance ')+entry;
}
function setupNotices(delivery){
 dailyBoard();
 ledger.delivery=delivery;
 ledger.notice=notices.active??0;
 const tab=document.createElement('button'),title=$('bag').querySelector('h2');
 $('bagClose').before(tab);
 function page(on){
  ledger.notices=on;ledger.note='';
  const bag=bi('Инвентарь','Inventory'),board=bi('Объявления','Notices');
  title.textContent=on?board:bag;tab.textContent=on?bag:board;
  $('bagSort').hidden=on;$('inspect').hidden=on;
  $('bagDetail').classList.toggle('noticePage',on);
 }
 tab.onclick=()=>{page(!ledger.notices);renderBag();$('bagRows').querySelector('.chosen')?.focus()};
 page(!!delivery);
}
function renderNotices(){
 disposePreview();
 const rows=$('bagRows'),actions=$('bagActions'),note=$('bagNote'),desc=$('bagDesc');
 rows.replaceChildren();actions.replaceChildren();$('bagBulk').hidden=true;
 note.dataset.controlHint=desc.dataset.controlHint='';
 note.textContent=bi('После сна обновятся только непринятые заказы.','Sleep refreshes daily offers. Your active job carries over.');
 const index=ledger.notice,active=index===notices.active,c=notices.cards[index],race=circuits[index];
 function label(i){
  const card=notices.cards[i],track=circuits[i];
  return track?bi(track.ru,track.en):card.kind==='post'?bi('Почтовый маршрут','Postal round'):bi(...requests[card.kind]);
 }
 function button(el,text,fn){
  const b=document.createElement('button');b.textContent=text;b.onclick=fn;el.append(b);return b;
 }
 for(const i of [0,1,2,...Object.keys(circuits)]){
  const prefix=notices.cards[i]?.done?'✓  ':i===notices.active?'•  ':'';
  const b=button(rows,prefix+label(i),()=>{ledger.notice=i;renderNotices();rows.querySelector('.chosen').focus()});
  b.classList.toggle('chosen',i===index);
 }
 $('bagDetail').querySelector('h3').textContent=label(index);
 const lines=[],dest=race?lapStart:noticeDestination(c),reward=$('bagYield');
 let items;
 if(race){
  const best=notices.bests[lapKey(index)];
  lines.push(bi('Старт на проспекте к востоку от центра. Остановитесь у метки лицом на восток.','Start on the avenue just east of the centre. Stop at the marker facing east.'),
   bi('По стрелкам по часовой стрелке. Следующий круг начнётся автоматически. Выход из машины прерывает заезд.','Follow the arrows clockwise. Cross the line to start another lap. Leave the car to end the run.'));
  lines.push(race.limits.map((time,i)=>(notices.bests[index]<=time?'✓  ':'')+lapTime(time)+'   /   '+bi(...scrapKinds[i])+' × '+lapPrizes[i][i]).join('\n'));
  lines.push(bi('Каждая награда выдаётся один раз за трассу.','Each target pays once per circuit.'));
  reward.textContent=bi('Рекорд','Best')+' · '+(freeplayAdmin.summer?bi('лето','summer'):bi('зима','winter'))+(freeplayAdmin.freeUpgrades?bi(' · помощь',' · assisted'):'')+'   /   '+(best?lapTime(best):'—');
 }else{
  const postal=c.kind==='post';
  if(postal){
   lines.push((c.picked?'✓  ':'')+bi('Заберите почту у любого входа на почту.','Collect mail at any post office entrance.'),
    bi('Доставьте к подъездам в любом порядке.','Deliver to the outside doors in any order.'));
  }else{
   const [,,count,kinds]=requests[c.kind];
   items=noticeItems(c);
   lines.push(bi('Нужно предметов','Bring any')+' × '+count+'   /   '+kinds.map(k=>bi(...catalogue[k])).join(', '));
   if(!c.done)lines.push(bi('В сумке','Packed')+' '+items.length+'/'+count+'   ·   '+(items.map(([,v])=>itemName(v)).join(', ')||'—'),
    bi('Принесите к подъезду. Избранное ★ останется у вас.','Take to the outside door. Favourites ★ stay in your bag.'));
  }
  lines.push(c.stops.map(id=>(c.sent.includes(id)||c.done?'✓  ':'')+noticeAddress(id)+(noticeDoor(id)?.site?.down?bi(' · разрушен',' · ruined'):'')).join('\n'));
  reward.textContent=c.done?bi('Выполнено','Completed'):postal||items.length===requests[c.kind][2]?materialText(noticeReward(c,items)):bi('Материалы за разборку + 1 деталь','Dismantling yield + 1 Part');
 }
 desc.textContent=lines.join('\n\n');
 if(c?.done)return;
 if(active){
  const d=ledger.delivery;
  if(items&&d&&noticePrompt(d)){
   button(actions,bi('Передать','Hand over'),()=>handInNotice(c,d,items));
   button(actions,bi('Войти в дом','Enter building'),()=>{closeBag();walkThroughDoor(d)});
   return;
  }
  if(dest){
   const replace=navigation.goal&&!navigation.goal.notice;
   button(actions,replace?bi('Заменить маршрут','Replace waypoint'):bi('Маршрут','Show route'),()=>{
    if(c)c.guided=true;
    routeNotice(dest);saveRoam();closeBag();
   });
  }else note.textContent=bi('Сначала восстановите здание.','Rebuild the destination first.');
  button(actions,bi('Отказаться','Abandon'),()=>{trackNotice(null);renderNotices()});
 }else if(notices.active==null&&(race||c.stops.length)){
  button(actions,bi('Принять','Track'),()=>{trackNotice(index);renderNotices();actions.querySelector('button')?.focus()});
 }else note.textContent=notices.active==null?bi('Нет доступных домов','No available buildings'):bi('Завершите или отмените текущее задание.','Finish or abandon the active job first.');
}
