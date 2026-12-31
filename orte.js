// So sehen die Häuser an der Strecke wirklich aus: abgelesen aus Christophs Videos vom 26.12.2026.
// Schlüssel: Nummer des Hauses in land.json. t: Wand, f: Farbe, h: Wandhöhe, r: Dachfarbe, s: Sockel [Wand, Farbe, Höhe]
// Wände: 0 Fachwerk, 1 Putz, 2 Klinker, 3 Halle, 4 Schiefer, 5 Sandstein, 6 rotes Fachwerk, 7 grüne Schindeln, 8 Putz ohne Fenster, 9 Bruchstein ohne Fenster, 10 Putz ohne Läden
const W=[1,1,1],CR=[1,.90,.70],GELB=[1,.80,.42],GOLD=[1,.55,.07],HB=[.42,.62,.95],BEIGE=[.72,.56,.36],ORA=[1,.50,.20];
const O=[1.35,1.05,.90],B=[.27,.48,.62],S=[.17,.40,.62],R=[.55,.52,.52],SW=[.62,.55,.50],ST=[9,SW,1.1],ST2=[9,SW,2.6],ZI=[2,[1,.8,.7],2.6];
// Die Strecke beginnt seit dem 28.12.2026 weiter hinten in der Hauptstraße. Alle Streckenpunkte hier zählen noch vom alten Anfang, V Punkte kommen davor.
export const V=64;const vor=(l,m=1)=>l.map(q=>q.map((v,k)=>k<m?v+V:v));
export const HAUS={
 // Konradsdorf: Schule mit flachen Dächern, Hofgut mit Scheunen, die alte Klosterkirche und die Propstei aus Bruchstein
 1328:{t:10,f:[1,.97,.90],h:7.4,g:.35,r:[.42,.44,.46]},1345:{t:10,f:[1,.86,.62],h:6.6,g:.35,r:[.42,.44,.46]},1346:{t:10,f:W,h:3.2,g:.3,r:[.42,.44,.46]},
 1339:{t:2,f:[1,.82,.72],h:5.4,g:5.2,r:O},1348:{t:8,f:[.30,.19,.12],h:6,g:5,r:R},1350:{t:0,f:W,h:5.4,r:O},1355:{t:8,f:[.62,.55,.46],h:4,r:O},1351:{t:9,f:[1.05,.95,.82],h:8.4,g:6.4,r:B},1358:{t:5,f:SW,h:9.6,g:4.6,r:B},1359:{t:3,f:[.72,.80,.72],h:4.4},1357:{t:10,f:CR,h:5.2,r:O},1360:{t:10,f:W,h:4.6,r:O},
 // Ranstadt
 856:{t:10,f:ORA,h:5.6,r:B},866:{t:10,f:[.86,.88,.92],h:5.6,r:S},884:{t:10,f:W,h:5,r:O},
 965:{t:10,f:HB,h:8.4,r:O},968:{t:10,f:W,h:5.6,r:B,s:[2,[.9,.8,.7],1]},1025:{t:10,f:W,h:5.6,r:B},1032:{t:10,f:W,h:5.6,r:B},1050:{t:10,f:W,h:3,r:B},1068:{t:3,f:W,h:3.4},
 // Selters
 1477:{t:10,f:W,h:6.4,r:B},1497:{t:10,f:W,h:6,r:B},1462:{t:0,f:W,h:5,r:B},1517:{t:10,f:W,h:5.2,r:S,s:ST},1545:{t:10,f:W,h:5.6,r:S,s:ST},1546:{t:10,f:W,h:5.4,r:R,s:ST},1529:{t:8,f:W,h:2.8,r:B},1563:{t:10,f:CR,h:5.6,r:B,s:ST},
 1542:{t:8,f:[.16,.10,.07],h:3.4,r:O},1550:{t:8,f:[.16,.10,.07],h:3.4,r:O},1566:{t:10,f:[1,.9,.62],h:2.9,r:B},1523:{t:5,f:SW,h:6.2,r:O},1508:{t:10,f:CR,h:5.6,r:R},1500:{t:5,f:SW,h:6.6,r:O},1487:{t:0,f:W,h:4.6,r:B,s:ST},1476:{t:4,f:W,h:5.8,r:B},1466:{t:0,f:W,h:4.8,r:O,s:ST2},1463:{t:6,f:W,h:5.8,r:O},1468:{t:4,f:W,h:5.6,r:S},
 1530:{t:0,f:W,h:5.8,r:B,s:ST2},1509:{t:2,f:[.42,.36,.34],h:7.4,r:B,s:ST2},1490:{t:7,f:W,h:6.6,r:B,s:[2,[1,.75,.6],1.6]},1484:{t:10,f:CR,h:6.4,r:B,s:[5,SW,2.8]},1478:{t:10,f:CR,h:4.6,r:B},1473:{t:8,f:[1,.8,.45],h:2.8,r:B},
 1449:{t:10,f:W,h:4.6,r:S},1422:{t:4,f:[1.2,1.2,1.2],h:5.6,r:S},1443:{t:10,f:W,h:5,r:S},1448:{t:8,f:[.035,.075,.12],h:5.6,r:B,s:ST2},1452:{t:8,f:[.035,.075,.12],h:5.6,r:B,s:ST2},1451:{t:8,f:[.035,.075,.12],h:5.6,r:B,s:ST2},1461:{t:10,f:BEIGE,h:5.4,r:O,s:ST},1459:{t:10,f:[.80,.74,.62],h:4.8,r:B,s:ST},1470:{t:10,f:W,h:6.6,r:B,s:[2,[1.1,.8,.6],1.6]},1485:{t:10,f:W,h:3.4,r:S},1492:{t:10,f:W,h:5.6,r:B},
 1444:{t:10,f:HB,h:6,r:O,s:ST},1441:{t:8,f:[.22,.17,.13],h:4.4,r:B,s:ST2},1434:{t:0,f:W,h:7.6,r:B,s:ST2},1428:{t:2,f:[1.1,.8,.7],h:7,r:B,s:ST},1413:{t:4,f:[1.1,1.3,1.5],h:4.6,r:S,s:ST},1409:{t:8,f:BEIGE,h:3.4,r:O,s:ST2},1418:{t:10,f:W,h:6.4,r:B,s:ST},1400:{t:10,f:W,h:6.2,r:B,s:ST},1392:{t:0,f:W,h:5.4,r:O,s:ST},1387:{t:0,f:W,h:5.4,r:O,s:ST},1416:{t:10,f:CR,h:7.4,r:B,s:[5,SW,2.6]},1406:{t:10,f:W,h:5.8,r:B,s:ST},1398:{t:10,f:W,h:5.6,r:S,s:[8,[.18,.2,.23],1.8]},
 // Ortenberg
 1168:{t:10,f:BEIGE,h:4.4,r:B},1118:{t:10,f:[1,.68,.45],h:5.8,r:O},1101:{t:2,f:[1,.72,.62],h:9,r:R},1095:{t:10,f:W,h:3.4,r:B},1109:{t:0,f:W,h:7,r:B},1105:{t:0,f:W,h:5.6,r:S},1100:{t:10,f:CR,h:6.4,r:B},1135:{t:10,f:W,h:5.8,r:O},1148:{t:4,f:W,h:5.8,r:O},1170:{t:0,f:W,h:5.6,r:S},
 1022:{t:10,f:W,h:3.4,r:S},1002:{t:10,f:W,h:3.4,r:S},979:{t:10,f:GELB,h:7.4,r:B},1044:{t:8,f:[.34,.045,.035],h:5.4,r:S},1009:{t:2,f:[1.9,2.1,1.7],h:8,r:S},986:{t:10,f:[1,.86,.80],h:7,r:R},956:{t:10,f:W,h:6.6,r:S},941:{t:8,f:[.10,.018,.015],h:3,r:O},882:{t:8,f:[.10,.018,.015],h:3,r:O},894:{t:10,f:W,h:7.6,r:O},885:{t:10,f:W,h:7.6,r:O},870:{t:10,f:W,h:8,r:B},860:{t:10,f:W,h:6,r:B},824:{t:4,f:W,h:6.2,r:R,s:[10,W,3]},
 // Eckartsborn
 575:{t:10,f:W,h:5.4,r:B,s:ST},582:{t:0,f:W,h:4.6,r:B},561:{t:0,f:W,h:3.4,r:B},559:{t:8,f:W,h:2.6,r:S},593:{t:10,f:W,h:5.6,r:B,s:[2,W,1]},590:{t:10,f:W,h:5.6,r:B},584:{t:10,f:W,h:5.8,r:B,s:[2,W,1]},578:{t:10,f:W,h:7,r:R,s:ST},569:{t:0,f:W,h:4.6,r:B,s:ST2},
 // Hirzenhain
 241:{t:6,f:W,h:5.4,r:S},239:{t:6,f:W,h:5.4,r:S},237:{t:6,f:W,h:5.4,r:S},240:{t:10,f:CR,h:5.4,r:S,s:ST2},236:{t:10,f:BEIGE,h:5,r:S},233:{t:2,f:[.72,.62,.52],h:6,r:R,s:ST},231:{t:2,f:[.72,.62,.52],h:6,r:R,s:ST},228:{t:10,f:CR,h:5.6,r:R},226:{t:10,f:CR,h:6.4,r:R},223:{t:10,f:GELB,h:5.4,r:B},218:{t:10,f:CR,h:5.6,r:S},216:{t:10,f:CR,h:4.6,r:R},214:{t:8,f:[.20,.12,.08],h:2.8,r:R},211:{t:8,f:[.20,.12,.08],h:2.8,r:R},215:{t:8,f:[.20,.12,.08],h:3,r:R},209:{t:10,f:[1,.66,.24],h:5.8,r:S},203:{t:10,f:[.85,.42,.16],h:3,r:B},202:{t:10,f:[.86,.74,.50],h:4,r:S},
 227:{t:10,f:W,h:5.4,r:S},224:{t:2,f:[.55,.48,.44],h:6.8,r:B},219:{t:2,f:[.55,.48,.44],h:6.8,r:B,s:[10,BEIGE,3]},210:{t:10,f:[.62,.90,.68],h:5,r:B},206:{t:5,f:[.48,.46,.42],h:5.4,r:B},201:{t:5,f:[.48,.46,.42],h:5.4,r:B},199:{t:10,f:[.86,.88,.84],h:6.2,r:S},
 185:{t:2,f:[1,.72,.6],h:10,r:R},183:{t:10,f:W,h:4.6,r:R},178:{t:10,f:W,h:4.6,r:R},184:{t:10,f:W,h:6.2,r:R,s:[2,[1,.75,.65],2.8]},174:{t:10,f:W,h:6.2,r:R,s:[2,[1,.75,.65],2.8]},172:{t:5,f:SW,h:8.4,r:S},173:{t:5,f:SW,h:8.4,r:S},166:{t:5,f:SW,h:8.4,r:S},165:{t:10,f:CR,h:6,r:S,s:[2,W,1]},169:{t:3,f:[.46,.47,.49],h:5.6,r:S},177:{t:10,f:W,h:3,r:S},
 // Lißberg
 505:{t:10,f:GOLD,h:6.2,r:R},502:{t:10,f:GOLD,h:6.2,r:R},504:{t:10,f:GOLD,h:6.2,r:R},496:{t:10,f:W,h:5.6,r:S},498:{t:10,f:W,h:5.6,r:S},499:{t:8,f:[.35,.14,.09],h:3,r:B},493:{t:4,f:[1.2,1.2,1.2],h:5.8,r:S},488:{t:4,f:[1.2,1.2,1.2],h:5.8,r:S},460:{t:8,f:CR,h:3,r:O},
 373:{t:10,f:[.52,.52,.49],h:5.8,r:S},400:{t:2,f:[1.5,1.1,.6],h:5.8,r:B},398:{t:10,f:W,h:6,r:S},392:{t:10,f:GELB,h:7,r:S},376:{t:10,f:BEIGE,h:5.6,r:R},370:{t:10,f:W,h:5.6,r:S},385:{t:10,f:W,h:5.6,r:S},374:{t:10,f:W,h:5.6,r:S},372:{t:10,f:W,h:5,r:S},364:{t:10,f:W,h:5,r:S},386:{t:5,f:SW,h:8.4,r:B},394:{t:4,f:[8.5,7.4,6.7],h:5.8,r:S,s:ST},382:{t:0,f:W,h:7.4,r:S},365:{t:10,f:CR,h:4,r:B},361:{t:10,f:CR,h:4,r:B},353:{t:10,f:W,h:5.4,r:S},356:{t:0,f:W,h:5.6,r:R},359:{t:0,f:W,h:5.6,r:R},362:{t:10,f:GELB,h:10.6,r:S},358:{t:10,f:GELB,h:10.6,r:S},366:{t:10,f:W,h:7,r:S},378:{t:4,f:[8.5,7.4,6.7],h:5.6,r:S,s:[8,[.26,.27,.30],2.4]},383:{t:4,f:[8.5,7.4,6.7],h:5.6,r:S,s:[8,[.36,.38,.42],2.5]},379:{t:0,f:W,h:5.6,r:S,s:[8,[.16,.15,.15],2.3]},
 // Nachträge aus dem Seitenfenster-Video vom 27.12.2026
 388:{t:10,f:W,h:6,r:S,s:[8,[.30,.32,.35],1.1]},395:{t:10,f:W,h:5.2,r:S},389:{t:2,f:[1.5,1.25,.85],h:4.6,r:S},381:{t:10,f:W,h:5.8,r:S},384:{t:10,f:[1,.86,.56],h:6,r:B,s:[8,[.62,.52,.40],2.7]},387:{t:10,f:[1,.86,.56],h:5.8,r:R,s:[8,[.58,.47,.35],2.7]},393:{t:10,f:[1,.90,.62],h:6,r:B},198:{t:10,f:[1,.80,.48],h:7.4,r:S},200:{t:0,f:W,h:7,r:S},222:{t:10,f:[.88,.80,.68],h:6.4,r:R},186:{t:3,f:[.95,.95,.95],h:4.2,r:S},187:{t:10,f:W,h:3.2,r:S,g:1.2},188:{t:10,f:W,h:3,r:S,g:1.2},194:{t:2,f:[1.25,.62,.46],h:11,r:S},193:{t:0,f:W,h:9.6,r:S,s:[2,[1.2,.6,.45],3.4]},181:{t:10,f:W,h:5.4,r:S},190:{t:10,f:[.92,.92,.90],h:5.4,r:S},158:{t:8,f:[.15,.13,.12],h:3.4,r:S,an:1.2,g:1.4},157:{t:3,f:W,h:4.6,r:S,an:1.6},110:{t:3,f:[1.35,1.35,1.35],h:5,r:[1.5,1.6,1.7],an:2},81:{t:10,f:CR,h:4.4,r:B,an:1.6,g:3.6},103:{t:10,f:CR,h:4.6,r:B},24:{t:8,f:[.17,.13,.10],h:3.4,r:[.13,.20,.34]},26:{t:8,f:[.17,.13,.10],h:3.4,r:[.13,.20,.34]},28:{t:10,f:[.62,.63,.60],h:6,r:S,g:.4},30:{t:10,f:[.84,.83,.78],h:5.2,r:S,g:.4},29:{t:10,f:[.84,.83,.78],h:5.2,r:S,g:.4},35:{t:10,f:CR,h:2.8,r:S},38:{t:10,f:CR,h:6.6,r:S},44:{t:10,f:[.92,.66,.44],h:6.4,r:B},50:{t:0,f:W,h:5,r:S,s:[4,[.6,.6,.62],2.6]},56:{t:4,f:[.75,.76,.8],h:5.8,r:S,s:[8,W,3]},60:{t:10,f:W,h:6.2,r:O,s:ST},71:{t:10,f:[.62,.12,.12],h:4.6,r:S,s:[9,[.85,.72,.45],1.8]},79:{t:10,f:[1,.96,.86],h:6.2,r:B}};
