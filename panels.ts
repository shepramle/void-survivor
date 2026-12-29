import {model,evolutions,effects,type Fleet} from './gear'
export function hangar(names:string[],colors:string[],traits:string[],save:Fleet){
 const i=save.id
 const stats=[model(save).hp,model(save).speed,1.6*(i===3?1.15:1)*(1+save.power*.025),model(save).rate/.49]
 const rows=stats.map((v,j)=>'<div class="stat">'+['Прочность','Скорость','Урон за выстрел','Выстрелов в секунду'][j]+'<strong-label>'+v.toLocaleString('ru',{maximumFractionDigits:2})+'</strong-label></div><div class="track"><div style="width:'+v/[122,99,2.3,2.56][j]*100+'%"></div></div>').join('')
 return '<div style="--tone:'+colors[i]+'"><div class="deck"><div class="bay"><canvas width="360" height="180"></canvas></div><div class="spec"><small>0'+(i+1)+' / '+traits[i]+'</small><strong>'+names[i]+'</strong>'+rows+'</div></div><div class="fleet">'+names.map((name,j)=>'<button aria-pressed="'+(j===i)+'" data-a="s-'+j+'" style="--tone:'+colors[j]+'"><canvas width="120" height="62"></canvas>'+name+'</button>').join('')+'</div><div class="foot"><button data-a="home">В меню</button><button data-a="shop">Мастерская</button><button data-a="armory">Эволюции</button><button class="go" data-a="start">В бой ▶</button></div></div>'
}
const info=['Одиночный выстрел в ближайшего врага','Самонаводящаяся ракета','Четыре пули широким веером','Быстрый луч пробивает три цели','Восемь снарядов во все стороны','Три пули за один выстрел','Тяжёлый снаряд с высоким уроном','Двойной залп по прямой','Повышает урон всего оружия','Сокращает паузу между выстрелами','Корабль быстрее движется','Кристаллы притягиваются издалека','Увеличивает запас и максимум HP','Восстанавливает прочность','Увеличивает радиус попадания','Пуля проходит ещё через одну цель','Больше опыта за кристаллы','Восстанавливает 0,22 HP в секунду','Снижает получаемый урон','Огонь открывается с большей дистанции','Повышает шанс двойного урона']
const icons=['M5 27L24 8M14 8H24V18M4 19L11 12','M5 23L12 16Q15 5 28 4Q27 17 16 20L9 27L10 22ZM4 28L7 25','M16 28V4M16 28L4 10M16 28L28 10','M4 27L27 4M13 27L28 12M4 18L18 4','M16 3V10M16 22V29M3 16H10M22 16H29M6 6L11 11M21 21L26 26M6 26L11 21M21 11L26 6','M19 3L6 18H15L12 29L26 13H17Z','M3 22L19 6L26 13L10 29ZM23 3L29 9','M4 22L22 4L24 10L10 24ZM13 28L28 13','M16 3L27 8V16Q26 25 16 29Q6 25 5 16V8Z','M5 7L14 16L5 25M16 7L25 16L16 25','M12 4H20V12H28V20H20V28H12V20H4V12H12Z','M6 5V18A10 10 0 0 0 26 18V5H20V18A4 4 0 0 1 12 18V5Z','M16 3L27 14L16 29L5 14ZM5 14H27']
export function card(i:number,l:number,title:string,hp:number,max:number){
 const evolve=i<8&&l===5
 const tier=i===13?0:l>=4?2:l>=2?1:0
 const icon=i<8?i:[5,9,9,11,8,10,4,3,12,10,8,0,5][i-8]
 const label=evolve?title+' → Ур. 6':i===13?'Разово':l===0?'Новое':'Ур. '+l+' → '+(l+1)
 const detail=evolve?effects[i]:i===13?'Прочность '+Math.ceil(hp)+' → '+Math.min(max,Math.ceil(hp)+30)+' HP':info[i]+(i<8&&l?' · +18% базового урона':'')
 return '<button data-a="u'+i+'" style="--tone:'+['#80dbff','#c69aff','#ffbe64'][tier]+'"><small>'+(evolve?'Эволюция':['Стандарт','Редкое','Эпическое'][tier])+'</small><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="'+icons[icon]+'"/></svg><strong>'+(evolve?evolutions[i]:title)+'</strong><span>'+detail+'</span><em>'+label+'</em></button>'
}
