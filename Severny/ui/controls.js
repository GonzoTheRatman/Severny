// The title screen can show controls before the game engine loads.
const guideDialog=$('controlsDialog');
const pcControls=[
 ['On foot','Пешком',[
  ['W A S D','Move','Движение'],['Mouse','Look around','Осмотреться'],
  ['Shift','Sprint','Бег'],['E','Interact','Взаимодействие'],
  ['G','Pick up / put down','Взять / положить'],['P','Pack / unpack','Упаковать / достать'],
  ['I','Inventory','Инвентарь'],['F','Flashlight','Фонарик']]],
 ['Driving','Вождение',[
  ['W / S','Accelerate / reverse','Газ / задний ход'],['A / D','Steer','Руль'],
  ['Space','Brake','Тормоз'],['Shift + W','Nitro (if installed)','Нитро (после установки)'],
  ['R','Look back','Взгляд назад'],['H','Horn','Сигнал'],['F','Headlights','Фары'],
  ['Num 1 / 2','Cockpit / third person','Салон / вид сзади']]],
 ['General','Общее',[
  ['M','Map','Карта'],['C','Watch','Часы'],['K / Shift + K','Change gloves','Сменить перчатки'],
  ['Esc','Menu / close tool','Меню / закрыть инструмент'],['F10','Pause','Пауза'],
  ['L','Change language','Сменить язык']]]
];
function refreshControlsLabel(){
 $('controlsBtn').textContent=bi('Управление','Controls');
 $('controlsTitle').textContent=bi('Управление на ПК','PC controls');
 $('closeControls').textContent=bi('Назад','Back');
 const sections=pcControls.map(([en,ru,rows])=>{
  const section=document.createElement('section'),title=document.createElement('h3'),list=document.createElement('dl');
  title.textContent=bi(ru,en);
  for(const [key,action,translated] of rows){
   const term=document.createElement('dt'),description=document.createElement('dd');
   term.textContent=key;description.textContent=bi(translated,action);
   list.append(term,description);
  }
  section.append(title,list);return section;
 });
 $('pcControls').replaceChildren(...sections);
}
$('controlsBtn').onclick=()=>{
 if(!$('cover').classList.contains('off')&&!guideDialog.open){
  refreshControlsLabel();guideDialog.showModal();
 }
};
$('closeControls').onclick=()=>guideDialog.close();
refreshControlsLabel();
