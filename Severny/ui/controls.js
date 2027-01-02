// The title screen can show controls before the game engine loads.
const guideDialog=$('controlsDialog');
let controlDevice='pc',controlDeviceChosen=false,selectedControl=null;
// PC, standard button aliases, English, Russian, English/Russian explanations.
// Wrap spoilers in ||double bars|| to black them out until the player reveals them.
const controlGroups=[
 ['On foot','Пешком',[
  ['W A S D','Left stick','Move','Движение','Walk forward, back or sideways. Combine directions to move diagonally. You can keep walking while checking the map or watch.','Идите вперёд, назад или вбок. Совмещайте направления для движения по диагонали. С картой или часами в руках можно идти дальше.'],
  ['Mouse','Right stick','Look around','Осмотр','Centre the dot on a person, handle or object. Move closer until the action you want appears.','Наведите точку на человека, ручку или предмет. Подойдите ближе, пока не появится нужное действие.'],
  ['Shift','LB / L3','Toggle sprint','Переключить бег','Press once to run and again to walk. Sprinting into someone can knock them over.','Нажмите один раз для бега и ещё раз для ходьбы. Если врезаться в прохожего на бегу, он может упасть.'],
  ['E','A','Interact / talk','Действие / разговор','Check the prompt before pressing. A cupboard handle opens the door, while an item inside may have its own action.','Сначала прочитайте подсказку. За ручку можно открыть шкаф, а с вещью внутри можно взаимодействовать отдельно.'],
  ['LMB / RMB','RT / LT','Punch / attack / kick','Удар рукой / оружием / ногой','The first button punches or swings a held knife, axe or hockey stick. The second kicks. Use Interact to throw the weapon.','Первая кнопка наносит удар рукой, ножом, топором или клюшкой. Вторая отвечает за удар ногой. Чтобы бросить оружие, используйте кнопку действия.'],
  ['G','X','Pick up / put down','Взять / положить','Aim at a loose object to pick it up. Press again to set it down gently. A hard throw can break glass or spill liquid.','Наведите точку на предмет и возьмите его. Нажмите ещё раз, чтобы аккуратно поставить. От сильного броска стекло может разбиться, а жидкость пролиться.'],
  ['LMB','RT','Eat / drink','Есть / пить','Pick up food or a drink first. Empty mugs and bottles stay in your hand.','Сначала возьмите еду или напиток. Пустая кружка или бутылка останется в руке.'],
  ['P','RB','Pack / unpack','Упаковать / достать','Pack the intact object in your hands. At home, press with empty hands to take out an item, or open the bag to choose a specific one.','Уберите целый предмет из рук в сумку. Дома нажмите с пустыми руками, чтобы достать вещь, или выберите нужную в сумке.'],
  ['I','D-pad ↓','Inventory','Инвентарь','Select a packed item to see its model and material yield. Star anything you want to protect from dismantling.','Выберите вещь в сумке, чтобы осмотреть её и узнать выход материалов. Отметьте звёздочкой то, что хотите защитить от разборки.'],
  ['F','D-pad ↑','Flashlight','Фонарик','Switch the torch on or off while on foot. The car has a separate headlight switch.','Включите или выключите ручной фонарь, когда идёте пешком. Фары машины включаются отдельно.'],
  ['H','Back (aim at own door)','Customise own door','Оформить свою дверь','Face your own flat door and wait for the customisation prompt. Edit the nameplate, paint and finish, then save.','Встаньте перед дверью своей квартиры и дождитесь подсказки. Измените табличку, цвет и отделку, затем сохраните.'],
  ['K / Shift + K','Back / LB + Back','Change gloves','Сменить перчатки','Cycle through glove colours. Hold Shift on keyboard or L1 on the controller to go backwards. Release Create away from your front door.','Перебирайте цвета перчаток. Для обратного порядка удерживайте Shift или L1. Отпускайте Create вдали от своей двери.'],
  ['J','D-pad ←','Journal / price list','Журнал / цены','In Story, read the journal once it becomes available. In Freeplay, check prices on foot after meeting Ivan. Park in his garage to buy upgrades.','В сюжете откройте журнал, когда он станет доступен. В свободной игре после знакомства с Иваном смотрите цены вне машины. Для покупки заезжайте в гараж.'],
  ['V','D-pad →','||Equip launcher|| (Freeplay)','||Базука|| (свободная игра)','||Once you find the launcher, equip it outdoors on foot. Use the attack button to fire. Press the equip button again to put it away.||','||Найдя гранатомёт, выйдите на улицу пешком. Достаньте его и нажмите кнопку атаки для выстрела. Повторное нажатие кнопки выбора убирает оружие.||'],
  ['Space','B','Continue dialogue','Следующая реплика','During a conversation at work, press once to advance to the next line.','Во время разговора на работе нажмите один раз, чтобы перейти к следующей реплике.'],
  ['Hold E','Hold A','||Rebuild ruin|| (Freeplay)','||Восстановить здание|| (свободная игра)','||In Freeplay, put away the launcher and walk up to the ruins. Hold the action button near the building until it is whole again.||','||В свободной игре уберите гранатомёт и подойдите к руинам. Удерживайте кнопку действия рядом со зданием до конца восстановления.||']]],
 ['Objects, houses & snow','Вещи, дома и снег',[
  ['E','A','Throw object / rehang wall art','Бросить / повесить предмет','Aim at a clear wall while holding a painting or clock. Wait for the hang prompt before pressing, or you may throw it instead.','Держа картину или часы, наведите точку на свободное место стены. Дождитесь подсказки о размещении, иначе вы можете бросить предмет.'],
  ['E','A','Make / pick up / throw snowball','Слепить / поднять / бросить снежок','Look down at snow with empty hands to form a snowball, or aim at one on the ground to pick it up. Press again to throw.','С пустыми руками посмотрите на снег, чтобы слепить снежок, или на готовый ком, чтобы поднять его. Повторное нажатие бросает снежок.'],
  ['G','X','Set down / stack snowball','Положить / сложить снежок','Set a ball on the snow and walk into it to roll it bigger. Hold a smaller ball over the larger one and wait for the stack prompt.','Положите ком на снег и толкайте его перед собой, чтобы он рос. Поднесите меньший ком к большому и дождитесь подсказки.'],
  ['E','A','Windows and balconies','Окна и балконы','Aim separately at curtains and windows. Once a window is open, check the prompt before pressing again. You may jump out. Balconies have a separate exit.','Наводите точку отдельно на шторы и окно. Открыв окно, прочитайте подсказку перед следующим нажатием, иначе можно выпрыгнуть. На балкон ведёт отдельный выход.'],
  ['E','A','Water and power','Вода и электричество','If taps run dry, check the two valves on level −2. Closing both cuts the water. The fuse box controls electricity throughout the building. Sleep restores both supplies.','Если нет воды, проверьте два вентиля на уровне −2. Вода отключается, когда закрыты оба. Щиток управляет электричеством всего дома. После сна вода и свет вернутся.'],
  ['E','A','Sleep','Сон','Sleep in bed to wake at 06:00. In Freeplay, apartments get fresh salvage. Packed items and decorations you left at home stay with you.','После сна вы проснётесь в 06:00. В свободной игре в квартирах появятся новые находки. Вещи в сумке и украшения дома сохранятся.'],
  ['E','A','Workbenches','Верстаки','Bring packed items to a workbench to dismantle them. You can collect materials in both modes, but car upgrades are only available in Freeplay.','На верстаке можно разобрать вещи из сумки. Материалы доступны в обоих режимах, а улучшения машины только в свободной игре.'],
  ['E','A','Scrap drop','Ящик для лома','In Freeplay, approach the scrap box at Ivan’s garage on foot. Check the item name and material yield before depositing it.','В свободной игре пешком подойдите к ящику у гаража Ивана. Перед сдачей проверьте название вещи и количество материалов.']]],
 ['Driving','Вождение',[
  ['W / S','RT / LT','Accelerate / reverse','Газ / задний ход','Use the first control to drive forward. Hold the second to slow down, then keep holding to reverse.','Первая кнопка даёт газ. Удерживайте вторую, чтобы замедлиться, а после остановки поехать назад.'],
  ['A / D','Left stick','Steer','Руль','Steer left or right while moving. Steering still works with the paper map raised.','Поворачивайте влево или вправо на ходу. Управлять машиной можно и с поднятой картой.'],
  ['Space','LB','Brake','Тормоз','Hold to slow to a stop without shifting into reverse. Release before accelerating again.','Удерживайте до остановки, чтобы не включать задний ход. Отпустите перед разгоном.'],
  ['A / D','Left stick','Slide boost','Разгон в скольжении','Steer into a slide while moving to build temporary speed up to 90 km/h. Chain slides to build it faster.','Поворачивайте на ходу, чтобы набрать временную скорость до 90 км/ч. Соединяйте повороты для накопления.'],
  ['Mouse','Right stick','Look / orbit','Осмотр','Look around the cabin in first person or rotate the view around the car in third person. With the map raised, this moves the cursor.','В салоне осматривайтесь по сторонам, а снаружи вращайте камеру вокруг машины. С поднятой картой это управление перемещает курсор.'],
  ['R (hold)','RB (hold)','Look back','Взгляд назад','Hold to check behind the car. Release to return to the driving view.','Удерживайте, чтобы посмотреть назад. Отпустите для возврата к обычному виду.'],
  ['H','D-pad →','Horn','Сигнал','Sound the horn in Freeplay while driving. On foot the same keyboard key edits your own door.','Подайте сигнал за рулём в свободной игре. Пешком та же клавиша на клавиатуре открывает оформление вашей двери.'],
  ['F','X','Headlights','Фары','Switch on the headlights for dark or foggy roads. This leaves your handheld torch unchanged.','Включите фары в темноте или тумане. Настройка ручного фонаря сохранится.'],
  ['Num 1 / 2','L3','Cockpit / third person','Салон / вид сзади','Use 1 on the numeric keypad for the cabin and 2 for the outside view. On a controller, click the left stick to switch views.','Нажмите 1 на цифровом блоке для вида из салона или 2 для вида снаружи. На геймпаде нажмите левый стик для смены вида.'],
  ['E','A','Enter / exit car','Сесть / выйти','Approach a car until the entry prompt appears. Stop fully before getting out. If the door is blocked, move the car into open space.','Подойдите к машине до появления подсказки. Перед выходом полностью остановитесь. Если дверь заблокирована, переставьте машину на свободное место.'],
  ['Hold E','Hold A','Refuel at station','Заправка','In Freeplay, stop inside a marked fuel bay and release both pedals. Stay in the car and hold until the gauge reaches 100%. Fuel is free.','В свободной игре остановитесь в размеченной зоне АЗС и отпустите педали. Оставайтесь в машине и удерживайте кнопку до 100%. Заправка бесплатна.'],
  ['J','D-pad ←','Garage menu','Гараж','Park inside Ivan’s garage in Freeplay and stop. Check the cost against your materials before confirming. Upgrades belong to the current car. Parking repairs cosmetic damage.','В свободной игре остановитесь внутри гаража Ивана. Сравните цену с запасом материалов. Улучшения получает текущая машина. При парковке устраняются внешние повреждения.']]],
 ['Map, watch & transport','Карта, часы и транспорт',[
  ['M','Y','Map','Карта','Raise or lower the paper map. Time and traffic keep moving, and you can still walk or steer.','Поднимите или опустите карту. Время идёт, транспорт движется, а вы можете идти или вести машину.'],
  ['Mouse / arrows','Right stick','Map cursor','Курсор карты','Move the cursor over a destination. With the map open, the mouse or right stick controls the cursor instead of the camera.','Наведите курсор на цель. Пока карта открыта, мышь или правый стик управляют курсором вместо камеры.'],
  ['Z / RMB (hold)','RB / Back (hold)','Zoom map','Приблизить карту','Hold to bring the paper closer. Release to see more of the street again.','Удерживайте, чтобы приблизить карту. Отпустите, чтобы лучше видеть улицу.'],
  ['B','—','Toggle bus line','Маршрут автобуса','The bus route and stops are visible by default. On keyboard, press B with the map open to hide or show them.','Маршрут и остановки видны по умолчанию. На клавиатуре нажмите B на карте, чтобы скрыть или показать их.'],
  ['T','D-pad ↑','Toggle underground tunnels','Подземные тоннели','Show or hide the underground network on the map. Toggle it off to see the streets more clearly.','Покажите или скройте сеть тоннелей на карте. Отключите её, чтобы лучше видеть улицы.'],
  ['E / Enter / click','A','Place Freeplay waypoint','Поставить метку','In Freeplay, point at a destination and confirm. Follow the purple arrows on the road. Select the same spot again to cancel.','В свободной игре укажите цель на карте и подтвердите выбор. Следуйте по фиолетовым стрелкам на дороге. Повторный выбор точки отменяет маршрут.'],
  ['Del / Backspace','X','Clear waypoint','Удалить метку','With the map open in Freeplay, remove your destination and the road arrows without moving the cursor back to the marker.','В свободной игре откройте карту и удалите цель вместе со стрелками. Возвращать курсор к метке не нужно.'],
  ['C','R3','Watch','Часы','Raise your wrist to check the time. You can still look around and move. Press again to lower it.','Поднимите руку, чтобы узнать время. Можно двигаться и осматриваться. Нажмите ещё раз, чтобы опустить руку.'],
  ['Wheel','D-pad','Change weather with watch open','Смена погоды с часами','Raise the watch to cycle between clear skies, light snow and a blizzard. Turn on Summer in the Freeplay admin panel for clear skies, scattered clouds and haze.','Поднимите часы, чтобы выбрать ясную погоду, лёгкий снег или метель. Включите «Лето» на панели администратора в свободной игре для выбора ясной погоды, переменной облачности или дымки.'],
  ['E','A','Board / exit bus','Войти / выйти из автобуса','Wait at a stop and board while the doors are open. You have five seconds at each stop. Press again during a stop to get off.','Дождитесь автобуса на остановке и войдите, пока двери открыты. Стоянка длится пять секунд. Для выхода снова нажмите кнопку на остановке.'],
  ['E','A','Mountain train','Поезд в горы','Walk onto the platform east of the post office. Trains stop for 45 seconds every ten minutes. Press to shorten the wait, then again to board. You return to the same platform after the ride. Press again to skip.','Вокзал находится к востоку от почты. Поезд приходит каждые десять минут и стоит 45 секунд. Нажмите, чтобы сократить ожидание, затем ещё раз, чтобы сесть в поезд. После поездки вы вернётесь на ту же платформу. Во время поездки нажмите ещё раз, чтобы пропустить её.'],
  ['E / Enter','A','Confirm lift floor','Подтвердить этаж','Confirm the highlighted floor to start the ride. If the building has no power, check the fuse box on level −2.','Подтвердите выбранный этаж для поездки. Если в доме нет электричества, проверьте щиток на уровне −2.'],
  ['Arrows / wheel / numbers','D-pad / left stick','Select lift floor','Выбрать этаж','Left and right move one floor. Up and down move three. You can also use the wheel or type a digit. Zero selects floor 10.','Влево и вправо меняют этаж на один, вверх и вниз на три. Можно крутить колесо или нажать цифру. Ноль выбирает десятый этаж.'],
  ['Backspace','B','Leave lift','Выйти из лифта','Leave the lift before confirming a ride. Once it starts, wait for the doors to open.','Выйдите из лифта до подтверждения поездки. Если он уже едет, дождитесь открытия дверей.']]],
 ['Menus, inventory & upgrades','Меню, сумка и улучшения',[
  ['Mouse / Tab / Enter','D-pad / left stick + A','Navigate / confirm menus','Выбор и подтверждение','Select any row in this guide to read its explanation. Use the buttons above the list to change the displayed bindings.','Выберите строку в справочнике, чтобы прочитать пояснение. Кнопки над списком переключают подсказки управления.'],
  ['Esc','B','Back / close dialog','Назад / закрыть окно','Close the current dialog to return to the previous screen. In the bag, this leaves packed items where they are.','Закройте окно, чтобы вернуться на предыдущий экран. При закрытии сумки вещи остаются в ней.'],
  ['Drag / wheel','Right stick / RT and LT','Inspect inventory model','Осмотреть модель','Select an item, then drag its model to turn it and use the wheel to zoom. On a controller, rotate with the right stick and zoom with the triggers.','Выберите предмет, поворачивайте модель мышью и меняйте масштаб колесом. На геймпаде вращайте правым стиком, приближайте и отдаляйте курками.'],
  ['Click','A','Equip, drop, favourite, dismantle','Взять, положить, избранное, разобрать','Free your hands before equipping or dropping an item. At a workbench, dismantling permanently trades it for the materials shown. Starred items are protected.','Освободите руки, чтобы взять или выложить вещь. Разборка на верстаке навсегда заменяет её указанными материалами. Вещи со звездой защищены.'],
  ['Text field / color picker','A · on-screen editor','Edit nameplate / colour','Редактор таблички / цвета','Choose a name, colour and finish, then save the door. In the controller editor use the D-pad to select, × to apply, □ to delete, △ to confirm and ○ to cancel.','Выберите надпись, цвет и отделку, затем сохраните дверь. В редакторе геймпада выбирайте крестовиной. × применяет, □ удаляет, △ подтверждает, ○ отменяет.'],
  ['Arrows / W S','D-pad / left stick','Garage / gym menu selection','Выбор в гараже / спортзале','Move up or down to highlight an option. In the garage, use left and right to browse paint colours before confirming.','Выбирайте строку вверх и вниз. В гараже листайте цвета краски влево и вправо до подтверждения.'],
  ['E / Enter / Space','A','Confirm upgrade / gym choice','Подтвердить улучшение / выбор','Check the highlighted choice before accepting. A garage purchase spends materials. Training at the gym improves your sprint.','Проверьте выбранное действие. Покупка в гараже расходует материалы. Тренировка в спортзале улучшает бег.'],
  ['Esc','B / Start','Close garage, gym or journal','Закрыть гараж, спортзал или журнал','Close the panel to return to the game. Purchases you already confirmed stay installed.','Закройте меню для возврата в игру. Уже установленные улучшения сохраняются.'],
  ['Arrows / wheel','D-pad / right stick','Read journal','Читать журнал','Use the arrows to turn pages and the wheel to scroll a long entry. On a controller, turn pages with the D-pad and scroll with the right stick.','Листайте страницы стрелками, прокручивайте длинный текст колесом. На геймпаде используйте крестовину для страниц и правый стик для прокрутки.'],
  ['`','Back + Start','Admin / mission menu','Админ-панель / выбор миссий','Open mission select to practise a chapter separately from your campaign. Return to the campaign through the same menu.','Откройте выбор миссий для тренировки отдельно от основного сюжета. Вернуться к кампании можно через то же меню.'],
  ['Esc','Back + B','Open live menu','Открыть меню без паузы','Release the mouse and open the menu while the town keeps running. Use Pause if you want to stop the simulation.','Освободите курсор и откройте меню. Жизнь города продолжится. Чтобы остановить игру, включите паузу.'],
  ['F10','Start','Pause','Пауза','Pause the simulation before stepping away. If a tool is open on the controller, Options closes it first.','Поставьте игру на паузу, прежде чем отойти. Если открыт инструмент, первое нажатие Options на геймпаде закроет его.'],
  ['Esc / Resume','Start / B / A on Resume','Resume','Продолжить','Select Resume to return to the current session. A browser may need a click on the game to restore mouse look.','Выберите «Продолжить» для возврата в игру. Для управления обзором браузеру может потребоваться щелчок по игровому окну.'],
  ['L','Language buttons in menu','Change language','Сменить язык','Switch between English and Russian. On the title screen, use the language buttons to change this guide too.','Переключите русский и английский языки. Кнопки языка в главном меню меняют и язык справочника.']]],
 ['Story','Сюжет',[
  ['E','A','Mission interactions','Сюжетные действия','Follow the current objective. Approach the person or object and check the prompt before interacting. Put away the map or watch first.','Следуйте текущей задаче. Уберите карту или часы, подойдите к человеку или предмету и проверьте подсказку.'],
  ['Space / E / Enter','A / B','Skip introduction / continue','Пропустить вступление / продолжить','Skip the opening scene or continue when the story asks for input. During conversations at work use the dialogue control.','Пропустите вступление или продолжите, когда появится подсказка. В разговорах на работе используйте кнопку следующей реплики.'],
  ['W A S D / Shift','Left stick / LB','Move ||during aftermath||','Движение ||после аварии||','||Glide towards the nearest ruins using the direction and distance on screen. Toggle sprint to travel faster.||','||Летите к ближайшим руинам по указателю направления и расстояния. Переключите бег для ускорения.||'],
  ['Hold E','Hold A','||Rebuild ruins||','||Восстановить руины||','||Stay near a ruined building and hold for four seconds. Wait for the counter to advance before moving to the next site.||','||Оставайтесь у руин и удерживайте кнопку четыре секунды. Дождитесь изменения счётчика, прежде чем лететь дальше.||'],
  ['F','D-pad ↑','Enter Freeplay ||after rebuilding||','Свободная игра ||после восстановления||','||Once every site is restored, use the prompt to explore in Freeplay.|| Your Story save stays separate.','||Когда все здания восстановлены, следуйте подсказке для перехода в свободную игру.|| Сюжетное сохранение останется отдельным.']]]
];
const expandedControlGroups=new Set(),revealedControls=new Set();
const psButtonNames={A:'×',B:'○',X:'□',Y:'△',LB:'L1',RB:'R1',LT:'L2',RT:'R2',Back:'Create',Start:'Options'};
const psButtonText=text=>text.replace(/\b(A|B|X|Y|LB|RB|LT|RT|Back|Start)\b/g,key=>psButtonNames[key]);
function controlSearchMatches(groupNames,row,words){
 const text=[...groupNames,...row,psButtonText(row[1])].join(' ').replaceAll('||','').toLocaleLowerCase();
 return words.every(word=>text.includes(word));
}
function spoilerText(element,text,revealed){
 element.replaceChildren(...text.split('||').map((part,index)=>{
  if(index%2===0||revealed)return document.createTextNode(part);
  const bar=document.createElement('span');
  bar.className='wikiSpoiler';bar.textContent=part;
  bar.setAttribute('role','img');bar.setAttribute('aria-label',bi('Скрытый спойлер','Hidden spoiler'));
  return bar;
 }));
}
function renderControlGroups(){
 const query=$('controlSearch').value.trim().toLocaleLowerCase();
 const words=query.split(/\s+/).filter(Boolean);
 const sections=[];let count=0;
 controlGroups.forEach(([en,ru,rows],sectionIndex)=>{
  const matches=rows.map((row,index)=>({row,index})).filter(({row})=>controlSearchMatches([en,ru],row,words));
  if(!matches.length)return;
  count+=matches.length;
  const section=document.createElement('details'),title=document.createElement('summary'),list=document.createElement('div');
  section.className='controlCategory';list.className='controlRows';
  section.open=!!query||expandedControlGroups.has(sectionIndex);
  title.textContent=bi(ru,en)+' ('+matches.length+')';
  title.onclick=()=>{
   if(!query){
    if(section.open)expandedControlGroups.delete(sectionIndex);
    else expandedControlGroups.add(sectionIndex);
   }
  };
  for(const {row,index} of matches){
   const b=document.createElement('button'),term=document.createElement('strong'),description=document.createElement('span');
   term.textContent=controlDevice==='ps5'?psButtonText(row[1]):row[0];b.append(term,description);
   const entry=document.createElement('div'),detail=document.createElement('div'),explanation=document.createElement('span');
   detail.className='controlExplanation';detail.append(explanation);
   const showText=()=>{
    const revealed=revealedControls.has(row);
    spoilerText(description,bi(row[3],row[2]),revealed);
    spoilerText(explanation,bi(row[5],row[4]),revealed);
   };
   showText();
   if(!revealedControls.has(row)&&row.some(text=>text.includes('||'))){
    const reveal=document.createElement('button');
    reveal.className='revealSpoiler';reveal.textContent=bi('Показать спойлер','Reveal spoiler');
    reveal.onclick=()=>{revealedControls.add(row);showText();reveal.remove();b.focus()};
    explanation.onclick=()=>{if(reveal.isConnected)reveal.onclick()};
    detail.append(reveal);
   }
   detail.id='control-help-'+sectionIndex+'-'+index;
   b.setAttribute('aria-controls',detail.id);
   b.setAttribute('aria-expanded',String(selectedControl===row));
   detail.hidden=selectedControl!==row;
   b.onclick=()=>{
    const open=selectedControl!==row;
    const previous=$('pcControls').querySelector('[aria-expanded="true"]');
    if(previous){
     previous.setAttribute('aria-expanded','false');
     previous.nextElementSibling.hidden=true;
    }
    selectedControl=open?row:null;
    b.setAttribute('aria-expanded',String(open));detail.hidden=!open;
    if(open)entry.scrollIntoView({block:'nearest'});
   };
   entry.append(b,detail);list.append(entry);
  }
  section.append(title,list);sections.push(section);
 });
 $('pcControls').replaceChildren(...sections);
 $('clearControlSearch').disabled=!query;
 $('controlResults').textContent=query
  ?count?bi('Найдено: ','Matches: ')+count:bi('Ничего не найдено. Попробуйте другое слово.','No matches. Try another word.')
  :'';
}
let renderedControlLabels='';
function refreshControlsLabel(force=false){
 $('controlsBtn').textContent=bi('Игровая энциклопедия','Game Wiki');
 $('controlsTitle').textContent=$('controlsBtn').textContent;
 if(!force&&!guideDialog.open)return;
 const signature=language+'/'+controlDevice;
 if(renderedControlLabels===signature)return;
 renderedControlLabels=signature;
 $('controlIntro').textContent=controlDevice==='ps5'?bi('Крестовина — выбор    × — открыть    ○ — назад    Options — пауза','D-pad to navigate    × to select    ○ to go back    Options to pause'):bi('Раскройте категорию или найдите действие.','Expand a category or search for an action.');
 $('closeControls').textContent=bi('Назад','Back');
 $('controlSearchLabel').textContent=bi('Поиск по справочнику','Search the wiki');
 $('controlSearch').placeholder=bi('Например, карта','For example, map');
 $('clearControlSearch').textContent=bi('Очистить','Clear');
 const devices=$('controlDevices');devices.replaceChildren();
 for(const [id,ru,en] of [['pc','Клавиатура и мышь','Keyboard & mouse'],['ps5','DualSense · PS5','DualSense · PS5']]){
  const b=document.createElement('button');b.textContent=bi(ru,en);b.classList.toggle('current',controlDevice===id);
  b.onclick=()=>{controlDevice=id;controlDeviceChosen=true;refreshControlsLabel();devices.querySelector('.current')?.focus()};devices.append(b);
 }
 renderControlGroups();
}
$('controlSearch').oninput=()=>{selectedControl=null;renderControlGroups()};
$('clearControlSearch').onclick=()=>{
 $('controlSearch').value='';selectedControl=null;renderControlGroups();$('controlSearch').focus();
};
$('controlsBtn').onclick=()=>{
 if(!$('cover').classList.contains('off')&&!guideDialog.open){
  if(!controlDeviceChosen)controlDevice=usingPad?'ps5':'pc';refreshControlsLabel(true);guideDialog.showModal();
 }
};
$('closeControls').onclick=()=>guideDialog.close();
refreshControlsLabel();
