import math
K,V,Y,T,C,P='#20123a','#f2402b','#ffc630','#12a594','#fff1d6','#ff7d9c'
o=[];a=o.append;n=[0]
def p(d,f,extra=''): a(f'<path d="{d}" fill="{f}" {extra}/>')
def l(d,c,w,extra=''): a(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>')
def c(x,y,r,f): a(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"/>')
def som(d,sh,cor,pat='h'): # forma chapada + sombra em trama recortada dentro dela
    n[0]+=1; i=f'k{n[0]}'; a(f'<clipPath id="{i}"><path d="{d}"/></clipPath>'); p(d,cor); a(f'<path d="{sh}" fill="url(#{pat})" clip-path="url(#{i})"/>')
def g(t): a(f'<g transform="{t}">')
def G(): a('</g>')

def casa(x,w,h,cor,esc,teto,torto,jan,porta,extra=''):
    g(f'translate({x},770)'); b=w*.40; t=w*.54; s=torto
    corpo=f'M{-b},0 Q{-b-14+s*.3},{-h*.5} {-t+s},{-h} L{t+s},{-h} Q{b+16+s*.3},{-h*.5} {b},0 Z'
    som(corpo,f'M{b*.25},0 L{t*.45+s},{-h} L{t+s+30},{-h} L{b+40},0 Z',cor,'hc')
    # telhado: chapéu mole, com poucas telhas gigantes
    e=t+44; H=h*.42
    if teto:
        som(f'M{-e+s},{-h+26} Q{-e*.62+s},{-h-H*.45} {-t*.45+s*1.5},{-h-H} Q{s*1.6},{-h-H*1.16} {t*.52+s*1.5},{-h-H*.9} Q{e*.66+s},{-h-H*.4} {e+s},{-h+34} '+''.join(f'q{-e*2/10:.0f},{34 if k%2==0 else 30} {-e*2/5:.0f},{-1.6} ' for k in range(5))+'Z',f'M{s+t*.2},{-h+80} L{s*1.5+t*.2},{-h-H*1.3} L{e+s+60},{-h-H} L{e+s+60},{-h+90} Z',teto,'hc')
        for k in range(1,5):
            q=-e+e*2/5*k; l(f'M{q+s:.0f},{-h+24} Q{q*.72+s*1.2:.0f},{-h-H*.35:.0f} {q*.45+s*1.5:.0f},{-h-H*.82:.0f}',K,5,'opacity=".85"')
    else: p(f'M{-t-16+s},{-h-34} L{t+22+s},{-h-22} L{t+14+s},{-h+22} L{-t-10+s},{-h+14} Z',esc)
    for (jx,jy,jw,jh,r) in jan:
        g(f'translate({jx},{-jy}) rotate({r})'); p(f'M{-jw/2-9},{-jh/2-9} L{jw/2+12},{-jh/2-4} L{jw/2+7},{jh/2+11} L{-jw/2-12},{jh/2+7} Z',C); p(f'M{-jw/2},{-jh/2} L{jw/2},{-jh/2+4} L{jw/2-3},{jh/2} L{-jw/2+2},{jh/2-3} Z',K)
        for q in (-.22,.12,.4): l(f'M{jw*q},{-jh/2+4} q6,{jh*.45} 0,{jh-6}',C,5)
        G()
    px,pw,ph,pc=porta; p(f'M{px-pw/2},0 L{px-pw/2-8},{-ph} Q{px},{-ph-34} {px+pw/2+6},{-ph+6} L{px+pw/2},0 Z',pc); c(px+pw*.25,-ph*.45,6,C)
    a(extra); G()

def poste(x,s,alt):
    l(f'M{x},790 Q{x+s*.2},{790-alt*.5} {x+s},{790-alt}',K,17); l(f'M{x+s-62},{800-alt+18} L{x+s+66},{790-alt+34}',K,13)

# ---------- fundo
a(f'<rect x="-60" y="-60" width="1920" height="1120" fill="{Y}"/>'); c(1240,330,235,C); c(1240,330,235,'url(#b)')
for x,h in ((90,150),(330,120),(620,170),(900,110),(1130,160),(1420,130),(1690,165)): p(f'M{x-120},790 L{x-140},{640-h} L{x-20},{600-h} L{x+110},{650-h} L{x+130},790 Z','#f7a92b')
poste(505,-46,610); poste(1105,40,640); poste(1660,-30,600)
for d in (0,26,52): l(f'M-20,{150+d} Q230,{330+d} {459-50+d*2},{205+d*.2} Q790,{420+d} {1145-50+d*2},{178+d*.3} Q1400,{380+d} {1630-50+d*2},{214+d*.2} Q1740,{270+d} 1830,{250+d}',K,4)
varal=f'<path d="M-150,-128 Q0,-78 165,-140" fill="none" stroke="{K}" stroke-width="4"/><path d="M-112,-116 l44,12 l-7,62 l-42,-8 Z" fill="{C}"/><path d="M-44,-100 l50,3 l4,84 l-20,0 l-7,-52 l-9,52 l-20,-3 Z" fill="{K}"/><path d="M30,-96 l58,-14 l10,48 l-54,12 Z" fill="{Y}"/>'
casa(150,300,300,V,K,'#3a55d9',-34,[(-62,206,74,92,-5),(66,214,52,60,6)],(8,76,120,K),varal)
par=f'<path d="M10,-300 L24,-372" stroke="{K}" stroke-width="12"/><g transform="translate(34,-425) rotate(-28)"><ellipse rx="126" ry="82" fill="{C}"/><ellipse rx="126" ry="82" fill="url(#hc)"/><path d="M0,0 L30,-104" stroke="{K}" stroke-width="8"/><circle cx="32" cy="-110" r="15" fill="{V}"/></g>'
casa(468,250,258,T,K,None,26,[(56,164,62,96,7)],(-46,72,136,V),par)
casa(770,300,330,C,K,T,30,[(-72,222,56,74,-6),(74,196,92,66,5)],(-10,84,132,V))
cx=f'<g transform="translate(-34,-306) rotate(-6)"><path d="M-66,0 L-78,-92 Q0,-122 80,-88 L64,4 Q0,18 -66,0 Z" fill="#3a55d9"/><path d="M-90,-90 Q0,-140 92,-84 L88,-68 Q0,-104 -86,-72 Z" fill="{K}"/></g>'
casa(1350,300,270,P,V,None,-24,[(-78,160,78,70,-4),(82,176,48,92,8)],(6,78,128,T),cx)
casa(1650,290,320,'#8a5be0',K,T,24,[(-58,216,84,64,5),(70,208,50,86,-7)],(4,80,128,C))
# muros baixos e tortos, calçada e rua
for x,w,h,cor in ((-10,150,74,C),(262,120,62,T),(560,110,78,P),(925,190,60,C),(1185,60,80,V),(1470,86,64,P),(1780,120,76,Y)): som(f'M{x-w/2},792 L{x-w/2-8},{792-h} Q{x},{780-h-10} {x+w/2+8},{792-h+8} L{x+w/2},792 Z',f'M{x},800 L{x+10},{780-h-20} L{x+w},{780-h} L{x+w},800 Z',cor,'hc')
p('M-60,786 Q900,772 1860,788 L1860,836 Q900,818 -60,834 Z',C); 
for x in range(60,1800,150): l(f'M{x},{790} l-12,38',K,4)
p('M0,832 Q900,816 1800,834 L1860,836 L1860,1060 L-60,1060 L-60,834 Z',K)
for x in (60,420,820,1220,1590): p(f'M{x},962 l190,-7 l8,17 l-196,8 Z',C)

# ---------- ruivo: uma vareta. Tudo comprido e fino, menos o pé e o nariz
SK='#ffb48c'; RU='#ff6a1f'
g('translate(322,925)')
c(-118,-24,24,T);c(-118,-24,9,C);c(150,-28,28,T);c(150,-28,10,C)
l('M-118,-40 L70,-34 Q112,-40 122,-90 L92,-356',T,17); l('M52,-362 L134,-350',K,18)
l('M-34,-250 Q-110,-190 -206,-196',K,1); 
som('M-58,-262 Q-60,-214 -148,-196 L-262,-226 L-286,-126 Q-160,-104 -84,-136 Q-6,-176 6,-250 Z','M-300,-150 L-60,-190 L40,-240 L20,-90 L-300,-90 Z','#6a2a86')
p('M-268,-224 Q-292,-240 -330,-226 Q-352,-180 -330,-118 Q-300,-112 -290,-128 Z',C); l('M-333,-222 Q-356,-178 -334,-116',V,12)
som('M-58,-262 L14,-262 Q16,-160 52,-66 L-66,-60 Q-52,-170 -58,-262 Z','M-10,-270 L60,-270 L80,-40 L0,-40 Z','#6a2a86')
p('M-62,-68 Q-10,-92 62,-66 Q104,-62 98,-36 L-64,-36 Z',C); l('M-62,-36 L98,-36',V,12)
som('M-60,-256 Q-70,-370 -34,-452 L30,-448 Q32,-350 18,-254 Z','M-6,-470 L60,-470 L50,-240 L-16,-240 Z','#8fe0b8')
for y in (-420,-376,-332,-288): l(f'M-56,{y+8} Q-10,{y+20} 26,{y+6}',C,13)
p('M-60,-440 L-156,-426 Q-172,-350 -146,-286 L-62,-290 Z',C); l('M-150,-372 L-66,-376',K,8); l('M-46,-446 Q-20,-380 -56,-300',K,11)
l('M10,-430 Q58,-392 86,-358',SK,21); c(90,-358,19,SK)
l('M-34,-436 Q-126,-470 -112,-560',SK,21); g('translate(-112,-566) rotate(-17)'); p('M-11,34 L-9,-60 Q-32,-190 -18,-232 Q0,-254 20,-232 Q32,-190 10,-60 L11,34 Z','#c9793a'); p('M2,30 L4,-60 Q24,-190 12,-240 L30,-220 Q30,-180 12,-60 Z',K,'opacity=".35"'); G(); c(-112,-562,23,SK)
l('M-6,-446 L2,-488',SK,28)
p('M-52,-640 L36,-636 L42,-590 L150,-560 Q172,-540 146,-528 L48,-534 L42,-512 L54,-500 L36,-462 Q-10,-462 -44,-510 Z',SK); p('M44,-534 L146,-528 Q160,-534 160,-546 L60,-552 Z',K,'opacity=".25"')
p('M-4,-512 L50,-506 L40,-484 L4,-488 Z',C); l('M-4,-512 L50,-506 L40,-484 L4,-488 Z',K,6); l('M14,-510 L14,-488 M30,-508 L28,-486',K,4)
c(-42,-568,19,SK); l('M-48,-572 q8,-8 10,8',K,5)
p('M-4,-622 L52,-616 L48,-568 L0,-572 Z',C); l('M-4,-622 L52,-616 L48,-568 L0,-572 Z M-4,-604 L-44,-588',K,10); c(34,-590,9,K); l('M-8,-640 L56,-620',K,13)
p('M-60,-560 Q-84,-640 -52,-668 Q-120,-690 -96,-742 Q-60,-704 -36,-712 Q-60,-770 0,-792 Q-10,-744 30,-734 Q70,-742 70,-776 Q108,-700 48,-660 Q20,-640 -14,-640 Q-40,-620 -40,-590 Z',RU); l('M-60,-690 Q-20,-660 34,-690 M-20,-740 Q0,-706 40,-716',K,5)
G()

# ---------- menina: tudo é círculo. O cabelo é maior que ela
SM='#8a4326'
g('translate(705,925) rotate(-25)')
def roda(x,y,r): a(f'<circle cx="{x}" cy="{y}" r="{r+15}" fill="none" stroke="{C}" stroke-width="7"/>'); a(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{K}" stroke-width="25"/>'); a(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{C}" stroke-width="4" stroke-dasharray="26 18"/>'); c(x,y,11,V)
roda(0,-78,64); roda(262,-78,64)
l('M0,-78 L78,-176 L212,-196 L104,-84 L0,-78 M104,-84 L70,-196',V,17); l('M262,-78 L206,-246',V,17); l('M206,-246 Q226,-286 178,-292',K,17); l('M44,-204 L98,-202',K,20)
G()
g('translate(740,925)')
som('M-44,-290 Q-90,-190 0,-160 L10,-64 L104,-88 Q118,-190 50,-280 Z','M20,-300 L140,-300 L130,-50 L40,-50 Z',T); p('M2,-74 Q50,-104 108,-92 Q140,-82 132,-54 L6,-44 Z',C); l('M8,-46 L130,-56',V,12)
g('translate(-88,-420) rotate(-14)'); p('M-74,-66 Q0,-86 66,-62 L72,70 Q0,88 -70,66 Z',V); p('M-74,-66 Q0,-86 66,-62 L68,-30 Q0,-50 -73,-32 Z',K); c(0,18,26,Y); G()
som('M-52,-284 Q-84,-400 -20,-462 Q60,-474 92,-420 Q92,-340 52,-268 Z','M30,-480 L120,-480 L110,-250 L10,-250 Z',C); l('M-54,-330 Q10,-306 74,-330',V,16); l('M-60,-364 Q10,-340 84,-366',V,16)
l('M-6,-420 Q70,-330 128,-308',SM,25); c(134,-306,20,SM)
g('translate(40,-575)')
for x,y,r in ((-92,-20,84),(-164,-76,78),(-110,-142,86),(-20,-158,72),(-198,8,62),(-134,62,62),(-218,-140,54)): c(x,y,r,K)
for d in ('M-190,-150 q22,-34 56,-20','M-120,-196 q30,-24 60,2','M-222,-60 q8,-40 44,-34','M-150,20 q34,20 58,-10','M-70,-130 q26,-22 50,0'): l(d,'#6a45b8',9)
l('M-14,96 L2,60',SM,40); c(0,0,82,SM); p('M62,-28 L132,14 Q136,32 110,34 L66,36 Z',SM); p('M-4,82 Q50,76 78,30 L40,14 Q0,40 -40,72 Z',K,'opacity=".28"')
p('M-82,-10 Q-84,-92 10,-88 Q-20,-50 -52,6 Z',K); l('M-78,-30 Q-50,-78 4,-88',P,17)
p('M20,36 L88,40 Q80,82 30,74 Z',C); l('M20,36 L88,40 Q80,82 30,74 Z M42,38 L46,74 M64,40 L64,70',K,5)
c(36,-14,23,C); c(48,-10,10,K); l('M8,-46 L68,-26',K,14); a(f'<circle cx="-34" cy="66" r="23" fill="none" stroke="{Y}" stroke-width="10"/>'); c(-34,22,15,SM); l('M-38,18 q8,-6 8,10',K,5)
G()
l('M44,-436 Q160,-470 268,-566',SM,27)
g('translate(282,-580) rotate(-42)'); c(0,0,27,SM); 
for r,L in ((-46,58),(-16,70),(12,70),(40,56)): l(f'M0,0 L{L*math.cos(math.radians(r)):.0f},{L*math.sin(math.radians(r)):.0f}',SM,17)
G(); G()

# ---------- do skate: um triângulo. Calça enorme, cabeça pequena, nariz na frente de tudo
SH='#c8672f'; J='#3a55d9'
g('translate(1330,925)')
for q in ((-250,-14,60),(-300,-46,44),(-330,-8,30)): c(*q,C)
g('rotate(-7)'); c(-118,-20,25,Y);c(122,-20,25,Y);c(-118,-20,9,K);c(122,-20,9,K); l('M-216,-74 Q-190,-50 -140,-50 L150,-50 Q196,-50 222,-80',V,20)
som('M20,-262 Q-190,-330 -206,-196 L-236,-84 L-32,-74 Q-46,-150 40,-176 Z','M-110,-60 L-90,-250 L60,-290 L60,-60 Z',J)
som('M-20,-268 Q190,-350 214,-206 L262,-88 L40,-74 Q60,-160 -20,-176 Z','M150,-60 L140,-330 L300,-330 L300,-60 Z',J)
for x in (-228,46): p(f'M{x},-92 Q{x+40},-134 {x+110},-116 Q{x+212},-112 {x+214},-62 L{x+2},-58 Z',C); l(f'M{x+4},-60 L{x+212},-64',K,13); l(f'M{x+70},-120 l16,34 M{x+98},-120 l14,32',K,8)
G()
l('M-46,-404 Q-190,-330 -262,-52',SH,31); g('translate(-266,-40)')
c(0,0,29,SH)
for x,y in ((-62,18),(-44,34),(-14,40),(32,32)): l(f'M0,0 L{x},{y}',SH,18)
G()
som('M-66,-250 Q-108,-380 -58,-446 L70,-452 Q104,-360 72,-246 Z','M6,-470 L130,-470 L110,-230 L-10,-230 Z',V)
l('M50,-424 Q176,-452 172,-606',SH,31); 
g('translate(196,-650) rotate(-13)'); p('M-150,20 L150,20 L132,54 L-134,54 Z',V); p('M-150,20 L-120,-26 L128,-26 L150,20 Z','#ffb02e'); 
for x,y in ((-84,2),(-34,-8),(18,6),(66,-8),(104,6)): a(f'<ellipse cx="{x}" cy="{y}" rx="19" ry="8" fill="{V}"/>')
p('M-120,-26 L-150,-150 L112,-154 L128,-26 Z',C); p('M-120,-26 L-150,-150 L-92,-151 L-66,-26 Z',V); p('M-14,-26 L-34,-152 L24,-153 L42,-26 Z',V); G()
c(174,-606,28,SH); l('M166,-624 l30,-14 M172,-606 l34,-10',SH,17)
l('M-4,-440 L-10,-480',SH,44)
g('translate(-10,-560) rotate(5)')
p('M66,-62 L-40,-70 L-60,-34 L-196,-6 Q-222,20 -190,40 L-70,34 L-62,60 Q-40,112 10,104 L70,52 Z',SH); p('M-70,34 L-190,40 Q-212,30 -208,14 L-80,12 L0,60 L70,20 L70,52 L10,104 Q-40,112 -62,60 Z',K,'opacity=".24"')
p('M-66,46 L36,28 Q30,86 -34,88 Z',C); l('M-66,46 L36,28 Q30,86 -34,88 Z M-34,42 L-20,86 M-4,36 L4,80',K,5)
c(64,2,31,SH); l('M56,-6 q18,-12 18,14',K,6)
p('M-52,-36 L2,-42 L-2,-2 L-56,-4 Z',C); c(-40,-16,11,K); l('M-72,-32 L10,-62',K,18)
p('M-34,-66 Q-20,-152 70,-140 Q120,-116 108,-40 L70,-36 Z',V); p('M92,-70 Q180,-56 204,-10 Q150,-14 100,-34 Z',V); p('M92,-70 Q180,-56 204,-10 Q150,-30 100,-46 Z',K,'opacity=".4"')
p('M34,-120 Q-20,-216 -128,-170 Q-196,-132 -164,-76 Q-150,-118 -112,-112 Q-60,-104 -44,-60 Q0,-66 34,-120 Z',K); l('M-140,-132 Q-80,-168 -14,-112 M-96,-134 Q-60,-138 -34,-94','#6a45b8',7)
G(); G()
# fatia no ar
g('translate(1035,150) rotate(-24)'); p('M-52,-22 L60,-34 L10,84 Z','#ffb02e'); l('M-54,-24 L62,-36',V,20); c(4,2,12,V); c(18,34,10,V); l('M10,84 q-4,34 12,56',Y,9); G()

svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1800 1000" width="1800" height="1000"><defs>
<pattern id="h" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="13" height="5" fill="{K}"/></pattern>
<pattern id="hc" width="17" height="17" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="17" height="6" fill="{K}" opacity=".42"/></pattern>
<pattern id="b" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="11" cy="11" r="5" fill="{Y}"/></pattern>
<filter id="mao" x="-40" y="-40" width="1880" height="1080" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="grao" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .85  0 0 0 7 -4.3"/></filter></defs>
<g filter="url(#mao)">{"".join(o)}</g><rect width="1800" height="1000" filter="url(#grao)" opacity=".28"/></svg>'''
open('prancha.svg','w').write(svg); open('p.html','w').write(f'<body style="margin:0">{svg}</body>')
