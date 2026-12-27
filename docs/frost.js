// Twin Stars · the night ride
(() => {
'use strict';
const $=s=>document.getElementById(s), screen=$('road'), ctx=screen.getContext('2d',{alpha:false});
ctx.imageSmoothingEnabled=false;
const {PI,abs,round:r,sin,cos,min,max,hypot}=Math, clamp=(v,l,h)=>min(h,max(l,v)), sgn=v=>v<0?-1:1;
const quiet=matchMedia('(prefers-reduced-motion:reduce)'), small=matchMedia('(pointer:coarse),(max-width:770px)');
const read=k=>{try{return sessionStorage.getItem('snowbell.'+k)}catch{return null}};
const write=(k,v)=>{try{sessionStorage.setItem('snowbell.'+k,v)}catch{}};
let zh=(read('lang')||navigator.language).toLowerCase().startsWith('zh'),sound=false,ac;
const L=(a,b)=>zh?a:b, set=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
function tone(a,b,d=.12,vol=.04,delay=0,wave='sine'){
 if(!sound||!ac)return;
 const t=ac.currentTime+delay, osc=ac.createOscillator(), gain=ac.createGain();
 osc.type=wave;osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+d);
 gain.gain.setValueAtTime(.00001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.009);
 gain.gain.exponentialRampToValueAtTime(.00001,t+d);
 osc.connect(gain).connect(ac.destination);osc.start(t);osc.stop(t+d+.02);
}
function ring(...notes){notes.forEach((f,i)=>{tone(f,f,.62,.065,i*.102);tone(f*2.01,f*2,.26,.021,i*.102)})}
const posts=[430,985,1580],grounds=['零点班车','旧缆道','鹿角山口','归途'],locales=['Midnight tram','Old cableway','Stag Pass','Homeward'];
const silver=['银渐层','Silver'],knight=['Antares','Antares'];
let hero,lit,cam,foes,shots,shards,tracks,motes,snacks,ghosts,mode='play',clock=0,stop=0,last=0,shake=0,tram=-1,launch=0,dialog,postFlash=0,hearts=5,guarded=0;
const held=new Set(),touches=new Map();
let stick=null,aim=null,tracking=false,stickX=0,stickY=0,pointId=-1,attackBuffer=0,parry=0,dashBuffer=0;
const down=k=>held.has(k)||[...touches.values()].includes(k);
// A shift drink is optional. Keep its two ingredient numbers for the ride in this tab.
const ticket=new URLSearchParams(location.search).get('cup');
const fare=Number(new URLSearchParams(location.search).get('tin'));
const chase=fare===1||fare===2;
let tin=null, volleys=0;
if(chase)for(const id of ['inn','home'])$(id).href='index.html?ride=silver&tin='+fare;
const isCup=s=>typeof s==='string'&&/^[012][345]$/.test(s);
if(isCup(ticket)){
 write('flask.v1',ticket);
 history.replaceState(null,'',location.pathname+(chase?'?tin='+fare:''));
}
let base,top,mistTime,punches=0;
function equip(code){
 [base,top]=isCup(code)?code.split('').map(Number):[-1,-1];
 mistTime=base===1 ? .63 : 1.26;
}
equip(isCup(ticket)?ticket:read('flask.v1'));
function flaskLabel(){
 if(base<0)return '';
 const baseText=[['多一颗心','Extra heart'],['化雾快一倍','Faster mist'],['每段路带一颗星','Star at each stop']][base];
 const topText=[['还星回旋','Returning star'],['还星震晕','Stunning chime'],['还星减速','Slow time']][top-3];
 return '✦ '+L(...baseText)+' · '+L(...topText);
}
const freshLine=[silver,'断轨那边，三盏灯都灭了。往右走，坐稳。','All three lights went out. Head right. Hold on.'];
function say(who,cn,en,secs=3){dialog={who,cn,en,until:clock+secs};set('who',L(...who));set('line',L(cn,en))}
function hints(){
 if(tin?.phase==='ready'&&lit<3){
  if(fare===2&&tin.first)return [silver,'往右。第一下我来。弹回来你再挥剑。','Ride right. I’ll serve. Swing when it comes back.'];
  if(canBat())return [silver,'就这儿。拿剑背拍它！','Right there. Use the flat of the blade!'];
  if(hero.x>tin.x+99)return [silver,'罐头在你左边。它腿短。','Back up. Short legs, that tin.'];
  return [silver,'往右靠近罐头，挥剑把它打出去。','Ride right. Swing near the tin to bat it at a guard.'];
 }
 if(lit===3&&punches===7)return [silver,'往右过铜门。车票上有三颗星，够两只猫坐了。','Through the brass arch. Three stars. Enough for two cats.'];
 if(lit===3)return [silver,'过前面那道铜门。看，雪上有两行脚印。','Ride through the brass arch. Look at those tracks.'];
 if(hero.star&&foes.some(e=>e.awake&&e.hp>0))return starHint();
 if(!foes.some(e=>e.awake&&e.hp>0))return lit?[silver,'下一盏在右边。你听，铁轨又响了。','Next lamp to the right. The rails are humming again.']:freshLine;
 if(lit===0)return [silver,'盾亮金光时点格挡，能接住那颗星。','Tap Guard when the shield turns gold to catch the shot.'];
 if(lit===1)return [silver,'狼要扑了。侧身躲，或者让我化成雾。','When the wolf lunges, sidestep or turn to mist.'];
 return [silver,'躲开雪上的红圈，等它低头再出剑。','Dodge the red circles. Strike when the stag bows.'];
}
function hud(){
 set('stage',L(grounds[lit],locales[lit]));
 set('fish',(chase?L('回击 ','Rallies ')+[1,2,4].filter(b=>volleys&b).length:
  L('鱼干 ','Fish ')+snacks.filter(f=>f.got).length)+'/3');
 document.querySelectorAll('.route g path').forEach((p,i)=>{
 // The three lamp diamonds double as the tram ticket.
 const x=10+i*34,punched=!!(punches&(1<<i));
 p.setAttribute('d',punched?'M'+x+' 1l3 7 7 3-7 3-3 7-3-7-7-3 7-3z':'M'+x+' 3l8 8-8 8-8-8z');
 p.style.fill=punched?'#ffda6b':i<lit?'#8cebdc':i===lit?'#9f633f':'#192839';
 p.style.stroke=punched?'#fff7cd':i<lit?'#c3fff5':i===lit?'#ffd682':'#856346'
 });
 screen.setAttribute('aria-label',L('雪径双星，体力 '+hero.hp+'，点亮 '+lit+' 盏灯','Twin Stars. '+hero.hp+(hero.hp===1?' heart and ':' hearts and ')+lit+(lit===1?' lit lamp.':' lit lamps.')));
}
function labels(){
 document.documentElement.lang=zh?'zh-Hans':'en';document.title=L('雪径双星 · 守灯夜','Twin Stars · Night Ride');
 set('name',L('雪径双星','Twin Stars'));set('subtitle',L('TWIN STARS · 守灯夜','NIGHT RIDE'));
 if(chase)set('subtitle',L('追早饭','RUNAWAY TIN'));
 set('lang',L('EN','中文'));set('puzzles',L('双星解谜','Puzzles'));set('inn',L('← 回酒馆','← Tavern'));set('home',L('回酒馆','Tavern'));
 set('sound',sound?'♫':'♩×');$('sound').setAttribute('aria-pressed',sound);$('sound').title=L('音效','Sound');$('sound').setAttribute('aria-label',$('sound').title);
 $('pause').title=L('暂停 / 继续','Pause / Resume');$('pause').setAttribute('aria-label',$('pause').title);
 $('stick').setAttribute('aria-label',L('摇杆移动','Steer'));
 for(const [id,cn,en] of [['cut','拔剑','Strike'],['guard','格挡','Guard'],['mist','化雾','Mist']])$(id).querySelector('span').textContent=L(cn,en);
 set($('controls')?'controls':'guide',small.matches?L('点雪地移动，按住剑连斩。盾亮时点格挡接星，再点剑还击。','Tap snow to ride. Hold Strike for combos. Tap Guard on gold, then tap the sword.'):L('方向键移动，按住 J 连斩。盾亮时按 K 接星，再按一次 J 还击。','Arrows to ride. Hold J to slash. Tap K on gold to catch a star, then press J to cast.'));
 if($('flask'))set('flask',flaskLabel());
 if(chase)set('controls',small.matches?L('点雪地移动。罐头闪金光时点剑回击，打中就能还星。','Tap snow to ride. Tap the sword when the tin glows gold to earn a star.'):L('方向键移动。罐头闪金光时按 J 回击，打中就能还星。','Arrows to ride. Press J when the tin glows gold to earn a star.'));
 if($('nightcap'))set('nightcap',base<0?L('雪铃夜班','Night shift'):L('换一杯','Refill'));
 if(dialog){set('who',L(...dialog.who));set('line',L(dialog.cn,dialog.en))}
 hud();overlay()
}
function overlay(){
 const play=mode==='play', won=mode==='won', pause=mode==='pause', paid=snacks.some(f=>f.got);
 document.body.classList.toggle('cover',!play);$('veil').hidden=play;
 $('pause').disabled=!play&&!pause;set('pause',pause?'▷':'Ⅱ');
 if(play)return;
 set('head',pause?L('歇会儿','Rest a moment'):won?L('末班车到了','The last tram'):L('雪好厚。','Deep snow.'));
 const ending=snacks.every(f=>f.got)?L('你分了我三条鱼。作为回礼，明天也来接你。','Three fish. I’ll pick you up tomorrow, too.'):paid?L('车费收到了。剩下的那段路，我背你。','Fare paid. I’ll carry you the rest of the way.'):L('没带鱼？记在酒馆的账上吧。','No fish? Put it on the tavern tab.');
 set('note',pause?L('盾亮时格挡，剑上会留一颗星。再按剑还击。红圈里的落冰要躲。','Guard on gold to catch a star. Tap the sword to fire. Dodge falling ice.'):won?L('三盏灯连成一线。断轨上，一列星光驶过。','The lamps align. A train of stars crosses the broken track.')+'\n'+ending:L('银渐层抖了抖毛，把你驮回最近的灯下。','Silver shakes off the snow and carries you back.'));
 if(won&&!chase){
  if(punches===7){
   set('head',L('白猫 · 末班车司机','White · Tram driver'));
   set('note',L('驾驶室里伸出一只白爪。「两张票。」','A white paw reaches out of the cab. “Two tickets.”')+'\n'+
    (snacks.every(f=>f.got)?L('银渐层把第三条鱼干放了上去。白爪缩了回去。','Silver hands over the third fish. The paw withdraws.'):
     L('我翻了翻空口袋。白爪又伸了出来，塞给我两张票。','I turn out my empty pockets. The paw comes back with two tickets.')));
  }else set('note',$('note').textContent+'\n'+L('司机捎了句话。每盏灯下都用还星打中一次，就能见上一面。','Hit a foe with a star at each lamp to meet the driver.'));
 }
 if(chase&&pause)set('note',L('每盏灯下，罐头都能打个来回。','One rally per lamp.')+' '+(fare===2?
  L('银渐层先拍。','Silver serves.'):L('靠近罐头挥剑发球。','Swing near the tin to serve.'))+
  L('弹回来闪金光时再挥一剑，剑上会多一颗星。鱼干仍能补血。',' Swing on gold as it comes back to earn a star. Fish still heal you.'));
 if(chase&&won){
  set('head',volleys===7?L('第三位队员','Party of three'):L('先攻','Initiative'));
  set('note',volleys===7?
   L('「两张票，行李免费。」\n「三张。它救过我三次了。」\n我把靠窗的位子让给了罐头。','“Two tickets. Luggage rides free.”\n“Three. It saved my neck three times.”\nI give the tin the window seat.'):
   L('「它又比我们先到。」\n罐头在靠窗的座位上。旁边两个位子，各搁着一条沙丁鱼。','“It beat us again.”\nThe tin has the window seat. It saved us the next two with a sardine on each.'));
 }
 if(won&&guarded>0&&!chase)set('note',$('note').textContent+'\n'+L('格挡成功 '+guarded+' 次','Blocks · '+guarded));
 set('go',pause?L('接着走','Resume'):won?L('再骑一趟','Ride again'):L('从灯下再战','Retry here'));
}
function clearInput(){
 held.clear();touches.clear();pointId=-1;aim=null;tracking=false;stick=null;stickX=stickY=0;
 attackBuffer=dashBuffer=parry=0;if(hero)hero.release=0;$('stick').querySelector('i').style.transform='';
 document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));
}
function cover(next){
 clearInput();mode=next;overlay();if(next==='play')screen.focus({preventScroll:true});else $('go').focus({preventScroll:true})
}
function spawn(kind,x,y){
 const hp=[3,7,23][kind];
 return {x,y,home:x,kind,hp,max:hp,awake:false,dir:-1,act:'approach',timer:0,wind:0,beat:0,hurt:0,dead:0,v:0,delay:.34}
}
// A checkpoint is a safe stretch of the road, never a frame in the middle of a fight.
const rideKey=chase?'tin.ride.v1':'ride.v1';
function checkpoint(){
 write(rideKey,JSON.stringify({lit,guarded,punches,fish:snacks.map(f=>f.got),finished:mode==='won',...(chase?{fare,volleys}:{})}));
}
function savedRide(){
 try{
  const s=JSON.parse(read(rideKey));
  if(chase&&s?.fare!==fare)return null;
  if(s&&[0,1,2,3].includes(s.lit)&&Number.isSafeInteger(s.guarded)&&s.guarded>=0
    &&Array.isArray(s.fish)&&s.fish.length===3&&s.fish.every(v=>typeof v==='boolean')
    &&(s.finished===false||s.finished===true&&s.lit===3))return s;
 }catch{}
 return null;
}
function start(retry=false,saved=null){
 if(!retry){
   lit=saved?.lit??0;guarded=saved?.guarded??0;hearts=5+lit+Number(base===0);
   punches=Number.isInteger(saved?.punches)&&saved.punches>0?saved.punches&((1<<min(3,lit+1))-1):0;
   snacks=[[647,282],[1190,201],[1706,275]].map(([x,y],i)=>({x,y,got:saved?.fish[i]??false}));
   if(!chase)write('paid',snacks.some(f=>f.got)?'yes':'no');
   volleys=chase&&Number.isInteger(saved?.volleys)?saved.volleys&((1<<min(3,lit+1))-1):0;
 }
 clock=stop=shake=postFlash=launch=0;tram=-1;
 hero={x:[136,675,1260,1620][lit],y:246,hp:hearts,star:base===2&&lit<3,release:0,cast:0,dir:1,speed:0,pace:0,hurt:0,dash:0,cd:0,block:false,drawn:0,sword:0,window:0,combo:0,hit:new Set(),shine:0};
 cam=clamp(hero.x-216,0,1296);
 shots=[];shards=[];ghosts=[];tracks=[];motes=[];stars=[];ripples=[];slow=snowClock=0;
 foes=[[spawn(0,418,244)],[spawn(1,953,253),spawn(0,1050,206)],[spawn(2,1564,239)],[]][lit];
 resetTin();
 say(...(retry?[silver,'刚才那下不算。踩的地方太滑。','That one didn’t count. Slippery patch.']:hints()),5);
 hud();cover(saved?.finished?'won':'play');checkpoint()
}
function pop(x,y,c,n=12,spread=92,gravity=164){
 for(let i=0;i<(quiet.matches?min(n,5):n);i++){
 const a=Math.random()*PI*2,f=(.26+Math.random()*.75)*spread,life=.16+Math.random()*.36;
 motes.push({x,y,c,u:cos(a)*f,v:sin(a)*f-23,gravity,life,max:life})
 }
}
function target(){
 let best=null,score=Infinity;
 for(const e of foes)if(e.hp>0){
  const d=hypot(e.x-hero.x,(e.y-hero.y)*1.45);
  if(d<score){best=e;score=d}
 }
 return best
}
function hurt(from,canGuard=true){
 const h=hero;
 if(h.hurt>0||h.dash>0)return;
 if(canGuard&&h.block){
  const perfect=parry>0;
  h.dir=sgn(from.x-h.x);guarded++;checkpoint();h.shine=.24;
  pop(h.x+h.dir*37,h.y-42,'#afffff',22);ring(988,1479);
  h.x=clamp(h.x-h.dir*(perfect?2:11),48,1820);
  if(from.kind!==undefined){from.act='stun';from.timer=perfect?1.25:.72}
  if(perfect){
   parry=0;h.combo=1;h.window=1.21;stop=.085;
   if(!h.star){
    h.star=true;h.release=attackBuffer=0;
    ring(1319,1976);ripples.push({x:h.x+h.dir*34,y:h.y-36,life:.36,size:42,color:'#ffe18c'});
    say(...starHint(),3);
    return 'caught'
   }
   if(from.kind===2)strike(from,4)
  }
  return 'guard'
 }
 h.hurt=1.22;h.hp=max(0,h.hp-(from.kind===2?2:1));h.x=clamp(h.x+sgn(h.x-from.x)*16,48,1820);
 shake=.16;stop=.044;tone(174,49,.3,.085,0,'triangle');pop(h.x,h.y-35,'#ff9476',15);hud();
 if(h.hp<=0){cover('lost');return}
 say(silver,canGuard?'别急。等盾亮金光，再按格挡。':'红圈里要落冰了，快走！',canGuard?'Wait for the gold shield, then tap Guard.':'Ice is falling. Get out of the ring!',2)
}
function winPost(){
 lit++;hearts++;checkpoint();hero.hp=hearts;
 // Let a crescent finish its return, without striking a new group.
 if(top===3)for(const s of stars){s.back=true;s.spent=true}
 else stars=[];
 hero.release=0;
 if(base===2)hero.star=true;
 if(lit===3){hero.star=false;slow=0}
 hero.shine=.54;postFlash=1.2;
 shots=[];shards=[];aim=null;tracking=false;ring(493,659,831,987);
 pop(posts[lit-1],136,'#ffdf89',40,88,70);hud();
 if(chase&&volleys===(1<<lit)-1){
  const gm=['主持人','GM'];
  say(...[[gm,'罐头分走了你一半的经验值。','The tin gets half the XP.'],
   [knight,'等一下。它怎么比我高一级？','Hang on. How’s it a level ahead of me?'],
   [silver,'往右，去铜门。队长在那儿等我们。','Right, through the arch. Our party leader’s waiting.']][lit-1],4)
 }else say(...[[silver,'亮了。剑柄也热起来了。下一盏，往右。','One light. The hilt is warm. Next one’s east.'],[knight,'听见了。是末班车的汽笛。往右走。','That was the last tram’s whistle. Keep riding east.'],[silver,'最后一盏。往右，去那道铜拱门。','All three. Ride right to the brass arch.']][lit-1],4);
 launch=1.2
}
function strike(e,damage,star=false){
 if(e.hp<=0)return;
 if(!star&&e.kind===2&&e.act==='wind'&&sgn(hero.x-e.x)===e.dir){
  pop(e.x+e.dir*20,e.y-53,'#acdeff',9);tone(1174,659,.25,.04);
  say(silver,'角上有护甲。让它扑空，或及时格挡。','Armored antlers. Dodge or parry the charge.',1.7);
  return
 }
 if(star&&lit<3&&!(punches&(1<<lit))){
  punches|=1<<lit;checkpoint();hud();ring(659,831,988);
 }
 e.hp=max(0,e.hp-damage);e.hurt=.15;hero.shine=.2;
 pop(e.x,e.y-(e.kind===2?51:32),'#ffe794',15,120);shake=.064;stop=.038;
 tone(700,246,.16,.047,0,'triangle');tone(1753,1510,.21,.022);
 if(e.hp===0){
  pop(e.x,e.y-30,'#ffb461',34,130);tone(216,54,.52,.076,0,'triangle');
  if(foes.every(i=>!i.hp))winPost()
 }
}
// A fresh press releases a caught star. Holding Strike keeps doing ordinary combos.
let stars=[],ripples=[],slow=0,snowClock=0;
function starHint(){
 return small.matches?[silver,'接住了。再点一下剑，还给它！','Got it. Tap the sword to send it back!']:[silver,'星挂在剑上了。再按 J，还给它！','A star on the blade. Press J to send it back!']
}
function castStar(h){
 const foe=target();
 if(!foe||!foe.awake)return;
 h.star=false;h.release=attackBuffer=parry=0;
 h.dir=sgn(foe.x-h.x);h.combo=2;h.length=h.sword=h.cast=.38;h.drawn=4;
 h.hit.clear();h.window=0;
 const dx=foe.x-h.x,dy=foe.y-h.y,d=max(1,hypot(dx,dy)),speed=440;
 const color=top===4?'#ffbf60':top===5?'#a8cdff':'#69fff0';
 stars.push({x:h.x,y:h.y,vx:dx/d*speed,vy:dy/d*speed,range:max(210,d+65),age:0,back:false,color,hit:new Set()});
 if(top===5)slow=2.25;
 tone(630,1580,.22,.06);pop(h.x,h.y-35,color,12);
 say(knight,...(top===3?['去。……回来！','Go. Wait. Come back!']:top===4?['借过。','Coming through.']:top===5?['看。雪停在半空了。','Look. The snow’s hanging in the air.']:['还你。','Yours.']),1.35)
}
function flyStars(dt){
 for(const pulse of ripples)pulse.life-=dt;
 ripples=ripples.filter(p=>p.life>0);
 for(const s of stars){
  s.age+=dt;
  if(s.back){
   const dx=hero.x-s.x,dy=hero.y-s.y,d=hypot(dx,dy);
   if(d<18){s.done=true;ring(988);pop(s.x,s.y-35,s.color,6);continue}
   s.vx=dx/d*540;s.vy=dy/d*540
  }
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.range-=440*dt;
  for(const e of foes){
   if(s.spent||e.hp<=0||s.hit.has(e)||abs(s.x-e.x)>30+e.kind*7||abs(s.y-e.y)>33+e.kind*6)continue;
   s.hit.add(e);
   if(top===4){
    ring(523,784,1047);s.done=true;
    ripples.push({x:e.x,y:e.y-32,life:.36,size:138,color:s.color});
    for(const v of foes)if(v.hp>0&&hypot(v.x-e.x,v.y-e.y)<138){
     v.act='stun';v.timer=1.4;strike(v,5,true)
    }
    break
   }
   strike(e,top===3?4:6,true);
   ripples.push({x:e.x,y:e.y-32,life:.36,size:37,color:s.color})
  }
  if(!s.back&&s.range<=0){
   if(top===3){s.hit.clear();s.back=true;tone(1380,520,.32,.035)}
   else s.done=true
  }
 }
 stars=stars.filter(s=>!s.done&&s.age<2.6)
}
// The same contact distances as hurt() and weather(), with a short preview for touch.
function inReach(){
 const h=hero;
 if(mode!=='play'||h.dash||h.hurt||h.cast||lit===3)return false;
 const ahead=slow>0 ? .10 : .275;
 if(shots.some(b=>{
  if(b.back)return false;
  const time=clamp(((h.x-b.x)*b.u+(h.y-b.y)*b.v)/(188*188),0,ahead);
  return abs(b.x+b.u*time-h.x)<32&&abs(b.y+b.v*time-h.y)<22
 }))return true;
 return foes.some(e=>{
  if(!e.hp||e.hit||(e.act!=='wind'&&e.act!=='rush'))return false;
  if(!e.kind)return e.timer+max(0,hypot(h.x-e.x,h.y-e.y)-28)/188<ahead;
  const stag=e.kind===2,dx=(h.x-e.x)*e.dir;
  if(dx< -21||abs(h.y-e.y)>=(stag?35:29))return false;
  const eta=(e.act==='wind'?max(0,e.timer):0)+max(0,dx-(stag?92:57))/(stag?395:413);
  return eta<ahead
 })
}
function attack(){
 let h=hero,e=target();
 if(e&&abs(h.x-e.x)<140)h.dir=sgn(e.x-h.x);
 h.combo=h.window>0?(h.combo+1)%3:0;h.length=[.36,.34,.51][h.combo];h.sword=h.length;h.hit.clear();h.window=.87;attackBuffer=0;
 if(!h.drawn)tone(723,1610,.28,.04);h.drawn=4;
 tone(390+h.combo*60,70,.21,.058,0,'triangle');tone(860,188,.16,.019,.04,'sawtooth')
}
function movement(){
 let x=stickX+Number(held.has('right'))-Number(held.has('left')),y=stickY+Number(held.has('down'))-Number(held.has('up')),len=hypot(x,y);
 if(len>.08){aim=null;tracking=false;return [x/max(1,len),y/max(1,len)]}
 if(aim){
  if(tracking&&aim.hp<=0){aim=null;tracking=false;return [0,0]}
  x=aim.x-hero.x;y=aim.y-hero.y;
  if(tracking&&abs(x)<77&&abs(y)<24){attackBuffer=.2;aim=null;tracking=false;return [0,0]}
  if(tracking)x-=sgn(x)*min(58,abs(x));
  len=hypot(x,y);if(len<3){aim=null;tracking=false;return [0,0]}return [x/len,y/len]
 }
 return [0,0]
}