// Häuser, die auf der Karte fehlen: [Streckenpunkt, Abstand vom Fahrbahnrand (links +, rechts -), Länge, Tiefe, Giebel zur Straße, Aussehen]
export const DAZU=vor([
 [1838,-3,11,9,0,{t:10,f:CR,h:5.6,r:O}],
 [3296,4,11,9,1,{t:4,f:W,h:5,r:S,s:[10,W,2.6]}],[3300,3,12,9,0,{t:10,f:CR,h:5.2,r:S,s:[8,[.14,.15,.17],1]}],[3305,3,10,9,0,{t:8,f:[.2,.13,.1],h:3.4,r:B}],[3310,2.5,13,8,0,{t:10,f:[1,.55,.22],h:6,r:R,s:[2,W,1.2]}],[3313,2.5,8,9,1,{t:2,f:[.5,.42,.4],h:6,r:B,s:ST}],[3316,2.5,12,9,0,{t:5,f:[.8,.75,.72],h:8,r:S}],[3322,2.5,14,9,0,{t:0,f:W,h:4.6,r:R,s:[8,W,2.4]}],
 [3295,-5,11,9,1,{t:10,f:W,h:5.4,r:B}],[3303,-3.5,11,9,0,{t:10,f:CR,h:6.6,r:B,s:ST}],[3307,-5,9,8,1,{t:10,f:[1,.88,.86],h:4.8,r:O}],[3312,-9,11,8,0,{t:8,f:[.26,.23,.20],h:3.6,r:S}],[3315,-3.5,9,8,1,{t:4,f:[.80,.84,.92],h:5.2,r:S,s:[2,[1.1,.95,.85],1]}],[3371,-2.2,10,6,0,{t:8,f:[.05,.36,.10],h:3,r:[.10,.42,.20],g:.35}],[3319,-5,9,8,1,{t:10,f:W,h:4.2,r:S,s:[2,[1.2,.8,.66],1.8]}],[3323,-4,8,7,1,{t:10,f:[1,.95,.80],h:4.6,r:O}],[3326,-4,8,7,0,{t:4,f:[.42,.30,.26],h:6.2,r:S}]]);
