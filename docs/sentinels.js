// The sentries share an enamel shell, exposed pinions and a furnace lens.
// Coordinates are local pixels, with the snow at y=0 and +y upwards.
function drawWarden(ctx,x,y,dir,t,kind,pose={}){
 const {wind=-1,rush=false,hurt=0,stun=false,move=0,dead=0}=pose;
 if(dead>=1) return;
 const page=drawWarden.sheet || (drawWarden.sheet=document.createElement('canvas'));
 if(page.width!==176){page.width=176;page.height=132}
 const c=page.getContext('2d');
 c.clearRect(0,0,176,132);
 c.setTransform(1,0,0,-1,88,119);
 const {sin,cos,round:R,abs,max,min,PI}=Math;
 const K='#101324',D='#1e2438',S='#39415a',B='#606e83',L='#99b4c4',I='#d5edf1',W='#fff4d9';
 const U='#532e32',C='#935039',A='#cb7e41',G='#ffbd5e',Y='#fff0a1',Z='#256575',V='#56dada';
 const hot=wind>=0,charge=hot?wind:0,flame=hot||rush,
  fire=stun?'#439acc':flame?'#ff233c':'#ff5b13',coal=stun?'#80eeff':flame?'#ff7a21':'#ff992c';
 const pulse=.5+.5*sin(t*(flame?34:5)),jolt=hot?R(sin(t*77)*wind):0;
 const pace=t*(kind===1?15:10),stride=stun||hot?0:rush?1:move;
 const lean=stun?-3:hot?-2*wind:rush?3:0;
 const fall=dead*dead*(kind===2?44:23);
 let X=0,H=0;
 function box(x0,y0,w,h,color){c.fillStyle=color;c.fillRect(R(X+x0),R(H+y0),w,h)}
 function line(col,w,...v){
  const o=w>>1;
  c.fillStyle=col;
  for(let j=2;j<v.length;j+=2){
   const a=R(X+v[j-2]),b=R(H+v[j-1]),u=R(X+v[j])-a,h=R(H+v[j+1])-b,
    n=max(1,abs(u),abs(h));
   for(let i=0;i<=n;i++)c.fillRect(R(a+u*i/n)-o,R(b+h*i/n)-o,w,w)
  }
 }
 function poly(col,...v){
  let lo=1e3,hi=-1e3;
  for(let i=0;i<v.length;i+=2){
   v[i]=R(X+v[i]);v[i+1]=R(H+v[i+1]);lo=min(lo,v[i+1]);hi=max(hi,v[i+1])
  }
  c.fillStyle=col;
  for(let yy=lo;yy<hi;yy++){
   const row=[];
   for(let i=0,j=v.length-2;i<v.length;j=i,i+=2){
    const a=v[i+1],b=v[j+1];
    if((a>yy)!==(b>yy))row.push(R(v[i]+(v[j]-v[i])*(yy+.5-a)/(b-a)))
   }
   row.sort((a,b)=>a-b);
   for(let j=0;j<row.length;j+=2)c.fillRect(row[j],yy,row[j+1]-row[j],1)
  }
 }
 function disc(x0,y0,r,col){
  c.fillStyle=col;
  for(let h=-r;h<=r;h++){
   const w=Math.floor(Math.sqrt(r*r+r*.55-h*h));
   c.fillRect(R(x0+X)-w,R(y0+H)+h,2*w+1,1)
  }
 }
 function gleam(x0,y0,r,col){
  const a=R(X+x0),b=R(H+y0),g=c.createRadialGradient(a,b,0,a,b,r);
  g.addColorStop(0,col+'bb');g.addColorStop(1,col+'00');
  c.fillStyle=g;c.fillRect(a-r,b-r,r*2,r*2)
 }
 function star(a,b,r,col){
  box(a,b-r,1,r*2+1,col);box(a-r,b,r*2+1,1,col);box(a,b,1,1,W)
 }
 function part(dx,dy,fn){
  const x0=X,y0=H;X=R(X+dx);H=R(H+dy);fn();X=x0;H=y0
 }
 function hub(a,b,r=4,rear=false){
  disc(a,b,r,K);disc(a,b+1,r-1,rear?S:A);disc(a,b,r-1,rear?D:C);
  disc(a,b,r-2,K);
  if(r>=6){
   for(let i=0;i<8;i++){
    const angle=i*PI/4+t*stride;
    box(a+R((r-3)*cos(angle))-1,b+R((r-3)*sin(angle))-1,2,2,i<4?A:C)
   }
   disc(a,b,3,D)
  }
  box(a-1,b-1,3,3,rear?S:B);
  box(a-1,b+1,2,1,rear?B:I);box(a-1,b+r-1,2,1,rear?B:G)
 }
 function lamp(a,b,r,glass=false){
  if(glass){
   disc(a,b,r+3,K);disc(a,b+1,r+2,G);disc(a,b,r+2,C);disc(a,b,r+1,D)
  }
  disc(a,b,r,U);disc(a,b,r-1,fire);disc(a,b+1,max(1,r-2),coal);
  gleam(a,b,2*r+3+R(pulse*2),fire);
  box(a,b-1,1,3,W);
  if(r>=4){
   box(a-2,b+2,2,1,W);box(a-3,b+1,1,1,Y);
   box(a-1,b-1,3,3,Y);box(a,b,2,1,W);box(a-1,b-r+1,3,1,coal)
  }
  if(flame)star(a,b,2+R(4*charge),Y)
 }
 function bird(){
  const bob=sin(4*t)*2;
  part(lean+jolt,27+bob-4*charge-(stun?5:0)-fall,()=>{
   const flap=R(sin(t*18)*3);
   for(let i=0;i<2;i++){
    const h=(i?10:18)+flap+(rush?-11:charge*4)-(stun?16:0),a=(i?-23:-12)-R(dead*14);
    for(let p=0;p<3;p++){
     const end=a-p*3,z=h-p*6-R(dead*p*6),base=i?-6:0;
     poly(K,base,6-p*3,end,z+2,end+2,z-4,base-3,0-p*3);
     line(i?B:S,2,base-3,4-p*3,end+2,z);
     line(i?I:L,1,base-5,6-p*3,end,z+1);
     box(end+1,z,2,1,i?G:A)
    }
    line(K,4,baseX(i),4,a,h+1);line(i?A:C,2,baseX(i),4,a,h+1);line(i?Y:G,1,baseX(i),5,a,h+2)
   }
   function baseX(i){return i?-5:1}
   line(K,3,-3,-4,-9,-13,-14,-14);line(A,1,-3,-4,-9,-13,-14,-14);
   line(K,3,5,-5,6,-13,10,-10);line(G,1,5,-5,6,-13,10,-10);
   box(-3,-13,6,5,D);box(-2,-12,4,1,G);
   if(!stun){box(-1,-16,2,3,V);gleam(0,-14,6,Z)}
   disc(0,0,11,K);disc(-1,1,9,C);
   poly(S,-11,2,-7,9,3,11,10,5,3,-4,-8,-6);
   line(B,3,-8,5,-5,9,4,10,7,8);line(I,1,-8,7,-4,10,4,10,6,9);
   line(G,1,-11,0,-5,-3,2,-4);hub(-7,1);
   lamp(5,0,6,true);
   line(K,3,-2,8,7,9,12,7);line(A,2,-2,9,7,10,12,8);
   line(Y,1,0,10,7,11,12,9);
   line(K,2,-3,10,-2,15,3,18);box(2,17,3,3,fire);box(3,18,1,1,Y)
  })
 }
 // The long hind link hinges in the opposite direction to the front one.
 function limb(a,b,side,back,big){
  const phase=pace+PI*(side+back),amp=big?9:7;
  const shift=back?(big?12:9):0;
  let toe=R(a+(side?2:-4)+shift+stride*amp*sin(phase)+
       (rush?(side?10:-8):0)+dead*(side?15:-13));
  const lift=R(max(0,cos(phase))*stride*7+(back?3:0));
  const knee=R((a+toe)/2+(side?-3:5)+shift*.3),joint=R(b*.62+lift*.4),
   ankle=R(toe+(side?-1:-4)),heel=R(b*.37+lift*.6);
  const metal=back?S:B,light=back?S:L;
  line(K,big?8:6,a,b,knee,joint,ankle,heel,toe,lift+4);
  line(back?D:S,big?5:3,a,b,knee,joint,ankle,heel,toe,lift+4);
  line(metal,2,a+1,b,knee+1,joint,ankle+1,heel,toe+1,lift+4);
  line(light,1,ankle+2,heel-1,toe+2,lift+4);
  line(back?U:A,2,knee-1,joint-1,ankle-1,heel);
  line(back?B:G,1,knee,joint-1,ankle,heel);
  hub(knee,joint,big?4:3,back);hub(ankle,heel,3,back);
  box(toe-3,lift,big?8:10,4,K);box(toe-2,lift+3,6,2,D);
  box(toe-2,lift+2,6,1,metal);box(toe+2,lift+2,2,1,back?B:G);
  if(!big)box(toe+5,lift+1,2,1,I)
 }
 function trunk(big){
  const r=big?11:8,span=big?14:10;
  poly(K,-span-8,-1,-span-7,9,-span,13,span,12,span+7,5,span+6,-5,span,-10,0,-6,-span,-8);
  poly(U,-span-6,-1,-span-6,8,-span,11,span,10,span+5,5,span+4,-3,span,-8,0,-3,-span,-6);
  for(let i=-span;i<=span;i+=4){
   line(K,3,i-2,8,i+1,-3);line(A,1,i-1,6,i+1,-1);box(i,0,1,2,coal)
  }
  poly(S,-span-6,5,-span,13,span-2,11,span+1,5,-3,4);
  line(B,3,-span-6,8,-span+1,12,span,11);
  line(I,1,-span-6,9,-span+1,13,span,12);
  for(let i=-span;i<5;i+=5){
   line(K,1,i+1,10,i+3,5);box(i+1,8,1,1,L)
  }
  for(let j of [-1,1])part(j*span+dead*j*9,-dead*3,()=>{
   disc(0,0,r,K);disc(-1,1,r-2,S);disc(-1,2,r-4,B);
   line(L,1,-r+3,5,-2,r-2,3,r-2);
   line(A,2,-r+2,-3,-4,-r+3,2,-r+2,r-2,-4);
   box(-r+3,-3,2,1,Y);hub(0,0,r-3);
   if(j===1)lamp(0,0,3)
  });
  box(-3,3,5,1,flame?coal:V);
  line(K,2,-span+5,-6,1,-9,span-5,-6);line(C,1,-span+5,-6,1,-9,span-5,-6)
 }
 function wolf(){
  const h=R(25+stride*abs(cos(pace))*3-charge*5-(rush?4:0)-(stun?6:0)-fall);
  const up=R(4*sin(t*4)+charge*4+dead*12);
  part(-13,h,()=>{
   line(K,7,1,1,-10,10,-19,12+up);line(C,3,0,2,-10,10,-19,12+up);
   poly(K,-6,8,-15,16+up,-29,16+up,-22,8+up,-17,7+up);
   poly(S,-8,9,-16,14+up,-26,15+up,-21,10+up,-16,9+up);
   line(L,1,-12,12+up,-18,14+up,-26,14+up);
   line(A,2,-17,14+up,-20,9+up);box(-23,13+up,3,1,Y);
   hub(-9,9,3)
  });
  for(let back=1;back>=0;back--)for(let side=0;side<2;side++)limb((side?10:-10)+lean,h,side,back,false);
  part(lean+jolt,h,()=>{
   poly(K,3,7,-1,17,9,15,14,21,24,13,22,-6,14,-10);
   poly(S,6,8,3,15,13,11,16,17,22,12,18,-5,12,-6);
   for(let n=0;n<3;n++)line(n?B:I,2,5+n*3,14-n*2,10+n*2,10-n*2);
   trunk(false);
   part(19+charge*3+dead*9,9-charge*6-(rush?4:0)-(stun?10:0),()=>{
    poly(K,-4,3,-8,15,1,9,6,13,7,7,11,1,17,-1,14,-8,3,-8,-4,-4,-10,-5);
    poly(B,-5,4,-6,12,1,7,5,10,5,6,10,1,4,-4,-3,-2,-7,-3);
    poly(U,-5,10,-2,4,0,7);line(I,1,-3,9,2,6,6,6,10,2);
    const jaw=flame?4:0;
    poly(K,0,-3,6,-7-jaw,14,-7-jaw,12,-10-jaw,3,-10-jaw,-2,-6);
    line(C,2,2,-6,5,-8-jaw,12,-8-jaw);
    line(I,1,6,-7-jaw,11,-7-jaw);
    poly(S,-1,-1,7,1,14,-2,12,-4,4,-4);
    line(G,1,8,0,14,-2);line(A,1,1,-2,6,-4,14,-4);
    for(let j of [7,10,13])box(j,-6,1,2,I);
    box(13,-3,3,2,K);
    hub(-3,0,4);
    poly(K,0,5,8,3,6,0,3,0);
    line(fire,2,2,3,6,2);box(5,2,2,1,Y);
    gleam(5,2,flame?9:5,fire);box(6,2,1,1,W);
    if(flame)line(coal,1,6,2,-1,3+R(2*pulse))
   })
  })
 }
 function antler(a,b,rear){
  const tilt=-(.07+.72*charge+(rush?.86:0)+(stun?.58:0)+dead*.9),
    ct=cos(tilt),st=sin(tilt);
  const project=(p,q)=>[R(a+p*ct-q*st),R(b+p*st+q*ct)];
  function tine(w,...path){
   let v=[];
   for(let i=0;i<path.length;i+=2)v.push(...project(path[i],path[i+1]));
   line(K,w+2,...v);line(rear?C:A,w,...v);
   line(rear?A:G,1,...v.map((n,i)=>n+(i%2&&w>2?1:0)));
   if(w<4){
    const [u,vv]=v.slice(-2);
    gleam(u,vv,flame?8:4,flame?fire:G);
    star(u,vv,flame?2:1,rear?G:Y)
   }
  }
  if(rear){
   tine(3,0,0,6,8,7,18,15,27,15,32);
   tine(2,7,18,5,27,1,31);tine(2,14,26,22,29,25,35);
   tine(2,6,8,13,14,19,14,24,20);
   tine(2,19,14,25,13,29,15);hub(...project(6,8),3,true)
  }else{
   tine(5,0,0,-6,8,-18,12,-27,22,-39,24,-46,30);
   tine(2,-38,24,-46,21,-55,24);
   tine(3,-26,21,-29,31,-36,37);
   tine(2,-29,31,-25,36,-25,43);
   tine(2,-17,12,-26,10,-33,12);
   tine(3,-6,8,-9,19,-6,25,-9,34);
   tine(2,-9,19,-17,24,-17,31);
   tine(2,-6,25,-1,28,0,35);
   for(let [u,v] of [[-6,8],[-27,22],[-39,24]]){
    const pt=project(u,v);hub(...pt,3);box(pt[0],pt[1],1,1,Y)
   }
   const [px,py]=project(-38,24);
   const tug=R(2*sin(4*t)-4*stride);
   line(K,1,px,py-2,px+tug,py-10);
   line(G,1,px+tug,py-7,px+tug-2,py-10,px+tug,py-13,px+tug+2,py-10,px+tug,py-7);
   box(px+tug,py-10,1,1,Y)
  }
 }
 function stag(){
  const h=R(41+stride*abs(cos(pace))*3-charge*7-(rush?5:0)-(stun?8:0)-fall);
  for(let back=1;back>=0;back--)for(let side=0;side<2;side++)limb((side?14:-14)+lean,h,side,back,true);
  part(lean+jolt,h,()=>{
   const drop=R(charge*13+(rush?14:0)+(stun?11:0)-sin(t*3));
   const a=22+R(drop*.55)+dead*8,b=20-drop;
   poly(K,-17,6,-25,15,-30,14,-28,6,-17,-2);
   line(B,3,-17,3,-26,11,-27,8);line(G,1,-22,9,-28,12);
   antler(a+1,b+3,true);
   poly(K,1,10,a-8,b+9,a+5,b+4,22,-4,16,-14,9,-9);
   poly(C,5,9,a-7,b+7,a+2,b,20,-4,16,-10,13,-3);
   for(let j=0;j<5;j++){
    const u=7+(a-13)*j/5,v=9+(b-4)*j/5;
    line(K,4,u,v,u+11,v-6);line(B,2,u,v,u+10,v-6);
    line(I,1,u+2,v,u+6,v-2);box(u+9,v-5,2,1,Y)
   }
   trunk(true);
   part(a,b,()=>{
    antler(-4,4,false);
    poly(K,-5,7,-17,7,-14,1,-6,-3,-2,-8,3,-10,8,-15,14,-13,13,-6,9,0,6,8);
    poly(C,-6,6,-15,6,-12,3,-7,2);line(Y,1,-14,6,-8,6);
    poly(B,-7,3,-1,6,6,6,9,-1,12,-8,7,-12,-4,-5);
    poly(L,-5,3,1,5,6,5,8,0,2,1);
    poly(S,-5,-2,3,-1,7,-9,1,-7);
    line(I,2,4,5,7,2,11,-7);
    line(G,2,-1,6,6,7,8,4);line(Y,1,1,7,5,7);
    line(A,2,2,-5,8,-11,12,-9);box(9,-12,5,3,D);box(11,-10,2,1,G);
    hub(-4,0,5);box(-5,0,2,1,V);
    poly(K,0,2,7,0,6,-4,3,-4);
    line(fire,2,2,0,5,-2);gleam(5,-2,flame?10:6,fire);
    line(Y,1,3,0,5,-1);box(5,-1,1,1,W);
    if(flame)line(coal,1,5,-2,14,-2);
    const end=R(3*sin(t*3)-stride*4);
    line(K,2,2,-8,end+2,-19);line(G,1,2,-8,end+2,-16);
    box(end,-20,5,5,K);box(end+1,-19,3,3,A);box(end+2,-18,1,2,Y)
   })
  })
 }
 if(kind===2)stag();else if(kind===1)wolf();else bird();
 if(stun&&!dead)for(let i=0;i<3;i++){
  const phase=t*5+i*2*PI/3;
  star((kind===0?0:20)+R(cos(phase)*12),[45,49,77][kind]+R(sin(phase)*3),i===1?2:1,Y)
 }
 if(hurt>0||dead>0){
  c.globalCompositeOperation='source-atop';
  c.globalAlpha=min(1,hurt*.86+sin(PI*dead)*.72);
  box(-88,-13,176,132,dead?G:W);
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
 c.resetTransform();
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.translate(R(x),R(y));ctx.scale(dir<0?-1:1,1);
 if(!dead)ctx.drawImage(page,-88,-119);
 else{
  ctx.globalAlpha*=1-dead;
  for(let i=0;i<132;i+=4){
   const z=dead*sin(97*i+kind);
   ctx.drawImage(page,0,i,176,4,-88+R(z*17),i-119-R(abs(z)*12),176,4)
  }
 }
 ctx.restore()
}
