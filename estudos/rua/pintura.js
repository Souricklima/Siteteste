// Pintura limpa: cor chapada, sombra azul de borda dura, traço fino. Sem sujeira, sem rachadura.
let s=7; export const semeia=n=>{s=n}; export const R=(a=0,b=1)=>{s=(s*16807)%2147483647;return a+(b-a)*(s/2147483647)};
export const AZ=a=>`rgba(38,52,98,${a})`, BR=a=>`rgba(255,255,255,${a})`, TR=a=>`rgba(28,32,52,${a})`;
export const poli=(c,p,cor)=>{c.fillStyle=cor;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill()};
export const ret=(c,x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(x,y,w,h)};
export const linha=(c,p,w=3,cor=TR(.8))=>{c.strokeStyle=cor;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()};
export function base(c,w,h,cor,{n=5,a=.05,topo=0,pe=0}={}){ ret(c,-9,-9,w+18,h+18,cor);
  for(let i=0;i<n;i++){const x=R(-.1,.9)*w,y=R(0,1)*h,L=R(.12,.4)*w,A=R(.03,.1)*h;poli(c,[[x,y],[x+L*.9,y-A*.2],[x+L,y+A*.7],[x+L*.3,y+A]],i%2?AZ(a):BR(a*1.6))}
  if(topo){const g=c.createLinearGradient(0,0,0,h*.5);g.addColorStop(0,AZ(topo));g.addColorStop(1,AZ(0));ret(c,-9,-9,w+18,h+18,g)}
  if(pe){const g=c.createLinearGradient(0,h*.6,0,h);g.addColorStop(0,AZ(0));g.addColorStop(1,AZ(pe));ret(c,-9,-9,w+18,h+18,g)} }
export const luz=(c,w,h,a=.45,e=4)=>{ret(c,0,0,w,e,BR(a));ret(c,0,0,e*.8,h,BR(a*.7));ret(c,0,h-e,w,e,AZ(a*.5))};
export function parede(c,w,h,cor,bar,m=100){ base(c,w,h,cor,{n:9,a:.035,pe:.07}); if(bar){const y=h-m*.75;ret(c,-9,y,w+18,h,bar);ret(c,-9,y,w+18,5,BR(.4));ret(c,-9,y-4,w+18,4,TR(.45))}
  for(let i=0;i<7;i++){const x=R(.04,.92)*w,y=R(.1,.85)*h;linha(c,[[x,y],[x+R(12,34),y]],2,TR(.22));linha(c,[[x+R(4,12),y+9],[x+R(20,40),y+9]],2,TR(.16))} }
export function tijolinho(c,w,h,cor,m=100){ parede(c,w,h,cor,null,m); for(let i=0;i<16;i++){const x=Math.round(R(0,w/44))*44,y=Math.round(R(1,h/20))*20,k=1+(R(0,2.9)|0);for(let j=0;j<k;j++)for(let r=0;r<2;r++){const a=x+j*44+r*22,b=y+r*20;ret(c,a,b,40,16,i%3?AZ(.1):BR(.16));linha(c,[[a,b+17],[a+40,b+17],[a+40,b+3]],1.8,TR(.3))}} }
export function telha(c,w,h,cor){ base(c,w,h,cor,{n:2,a:.05}); ret(c,-9,-9,w*.2+9,h+18,AZ(.22));ret(c,w*.82,-9,w,h+18,AZ(.3));ret(c,w*.34,h*.12,w*.12,h*.74,BR(.3));ret(c,-9,-9,w+18,h*.1+9,AZ(.3));ret(c,-9,h*.95,w+18,h,BR(.3)) }
export function vidro(c,w,h,{cort=0}={}){ base(c,w,h,'#3d5f69',{n:0}); poli(c,[[0,h],[0,h*.55],[w,h*.75],[w,h]],'#4a717a');
  if(cort){poli(c,[[-9,-9],[w*.42,-9],[w*.3,h*.55],[w*.16,h+9],[-9,h+9]],'#dfe3dc');for(const x of [.07,.16,.25])linha(c,[[w*x,0],[w*x*.8,h]],2.4,AZ(.3))}
  poli(c,[[w*.52,-9],[w*.76,-9],[w*.4,h+9],[w*.16,h+9]],'rgba(190,225,228,.34)');poli(c,[[w*.84,-9],[w*.92,-9],[w*.56,h+9],[w*.48,h+9]],'rgba(190,225,228,.34)'); ret(c,-9,-9,w+18,h*.13+9,TR(.45));ret(c,-9,-9,w*.06+9,h+18,TR(.32)) }
export function porta(c,w,h,cor){ base(c,w,h,cor,{n:3});for(const [y,a] of [[.08,.3],[.45,.22],[.73,.2]])for(const x of [.13,.55]){ret(c,w*x,h*y,w*.32,h*a,AZ(.2));ret(c,w*x+5,h*y+7,w*.32-5,h*a-7,cor);linha(c,[[w*x,h*(y+a)],[w*x,h*y],[w*(x+.32),h*y]],3,TR(.65));linha(c,[[w*x,h*(y+a)],[w*(x+.32),h*(y+a)],[w*(x+.32),h*y]],3,BR(.5))}luz(c,w,h,.3)}
export function aco(c,w,h,cor){ base(c,w,h,cor,{n:3}); for(let y=0;y<h;y+=17){ret(c,-9,y,w+18,5,BR(.4));ret(c,-9,y+13,w+18,3,TR(.45))} ret(c,-9,h-26,w+18,26,'#5b6672');ret(c,w*.45,h-19,w*.1,9,TR(.8)) }
export function placa(c,w,h,cor,txt,ct,{f='900',tam=.62,borda=BR(.9),sub,rot}={}){ base(c,w,h,cor,{n:3,a:.04}); c.strokeStyle=borda;c.lineWidth=h*.035;c.strokeRect(h*.08,h*.08,w-h*.16,h-h*.16); c.textAlign='center';c.textBaseline='middle';
  const escreve=(t,y,p,larg)=>{c.font=`${f} ${p}px "Archivo Black","Liberation Sans",Arial,sans-serif`;const m=c.measureText(t).width,k=Math.min(1.25,larg/m);c.save();c.translate(w/2,y);c.scale(k,1);c.fillStyle=TR(.5);c.fillText(t,p*.05,p*.06);c.fillStyle=ct;c.fillText(t,0,0);c.restore()};
  if(rot){const L=[...txt];L.forEach((l,i)=>escreve(l,h*.08*(w/h)+ (h-h*.16*(w/h))*(i+.62)/(L.length+.2),w*.62,w*.6))} else {escreve(txt,h*(sub?.42:.54),h*tam,w-h*.6);if(sub)escreve(sub,h*.77,h*.2,w*.72)} }
