// Snowbell • the calendar uses actual UTC dates; the sword never paints a day.
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const levels=['#192d41','#1a5863','#159688','#59cc79','#c9f562'];
const glints=['#284356','#348390','#49c7ba','#a8ed97','#fcffad'];
const fmt=n=>Math.round(n*100)/100;
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const line=(d,s,w=1)=>`<path d="${d}" stroke="${s}" stroke-width="${w}" fill="none"/>`;
const label=(x,y,s,c='#eed5a6',size=13,anchor='start')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const use=(name,x,y)=>`<use xlink:href="#${name}" x="${x}" y="${y}"/>`;
const coat=`<defs>
<linearGradient id="walnut" x2="0%" y2="100%"><stop stop-color="#8b4e36"/><stop offset=".19" stop-color="#4b2531"/><stop offset=".5" stop-color="#281925"/><stop offset=".85" stop-color="#613634"/><stop offset="1" stop-color="#271521"/></linearGradient>
<linearGradient id="blue" x2="0%" y2="100%"><stop stop-color="#080f25"/><stop offset="1" stop-color="#346579"/></linearGradient>
<linearGradient id="steel" x2="0%" y2="100%"><stop stop-color="#cffffd"/><stop offset=".2" stop-color="#526b89"/><stop offset=".5" stop-color="#151934"/><stop offset=".72" stop-color="#23324f"/><stop offset="1" stop-color="#729aaa"/></linearGradient>
<linearGradient id="brass" x2="0%" y2="100%"><stop stop-color="#fff6bb"/><stop offset=".22" stop-color="#feb955"/><stop offset=".51" stop-color="#965733"/><stop offset=".72" stop-color="#ce7a30"/><stop offset="1" stop-color="#65242a"/></linearGradient>
<radialGradient id="ice"><stop stop-color="#b3fffd" stop-opacity=".94"/><stop offset=".36" stop-color="#24e6ff" stop-opacity=".4"/><stop offset="1" stop-color="#0ab7ff" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp"><stop stop-color="#fff9ab"/><stop offset=".25" stop-color="#ffb947" stop-opacity=".45"/><stop offset="1" stop-color="#fa792b" stop-opacity="0"/></radialGradient>
<clipPath id="window"><rect x="17" y="35" width="1052" height="155"/></clipPath>
<g id="screw"><circle r="5" fill="#180f1d"/><circle r="3.7" fill="url(#brass)"/><path d="M-2 2L2 -2" stroke="#3b1722" stroke-width="1.7"/></g>
<g id="fir"><path fill="#08172a" d="M0 -21L-5 -11H-3L-8 -4H-5L-11 1H11L5 -5H8L3 -11H5Z"/><path fill="#7cb5c7" d="M0 -22L-5 -12L0 -16L3 -14ZM-3 -11L-8 -5L-1 -10ZM4 -6L9 -1L2 -5Z"/></g>
<g id="star"><path fill="#e6fffe" d="M0 -6L1 -1L5 0L1 1L0 6L-1 1L-5 0L-1 -1Z"/></g>
<g id="wheel">
<circle r="13" fill="#171323" stroke="#0c0818" stroke-width="3"/><circle r="12.3" stroke="url(#brass)" stroke-width="2.5" fill="#222034"/>
${repeat(12,i=>`<path transform="rotate(${i*30})" d="M-1.5 -12h3v3h-3Z" fill="${i%3?'#c58236':'#ffdf80'}"/>`)}
<circle r="8.3" fill="#61372b" stroke="#ec9637" stroke-width="1.3"/><circle r="6.4" fill="#117e99" stroke="#160f25" stroke-width="2"/><circle r="18" fill="url(#ice)"/>${use('star',0,0)}</g>
<g id="saber" stroke-linejoin="round">
<!-- Blade points to local origin. Patched ferrules, enamel gauge, copper lead. -->
<g transform="scale(.54)">
<path d="M-146 -11H-117L-112 -8H-24L0 0L-19 9H-124L-130 12H-146Z" fill="url(#steel)" stroke="#050c20" stroke-width="4"/>
<path d="M-121 -10H-117L-111 -7H-23L0 0L-28 -4H-113ZM-3 1L-20 8H-118L-127 11H-143L-126 8L-114 5H-22Z" fill="#bce8f1"/>
<path d="M-145 0H-106L-101 -2H-84L-79 0H-4" stroke="#21ddff" stroke-width="4" fill="none"/>
<path d="M-144 -1H-106L-101 -3H-84L-79 -1H-4" stroke="#e1ffff" stroke-width="1.4" fill="none"/>
<path d="M-116 6L-112 3H-78L-72 6M-79 -6H-64M-49 -6H-36" fill="none" stroke="#172236" stroke-width="2"/>
<path d="M-118 7L-110 14H-94L-87 7" stroke="#421925" stroke-width="4" fill="none"/><path d="M-118 7L-110 14H-94L-87 7" stroke="#ea7838" stroke-width="2" fill="none"/>
<path d="M-111 -5V-12H-89V-5Z" stroke="#090d21" stroke-width="3" fill="#3a414f"/>
${repeat(5,i=>rect(-108+i*4,-11,2.5,5,i===4?'#ff5d32':'#ffcd57'))}
<path d="M-71 6L-66 3M-61 6L-56 3M-25 -5L-21 -2" stroke="#c3fdff" stroke-width="1.4"/>
<path d="M-65 -8L-69 9M-61 -8L-65 9" stroke="#b94928" stroke-width="2.6"/>
<path d="M-130 -11H-126V10H-130ZM-46 -7H-43V7H-46Z" fill="url(#brass)" stroke="#28172c" stroke-width="1.4"/>
<path d="M-210 -7H-150V7H-210Z" fill="#533144" stroke="#090819" stroke-width="4"/>
${repeat(7,i=>line(`M${-207+i*7} -6l4 6l-4 6`,'#190e1d',3)+line(`M${-205+i*7} -6l3 5`,'#d89a63',1.6))}
<path d="M-204 -8h6v16h-6ZM-187 -8h4v16h-4ZM-164 -9h7v18h-7Z" fill="url(#brass)" stroke="#190e1d" stroke-width="1.5"/>
<g transform="translate(-215 0) scale(.83)">${use('wheel',0,0)}</g>
${[1,-1].map(s=>`<g transform="translate(-148 0) scale(1 ${s})">
<path d="M-9 5V19L-15 26V34L-11 38L0 34L2 21L8 12V4Z" fill="#212436" stroke="#0c0918" stroke-width="4"/>
<path d="M-8 6V19L-14 26V34L-11 37L-8 34L-9 27L-4 20V6Z" fill="url(#brass)"/>
<path d="M5 10L0 19L-3 33L-10 36" fill="none" stroke="#fbb64b" stroke-width="3"/>
<path d="M-4 18L-6 27" stroke="#67fdff" stroke-width="2.4"/>
${use('screw',-7,31)}</g>`).join('')}
${use('wheel',-148,0)}
<circle cx="-148" r="22" fill="url(#ice)" opacity=".56"/>
<circle cx="-3" r="26" fill="url(#ice)"/>${use('star',-2,0)}
</g></g>
</defs>`;