function ride(dt){
 const h=hero, [dx,dy]=movement(), ox=h.x,oy=h.y;
 for(let k of ['hurt','cd','dash','sword','drawn','window','shine','cast','release'])h[k]=max(0,h[k]-dt);
 if(h.star&&h.release>0&&!h.dash&&!dashBuffer)castStar(h);
 h.block=!h.cast&&(down('guard')||parry>0);
 if(h.block){h.drawn=4;h.sword=0}
 if(dashBuffer>0&&!h.cd){
   h.dash=.235;h.cd=mistTime;
   h.dx=abs(dx)+abs(dy)>.15?dx:h.dir;h.dy=dy;
   if(dx)h.dir=sgn(dx);h.sword=0;dashBuffer=0;tone(670,98,.31,.05,0,'triangle');pop(h.x,h.y-25,'#a0faff',26)
 }
 if(h.dash>0){
  h.x+=h.dx*dt*532;h.y+=h.dy*dt*418;
  if(!quiet.matches){ghosts.push({x:h.x,y:h.y,life:.26,dir:h.dir});pop(h.x,h.y-8,'#dbfffa',3,52,10)}
 }else{
  if(!h.sword&&abs(dx)>.1)h.dir=sgn(dx);
  if((down('cut')||attackBuffer>0)&&!h.sword&&!h.block)attack();
  const speed=h.block?80:h.sword?107:173;
  h.x+=dx*dt*speed;h.y+=dy*dt*speed*.84;
  if(h.sword){
   const f=1-h.sword/h.length;
   if(f>.14&&f<.32)h.x+=h.dir*dt*76;
   if(!h.cast&&f>.16&&f<.72)for(const e of foes){
    const x=(e.x-h.x)*h.dir;
    if(!e.hp||h.hit.has(e)||x< -17||x>98+8*e.kind||abs(e.y-h.y)>38+5*e.kind)continue;
    h.hit.add(e);strike(e,(h.combo===2?3:1)+(lit>0?1:0))
   }
  }
 }
 const limit=lit<3?posts[lit]+145:1820;
 h.x=clamp(h.x,46,limit);h.y=clamp(h.y,178,300);
 if(aim&&!tracking&&h.x===limit&&aim.x>=limit){aim=null;if(lit<3)say(silver,'这盏还没亮。得先打掉守卫。','Still dark. Take out the guards first.',2)}
 const d=hypot(h.x-ox,h.y-oy);h.speed=clamp(d/(dt*155),0,1);
 h.pace+=d;
 if(h.pace>20){
  h.pace=0;
  if(!h.dash){
   tracks.push({x:h.x-22*h.dir,y:h.y,life:5.8});
   if(!quiet.matches)pop(h.x-23*h.dir,h.y,'#e9f9ff',4,21);
   tone(103,48,.08,.024,0,'triangle')
  }
 }
 for(const f of snacks)if(!f.got&&abs(h.x-f.x)<33&&abs(h.y-f.y)<30){
  f.got=true;if(!chase)write('paid','yes');checkpoint();h.hp=min(hearts,h.hp+1);
  pop(f.x,f.y-10,'#ffd77d',20,48);ring(786,1180);hud();
  if(chase)say(silver,...[['自己吃。说好我收沙丁鱼。','Eat it. You promised me sardines.'],['它怎么知道哪条路是近道？','How does it know the shortcut?'],['这条给白猫。它还没吃早饭。','Save that one for White Cat.']][snacks.filter(v=>v.got).length-1],2.5);
  else say(silver,...[['收了。尾巴可以借你当围巾。','Paid. You can borrow my tail as a scarf.'],['第二条。算往返。','Two fish. That covers the way back.'],['第三条我给白猫留着。你别说。','The third is for White. Keep it quiet.']][snacks.filter(v=>v.got).length-1],2.5)
 }
 if(lit===3&&h.x>1771&&tram<0){
  tram=0;h.dir=-1;h.speed=0;h.sword=h.dash=0;h.block=false;clearInput();
  say(silver,'嘘。听见没？', 'Shh. Hear that?',5);
  ring(392,494,587);tone(415,391,1.52,.046,.44,'triangle');tone(524,496,1.48,.039,.48,'triangle')
 }
}
// One tin per lamp. A missed return lands in the snow for another serve.
function resetTin(){
 tin=chase&&lit<3&&!(volleys&(1<<lit))?
  {lamp:lit,phase:'ready',x:posts[lit]-140,y:246,age:0,height:0,first:true}:null
}
function canBat(){
 if(!tin||tin.lamp!==lit||hero.dash||hero.cast||hero.block)return false;
 return tin.phase==='ready' ? (fare===1||!tin.first)&&abs(hero.x-tin.x)<100&&foes.some(f=>f.hp&&f.awake)
  :tin.phase==='back'&&tin.age>=.34;
}
function batTin(automatic=false){
 const e=target();
 if(!e||!e.awake||(!automatic&&!canBat()))return false;
 const volley=tin.phase==='back';
 if(!automatic){
  hero.dir=sgn(e.x-hero.x)||hero.dir;
  // This swing hits the tin only, even at point-blank range.
  hero.drawn=4;hero.hit=new Set(foes);hero.combo=1;hero.sword=hero.length=.34;
  hero.release=attackBuffer=0
 }
 Object.assign(tin,{phase:volley?'smash':'flight',age:0,fromX:tin.x,fromY:tin.y,fromH:tin.height});
 pop(tin.x,tin.y-tin.height-12,volley?'#6affec':'#ffe19c',10);
 tone(automatic?440:760,volley?1580:1100,.12,.05);return true
}
function chaseTin(dt){
 const b=tin;
 if(!b)return;
 if(b.lamp!==lit){tin=null;return}
 b.age+=dt;
 if(b.phase==='ready'){
  if(fare===2&&b.first&&foes.some(e=>e.hp&&e.awake))batTin(true);
  return
 }
 const e=target();if(!e)return;
 const returning=b.phase==='back';
 const u=min(1,b.age/(returning?.71:b.phase==='smash'?.28:.44));
 const endX=returning?hero.x+clamp(e.x-hero.x,-60,60):e.x;
 b.x=b.fromX+(endX-b.fromX)*u;
 b.y=b.fromY+((returning?hero.y:e.y)-b.fromY)*u;
 b.height=b.fromH*(1-u)+(returning?29:22+e.kind*7)*u+4*u*(1-u)*(quiet.matches?5:34);
 if(returning){
  if(b.age>=.34&&!b.cued){
   b.cued=true;ring(880);
   say(silver,small.matches?'现在，点剑！':'现在，按 J！',small.matches?'Now! Tap the sword!':'Now! Press J!',1.1)
  }
  if(b.age>(quiet.matches?1.88:1.35)){
   b.x=clamp(endX,55,posts[lit]+125);b.phase='ready';b.height=0;b.age=0;
   say(silver,'它还没开。再挥一剑。','Still sealed. Give it another whack.',2)
  }
  return
 }
 if(u<1)return;
 const smash=b.phase==='smash';
 pop(b.x,b.y-b.height-12,smash?'#71ffed':'#ffdf80',15);ring(554,831);
 if(smash){
  volleys|=1<<lit;tin=null;hero.star=true;hero.release=0;checkpoint();hud();
  say(silver,'它给你捎了颗星。再挥剑！','It brought you a star. Swing again!',2.1);
 }else{
  Object.assign(b,{phase:'back',age:0,cued:false,fromX:b.x,fromY:b.y,fromH:b.height});
  if(!b.first)return;
  b.first=false
 }
 e.act='stun';e.timer=smash?1.15:.72;
 strike(e,smash?2:1)
}
function charge(e,spell){
 const h=hero;
 e.act=spell?'storm':'wind';e.timer=e.wind=[.78,.61,.86][e.kind];e.dir=sgn(h.x-e.x);e.line=h.y;
 e.aimX=h.x;e.aimY=h.y;e.hit=false;e.beat++;
 tone(185,465,.32,.04,0,'triangle');
 if(spell){
  for(let i=-1;i<=1;i++)
   shards.push({x:h.x+i*84,y:h.y+sin(i*2)*17,delay:e.timer+abs(i)*.19,fall:0});
  say(silver,'往旁边跑！小心落冰。','Off the marks! Watch the ice.',1.3)
 }
}
function enemy(e,dt){
 e.hurt=max(0,e.hurt-dt);
 if(!e.hp){e.dead=min(1,e.dead+dt*1.55);return}
 const h=hero,dx=h.x-e.x,dy=h.y-e.y,k=e.kind;
 e.v=0;e.timer-=dt;e.delay-=dt;
 if(!e.awake){
  if(h.x<posts[lit]-210)return;
  e.awake=true;e.delay=k===0&&lit===1?.85:.34;
  say(...hints(),3.5)
 }
 if(e.act==='approach'){
  e.dir=sgn(dx);
  const dist=[184,132,157][k],vx=[63,98,78][k];
  if(abs(dx)>dist){e.x+=e.dir*vx*dt;e.v=1}
  if(abs(dy)>3){e.y+=sgn(dy)*dt*(k===1?71:54);e.v=.75}
  if(abs(dx)<dist+23&&(abs(dy)<18||k===0)&&e.delay<=0)charge(e,k===2&&(e.beat%2===1));
 }else if(e.act==='storm'){
  if(e.timer<=0){e.act='stun';e.timer=.53}
 }else if(e.act==='wind'){
  if(e.timer<=0){
    if(k===0){
     const angle=Math.atan2(e.aimY-e.y,e.aimX-e.x);
     shots.push({x:e.x,y:e.y,u:cos(angle)*188,v:sin(angle)*188,life:2,back:false});
     tone(930,135,.28,.03,0,'sawtooth');e.act='rest';e.timer=.94
    }else{
     e.act='rush';e.timer=k===1?.43:.5;e.v=1;
     tone(127,48,.37,.057,0,'triangle')
    }
  }
 }else if(e.act==='rush'){
  e.x+=e.dir*dt*(k===2?395:413);e.v=1;
  if(!quiet.matches)pop(e.x-e.dir*28,e.y-1,'#d3f7ff',1,29);
  if(!e.hit&&abs(h.x-e.x-e.dir*(k===2?33:18))<(k===2?59:39)&&abs(dy)<(k===2?35:29)){
    e.hit=true;hurt(e);if(!e.hp)return
  }
  if(e.timer<=0){e.act='rest';e.timer=k===1?.58:.81}
 }else if(e.timer<=0){e.act='approach';e.delay=.3}
 e.x=clamp(e.x,52,posts[lit]+121);e.y=clamp(e.y,182,294)
}
function weather(dt){
 const h=hero;
 for(const b of shots){
  b.life-=dt;b.x+=b.u*dt;b.y+=b.v*dt;
  if(b.back){
   const enemy=target();
   if(!enemy){b.life=0;continue}
   const d=hypot(enemy.x-b.x,enemy.y-b.y);
   if(d<26){b.life=0;strike(enemy,b.damage);continue}
   b.u=(enemy.x-b.x)*336/d;b.v=(enemy.y-b.y)*336/d
  }else if(abs(b.x-h.x)<32&&abs(b.y-h.y)<22){
   if(h.dash){b.life=0;continue}
   const cut=h.sword>h.length*.23&&h.sword<h.length*.85;
   const result=cut?'cut':hurt(b);
   if(cut||result==='guard'){
    b.damage=cut||h.star?3:1;
    b.back=true;b.life=1.6;b.u*=-1;b.v*=-1;ring(1150);pop(b.x,b.y-35,'#a3fff0',12)
   }else b.life=0
  }
 }
 shots=shots.filter(b=>b.life>0);
 for(const a of shards){
  a.delay-=dt;
  if(a.delay<=0){
   if(!a.fall){
    pop(a.x,a.y,'#def6ff',19,86);tone(289,58,.2,.045,0,'triangle');
    if(hypot(a.x-h.x,(a.y-h.y)*1.36)<41)hurt(a,false)
   }
   a.fall+=dt
  }
 }
 shards=shards.filter(a=>a.fall<.35)
}
function tick(dt){
 if(stop>0){stop-=dt;return}
 clock+=dt;shake=max(0,shake-dt);postFlash=max(0,postFlash-dt);
 if(launch>0){
  launch-=dt;
  if(launch<=0){foes=lit===1?[spawn(1,953,253),spawn(0,1050,206)]:lit===2?[spawn(2,1564,239)]:[];resetTin()}
 }
 if(tram>=0){
  tram+=dt;
  if(tram>(quiet.matches?.9:3.48)){cover('won');checkpoint();ring(784,1175)}
 }else ride(dt);
 if(mode!=='play')return;
 if(chase&&tram<0)chaseTin(dt);
 flyStars(dt);
 slow=max(0,slow-dt);snowClock+=slow>0 ? dt*.12 : dt;
 // Stretch the telegraph until the player commits. The rider keeps full control.
 const focus=!hero.block&&inReach();
 const enemyDt=dt*(slow>0 ? .36 : 1)*(focus ? .58 : 1);
 for(const e of foes){enemy(e,enemyDt);if(mode!=='play')return}
 weather(enemyDt);
 for(const list of [ghosts,tracks,motes])for(let k=list.length-1;k>=0;k--){
  const v=list[k];v.life-=dt;if(v.life<=0){list.splice(k,1);continue}
  if(v.gravity!==undefined){v.x+=v.u*dt;v.y+=v.v*dt;v.v+=v.gravity*dt}
 }
 attackBuffer=max(0,attackBuffer-dt);parry=max(0,parry-dt);dashBuffer=max(0,dashBuffer-dt);
 if(dialog.until<clock)say(...hints(),3);
 const wanted=clamp(hero.x-238,0,1296);
 cam+=(wanted-cam)*(1-Math.exp(-dt*10));
}