// Gelbe Wegweiser: [Streckenpunkt, geradeaus, rechts]
export const WEISER=vor([[1081,['Lauterbach','Ortenberg'],['Büdingen']],[1458,['Lauterbach','Hirzenhain'],['Usenborn','Bergheim']],[676,['Lauterbach','Büdingen'],['Effolderbach']],
 // links ab nach Konradsdorf, kurz vor der Nidder
 [821,['Lauterbach','Selters'],['Konradsdorf'],1]]);
// Weiden auf beiden Seiten vor Selters (Hinweis von Christoph): [von, bis]
export const WEIDEN=vor([[775,956]],2);
// Schulkinder an der Abzweigung nach Konradsdorf: [Streckenpunkt, Seite, Anzahl]
export const KINDER=vor([[830,1,5],[837,1,6]]);
// Hohe Bäume am Straßenrand: [von, bis, Abstand, Seite, Höhe, Art] Art 1: Säuleneiche mit braunem Laub
export const BAEUME=vor([[1352,1373,4,1,9.5,1],[1836,1846,3,1,14,0],
 // Hirzenhain: Einzelbäume am Parkstreifen, große Tanne, Fichten vor dem Bachübergang, rote Säuleneichen am Ortsausgang
 [2948,2982,5.2,-1,13,0,4],[2966,2967,6.5,-1,19,2],[3006,3010,2.5,-1,14,2,1],[3075,3081,1.5,-1,12,1,2],
 // Merkenfritz: alte Linde am Ortseingang, Tannen zwischen den Häusern
 [3288,3289,3.5,-1,17,0],[3309,3310,14,-1,12,2],[3320,3321,16,-1,17,2],[3334,3344,5,-1,12,0,5]],2);
