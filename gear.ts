export type Fleet={id:number,coins:number,power:number,parts:number[][]}
export const evolutions=['Дуплет','Близнецы','Шквал','Призма','Сверхновая','Разряд','Рельсотрон','Триада']
export const effects=['Два импульса за выстрел','Две самонаводящиеся ракеты','Шесть пуль вместо четырёх','Луч пробивает ещё 4 цели и стреляет на 25% чаще','12 снарядов по кругу','Темп огня выше на 50%','Урон выше на 40%, пробивает ещё 2 цели','Три плазменных заряда']
const costs=[12,25,45]
export function purchase(s:Fleet,j:number){
 const row=s.parts[s.id],price=costs[row[j]]
 if(price===undefined||price>s.coins)return false
 row[j]++;s.coins-=price;return true
}
export function model(s:Fleet){
 const [armor,engine,gun]=s.parts[s.id]
 return {hp:(s.id===2?110:80)+armor*4,speed:(s.id===1?92:80)*(1+engine*.025),rate:(s.id===4?1.15:1)*(1+gun*.03)}
}
export function workshop(s:Fleet,name:string){
 const rows=s.parts[s.id].map((v,j)=>{
  const price=costs[v]
  return '<button class="module" data-a="part'+j+'" '+(price===undefined||price>s.coins?'disabled':'')+'><span><strong>'+['Корпус','Двигатель','Затвор'][j]+' · '+v+'/3</strong><small>'+['Прочность +4 HP','Скорость +2,5%','Темп огня +3%'][j]+'</small></span><b>'+(price?price+' кр.':'Макс.')+'</b></button>'
 }).join('')
 return '<div class="sub">'+name+'<b>'+s.coins+' кр.</b></div><p>Постоянные улучшения для выбранного корабля. Нажми на модуль, чтобы купить следующий уровень.</p>'+rows+'<p>Для всех кораблей</p><button class="module" data-a="buy" '+(s.coins<30||s.power>=10?'disabled':'')+'><span><strong>Урон · '+s.power+'/10</strong><small>Урон всего оружия +2,5%</small></span><b>'+(s.power>=10?'Макс.':'30 кр.')+'</b></button><button data-a="hangar">В ангар</button>'
}
export function arsenal(names:string[]){
 return '<p>Оружие меняет форму на 6-м уровне. Улучшения действуют до конца забега.</p><div class="catalog">'+names.map((w,i)=>'<div class="award earned"><div><strong>'+w+' → '+evolutions[i]+'</strong>'+effects[i]+'</div></div>').join('')+'</div><button data-a="hangar">В ангар</button>'
}