const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(r(x),r(y),r(w),r(h))};
function bar(x,y,X,Y,c,w=1){
 ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(r(x)+.5,r(y)+.5);ctx.lineTo(r(X)+.5,r(Y)+.5);ctx.stroke()
}
function oval(x,y,w,h,c,outline=0){
 ctx.beginPath();ctx.ellipse(r(x),r(y),w,h,0,0,PI*2);
 if(outline){ctx.lineWidth=outline;ctx.strokeStyle=c;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}
}
function glow(x,y,w,c){
 const g=ctx.createRadialGradient(x,y,0,x,y,w);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');
 box(x-w,y-w,2*w,2*w,g)
}
function gleam(x,y,w,c){
 box(x-w,y,w*2+1,1,c);box(x,y-w,1,2*w+1,c);box(x-1,y-1,3,3,'#ffffff')
}
function lantern(x,i,t){
 const on=i<lit,c=on?'#66ffe5':'#6f94a9',gold='#e29955',ink='#1b2234';
 oval(x,178,18,3,'#1828476e');
 for(const [y,w,h] of [[168,10,10],[165,7,5],[143,4,25],[139,9,5],[123,8,16],[120,11,4],[117,7,4],[111,2,7]]){
  box(x-w,y,w*2,h,ink);box(x-w+1,y+1,2,h-1,'#92634a');box(x+w-3,y+1,2,h-1,'#4d5466')
 }
 box(x-5,124,10,14,on?'#4fb9bc':'#243955');box(x-1,145,2,20,c);
 for(const y of [142,165,171])box(x-5,y,10,1,gold);
 box(x-11,119,22,2,'#e0f6ff');box(x-7,117,13,2,'#f4fbff');
 bar(x-7,148,x-7,159,'#fa6349',2);box(x-9,149,5,3,'#d93f36');
 if(on){
  glow(x,131,29+sin(3*t)*2,'#4effdfbd');gleam(x,131,6,'#fffdd6');
  if(postFlash&&i===lit-1)oval(x,131,6+(1.2-postFlash)*31,6+(1.2-postFlash)*31,'#fff9c890',1)
 }else if(i===lit){
  for(let j=0;j<2;j++){let y=95+4*j+sin(t*3)*2;bar(x-4,y,x,y+3,'#ffdb87',2);bar(x,y+3,x+4,y,'#ffdb87',2)}
 }
}
function pickup(f,t){
 const x=f.x,y=f.y-12+sin(t*3.5)*3;
 oval(x,f.y,11,3,'#172f4c77');glow(x,y,16,'#fff7a066');
 oval(x,y,9,5,'#613731');oval(x,y,8,4,'#ef9444');box(x-4,y-3,8,2,'#ffed91');
 for(let j=0;j<5;j++)box(x+7+j,y-j,1,2*j+1,'#c67338');box(x-5,y-1,2,2,'#402331');gleam(x+8,y-8,2,'#fffda9')
}
function paintTin(t){
 const b=tin;
 if(!b||b.lamp!==lit)return;
 const x=r(b.x),y=r(b.y-b.height-13),gold=canBat(),air=b.phase!=='ready';
 const rim=gold?'#ffda77':b.phase==='smash'?'#74fff5':'#a4dae4';
 oval(x,b.y,15,4,'#10253c69');
 if(gold||air)glow(x,y,26,rim+'b0');
 if(air&&!quiet.matches)for(let i=1;i<=3;i++){
  let dx=sgn(b.x-b.fromX)||1;
  bar(x-dx*13,y-10+5*i,x-dx*(19+(i%2?0:10)),y-10+5*i,rim,2)
 }
 ctx.save();ctx.translate(x,y);
 if(air&&!quiet.matches)ctx.rotate(r(b.age*12)*PI/6);
 // Double crimp, torn red label and a gilt sardine.
 const edge='#171933',paper='#fff1b7';
 box(-12,-10,24,20,edge);box(-14,-8,28,16,edge);
 box(-11,-8,22,16,'#ad3b34');box(-10,-5,18,10,'#ee5a3e');box(-9,-5,2,10,'#ff9870');
 for(const dy of [-8,5]){box(-12,dy,24,3,'#527895');box(-11,dy,21,2,rim);box(-9,dy,7,1,'#fff8dd')}
 box(-5,-2,9,5,paper);box(-3,-3,5,7,paper);box(4,-1,2,3,paper);box(6,-3,2,7,paper);box(-4,-1,2,2,edge);
 box(-3,-13,8,5,edge);box(-2,-12,6,3,rim);box(-1,-11,4,1,edge);
 ctx.restore();
 if(gold||b.phase==='ready'){
  let v=quiet.matches?0:r(1.5*sin(t*7));
  for(const k of [-1,1])bar(x+k*5,y-24+v,x,y-19+v,edge,4);
  for(const k of [-1,1])bar(x+k*5,y-25+v,x,y-20+v,gold?'#ffdc73':'#fff4d0',2);
  if(gold)gleam(x+11,y-9,5,paper)
 }
}
function warning(e){
 const v=1-e.timer/e.wind;
 if(e.kind===0){
  bar(e.x,e.y-32,e.aimX,e.aimY-32,'#ad254e95');
  for(let j=0;j<5;j++){const q=(j+v)/5;box(e.x+(e.aimX-e.x)*q,e.y+(e.aimY-e.y)*q-33,3,2,'#ffe3ac')}
 }else if(e.act==='wind'){
  const x=e.x+(e.dir===1?0:-225),y=e.y,w=e.kind===2?34:27;
  box(x,y-w,225,2*w,'#c625462c');
  for(const s of [-1,1])box(x,y+s*w,225,1,'#f25747');
  for(let i=0;i<7;i++){
   let a=e.x+e.dir*(i+v)*30;
   for(const s of [-1,1])bar(a,y+s*4,a+4*e.dir,y,'#fe735b',2)
  }
 }
}
function enemyPaint(e,t){
 if(e.dead>=1)return;
 const wind=e.act==='wind'||e.act==='storm'?clamp(1-e.timer/e.wind,0,1):-1;
 drawWarden(ctx,e.x,e.y,e.dir,t,e.kind,{wind,rush:e.act==='rush',hurt:e.hurt/.15,stun:e.act==='stun',move:e.v,dead:e.dead});
 if(e.hp&&e.awake){
  const x=e.x,y=e.y-[58,63,119][e.kind],w=e.kind===2?66:38;
  box(x-w/2-2,y-1,w+4,6,'#132036');box(x-w/2,y,w,3,'#472837');
  box(x-w/2,y,w*e.hp/e.max,3,wind>=0?'#ff664f':'#ffba65');
  if(wind>=0){glow(x,y-10,11,'#ff714dab');box(x-1,y-15,3,7,'#fff4bc');box(x-1,y-7,3,2,'#fff4bc')}
 }
}
function riderPaint(h,t){
 const flash=h.hurt>0&&h.hurt>.65&&sin(31*t)<0&&!quiet.matches;
 ctx.save();ctx.globalAlpha=flash?.55:1;
 drawRider(ctx,h.x,h.y,h.dir,t,{speed:h.speed,slash:h.sword?1-h.sword/h.length:-1,combo:h.combo,block:h.block,drawn:h.drawn>0,power:lit,dash:h.dash/.235,hurt:clamp((h.hurt-.96)/.25,0,1)});
 ctx.restore();
 if(h.block){
  const x=h.x+h.dir*36,y=h.y-36;
  const a=h.dir===1?0:PI;
  for(let j=0;j<2;j++){
   ctx.beginPath();ctx.arc(x-12*h.dir,y,28+j*3,a-1.08,a+1.08);ctx.lineWidth=j?1:2;
   ctx.strokeStyle=parry>0?'#fff3ac':j?'#66f0ffbb':'#edffff';ctx.stroke()
  }
  glow(x+15*h.dir,y,19,'#59f9ff8d')
 }
 if(h.shine>0)gleam(h.x+32*h.dir,h.y-37,r(h.shine*20),'#ffd575')
}
// A little tram only the sword can coax across the broken orbital rail.
function nightTrain(){
 const t=quiet.matches?1.52:tram;
 const rail=a=>[376+340*sin(a)-r(cam*.1),355-324*cos(a)];
 for(let i=0;i<440;i+=2){
  const a=i/326-.64;
  const [x,y]=rail(a);
  if(i/440>t*1.55)break;
  box(x,y,2,1,'#ffe69e');box(x,y+4,2,1,'#7cfcf9');
  if(!(i%34))gleam(x,y,1,'#ffd397')
 }
 for(let j=0;j<5;j++){
  const a=-.81+t*.537-j*.084;
  if(a<-.83||a>.89)continue;
  const [x,y]=rail(a);
  ctx.save();ctx.translate(x,y);ctx.rotate(a);
  glow(0,-4,24,'#ffde84a0');box(-13,-11,26,11,'#112035');box(-12,-10,24,8,'#984d39');
  box(-11,-12,20,2,'#fff1c6');box(-12,-3,24,1,'#ffd37e');
  for(let w=-10;w<10;w+=5)box(w,-9,4,4,'#fff8a8');
  for(let w of [-9,7])box(w,-1,4,2,'#182435');
  if(j===1&&chase){
   // Window seat. The new party leader is just tall enough to see out.
   box(-8,-13,15,11,'#10172c');box(-7,-12,13,9,'#d44031');
   for(const y of [-12,-5])box(-7,y,13,2,'#bcdfec');
   box(-3,-15,5,2,'#eaf6eb');box(-2,-14,3,1,'#152c48');
   box(-4,-9,6,3,'#fff5b0');box(2,-8,1,1,'#fff5b0');box(3,-9,1,3,'#fff5b0');box(-3,-8,1,1,'#312241');
   if(volleys===7)gleam(6,-16,3,'#ffdf76')
  }
  if(!j&&(punches===7||volleys===7)){
   // White leans out of the cab, one paw over the rail.
   box(-2,-21,14,12,'#161932');box(-1,-22,4,4,'#161932');box(8,-22,4,4,'#161932');
   for(const ear of [-1,8]){box(ear,-21,3,5,'#fff9e4');box(ear+1,-20,1,2,'#f5928b')}
   box(-1,-18,12,8,'#fff9e4');box(0,-19,9,2,'#fff9e4');
   box(2,-16,2,3,'#20839f');box(8,-16,2,3,'#397958');box(5,-14,2,1,'#da7168');
   box(0,-11,10,2,'#d54448');box(-5,-12,6,2,'#c03140');box(5,-10,2,2,'#ffda6b');
   box(10,-11,4,4,'#161932');box(11,-11,3,3,'#fff9e4')
  }
  if(!j){glow(14,-5,23,'#fff7bdba');gleam(13,-5,4,'#fffddb')}
  if(j===4)box(-16,-6,3,2,'#ff7657');
  ctx.restore()
 }
}
function heart(x,y,full){
 const c=full?'#fc6c62':'#435266';
 for(const [i,row] of ['01100110','11111111','11111111','01111110','00111100','00011000'].entries())
 for(let j=0;j<8;j++)if(row[j]==='1')box(x+j*2,y+i*2,2,2,full&&i>3?'#c14450':c);
 if(full)box(x+2,y+2,4,2,'#ffdfad')
}
function paintStarlight(h,t){
 const now=inReach();
 if($('guard').classList.contains('now')!==now){
  $('guard').classList.toggle('now',now);
  if(now)tone(740,990,.13,.045);
 }
 if($('cut').classList.contains('primed')!==h.star)$('cut').classList.toggle('primed',h.star);
 if(now){
  const x=h.x,y=h.y-94;
  glow(x,y,16,'#ffb73e8a');
  for(let j=-1;j<=1;j+=2)for(let k=0;k<2;k++){
   bar(x+j*9,y-6+k,x,y-2+k,'#ffe59a',2);
   bar(x+j*9,y-6+k,x+j*7,y+4+k,'#ffe59a',2);
   bar(x+j*7,y+4+k,x,y+10+k,'#ffe59a',2)
  }
 }
 if(h.star){
  const x=h.x+36*h.dir,y=h.y-61+(quiet.matches?0:sin(t*5)*3);
  glow(x,y,20,'#52ffe59e');gleam(x,y,10,'#79fff4');gleam(x,y,6,'#fffac7');
  for(const d of [-1,1])for(const j of [-1,1])bar(x+d*2,y+j*2,x+d*4,y+j*4,'#ffdd83',2)
 }
 for(const s of stars){
  const x=s.x,y=s.y-32,a=Math.atan2(s.vy,s.vx),c=cos(a),v=sin(a);
  glow(x,y,26,s.color+'a0');
  for(let j=-1;j<=1;j++){
   const tail=quiet.matches?7:42-9*abs(j);
   bar(x-j*v*6,y+j*c*6,x-c*tail-j*v*6,y-v*tail+j*c*6,s.color,j?1:3)
  }
  for(let j=-13;j<=13;j++){
   const k=j*j*.095;
   box(x-v*j-c*k,y+c*j-v*k,3,3,s.color);
  }
  gleam(x,y,8,'#fffbd6')
 }
 for(const p of ripples){
  const a=1-p.life/.36,radius=p.size*(1-(1-a)**2);
  ctx.globalAlpha=1-a;
  oval(p.x,p.y,radius,radius*.68,p.color,2);
  oval(p.x,p.y,radius*.84,radius*.57,'#fff6c7',1)
 }
 ctx.globalAlpha=1;
}
function paint(){
 const t=clock,h=hero,moving=!quiet.matches;
 ctx.save();
 if(shake>0&&moving)ctx.translate(r(sin(t*135)*shake*14),r(cos(t*192)*shake*11));
 paintPass(ctx,cam,t,lit,!moving);
 ctx.translate(-r(cam),0);
 for(const tr of tracks){
  ctx.globalAlpha=min(1,tr.life*.5);
  for(const k of [-1,1]){
   const x=tr.x+k*5,y=tr.y+k*4;
   oval(x,y,3,2,'#28457564');for(let j=-1;j<=1;j++)box(x+j*2,y-3,1,1,'#315486ab')
  }
 }
 ctx.globalAlpha=1;posts.forEach((x,i)=>{if(abs(x-cam-288)<318)lantern(x,i,t)});
 for(const f of snacks)if(!f.got&&abs(f.x-cam-288)<328)pickup(f,t);
 if(aim&&!tracking){oval(aim.x,aim.y,11+sin(t*6),4,'#f4fffc',1.5);gleam(aim.x,aim.y-3,2,'#e1ffff')}
 for(const e of foes)if(e.hp){
  if(['wind','storm'].includes(e.act))warning(e);
  oval(e.x,e.y,[18,28,40][e.kind],5,'#0c24495f')
 }
 for(const a of shards){
  if(a.delay>0){
   oval(a.x,a.y,41,29,'#bc204744');oval(a.x,a.y,41,29,'#d54946',2);
   oval(a.x,a.y,41*min(a.delay,1),29*min(a.delay,1),'#ffdda6',1.6);
   if(a.delay<.34){let y=a.y-640*a.delay;glow(a.x,y,16,'#b8fcffb0');bar(a.x,y-31,a.x,y,'#287cbc',9);bar(a.x-1,y-34,a.x-1,y,'#e3ffff',5)}
  }else{oval(a.x,a.y,41+a.fall*16,28,'#d4ffff',2)}
 }
 oval(h.x,h.y,37,7,'#1028516b');
 for(const g of ghosts){
  ctx.globalAlpha=g.life*1.5;oval(g.x,g.y-26,39,24,'#b0f6ff');box(g.x+g.dir*22,g.y-34,5,2,'#143549')
 }
 ctx.globalAlpha=1;
 for(const e of foes)if(e.y<h.y)enemyPaint(e,t);
 riderPaint(h,t);for(const e of foes)if(e.y>=h.y)enemyPaint(e,t);
 for(const b of shots){
  const x=b.x,y=b.y-32;bar(x,y,x-b.u*.088,y-b.v*.088,b.back?'#47e6ef':'#f47138',3);
  glow(x,y,17,b.back?'#4effffc9':'#ff5b25d8');oval(x,y,6,6,b.back?'#67fbef':'#ffa644');gleam(x,y,4,'#ffedad')
 }
 paintStarlight(h,t);
 if(chase)paintTin(t);
 for(const p of motes){ctx.globalAlpha=min(1,p.life*6);box(p.x,p.y,2,2,p.c)}
 ctx.globalAlpha=1;
 if(lit===3){
  for(let i=0;i<23;i++){const x=1780+(i*39)%52,y=192-(i*31+t*17)%90;box(x,y,1,3,'#b5fff9')}
  gleam(1806,142,9+sin(t*3)*2,'#9bfff5')
 }
 ctx.restore();
 if(slow>0){
  box(0,0,576,324,'#7fafff15');box(0,322,576*slow/2.25,2,'#c5ecff')
 }
 if(moving)for(let i=0;i<99;i++){
  const n=i%3+1,x=((i*113+snowClock*(5+n)+7*sin(snowClock+i)-cam*n*.31)%580+580)%580,y=(i*167+snowClock*(7+n*7))%327;
  box(x,y,n===3?2:1,n===3?2:1,['','#def6ff99','#cce9ffa1','#ffffffb8'][n])
 }
 if(tram>=0)nightTrain();
 box(9,9,hearts*19+13,26,'#081927ce');box(10,9,hearts*19+11,1,'#998763');
 for(let j=0;j<hearts;j++)heart(17+j*19,16,j<h.hp);
 if(lit<3&&posts[lit]>cam+570){
   for(let j=0;j<2;j++)for(const d of [-1,1])bar(545+j*7,153+d*5,550+j*7,153,'#fff1ad',2)
 }
 $('mist').querySelector('i').style.transform='scaleX('+(1-h.cd/mistTime)+')';
 const bat=canBat();
 if($('cut').classList.contains('bat')!==bat)$('cut').classList.toggle('bat',bat);
 const caption=$('cut').querySelector('span'),label=bat?(tin.phase==='ready'?L('发球','Serve'):L('回击','Bat')):h.star?L('还星','Cast'):h.drawn?L('挥剑','Slash'):L('拔剑','Strike');
 if(caption.textContent!==label)caption.textContent=label;
}