// Parkstreifen neben der Fahrbahn: [von, bis, Seite, Breite hinter dem Rand, Anteil belegt]
export const STREIFEN=vor([[2946,2984,-1,2.7,.42]],2);
// Abgestellte Fahrzeuge abseits der Straße: [Streckenpunkt, Abstand vom Rand, Seite, Anzahl, Art, Farbe] Art 4: Transporter, hier weiße Wohnmobile
export const STELLPLATZ=vor([[3231,8,-1,6,4,[.86,.86,.84]],[3232,15,-1,5,4,[.80,.80,.79]],[3266,5,-1,2,4,[.42,.03,.02]],[3257,9,-1,3,4,[.80,.80,.79]]]);
// Kurventafeln: [von, bis, Seite]
export const KURVEN=vor([[2839,2852,-1],[2874,2892,-1]],2);
// Baustelle hinter Ranstadt mit Leitbaken am rechten Rand
export const BAUSTELLE=[166,246].map(i=>i+V);
// So sieht der Straßenrand in den Videos aus. Je Seite s (1 links, -1 rechts) von Punkt a bis b:
// pl: Leitplanke (1 einfach, 2 doppelt), H: Hang in m (minus: fällt ab), br: Breite des Hangs, n: Bäume je 5 m, h: Baumhöhe, d: Abstand hinter der Planke, t: Tiefe des Waldes, bu: Büsche je 5 m, mauer: Betonsockel unter der Planke
// ort: im Dorf 1 offen oder nur Planke, 2 Bruchsteinmauer, 3 Hecke. frei: so weit neben der Straße wächst kein weiterer Baum
export const RAND=[
 // Ranstadt nach den Fotos: offene Gehwege und Höfe, Leitplanke nur an der Kurve über dem Markt
 {a:-64,b:112,s:1,pl:0,H:0,ort:1,frei:16},{a:112,b:125,s:1,pl:1,H:0,ort:1,frei:14},{a:-64,b:126,s:-1,pl:0,H:0,ort:1,frei:16},
 // Ranstadt hinauf: links Planke, Hecke und große Bäume, rechts Baustelle am Hang
 {a:138,b:200,s:1,pl:1,H:0,n:.30,h:[13,20],d:3,t:12,bu:.9},{a:204,b:262,s:1,pl:1,H:0,n:.55,h:[12,20],d:3,t:22,bu:1.1},
 {a:142,b:200,s:-1,pl:0,H:8,br:34,n:.22,h:[8,15],d:14,t:24,bu:.5,bd:9},{a:200,b:262,s:-1,pl:0,H:13,br:36,n:1.0,h:[9,16],d:9,t:26,bu:1.0,bd:7},
 // Über den Berg durch den Wald
 {a:262,b:492,s:1,pl:1,H:5,br:26,n:1.2,h:[15,22],d:2,t:40,bu:.6},{a:262,b:492,s:-1,pl:1,H:4,br:26,n:1.3,h:[15,23],d:2,t:40,bu:.6},
 // Bergab nach Selters: erst Bäume auf beiden Seiten, dann freie Sicht ins Tal
 {a:590,b:622,s:1,pl:1,H:2,br:14,n:.9,h:[11,17],d:2.5,t:16,bu:1},{a:622,b:656,s:1,pl:1,H:0,n:.30,h:[6,9],d:5,t:24},{a:656,b:661,s:1,pl:0,H:0,n:.4,h:[15,18],d:3,t:3},{a:664,b:700,s:1,pl:0,H:4,br:16},{a:700,b:712,s:1,pl:0,H:3,br:14,n:.4,h:[9,13],d:4,t:6,bu:.6},
 {a:590,b:666,s:-1,pl:1,H:-3,br:26,n:.10,h:[11,16],d:2.5,t:5},{a:646,b:664,s:-1,pl:1,H:-3,br:26,bu:1.3},{a:716,b:726,s:-1,pl:0,H:-2,br:20,bu:1.4},{a:744,b:830,s:-1,pl:1,H:-2,br:24,bu:.35,n:.06,h:[8,12],d:3,t:8},{a:752,b:830,s:1,pl:1,H:0,n:.08,h:[8,13],d:3,t:14},
 // Blick auf Konradsdorf und die Weiden vor Selters
 {a:800,b:833,s:1,pl:1,H:0,frei:75},{a:836,b:866,s:1,pl:0,H:0,frei:34},{a:884,b:952,s:1,pl:0,H:0,frei:22},{a:838,b:870,s:-1,pl:0,H:0,frei:26},
 // Selters bis Ortenberg: Baumreihe links, bewaldeter Berg rechts
 {a:1113,b:1138,s:1,pl:0,H:0,n:1.1,h:[17,24],d:2.5,t:14,bu:.6},{a:1138,b:1338,s:1,pl:1,H:-1,br:20,n:.22,h:[11,17],d:3,t:16,bu:.25},{a:1137,b:1345,s:-1,pl:1,H:34,br:95,n:3.4,h:[12,19],d:2.5,t:75,bu:1.2},
 // Hinter Ortenberg: der Berg steht links direkt an der Straße
 {a:1530,b:1600,s:1,pl:1,H:52,br:120,n:5.5,h:[13,20],d:3,t:95,bu:1.0},{a:1558,b:1600,s:-1,pl:0,H:0,n:.28,h:[12,16],d:2.5,t:2},
 // Eckartsborn
 {a:1600,b:1636,s:1,pl:1,H:24,br:80,n:2.4,h:[11,17],d:8,t:60,bu:1.0,bd:7},{a:1636,b:1642,s:1,pl:1,H:0},{a:1650,b:1668,s:-1,pl:1,H:0,frei:12},{a:1668,b:1740,s:-1,pl:0,H:0,frei:55},{a:1644,b:1736,s:1,pl:0,H:0,frei:22},{a:1742,b:1786,s:1,pl:1,H:14,br:46,n:1.6,h:[10,17],d:8,t:40,bu:.8,bd:7},{a:1851,b:1962,s:1,pl:0,H:11,br:32,n:1.2,h:[9,16],d:8,t:30,bu:1.3,bd:7},{a:1980,b:2034,s:1,pl:0,H:0,n:.35,h:[11,17],d:8.5,t:20,bu:.3,bd:7.5},{a:1851,b:1962,s:-1,pl:0,H:-3,br:20,n:.40,h:[11,18],d:3,t:14,bu:.9},
 // Hinter Lißberg
 {a:2209,b:2262,s:-1,pl:1,H:-6,br:30,n:.17,h:[12,18],d:2.4,t:12,bu:.45,ort:1,frei:90},{a:2216,b:2262,s:1,pl:0,H:13,br:34,n:1.3,h:[15,22],d:3,t:34,bu:1.2},
 // Lißberg bis Hirzenhain: Hochwald auf beiden Seiten, links steiler Hang
 {a:2262,b:2738,s:1,pl:1,H:9,br:30,n:1.5,h:[17,25],d:1.8,t:42,bu:.6},{a:2262,b:2400,s:-1,pl:1,H:-5,br:30,n:.42,h:[14,22],d:2,t:16,bu:.5,frei:60},{a:2400,b:2738,s:-1,pl:1,H:-4,br:28,n:1.1,h:[17,25],d:1.8,t:34,bu:.25},
 {a:2738,b:2790,s:1,pl:0,H:12,br:30,n:1.8,h:[17,24],d:2.2,t:36,bu:.8},{a:2790,b:2936,s:1,pl:2,H:27,br:44,n:1.9,h:[14,21],d:1.6,t:46,bu:1.4,mauer:1},{a:2738,b:2938,s:-1,pl:2,H:-4,br:26,n:1.1,h:[19,27],d:1.4,t:30,bu:.22},{a:2938,b:2984,s:-1,pl:0,H:0,ort:1,frei:60},{a:2164,b:2168,s:-1,pl:0,H:0,ort:1,n:.7,h:[8,13],d:2,t:14,bu:1.2},{a:2168,b:2181,s:-1,pl:0,H:0,ort:2,n:.55,h:[8,14],d:2.5,t:16,bu:1.0},{a:3056,b:3070,s:-1,pl:0,H:0,ort:3},
 // Hirzenhain bis Merkenfritz
 {a:3076,b:3200,s:1,pl:0,H:12,br:40,n:1.2,h:[12,19],d:3,t:42,bu:1.0},{a:3072,b:3082,s:-1,pl:0,H:0,ort:1},{a:3082,b:3126,s:-1,pl:0,H:-1,br:20,n:1.3,h:[11,18],d:3,t:26,bu:1.1},{a:3126,b:3156,s:-1,pl:0,H:-1,br:20,n:1.7,h:[12,18],d:22,t:16},{a:3156,b:3200,s:-1,pl:0,H:-1,br:20,n:1.0,h:[12,20],d:3,t:20,bu:.5},{a:3200,b:3262,s:1,pl:0,H:26,br:110,n:2.4,h:[9,15],d:2.2,t:60,bu:1.5},{a:3200,b:3234,s:-1,pl:0,H:-2,br:18,n:.16,h:[9,14],d:2.5,t:4,bu:.4},{a:3234,b:3270,s:-1,pl:0,H:-1,br:18,frei:50,n:.04,h:[7,10],d:3,t:4},{a:3270,b:3284,s:-1,pl:0,H:-1,br:18,n:.5,h:[8,12],d:3,t:8,bu:1.0}].map(q=>({...q,a:q.a+V,b:q.b+V}));
// Sperrflächen in der Straßenmitte: [von, bis, halbe Breite]
export const SPERR=vor([[706,744,1.25],[940,957,1.1],[1519,1531,1.1]],2);
// Einmündungen aus der Karte, die im Video schmaler sind oder fehlen: [von, bis, Seite, neu von, neu bis] ohne neue Werte fällt sie weg
export const MUENDUNG=[[3273,3278,-1,3273,3284.6],[3282,3297,-1],[3302,3308,-1,3304.4,3306.6],[3319,3323,-1,3320.4,3322.4]].map(q=>q.map((v,k)=>k==2?v:v+V))
 // Lißberg, die zwei Straßen von links am Ortsende: so schmal wie in echt, dann steht auch wieder sichtbar ein Haus dazwischen
 .concat([[2259.35,2262.05,1,2259.3,2260.8],[2266.35,2268.65,1,2266.5,2267.9]]);