export function copa(c,w,h,cor,cl){ ret(c,-9,-9,w+18,h+18,cor);for(let i=0;i<26;i++){const x=R(0,w),y=R(0,h)*.95,r=R(.05,.11)*w,k=y<h*.5;c.fillStyle=k?cl:AZ(.2);c.beginPath();for(let j=0;j<3;j++)c.arc(x+j*r*.8,y+(j%2)*r*.4,r*.55,0,7);c.fill()}for(let i=0;i<14;i++){const x=R(.05,.9)*w,y=R(.05,.9)*h;c.strokeStyle=TR(.5);c.lineWidth=2.2;c.beginPath();c.arc(x,y,R(8,15),3.4,5.9);c.stroke()} }
export function asfalto(c,w,h){ base(c,w,h,'#8b8d92',{n:7,a:.045});for(let i=0;i<9;i++){const x=R(.05,.9)*w,y=R(.05,.95)*h;linha(c,[[x,y],[x+R(14,46),y+R(-3,3)]],2.4,TR(.2))} }
export function calcada(c,w,h){ base(c,w,h,'#c3c5c2',{n:4,a:.04});for(const k of [0,.5]){linha(c,[[w*k,-9],[w*k,h+9]],3.4,TR(.38));linha(c,[[-9,h*k],[w+9,h*k]],3.4,TR(.38))}if(R()>.55)ret(c,w*.5+3,h*.5+3,w*.5,h*.5,AZ(.07));if(R()>.6)ret(c,3,3,w*.5-5,h*.5-5,BR(.16)) }
export function kombiL(c,w,h){ ret(c,-9,-9,w+18,h+18,'#f1efe6');ret(c,-9,h*.5,w+18,h,'#4aa79a');ret(c,-9,h*.47,w+18,h*.035,'#f1efe6');linha(c,[[0,h*.5],[w,h*.5]],4);ret(c,-9,h*.9,w+18,h*.2,'#3a4553');
  for(const [x,l] of [[.035,.16],[.225,.17],[.42,.17],[.615,.17],[.81,.15]]){ret(c,w*x,h*.13,w*l,h*.27,'#3d5f69');poli(c,[[w*(x+l*.4),h*.13],[w*(x+l*.7),h*.13],[w*(x+l*.35),h*.4],[w*(x+l*.05),h*.4]],'rgba(190,225,228,.4)');linha(c,[[w*x,h*.13],[w*(x+l),h*.13],[w*(x+l),h*.4],[w*x,h*.4],[w*x,h*.13]],5)}
  for(const x of [.21,.405,.6])linha(c,[[w*x,h*.08],[w*x,h*.88]],3,TR(.55));ret(c,w*.37,h*.57,w*.025,h*.03,TR(.8)) }
export function kombiF(c,w,h){ ret(c,-9,-9,w+18,h+18,'#f1efe6');poli(c,[[-9,h*.42],[w*.5,h*.78],[w+9,h*.42],[w+9,h+9],[-9,h+9]],'#4aa79a');linha(c,[[0,h*.42],[w*.5,h*.78],[w,h*.42]],5);
  for(const x of [.1,.53]){ret(c,w*x,h*.12,w*.37,h*.25,'#3d5f69');poli(c,[[w*(x+.18),h*.12],[w*(x+.28),h*.12],[w*(x+.16),h*.37],[w*(x+.06),h*.37]],'rgba(190,225,228,.4)');linha(c,[[w*x,h*.12],[w*(x+.37),h*.12],[w*(x+.37),h*.37],[w*x,h*.37],[w*x,h*.12]],5)}
  for(const x of [.2,.8]){c.fillStyle='#fff6d8';c.strokeStyle=TR(.85);c.lineWidth=6;c.beginPath();c.arc(w*x,h*.64,h*.085,0,7);c.fill();c.stroke()}ret(c,-9,h*.88,w+18,h*.08,'#e9e7dd');linha(c,[[0,h*.88],[w,h*.88]],4) }
export function ar(c,w,h){ base(c,w,h,'#e6e8e6',{n:1});c.fillStyle='#56636e';c.beginPath();c.arc(w*.38,h*.5,h*.36,0,7);c.fill();for(let i=0;i<6;i++){const a=i*1.047;linha(c,[[w*.38,h*.5],[w*.38+Math.cos(a)*h*.34,h*.5+Math.sin(a)*h*.34]],4,BR(.55))}c.strokeStyle=TR(.8);c.lineWidth=4;c.beginPath();c.arc(w*.38,h*.5,h*.37,0,7);c.stroke();for(let i=0;i<5;i++)linha(c,[[w*.76,h*(.22+i*.13)],[w*.93,h*(.22+i*.13)]],4,TR(.5)) }
