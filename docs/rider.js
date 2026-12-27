// Centre of the four paws is (0,0). All motions share that local frame.
function drawRider(ctx,x,y,dir,t,pose={}){
 const {speed=0,slash=-1,combo=0,block=false,drawn=false,power=0,dash=0,hurt=0}=pose;
 const {sin,cos,PI,round:r,max,min}=Math, sat=a=>min(1,max(0,a)), ease=a=>(a=sat(a),a*a*(3-2*a));
 const ink='#101328',rim='#3a4370',fur='#1e2241',azure='#337ac0',sky='#7fbdef',ice='#c9f1ff',hot='#fff3ba',red='#c12f4e',
  steel='#65729a',silver='#99a4c1',haze='#c4c9dd',snow='#e3e5ef',milk='#fff5ee',wood='#55283a',hide='#954636',
  brass='#d7783c',gold='#ffbd59',cyan='#44f7f1',mint='#dcffff',teal='#167a97',leaf='#5ae39a';
 const box=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(r(a),r(b),w,h)};
 const dot=(a,b,c)=>box(a,b,1,1,c);
 function oval(a,b,w,h,c){
  a=r(a);b=r(b);ctx.fillStyle=c;
  for(let j=-h;j<=h;j++){const n=r(w*Math.sqrt(1-(j/(h+.28))**2));ctx.fillRect(a-n,b+j,n*2+1,1)}
 }
 function line(c,w,...q){
  let j=(w-1)>>1;ctx.fillStyle=c;
  for(let i=2;i<q.length;i+=2){
   let a=q[i-2],b=q[i-1],dx=q[i]-a,dy=q[i+1]-b,n=Math.ceil(max(Math.abs(dx),Math.abs(dy),1));
   for(let k=0;k<=n;k++)ctx.fillRect(r(a+dx*k/n)-j,r(b+dy*k/n)-j,w,w)
  }
 }
 function glint(a,b,w,c){box(a-w,b,w*2+1,1,c);box(a,b-w,1,w*2+1,c);dot(a,b,milk)}
 const run=sat(speed+dash),stride=t*14,air=max(0,-cos(2*stride))*run,
  bob=r(-3*air+.6*sin(2.6*t)*(1-run)),attack=slash>=0&&slash<1,up=combo===1,
  draw=attack?ease(slash/.16):0,cut=attack?ease((slash-.16)/.51):0,recover=attack?ease((slash-.67)/.33):0,
  reach=attack?sin(PI*cut):0,lean=r(3*run+4*reach+3*dash-3*hurt-(block?2:0)),jerk=r(1.5*reach);
 ctx.save();ctx.translate(r(x),r(y));ctx.scale(dir<0?-1:1,1);
 ctx.globalAlpha*=1-.43*dash;
 if(hurt>.1&&r(hurt*12)%2)ctx.globalAlpha*=.56;
 // Fore and hind feet work in diagonal pairs. Lift on the return stroke.
 function leg(front,far){
  let phase=stride+(front===far?0:PI),a=front?15:-19,
   b=-17+bob,k=a+(front?-3:4)+r(run*4*sin(phase)),
   toe=a+(far?-5:3)+r(run*9*sin(phase)),ground=-3-r(run*max(0,cos(phase))*6)-r(air*2);
  for(let [w,c] of [[9,ink],[7,far?steel:silver],[5,far?silver:snow]])line(c,w,a,b,k,b+6,toe,ground-2);
  oval(toe+1,ground,6,3,ink);oval(toe+1,ground,5,2,far?silver:haze);
  oval(toe+2,ground-1,4,1,far?haze:milk);
  for(let i of [0,3])dot(toe+i,ground+1,far?steel:silver);
 }
 leg(true,true);leg(false,true);
 ctx.save();ctx.translate(0,bob);
 const tail=[-21,-19,-31,-20,-38,-24+3*sin(t*3),-41-run*4,-32+3*cos(t*2.7+run),-39-run*10+sin(3*t)*3,-38+4*cos(t*3)+run*10];
 for(let [w,c] of [[13,ink],[11,silver],[9,haze],[7,snow],[3,milk]])line(c,w,...tail.map((v,i)=>i%2?v+(w===3?-2:0):v));
 oval(tail[8],tail[9],5,5,snow);oval(tail[8]-1,tail[9]-2,3,2,milk);
 line(wood,4,-37,-17,-30,-26);line(brass,2,-37,-17,-30,-26);dot(-33,-23,hot);
 oval(-3,-19,29,16,ink);oval(-3,-19,28,15,silver);oval(-4,-21,27,13,haze);oval(-6,-23,24,11,snow);
 for(let i=0;i<6;i++){
  const a=-27+7*i;
  line(silver,3,a,-15,a+3,-10,a+6,-13);line(snow,2,a,-18,a+4,-12,a+7,-15);
  line(milk,2,a+1,-20,a+4,-16);
 }
 for(let i=0;i<4;i++){
  line(ink,2,-26,-29+i*4,-33,-25+i*4,-29,-23+i*4);
  line(haze,3,-23,-29+i*4,-31,-25+i*4,-24,-24+i*4);line(milk,1,-24,-29+i*4,-30,-26+i*4);
 }
 ctx.restore();
 leg(false,false);leg(true,false);
 ctx.save();ctx.translate(0,bob);
 // Saddle cloth, leather, buckles and a tiny dynamo.
 for(let [w,c] of [[9,ink],[7,wood],[5,hide],[3,brass]])line(c,w,-19,-34,-14,-24,-5,-19,6,-23,11,-34);
 box(-18,-34,27,10,ink);box(-16,-33,23,8,'#184562');
 for(let i=-13;i<5;i+=4)dot(i,-26,cyan);
 line(gold,1,-17,-31,-14,-25,-4,-20,5,-24,9,-32);
 box(-22,-36,9,8,ink);box(-21,-35,7,6,hide);box(-19,-35,2,6,gold);
 // Mantle and tail of the scarf.
 const n=-5+lean,base=-36,sy=-51+jerk;
 const flap=[n-5,sy,-18,sy-2,-25,sy+r(2*sin(t*5)),-35,sy+r(4*sin(t*5-.8))-run*3,-43-run*10,sy+5*sin(4*t-2)-run*5+4];
 for(let [w,c] of [[7,ink],[5,'#234692'],[3,azure]])line(c,w,...flap);
 line(sky,1,...flap.map((v,i)=>i%2?v-2:v));box(flap[8]+2,flap[9]-2,2,4,gold);
 line(ink,11,-5,base,n,sy+4);line(azure,9,-5,base,n,sy+4);line(sky,6,-3,base,n+2,sy+3);
 for(let i=0;i<3;i++)line(ice,1,n+1,sy+4+i*3,n+3,sy+6+i*3,n+5,sy+4+i*3);
 line(ink,4,-12,-38,2,-38);line(hide,2,-12,-38,2,-38);box(-1,-39,3,3,gold);
 // Riding boot in a bronze stirrup.
 for(let [w,c] of [[9,ink],[7,rim],[5,fur]])line(c,w,-7,-34,1,-30,-2,-20,2,-20);
 box(-5,-26,8,2,hide);box(0,-26,2,2,gold);line(brass,2,4,-26,5,-17,-4,-17);dot(4,-17,hot);
 // An empty sheath stays on the saddle on every attacking frame.
 line(ink,6,1,-37,-28,-20);line(rim,4,1,-37,-28,-20);line(steel,1,0,-38,-28,-21);
 line(teal,1,0,-36,-26,-21);
 for(let i of [0,6,25,27]){let a=1-i,b=-37+i*.59;line(brass,2,a-1,b-2,a+1,b+2);dot(a-1,b-2,hot)}
 // Silver cat. The lowered brows stay put when the eyes blink.
 ctx.save();ctx.translate(22+r(run+dash),-27+r(.55*sin(3*t+1))+jerk);
 for(let s of [-1,1]){
  ctx.save();ctx.scale(s,1);
  for(let i=0;i<=11;i++){
   let l=13-i;box(l-1,i-17,i+4,2,ink);if(i)box(l,i-17,i+2,1,haze);
   if(i>2)box(l+2,i-17,i-2,1,'#eaabac');
  }
  ctx.restore();
 }
 oval(0,0,17,14,ink);oval(0,0,16,13,silver);oval(0,-1,16,12,haze);oval(1,-2,14,10,snow);
 for(let s of [-1,1]){
  ctx.save();ctx.scale(s,1);
  for(let j=0;j<4;j++){
   let a=13-j,b=-5+j*4;
   line(ink,2,a,b,a+6,b+4,a+2,b+4);line(haze,3,a-2,b,a+4,b+3,a-3,b+5);
   line(milk,2,a-4,b-1,a+3,b+2);line(snow,2,a-6,b+3,a-2,b+6);
  }ctx.restore()
 }
 for(let j of [-1,0,1]){
  line(silver,2,3+7*j,-11+(j?1:0),3+4*j,-6);
  line(milk,1,4+7*j,-11,4+4*j,-6);
 }
 oval(3,4,10,5,milk);line(haze,1,-3,7,3,10,8,7);
 for(let s of [-1,1]){
  let a=3+s*6;line(steel,2,a-2*s,-1,a+3*s,-5);
  line(ink,2,a-2*s,-1,a+2*s,-3,a+3*s,-3);
  if(t%4.65>.16){
   box(a-2,-1,5,3,ink);box(a-1,-1,3,2,leaf);box(a,-1,1,2,ink);dot(a+1,-1,mint);
  }
  line(milk,1,3+7*s,4,3+17*s,2);line(snow,1,3+9*s,5,3+15*s,7)
 }
 box(2,3,3,1,wood);dot(3,4,wood);dot(2,3,'#fd9393');line('#8f6377',1,1,6,3,5,5,6);
 line(wood,3,-10,11,1,15,9,12);line(gold,1,-10,10,1,14,9,11);
 oval(1,15,4,4,ink);oval(1,15,3,3,brass);oval(1,15,2,2,teal);glint(1,15,1,cyan);
 ctx.restore();
 // Knight's head and star pin.
 ctx.save();ctx.translate(n,-61+jerk);
 box(-9,8,19,6,ink);box(-8,9,17,4,azure);line(sky,1,-7,9,1,12,8,10);
 box(4,11,5,4,brass);box(5,12,3,2,red);dot(5,12,hot);
 for(let s of [-1,1]){
  ctx.save();ctx.scale(s,1);
  for(let i=0;i<11;i++){
   let l=10-i,d=i-14+(s<0&&t%4.5>4.29?1:0);
   box(l-1,d,i+3,2,ink);if(i)box(l,d,i+1,1,rim);
   if(i>2)box(l+2,d,i-2,1,i<6?'#ffada6':'#a4526c')
  }ctx.restore()
 }
 oval(0,1,13,10,ink);oval(0,0,12,9,rim);oval(0,1,12,9,fur);oval(1,2,11,7,ink);
 line(steel,1,-10,-5,-5,-8,0,-8);box(-7,-7,3,1,ice);line(rim,2,-7,-4,-5,-8,-3,-9);
 for(let s of [-1,1]){
  let a=3+s*5;
  line(gold,1,a+2*s,-1,a-2*s,1);
  if((t+.7)%3.5>.14||attack){
   box(a-2,1,5,3,'#fb8d2d');box(a-1,0,3,3,gold);box(a,0,1,3,ink);dot(a-1,0,milk);dot(a+1,3,hot)
  }
  line(steel,1,3+s*7,5,3+s*12,4);line(rim,1,3+s*7,6,3+s*12,8)
 }
 box(2,4,3,1,'#f09e9d');line('#c4859a',1,1,6,3,5,5,6);
 box(-10,-9,4,4,red);glint(-9,-8,2,gold);ctx.restore();
 // One hand, one moving hilt. The blade telescopes out of a short scabbard.
 let angle=block?-1.45:-.45+.04*sin(t*3);
 let hx=block?10:8,hy=block?-43:-47,extend=1;
 if(attack){
  angle=(up?.59:-1.52)+(up?-2.13:2.11)*cut;
  angle+=(-.45-angle)*recover;
  hx=6+draw*4+reach*8-recover*2;hy=-40-11*draw+5*cut-recover;
  extend=ease((slash-.02)/.14);
 }else if(!drawn&&!block){
  hx=5;hy=-40;angle=PI-.54;extend=0;
 }
 const point=(d,e=0,a=angle)=>[hx+cos(a)*d-sin(a)*e,hy+sin(a)*d+cos(a)*e];
 const shaft=(c,w,a,b,u,v)=>line(c,w,...point(a,b),...point(u,v));
 const len=9+extend*(58+power*1.4+(combo===2?4*reach:0));
 if(attack&&cut>0&&recover<.8){
  const sweep=(up?-1:1)*min(cut*2.1,combo===2?1.52:1.1)*(1-recover);
  ctx.save();
  const fade=ctx.globalAlpha*(1-recover);
  for(let j=0;j<4;j++){
   ctx.beginPath();
   const outer=len+5-(j===2?6:0),span=[49,19,1,3][j];
   for(let i=0;i<=48;i++){
    let q=i/48;
    ctx.lineTo(...point(outer-10*q,0,angle-q*sweep));
   }
   for(let i=48;i>=0;i--){
    let q=i/48;
    ctx.lineTo(...point(outer-10*q-span*(1-q),0,angle-q*sweep));
   }
   ctx.globalAlpha=fade*[.21,.4,.7,.97][j];
   ctx.fillStyle=j>=2?mint:combo===2?gold:cyan;ctx.fill();
  }
  for(let i=0;i<8;i++){
   ctx.globalAlpha=fade*(1-i/9);
   glint(...point(len+10-i+sin(i*12+t*24)*5,0,angle-i*sweep/8),i%2+1,cyan)
  }ctx.restore()
 }
 if(extend>0){
  shaft(ink,7,7,0,len-6,0);shaft(ink,4,len-6,0,len+1,-1);
  shaft(steel,5,7,0,len-7,0);shaft(azure,3,9,0,len-4,0);
  shaft(cyan,2,9,-2,len,-1);shaft(mint,1,8,-2,len,-2);
  shaft(ice,1,12,2,len-7,2);shaft(mint,1,len-7,2,len,-1);
  for(let i=0;i<3&&len>27;i++){const a=14+5*i;shaft(ink,3,a,0,a+1,2);shaft(i<power?cyan:brass,1,a,0,a+1,2)}
  if(len>28){
   glint(...point(28+(t*21%(len-28)),-2),attack?2:1,mint);
   if(block||attack)glint(...point(len,-1),block?4:2,hot)
  }
 }
 shaft(ink,5,-8,0,7,0);shaft(hide,3,-8,0,7,0);shaft(brass,1,-8,-1,7,-1);
 for(let i=-6;i<=4;i+=3)shaft(gold,1,i,1,i+1,-1);
 for(let s of [-1,1]){
  shaft(ink,5,6,0,7,s*7);shaft(ink,3,7,s*7,10,s*8);
  shaft(brass,3,6,0,7,s*7);shaft(gold,1,6,0,7,s*7);shaft(hot,1,7,s*7,10,s*8)
 }
 for(let [z,w,c] of [[6,5,ink],[6,4,gold],[6,3,wood],[6,2,teal],[-8,3,ink],[-8,2,brass],[-8,1,cyan]])oval(...point(z),w,w,c);
 glint(...point(6),2,cyan);
 const elbow=n-3+reach*5;
 for(let [w,c] of [[8,ink],[6,azure],[4,sky]])line(c,w,n-4,-46+jerk,elbow,-40,hx-3,hy+1);
 line(ice,1,n-6,-47+jerk,elbow-1,-42,hx-4,hy);
 oval(hx,hy,4,4,ink);oval(hx,hy-1,3,2,rim);box(hx-2,hy-2,4,1,steel);
 ctx.restore();ctx.restore()
}
