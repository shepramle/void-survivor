type Flight={best:number,total:number,runs:number,coins:number,power:number,medals:number[],wins:number,recordKills:number,recordLevel:number,chiefs:number,ships:number}
export const awards:[string,string,number,string][]=[
 ['Первый вылет','Заверши первый забег',2,'M5 25L16 4L27 25L16 20Z'],
 ['Эскадрилья','Заверши 5 забегов',4,'M3 21L9 10L15 21M17 21L23 10L29 21M12 12L16 5L20 12'],
 ['Ветеран','Заверши 20 забегов',8,'M5 7L16 14L27 7M5 14L16 21L27 14M5 21L16 28L27 21'],
 ['Разминка','Уничтожь 10 врагов за забег',2,'M16 3V12M16 20V29M3 16H12M20 16H29'],
 ['Охотник','Уничтожь 50 за забег',4,'M6 26L26 6M15 6H26V17M6 17L15 26'],
 ['Сотня','Уничтожь 100 врагов всего',5,'M16 4A12 12 0 1 1 15.9 4M16 11A5 5 0 1 1 15.9 11'],
 ['Звёздный шторм','Уничтожь 250 за забег',8,'M18 3L5 19H14L12 29L27 12H18Z'],
 ['Тысяча','Уничтожь 1000 врагов всего',10,'M4 8H28L16 28ZM10 8L16 18L22 8'],
 ['На орбите','Продержись 30 секунд',2,'M5 10A14 6 40 1 0 27 22A14 6 40 1 0 5 10M16 13V19'],
 ['Минута','Продержись минуту',3,'M16 6A11 11 0 1 1 15.9 6M16 10V17L21 20M12 3H20'],
 ['Глубокий космос','Продержись 5 минут',6,'M6 5H26L9 27H23ZM4 16H28'],
 ['На пределе','Продержись 10 минут',10,'M4 23A13 13 0 0 1 28 23M16 22L24 11M7 22H25'],
 ['Стажёр','Достигни уровня 5',2,'M5 22L16 10L27 22'],
 ['Пилот','Достигни уровня 10',4,'M5 25L16 14L27 25M5 16L16 5L27 16'],
 ['Ас','Достигни уровня 20',8,'M16 3L20 12L29 13L22 20L24 28L16 24L8 28L10 20L3 13L12 12Z'],
 ['Перехват','Победи Таран',5,'M3 5L29 16L3 27L10 16Z'],
 ['Разделяй','Победи Близнецов',8,'M5 26L13 6L15 26ZM17 6L19 26L27 6Z'],
 ['Сапёр','Победи Мортиру',12,'M5 10L16 4L27 10V22L16 28L5 22ZM10 16H22'],
 ['Конец затмения','Победи Затмение',15,'M21 4A13 13 0 1 0 28 21A12 12 0 0 1 21 4Z'],
 ['Чистый сектор','Выиграй забег',20,'M8 5H24V12Q24 22 16 22Q8 22 8 12ZM16 22V28M10 28H22M8 8H3Q3 16 9 16M24 8H29Q29 16 23 16'],
 ['Универсал','Сделай вылет на всех 5 кораблях',7,'M16 3L29 13L24 28H8L3 13ZM16 3V21L3 13M16 21L29 13'],
 ['Арсенал','Собери 4 вида оружия за забег',5,'M4 4H13V13H4ZM19 4H28V13H19ZM4 19H13V28H4ZM19 19H28V28H19Z'],
 ['Специалист','Улучши оружие до уровня 6',7,'M16 3L27 16L16 29L5 16ZM16 10L21 16L16 22L11 16Z'],
 ['Инженер','Купи усиление в ангаре',3,'M6 4L12 10L10 14L4 8Q2 19 13 18L23 28L28 23L18 13Q19 2 6 4Z'],
 ['Полный привод','Купи все 10 усилений',10,'M4 8H28V24H4ZM9 13V19M16 13V19M23 13V19']
]
export function badge(i:number){
 return '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="'+awards[i][3]+'"/></svg>'
}
export function summary(data:(string|number)[]){
 return '<div class="metrics">'+data.map((x,i)=>i%2?'':'<div>'+x+'<strong>'+data[i+1]+'</strong></div>').join('')+'</div>'
}
export function archive(s:Flight,fmt:(n:number)=>string){
 return summary(['Время',fmt(s.best),'Забеги',s.runs,'Цели',s.total,'Победы',s.wins])+
 '<div class="sub">Достижения <b>'+s.medals.length+' / '+awards.length+'</b></div><div class="catalog" tabindex="0">'+awards.map(([name,desc,value],i)=>{
 const got=s.medals.includes(i)
 return '<div class="award '+(got?'earned':'')+'">'+badge(i)+'<div><strong>'+name+'</strong>'+desc+'</div><em>'+(got?'✓ ':'+')+value+' кр.</em></div>'
 }).join('')+'</div>'
}
export function wreck(c:CanvasRenderingContext2D,elapsed:number,fx:boolean){
 const u=Math.max(0,(elapsed-.25)/.95)
 c.save();c.globalAlpha=Math.max(0,1-u)
 c.strokeStyle='#ff9966';c.lineWidth=2*(1-u)+.1
 c.beginPath();c.arc(0,0,68*(1-(1-u)**3),0,Math.PI*2);c.stroke()
 if(fx)for(let i=0;i<26;i++){
  c.save();c.rotate(i*2.4);c.translate((12+i%7*10)*Math.sqrt(u),0);c.rotate(i+u*6)
  c.fillStyle=['#ff6848','#ffd78c','#faf5d8'][i%3];c.fillRect(-2,-1,2+i%5,2);c.restore()
 }
 c.fillStyle='#fff2ba';c.beginPath();c.arc(0,0,Math.max(0,16-50*u),0,Math.PI*2);c.fill();c.restore()
}
