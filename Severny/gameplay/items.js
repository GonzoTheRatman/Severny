// kind: Russian, English, category, scrap, parts, rare
const catalogue={
 sausage:['Колбаса','Sausage',0,0,0,0],cheese:['Сыр','Cheese',0,0,0,0],
 sandwich:['Бутерброд','Sandwich',0,0,0,0],pirozhok:['Пирожок','Pirozhok',0,0,0,0],egg:['Яйцо','Egg',0,0,0,0],
 apple:['Яблоко','Apple',0,0,0,0],potato:['Картофель','Potato',0,0,0,0],board:['Разделочная доска','Cutting board',0,1,0,0],
 scale:['Весы','Scales',1,3,2,0],register:['Кассовый аппарат','Cash register',1,4,3,0],
 coat:['Пальто','Coat',4,1,0,0],stamp:['Почтовый штемпель','Postal stamp',3,1,0,0],
 produce:['Овощи и фрукты','Produce',0,0,0,0],loaf:['Батон','Loaf',0,0,0,0],tray:['Поднос','Tray',0,2,0,0],
 globe:['Глобус','Globe',2,2,1,0],atom:['Модель атома','Atom model',2,1,1,0],basketball:['Баскетбольный мяч','Basketball',2,1,0,0],
 mug:['Кружка','Mug',0,1,0,0],glass:['Стакан','Glass',0,1,0,0],bottle:['Банка или бутылка','Jar or bottle',0,1,0,0],
 bowl:['Миска','Bowl',0,1,0,0],plate:['Тарелка','Plate',0,1,0,0],spoon:['Ложка','Spoon',0,1,0,0],knife:['Кухонный нож','Kitchen knife',0,1,0,0],
 pot:['Кастрюля','Cooking pot',0,3,0,0],teapot:['Чайник','Kettle',0,2,1,0],tin:['Жестянка','Tin',0,2,0,0],
 samovar:['Самовар','Samovar',0,5,2,1],basket:['Корзинка','Basket',0,1,0,0],
 lamp:['Лампа','Lamp',1,2,2,0],clock:['Настенные часы','Wall clock',1,2,1,0],iron:['Утюг','Iron',1,4,2,0],phone:['Телефон','Telephone',1,2,3,0],
 radio:['Радио','Radio',1,3,4,1],camera:['Фотоаппарат','Camera',1,2,3,2],speaker:['Колонка','Speaker',1,2,2,0],
 turntable:['Проигрыватель','Record player',1,3,4,1],toolbox:['Ящик инструментов','Toolbox',1,3,2,0],
 doll:['Кукла','Doll',2,1,0,0],chess:['Шахматы','Chess set',2,1,0,0],tree:['Ёлка','New Year tree',2,2,1,0],
 icon:['Икона','Religious icon',2,1,0,0],painting:['Картина','Framed artwork',2,2,0,0],frame:['Рамка','Framed print',2,1,0,0],
 vase:['Ваза','Vase',2,1,0,0],plant:['Растение','Potted plant',2,1,0,0],
 book:['Книга','Book',3,1,0,0],journal:['Журнал','Journal',3,1,0,0],pen:['Ручка','Pen',3,1,0,0],
 pillow:['Подушка','Pillow',4,1,0,0],linen:['Бельё','Linen',4,1,0,0],hat:['Шапка','Hat',4,1,0,0],boot:['Ботинок','Boot',4,1,0,0],
 carton:['Коробка','Box',5,1,0,0],parcel:['Сверток','Parcel',5,1,0,0],bucket:['Ведро','Bucket',5,2,0,0],
 skis:['Лыжи','Skis',5,2,1,0],broom:['Веник','Broom',5,1,0,0],case:['Чемодан','Suitcase',5,2,1,0],
 axe:['Топор','Axe',5,2,1,0],hockeyStick:['Хоккейная клюшка','Hockey stick',5,1,0,0]
};
const itemGroups=[['Кухня','Kitchen'],['Техника','Equipment'],['Украшения','Decor'],['Канцелярия','Stationery'],['Текстиль','Textiles'],['Кладовая','Storage']];
const itemInfo=item=>catalogue[item.kind]||['Предмет','Object',5,1,0,0];
const itemName=item=>bi(...(item.name||publicItems.get(item.source)?.name||itemInfo(item).slice(0,2)));
function itemDescription(item){
 const k=item.kind;
 if(fragileProps.has(k))return bi('Хрупкое. Разобьётся при сильном ударе.','Fragile. Shatters on hard impact.')+(item.empty?bi(' Пусто.',' Empty.'):'');
 if(k==='camera')return bi('Линзы и точный механизм затвора.','The lens and shutter contain precision parts.');
 if(k==='radio')return bi('Под крышкой — катушки и медная проводка.','Coils and copper wiring sit behind the tuning dial.');
 return bi(...[
  ['Домашняя утварь для кухни.','Everyday kitchenware.'],
  ['Внутри есть полезные детали.','Contains reusable mechanical or electrical parts.'],
  ['Можно поставить дома на полку.','A keepsake for a shelf at home.'],
  ['Для письменного стола.','A small find for the writing desk.'],
  ['Мягкая ткань гасит удар.','Soft fabric cushions a fall.'],
  ['Из хозяйственных запасов.','A household find from storage.']
 ][itemInfo(item)[2]]);
}