function press(k){
 if(k==='cut'){
  if(canBat()&&batTin())return;
  if(hero.star)hero.release=.32;
  attackBuffer=.21;
 }
 if(k==='guard')parry=.34;
 if(k==='mist')dashBuffer=.14
}
const keys={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'up',w:'up',arrowdown:'down',s:'down',j:'cut',' ':'cut',k:'guard',shift:'mist',l:'mist'};
function pause(){
 if(mode==='play')cover('pause');else if(mode==='pause')cover('play')
}
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 const code=e.key.toLowerCase();
 if(code==='escape'||code==='p'){e.preventDefault();if(!e.repeat)pause();return}
 if(mode!=='play')return;
 const k=keys[code];if(tram>=0||!k||code===' '&&e.target.closest('button,a'))return;
 e.preventDefault();if(e.repeat)return;
 held.add(k);press(k);if($(k))$(k).classList.add('held')
});
window.addEventListener('keyup',e=>{
 const k=keys[e.key.toLowerCase()];if(!k)return;
 held.delete(k);if($(k)&&!down(k))$(k).classList.remove('held')
});
window.addEventListener('blur',()=>{clearInput();if(mode==='play'&&foes.some(e=>e.hp&&e.awake))pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});
function pointer(el,begin,move,end){
 el.addEventListener('contextmenu',e=>e.preventDefault());
 el.addEventListener('pointerdown',e=>{
  if(tram>=0||mode!=='play'||e.button!==0)return;
  e.preventDefault();el.setPointerCapture(e.pointerId);begin(e)
 });
 if(move)el.addEventListener('pointermove',move);
 for(const ev of ['lostpointercapture','pointercancel','pointerup'])el.addEventListener(ev,end)
}
for(const key of ['cut','guard','mist']){
 const b=$(key);
 pointer(b,e=>{touches.set(e.pointerId,key);press(key);b.classList.add('held')},null,e=>{
  touches.delete(e.pointerId);if(!down(key))b.classList.remove('held')
 });
 b.addEventListener('click',e=>{if(e.detail===0&&mode==='play')press(key)})
}
function drag(e){
 if(e.pointerId!==stick)return;
 const b=$('stick').getBoundingClientRect(),d=b.width*.33,dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;
 const m=max(d,hypot(dx,dy));stickX=dx/m;stickY=dy/m;
 $('stick').querySelector('i').style.transform='translate('+r(stickX*d)+'px,'+r(stickY*d)+'px)'
}
pointer($('stick'),e=>{stick=e.pointerId;drag(e)},drag,e=>{
 if(e.pointerId===stick){stick=null;stickX=stickY=0;$('stick').querySelector('i').style.transform=''}
});
function steer(e){
 if(e.pointerId!==pointId)return;
 const b=screen.getBoundingClientRect(),x=(e.clientX-b.left)*576/b.width+cam,y=(e.clientY-b.top)*324/b.height;
 if(canBat()&&hypot(x-tin.x,y-tin.y+tin.height+13)<34&&batTin()){
  pointId=null;aim=null;tracking=false;return
 }
 const pick=foes.find(f=>f.hp&&abs(f.x-x)<[35,46,58][f.kind]&&y>f.y-[66,77,115][f.kind]&&y<f.y+17);
 tracking=!!pick;aim=pick||{x:clamp(x,46,1820),y:clamp(y,178,300)}
}
pointer(screen,e=>{screen.focus({preventScroll:true});pointId=e.pointerId;steer(e)},steer,e=>{if(e.pointerId===pointId)pointId=-1});
$('go').onclick=()=>{if(mode==='pause')pause();else start(mode==='lost')};
$('pause').onclick=pause;
$('lang').onclick=()=>{zh=!zh;write('lang',zh?'zh':'en');labels()};
$('sound').onclick=()=>{
 if(sound)sound=false;
 else try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();sound=true;ring(392,587,784)}catch{say(knight,'这里听不到铃声。','Sound unavailable.')}
 labels()
};
small.addEventListener('change',labels);
let debt=0;
function frame(now){
 debt+=min(.08,(now-last)*.001);last=now;
 while(debt>=1/120){if(mode==='play')tick(1/120);debt-=1/120}
 paint();requestAnimationFrame(frame)
}
const saved=savedRide();
start(false,(chase||isCup(ticket))&&saved?.finished?null:saved);labels();paint();requestAnimationFrame(frame);
let departure;
const signature=()=>[read(rideKey),read('flask.v1')].join('|');
window.addEventListener('pagehide',()=>{departure=signature()});
window.addEventListener('pageshow',e=>{
  if(e.persisted&&signature()!==departure){equip(read('flask.v1'));start(false,savedRide());labels()}
});
})();
