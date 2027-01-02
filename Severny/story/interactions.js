// Common targeting and movement live in gameplay/player.js.
// Returning true from either handler consumes the interaction or prompt.
function storyAllows(d){
  if(d.type==='bread'&&(story.step!=='buy'||!inShop(player.x,player.z)))return false;
  if(d.type==='gran'&&(returning()||story.step==='council'||!grandmaAwake()||player.x<3.45||player.z>.95))return false;
  if(d.type==='station'&&chapterSix()&&player.z>d.z&&['access','shutdown'].includes(story.step))return false;
  if(d.type==='car'&&d.id===army?.id&&story.step==='release')return false;
  return true;
}
function storyDoor(d){
 if(d.type==='station'&&chapterSix()&&player.z>d.z){
  target=null;resetKeys();say(['Проходная','Main gate'],['Меня здесь знают. Лучше обойти.','They know my face here. I’ll have to go around.'],5);return true
 }
 if(d.type==='culture'&&story.step==='council'&&player.x<d.x&&!restoring){
  startDetention();return true
 }
 if(flat?.id===GRAN&&story.step==='council'&&d.type!=='lift')farewell=-1;
 return false;
}
function storyInteraction(){
 if(target?.type==='packet'){searchPacket();return true}
 if(scanID)return true;
 if(target?.type==='serviceDoor'){spawn(-56,.253,-252.55,0);target=null;resetKeys();gateClank();saveWalk();return true}
 if(target?.type==='errand'){doErrand();return true}
 if(target?.type==='six'){sixUse();return true}
 if(target?.type==='fifth'){fifthUse();return true}
 if(target?.type==='duty'){dutyUse(target.id);return true}
 if(!target||fading||tool||lift)return false;
 if(target.type==='bread'||target.type==='gran'){
  const action=target.type;
  if(action==='gran'&&atGrandma()){persuade();return true}
  if(action==='bread'&&unavailable('buy')){say('Хлебный отдел',unavailable('buy'));return true}
  if(action==='gran'&&!grandmaAwake()){say('Бабушка','Бабушка спит до 07:00');return true}
  if(!advance(action)&&action==='gran'){
   if(['flowers','tribute'].includes(story.step))say('Бабушка',['Рядом с венками, милый. Там ветер не сдует.','By the wreaths, love. The wind won’t get them there.']);else if(story.evidence.includes('granCheck')||townSurvey.some(id=>story.evidence.includes(id)))say('Бабушка',['«Что это у тебя так трещит? Дай-ка я выключу радио…»','What’s that crackling? Hang on, I’ll turn the radio off.']);
   else if(story.evidence.includes('coat'))say('Бабушка',['«Ну как первый день? Там у вас тепло?»','How’s your first day, love? Do they keep the place warm?']);
   else say('Бабушка',['car','buy'].includes(story.step)?'Возьми в магазине ржаной, ладно?':'Шарф поправь. На улице метёт.');
  }
  target=null;$('hint').textContent='';return true;
 }
 return false;
}
function storyPrompt(near){
 if(scanID){target=null;$('hint').textContent='';return true}
 if(searchable()){target={type:'packet'};$('hint').textContent=bi('Вскрыть конверт','Open the envelope');return true}
 if(canErrand()){
  target={type:'errand'};$('hint').textContent=bi(...thread().use);return true
 }
 if(!inside&&['access','shutdown'].includes(story.step)&&!atWorks()&&Math.hypot(player.x+56,player.z+249.1)<2.6){
  target={type:'serviceDoor'};$('hint').textContent=bi(...threads.service.use);return true
 }
 if(sixFocus()){
  target={type:'six'};$('hint').textContent=bi(...sixText[story.step]);return true
 }
 const extra=fifthFocus();
 if(extra?.id==='regroup'&&buildingServices().power){target=extra;$('hint').textContent=serviceFault({needsPower:true});return true}
 if(extra||army&&near?.type==='car'&&near.id===army.id){
  target=extra||near;$('hint').textContent=bi(...(extra?labelsV[extra.id]:labelsV.steal));return true
 }
 const task=dutyFocus();
 if(task){
  target=task;$('hint').textContent=unavailable(story.step)||(dutyPrompt(task.id));return true;
 }
 if(near?.type==='gran'&&atGrandma()){
  target=near;
  $('hint').textContent=talkDelay>0?'':bi(...visitActions[story.step]);return true
 }
 if(near?.type==='bread'){
  target=near;
  $('hint').textContent=unavailable('buy')||tr('Купить ржаной хлеб · 30 ₽');
  return true;
 }
 if(near?.type==='gran'){
  target=near;
  $('hint').textContent=tr(story.step==='deliver'?'Отдать хлеб бабушке':'Поговорить с бабушкой');
  return true;
 }
 if(near?.type==='lift'&&granLiftFloor()){
  target=near;$('hint').textContent=granLiftText(granLiftFloor());return true
 }
 return false;
}
function storyDrive(v){
 if(story.step==='car')advance('drive');
 if(v===army&&story.step==='steal'){
  story.step='returnDrive';say(['Грузовик № 412','Truck 412'],['Ключ на месте. Прямо через ворота и дальше на запад.','They left the key in. Straight through the gate, then west.'],6);reflectOn('truck');
 }
}