function horizon() {
 let z=947,roll=n=>Math.floor(((z=z*16807%2147483647)/2147483647)*n);
 return rect(0,0,1086,220,'url(#walnut)')+
 repeat(80,i=>rect(roll(1050),[1,3,215,218][i%4],roll(33)+7,1,i%3?'#783d2a':'#3e1e22'))+
 rect(12,6,1062,208,'#0a0e1e')+rect(16,8,1054,28,'url(#blue)')+
 repeat(130,()=>rect(18+roll(1043),9+roll(22),1+roll(2),1+roll(2),'#94c0d3'))+
 `<circle cx="750" cy="22" r="10" fill="#fff1b9"/><circle cx="750" cy="22" r="21" fill="url(#lamp)" opacity=".39"/>`+
 `<path fill="#294462" d="M0 35L55 16L99 31L161 11L244 34L350 16L392 26L450 9L500 31L609 12L696 34L720 23L767 33L792 19L803 26L870 17L950 36Z"/>
 <path fill="#678eaa" d="M124 23L161 11L199 22L174 19L165 16L158 20L154 17ZM411 20L450 9L478 21L451 14L444 17L440 15ZM579 18L609 12L651 23L608 15L605 17L598 16Z"/>
 <path fill="#0b1a30" d="M14 36L73 24L131 31L212 22L272 32L382 24L483 30L561 22L662 34L717 29L841 33L926 23L1020 31L1067 25V36Z"/>`+
 repeat(17,i=>`<g transform="translate(${[22,39,67,89,193,208,418,534,548,821,839,951,967,1022,1036,1055,1063][i]} 34) scale(${.48+roll(55)/100})">${use('fir',0,0)}</g>`)+
 repeat(5,i=>`<g transform="translate(${856+i*18} 34) scale(${i===2?1.18:.75})"><path fill="#171625" d="M-8 0V-11L0 -18L8 -11V0Z"/><path fill="#afdaea" d="M-11 -9L0 -20L11 -9L0 -15Z"/>${rect(-4,-9,3,5,'#ffc65d')+rect(2,-9,2,4,'#ffc255')}<circle cy="-6" r="13" fill="url(#lamp)"/></g>`)+
 repeat(4,i=>use('star',[109,319,514,696][i],[18,15,19,17][i]))+
 rect(16,34,1054,1,'#704337')+
 repeat(2,i=>`<g transform="translate(${i?1086:0} 0) scale(${i?-1:1} 1)"><path fill="#38222a" stroke="#a26038" d="M3 5H29L13 22V198L29 215H3Z"/>${[13,110,207].map(y=>use('screw',9,y)).join('')}</g>`);
}

