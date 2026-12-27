// The high pass. Paint the diorama once, then slide its planes independently.
const paintPass = (() => {
 const W=1872,H=324,pi=Math.PI,{sin,cos,round:r}=Math;
 let c,seed=34875,sky,ridge,woods,road;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const R=(n)=>Math.floor(rand()*n);
 function plane(width){let el=document.createElement('canvas');el.width=width;el.height=H;c=el.getContext('2d');return el}
 function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(r(x),r(y),r(w),r(h))}
 function line(x,y,a,b,k,w=1){let n=Math.max(1,Math.abs(a-x),Math.abs(b-y));for(let i=0;i<=n;i++)box(x+(a-x)*i/n,y+(b-y)*i/n,w,w,k)}
 function disk(x,y,rx,ry,k){
  for(let j=-ry;j<=ry;j++){let a=r(rx*Math.sqrt(1-(j/ry)**2));box(x-a,y+j,2*a+1,1,k)}
 }
 function glow(x,y,w,color,alpha=1){
  let g=c.createRadialGradient(x,y,0,x,y,w);
  c.save();c.globalAlpha=alpha;g.addColorStop(0,color);g.addColorStop(1,color+'00');box(x-w,y-w,w*2,w*2,g);c.restore()
 }
 function star(x,y,k){box(x-2,y,5,1,k);box(x,y-2,1,5,k);box(x,y,1,1,'#ffffff')}
 function gradient(y,b,colors){let g=c.createLinearGradient(0,y,0,b);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 const dark='#0a172e',gold='#ffb251',ice='#c7edfc',rust='#b86b46';
 function heavens(){
  sky=plane(710);
  box(0,0,710,180,gradient(0,142,['#06102b','#103663','#367daa','#67b2c6','#e4a4a3']));
  for(let j=0;j<2;j++)for(let x=0;x<710;x++){
   const h=27+R(7)+11*sin(x*.065),b=58+j*10+14*sin(x*.029+1)+4*cos(x*.058+j*.73)-8*sin(x*.013+j);
   let col=gradient(b-h,b,['#51c8bd00','#4af0c23a','#73ffce9a','#a0ffdf00']);
   c.globalAlpha=(.46+.30*cos(x*.042+j*3))*(.67+rand()*.33);box(x,b-h,1,h,col)
  }
  c.globalAlpha=1;
  for(let i=0;i<510;i++){let x=R(710),y=R(95);box(x,y,1,1,['#d0f2ff8a','#95d7ef8f','#c3f1ff4c','#fff0c5'][R(4)])}
  const chain=[[55,42],[85,51],[103,37],[136,47],[155,61],[184,39],[210,34]];
  chain.forEach(([x,y],i)=>{if(i)line(...chain[i-1],x,y,'#adc7fa50');star(x,y,i===3?'#ff976c':ice);glow(x,y,i===3?9:5,i===3?'#ff8967':ice,.5)});
  // Lacquered moon and the severed ribs of the orbital railway.
  glow(441,51,62,'#b6ecff',.38);disk(441,51,19,19,'#f2ffff');disk(442,52,18,18,'#d2eeff');
  for(let i=0;i<95;i++){let x=R(27)-13,y=R(27)-13;if(x*x+y*y<248)box(441+x,51+y,R(3)+1,1,'#87bdde5c')}
  for(let i=0;i<432;i++){
   let a=i/326-.64,x=376+sin(a)*340,y=355-cos(a)*324;
   if((i>200&&i<241)||(i>311&&i<338)||R(22)===0)continue;
   box(x,y,2,7,'#112e53');box(x,y,2,1,'#87bcd2');box(x,y+6,2,1,'#73a5bf');box(x,y+3,1,1,i%13===0?gold:'#5089a9');
   if(i%18===0){line(x-sin(a)*6,y+8,x+sin(a)*3,y-2,'#183152',3);box(x,y-2,2,1,ice)}
  }
  for(let i=0;i<44;i++){let x=412+R(49),y=27+R(24);if(x>424-R(5))x+=38;box(x,y,R(3)+1,R(2)+1,'#264268')}
  for(let i=0;i<110;i++){let x=R(710),y=65+R(46);box(x,y,5+R(39),1+R(2),'#d0ecff26')}
 }
 function mountains(){
  ridge=plane(986);
  for(let l=0;l<2;l++)for(let j=0;j<15;j++){
   const x=j*76+R(44),y=57+R(41)+l*34,w=56+R(60);
   for(let i=-w;i<w;i++){
    const edge=Math.abs(i)/w,top=y+edge*(150-y)+sin(i*.23)*2+sin(i*.77)*1+R(3);
    box(x+i,top,1,161-top,l?'#20436a':'#37648c');
    let hn=Math.max(0,(1-edge)*24+sin(i*.33)*7+sin(i)*2+R(5));
    box(x+i,top,1,hn,l?'#487a9a':'#699db7');
    if(i<0)box(x+i,top,1,hn*.78,l?'#75a8c2':'#a4ccdb');
    if(i>-2&&i%5===0)line(x+i,top+1,x+i+6,top+12,l?'#234c74':'#497396')
   }
  }
  box(0,117,986,54,gradient(117,169,['#a3c1f700','#ccb8e17c']));
  for(let i=0;i<900;i++){let x=R(986),y=144+R(12),h=R(22);for(let k=0;k<h;k++)box(x-k*.16,y-h+k,1+k*.32,1,'#214667')}
 }
 function pine(x,y,h,front=false,lights=false){
  let darkP=front?'#061328':'#0b2440',deep=front?'#0a2337':'#0c3651',mid=front?'#234565':'#24627b',cap=front?'#326082':'#6097b8',hi=front?'#5582a2':'#a8d7eb';
  box(x-2,y-h+6,4,h-5,darkP);
  for(let l=0;l<8;l++){
   let tip=y-h+l*h*.092,rad=h*(.039+l*.029),len=rad*.73+h*.072;
   for(let s of [-1,1])for(let i=0;i<rad;i++){
    const a=i/rad,jag=R(3),X=x+s*i,Y=tip+a*len+jag+sin(i*.65)*1.5,th=(1-a)*len*.6+R(3)+1;
    box(X,Y,1,th,darkP);box(X,Y,1,th*.65,deep);
    if(a<.86)box(X,Y,1,th*.31+1,mid);
    if(a<.94&&i%9!==8){box(X,Y-1,1,th*.22+2,cap);if(s<0||i%4)box(X,Y-1,1,1+R(2),hi)}
    if(lights&&R(26)===0){glow(X,Y+3,5,gold,.67);box(X,Y+3,2,2,'#fff1ab')}
   }
  }
 }
 function house(x,y,w){
  let h=8+R(12);box(x,y-h,w,h,'#18314b');
  for(let i=0;i<w+4;i++){
   const d=~~(Math.abs(i-w/2-2)*.8);
   box(x+i-2,y-h-w*.46+d,1,w*.46-d+2,'#1c3954');
   box(x+i-2,y-h-w*.46+d,1,2,'#85b9d0');
  }
  for(let p=3;p<w-2;p+=5)for(let j=4;j<h-1;j+=6)if(R(6)){
   box(x+p,y-j,2,3,gold);box(x+p,y-j,1,1,'#fff8cf');glow(x+p,y-j,6,'#ffa34b',.32)
  }
 }
 function village(){
  woods=plane(1408);
  box(0,150,1408,30,'#5692ad');
  for(let i=0;i<110;i++){let x=R(1408);pine(x,159+R(8),20+R(31))}
  for(let x of [258,798,1168]){
   let z=87+R(24);
   box(x-9,z+9,18,147-z,'#182b45');
   for(let j=0;j<18;j++)box(x-~~(j*.55),z-7+j,~~(j*1.1)+1,1,'#17314c');
   box(x,z-17,1,13,dark);star(x,z-18,gold);
   disk(x,z+21,6,6,'#987259');disk(x,z+21,4,4,'#fff0a2');box(x,z+18,1,4,'#523143');box(x,z+21,3,1,'#523143');
   glow(x,z+21,18,gold,.37);
   for(let j=0;j<16;j++)house(x+R(208)-104,145+R(12),13+R(14));
  }
  for(let i=0;i<53;i++){let x=R(1408);if(Math.abs(x-798)>54&&Math.abs(x-258)>54&&Math.abs(x-1168)>54)pine(x,162,26+R(41))}
 }
 function hearth(){
  box(5,77,107,93,dark);box(91,45,14,39,dark);box(88,44,20,5,'#613737');box(87,42,22,3,ice);
  for(let j=0;j<14;j++){box(7,85+j*6,102,5,j%2?'#60323a':'#704037');box(7,85+j*6,102,1,'#a05e44')}
  for(let j of [8,41,87,105]){box(j,83,5,85,'#331f2d');box(j,83,1,85,rust)}
  for(let j=0;j<70;j++){
   box(56-j,33+j,2*j+1,3,dark);box(62-j*.8,33+j,~~(j*1.5),2,'#234668');
  }
  for(let s of [-1,1]){
   line(56,38,56+s*69,100,'#9b593d',4);
   line(56,29,56+s*69,91,ice,5);
   for(let i=0;i<70;i++){
    box(56+s*i,32+i*.9,2,5+R(5),'#669aba');
    if(i%7===0){box(56+s*i,41+i*.9,1,4+R(7),ice);box(56+s*i,44+i*.9,2,2,gold)}
   }
  }
  for(let j=0;j<7;j++){
   const w=7+5*j;box(58-w,54+j*6,w*2,5,'#643334');box(58-w,54+j*6,w*2,1,'#8d4c39');
  }
  box(8,96,99,5,'#2b1c2b');box(8,96,99,1,rust);
  for(let j=0;j<17;j++) {let x=12+j*6,y=96+r(6*Math.abs(sin(j*pi/8)));box(x,y,2,2,j%3?'#fff4a2':'#52ffa0');glow(x,y,6,gold,.51)}
  disk(58,72,13,13,dark);disk(58,72,10,10,rust);disk(58,72,8,8,gold);box(57,63,2,19,dark);box(48,71,20,2,dark);glow(58,72,26,gold,.48);
  box(14,110,25,34,dark);box(16,112,21,28,gradient(112,140,['#ec7339','#fff296']));
  for(let x=21;x<38;x+=8)box(x,112,2,28,'#60303b');
  box(16,124,21,2,'#60303b');box(12,142,30,4,ice);glow(27,126,32,gold,.25);
  disk(65,131,20,21,dark);box(45,131,41,39,dark);
  disk(65,131,16,17,gold);box(49,131,33,37,gradient(131,168,[gold,'#fff3a1']));
  for(let x=49;x<=60;x++){let y=(60-x)*.82;box(x,119+y,1,43-y*.4,'#702c27');if(x%3===0)box(x,119+y,1,43-y*.4,rust)}
  box(56,143,3,2,gold);box(48,167,37,3,rust);box(45,170,44,3,'#381f33');box(43,173,48,2,'#83503c');
  for(let i=0;i<42;i++){box(54-i*.43,175+i,29+i*1.62,1,'rgba(255,206,98,'+(.6-i/70)+')')}
  glow(66,150,49,gold,.55);
  for(let j of [38,95]){
   box(j-4,116,9,14,dark);box(j-2,118,5,9,'#fff48d');glow(j,122,27,'#ff9835',.82);box(j-5,114,11,2,ice);
  }
  pine(6,179,90,false,true);pine(116,174,72,false,true)
 }
 function arch(){
  const x=1806,y=131;
  disk(x,169,52,6,'#52799c');
  for(let u=0;u<=168;u++){
   const a=u*pi/168,X=x+cos(a)*41,Y=y-sin(a)*41;
   if(u>=72&&u<=93)continue;
   box(X-6,Y-5,12,12,'#16233f');box(X-4,Y-3,8,8,'#80524b');box(X-4,Y-2,8,3,'#b68365');
   if(u%7)box(X-2,Y+1,3,3,'#377282');
   if(Y<119)box(X-5,Y-6,8,2+R(3),ice)
  }
  for(let u=0;u<170;u++){
   if(u>=72&&u<=93)continue;
   let a=u*pi/169;
   for(let d=36;d<=46;d++){
    let X=x+cos(a)*d,Y=y-sin(a)*d;
    let k=d===46&&Y<112?ice:d===45?'#f3b377':d===36?'#805047':u%12===1?'#19344a':d===41?'#386679':'#673f41';
    if((u+5)%12<2&&d===41)k=gold;
    box(X,Y,2,2,k)
   }
  }
  for(let s of [-1,1]){
   const X=x+s*41;
   box(X-8,y,17,39,dark);box(X-6,y,13,37,'#744946');box(X-3,y+1,7,36,'#12364c');box(X-1,y+3,3,31,'#52c5d1');
   for(let j=0;j<3;j++) {box(X-9,y+j*16,19,5,'#9f634c');box(X-9,y+j*16,19,1,ice);box(X-5,y+j*16+1,2,2,dark)}
   disk(X,169,16,3,'#a3d6e3')
  }
 }
 function trail(){
  road=plane(W);
  box(0,163,W,161,gradient(163,318,['#588db0','#9bcbe2','#6fa9cd','#6da0c6','#2e527e']));
  for(let i=0;i<1800;i++){
   let x=R(W),y=158+R(155);disk(x,y,4+R(48),1+R(4),i%3===1?'#23558814':'#d1f3ff15')
  }
  for(let x=0;x<W;x++){
   let y=157+sin(x/76)*4+sin(x/13)*2+R(3);
   box(x,y,1,8,'#76a3c5');box(x,y,1,2,'#c6f8ff')
  }
  for(let x of [142,177,348,520,563,660,709,919,1055,1117,1337,1462,1660,1718,1871]){
   let y=161+R(12);
   disk(x+13,y+4,46,5,'#27497477');pine(x-25,y,44+R(24));pine(x,y,70+R(54),false,x<202);
   disk(x,y,23,3,'#aad5ea');disk(x-8,y-2,12,2,ice);
   for(let i=0;i<15;i++)box(x-11+R(55),y+R(18),2+R(21),1,'#2b597055')
  }
  // Weathered conductors and sagging telephone lines along the pass.
  for(let x of [470,1149,1490]){
   for(let i=0;i<2;i++){
    let X=x+126*i,Y=110+i*15;box(X,Y,5,59-i*15,dark);box(X+1,Y,2,56-i*15,'#926354');box(X-6,Y+3,17,4,dark);box(X-6,Y+2,17,2,ice);
    for(let j of [-4,8])box(X+j,Y-1,2,4,'#6aacac');
    box(X-2,Y+14,9,8,dark);box(X-1,Y+15,6,3,gold);glow(X+2,Y+17,11,gold,.55)
   }
   for(let i=0;i<126;i++)for(let j of [0,1])box(x+i,110+i*15/126+(12+j*5)*sin(pi*i/126),1,1,'#112942')
  }
  for(let i=0;i<6400;i++){
   const x=R(W),y=174+R(142);
   box(x,y,1+R(6),1,i%2?'#dbf9ff5a':'#274f792e')
  }
  hearth();arch();
  for(let x=0;x<W;x++)box(x,313+sin(x*.05)*3+R(2),1,23,'#122b4e');
  for(let i=0;i<300;i++){
   let x=R(W);disk(x,319+R(9),R(16)+4,8,'#091e36');disk(x,315+R(6),R(9)+3,2,'#355d80')
  }
  for(let x of [2,212,497,502,637,831,1074,1248,1481,1674,1864])pine(x,347,44+R(35),true)
 }
 return function paintPass(ctx,cam,t,lit,still){
  if(!sky){heavens();mountains();village();trail()}
  if(still)t=0;
  c=ctx;c.save();c.imageSmoothingEnabled=false;
  c.drawImage(sky,-r(cam*.1),0);
  for(let i=0;i<16;i++){
   const u=1+sin(i*43+t*1.57);if(u>1.4){c.globalAlpha=(u-1.4)*1.6;star(i*47+17-r(cam*.1),20+(i*37)%51,ice)}
  }
  c.globalAlpha=1;
  c.drawImage(ridge,-r(cam*.31),0);c.drawImage(woods,-r(cam*.64),0);
  c.translate(-r(cam),0);
  if(cam<134)for(let i=0;i<12;i++){
   let k=(i+t*1.6)%12;
   disk(98+k*2+sin(k*.82)*3,42-k*3,3+~~(k*.56),2+~~(k*.45),'rgba(161,191,221,'+(.41-k*.033)+')')
  }
  c.drawImage(road,0,0);
  for(let i=0;i<90;i++){let a=sin(t*1.82+i*52);if(a>.89){c.globalAlpha=(a-.89)*4.5;star(11+(i*227)%W,183+(i*71)%120,ice)}}
  c.globalAlpha=1;
  if(cam<160)glow(70,156,40,gold,.12+.05*sin(t*3));
  if(cam>1160){
   for(let j=0;j<3;j++){
    const x=1792+j*14,y=89+Math.abs(j-1)*3;
    disk(x,y,5,5,dark);disk(x,y,4,4,'#b77442');disk(x,y,3,3,'#183d52');
    if(lit>j){glow(x,y,17,'#61fbdf',.7);star(x,y,'#afffee')}
   }
   if(lit>=3){glow(1806,143,40,'#87fecb',.6);for(let i=0;i<18;i++)box(1776+i*19%60,168-(i*17+t*20)%58,1,3,ice)}
  }
  c.restore()
 }
})();