/** Render one trailing year. Inclusive dates, UTC, level 0..4. */
export function render(days) {
 if(!Array.isArray(days)||![365,366].includes(days.length))throw new TypeError('Expected a full year');
 const first=Date.parse(days[0].date), start=new Date(first).getUTCDay();
 const weeks=Math.ceil((start+days.length)/7),left=76+(54-weeks)*9;
 const cells=days.map(({date,level},i)=>{
  const dt=new Date(first+i*86400000);
  if(dt.toISOString().slice(0,10)!==date||!Number.isInteger(level)||level<0||level>4)throw new TypeError('Invalid day '+i);
  const week=Math.floor((i+start)/7),row=(i+start)%7;
  return {date,level,week,row,x:left+18*week,y:65+row*18,dt}
 });
 const grid=cells.map(({x,y,level,date})=>
 `<g transform="translate(${x} ${y})"><title>${date} · ${level}/4</title><path d="M-7 -7h14V7H-7Z" fill="${levels[level]}"/><path d="M-7 5V-7H7V-6H-6V5Z" fill="${glints[level]}"/></g>`).join('');
 const heads=cells.filter((c,i)=>c.dt.getUTCDate()===1||(i===0&&cells[13-start].dt.getUTCMonth()===c.dt.getUTCMonth()))
  .map(({x,dt})=>label(x-6,50,months[dt.getUTCMonth()],dt.getUTCMonth()?'#afc4cc':'#ffbf68',14)+line(`M${x-6} 53h14`,'#805235')).join('');
 const weekdays=['Sun','Tue','Thu','Sat'].map((s,i)=>label(32,69+i*36,s,'#b5d4df',14)).join('');
 const span=label(32,205,days[0].date.replaceAll('-','.')+'   /   '+days.at(-1).date.replaceAll('-','.'),'#d4bb8e',14);
 const legend=label(883,205,'Less','#afc4cc')+levels.map((c,i)=>rect(926+16*i,195,11,11,c)).join('')+label(1015,205,'More','#afc4cc');
 const rail=line('M253 201H868','#744230',2)+line('M254 198H868','#422b29')+
 repeat(38,i=>line(`M${258+i*16} 198v${i%4?4:6}`,'#b17143'))+use('screw',251,201)+use('screw',871,201);
 // One highlight target per stretch. Empty stretches still get a flight
 // path, but trigger no glints or marks of any kind on inactive dates.
 const path=[{x:-10,y:115}];
 for(let w=2,j=0;w<weeks-1;w+=6,j++){
  const target=[1,5,3,0,5,2,6,1,4][j%9];
  const best=cells.filter(c=>c.level&&Math.abs(c.week-w)<=2)
   .sort((a,b)=>(b.level-a.level)*4+Math.abs(a.week-w)-Math.abs(b.week-w)+.2*(Math.abs(a.row-target)-Math.abs(b.row-target)))[0];
  path.push(best || {x:left+18*w,y:65+target*18})
 }
 path.push({x:1210,y:99});
 // Limit the heading changes to keep the hilt clear of the calendar rail.
 path.forEach((a,j)=>{
  const b=path[Math.max(0,j-1)],c=path[Math.min(path.length-1,j+1)];
  a.theta=fmt((a.y-119)*.29+Math.atan2(c.y-b.y,c.x-b.x)*15);
  a.time=fmt((a.x+10)/12.2)
 });
 let way='',inks='',events='';
 for(let j=0;j<path.length;j++){
  const a=path[j],b=path[j+1];
  if(a.level){
   const t=a.time;
   inks+=`@keyframes hit${j}{0%,${t-1}%{opacity:0;transform:scale(.35)}${t}%{opacity:1;transform:scale(.85)}${fmt(t+3.3)}%,100%{opacity:0;transform:scale(1.6)}}.hit${j}{animation:hit${j} 17s linear -6.4s infinite}`;
   events+=`<g transform="translate(${a.x} ${a.y})"><g class="hit${j}" opacity="0"><path d="M-10 -2V-10H-2M2 -10H10V-2M10 2V10H2M-2 10H-10V2" stroke="#c1ffb6" stroke-width="1.6" fill="none"/>${use('star',-9,-9)+use('star',8,7)}</g></g>`
  }
  for(let i=0;i<(b?10:1);i++){
   const t=i/10,u=t*t*(3-2*t),mix=(k,v)=>fmt(a[k]+((b||a)[k]-a[k])*v);
   way+=`${mix('time',t)}%{transform:translate(${mix('x',t)}px,${mix('y',u)}px) rotate(${mix('theta',u)}deg)}`
  }
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1086" height="220" viewBox="0 0 1086 220" role="img" aria-labelledby="caption">
<title id="caption">Contributions · ${days[0].date} to ${days.at(-1).date}</title>
${coat}<style>
text{font-family:ui-monospace,'Courier New',monospace;font-weight:600}
.static{display:none}.flight{transform:translate(544px,113px) rotate(-10deg);animation:pass 17s linear -6.4s infinite}
.dust{animation:grit .85s linear infinite}
@keyframes grit{0%{opacity:0;transform:translateX(9px)}26%{opacity:.94}100%{opacity:0;transform:translateX(-18px)}}
@keyframes pass{${way}}${inks}
@media(prefers-reduced-motion:reduce){.run,.run *{display:none;animation:none}.static{display:inline}}
</style>
${horizon()}${heads}${weekdays}${grid}${span}${rail}${legend}
<g class="run" clip-path="url(#window)">${events}<g class="flight" transform="translate(544 113) rotate(-10)">
<g class="dust" stroke-linecap="round">
<path d="M-105 8h-24m-8 0h-4M-122 -10h-12M-100 -13h-8M-133 2h-12" stroke="#72f3f9" opacity=".56"/>
<path d="M-93 12h-9M-119 -7h-6m-6 0h-4M-130 6h-5" stroke="#ffbc58" opacity=".75"/>
</g>${use('saber',0,0)}</g></g>
<g class="static" transform="translate(626 201) scale(.84)">${use('saber',0,0)}</g>
</svg>`
}
