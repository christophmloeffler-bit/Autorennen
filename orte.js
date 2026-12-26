// So sehen die Häuser an der Strecke wirklich aus: abgelesen aus Christophs Videos vom 26.12.2026.
// Schlüssel: Nummer des Hauses in land.json. t: Wand, f: Farbe, h: Wandhöhe, r: Dachfarbe, s: Sockel [Wand, Farbe, Höhe]
// Wände: 0 Fachwerk, 1 Putz, 2 Klinker, 3 Halle, 4 Schiefer, 5 Sandstein, 6 rotes Fachwerk, 7 grüne Schindeln, 8 Putz ohne Fenster, 9 Bruchstein ohne Fenster, 10 Putz ohne Läden
const W=[1,1,1],CR=[1,.90,.70],GELB=[1,.80,.42],GOLD=[1,.55,.07],HB=[.42,.62,.95],BEIGE=[.72,.56,.36],ORA=[1,.50,.20];
const O=[1.35,1.05,.90],B=[.27,.48,.62],S=[.17,.40,.62],R=[.55,.52,.52],SW=[.62,.55,.50],ST=[9,SW,1.1],ST2=[9,SW,2.6],ZI=[2,[1,.8,.7],2.6];
export const HAUS={
 // Ranstadt
 799:{t:2,f:[.85,.8,.75],h:7.5,r:R},815:{t:2,f:[.85,.8,.75],h:6,r:R},823:{t:10,f:W,h:6.4,r:O},786:{t:10,f:W,h:6.4,r:R},849:{t:10,f:[1,.96,.92],h:6.4,r:S,s:[2,[.8,.5,.45],.9]},832:{t:10,f:W,h:5.6,r:R},856:{t:10,f:ORA,h:5.6,r:B},866:{t:10,f:[.86,.88,.92],h:5.6,r:S},884:{t:10,f:W,h:5,r:O},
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
 // Lißberg
 505:{t:10,f:GOLD,h:6.2,r:R},502:{t:10,f:GOLD,h:6.2,r:R},504:{t:10,f:GOLD,h:6.2,r:R},496:{t:10,f:W,h:5.6,r:S},498:{t:10,f:W,h:5.6,r:S},499:{t:8,f:[.35,.14,.09],h:3,r:B},493:{t:4,f:[1.2,1.2,1.2],h:5.8,r:S},488:{t:4,f:[1.2,1.2,1.2],h:5.8,r:S},460:{t:8,f:CR,h:3,r:O},
 373:{t:10,f:[.52,.52,.49],h:5.8,r:S},400:{t:2,f:[1.5,1.1,.6],h:5.8,r:B},398:{t:10,f:W,h:6,r:S},392:{t:10,f:GELB,h:7,r:S},376:{t:10,f:BEIGE,h:5.6,r:R},370:{t:10,f:W,h:5.6,r:S},385:{t:10,f:W,h:5.6,r:S},374:{t:10,f:W,h:5.6,r:S},372:{t:10,f:W,h:5,r:S},364:{t:10,f:W,h:5,r:S},386:{t:5,f:SW,h:8.4,r:B},394:{t:5,f:SW,h:5.6,r:B},382:{t:0,f:W,h:7.4,r:S},365:{t:10,f:CR,h:4,r:B},361:{t:10,f:CR,h:4,r:B},353:{t:10,f:W,h:5.4,r:S},356:{t:0,f:W,h:5.6,r:R},359:{t:0,f:W,h:5.6,r:R},362:{t:10,f:GELB,h:10.6,r:S},358:{t:10,f:GELB,h:10.6,r:S},366:{t:10,f:W,h:7,r:S},378:{t:0,f:CR,h:5.6,r:S},383:{t:0,f:CR,h:5.6,r:B},379:{t:10,f:GELB,h:4.6,r:R}};
// Häuser, die auf der Karte fehlen: [Streckenpunkt, Abstand vom Fahrbahnrand (links +, rechts -), Länge, Tiefe, Giebel zur Straße, Aussehen]
export const DAZU=[
 [1838,-3,11,9,0,{t:10,f:CR,h:5.6,r:O}],
 [3296,4,11,9,1,{t:4,f:W,h:5,r:S,s:[10,W,2.6]}],[3300,3,12,9,0,{t:10,f:CR,h:5.2,r:S,s:[8,[.14,.15,.17],1]}],[3305,3,10,9,0,{t:8,f:[.2,.13,.1],h:3.4,r:B}],[3310,2.5,13,8,0,{t:10,f:[1,.55,.22],h:6,r:R,s:[2,W,1.2]}],[3313,2.5,8,9,1,{t:2,f:[.5,.42,.4],h:6,r:B,s:ST}],[3316,2.5,12,9,0,{t:5,f:[.8,.75,.72],h:8,r:S}],[3322,2.5,14,9,0,{t:0,f:W,h:4.6,r:R,s:[8,W,2.4]}],
 [3308,-4,9,8,1,{t:10,f:CR,h:7,r:B}],[3316,-4,10,8,1,{t:2,f:[.5,.42,.4],h:4.6,r:B}],[3319,-5,9,9,1,{t:10,f:W,h:5.6,r:B}],[3323,-4,8,8,1,{t:10,f:CR,h:4.6,r:O}]];
// Gelbe Wegweiser: [Streckenpunkt, geradeaus, rechts]
export const WEISER=[[1081,['Lauterbach','Ortenberg'],['Büdingen']],[1458,['Lauterbach','Hirzenhain'],['Usenborn','Bergheim']]];
// Hohe Bäume am Straßenrand: [von, bis, Abstand, Seite, Höhe, Art] Art 1: Säuleneiche mit braunem Laub
export const BAEUME=[[1352,1373,4,1,9.5,1],[1112,1136,3,1,17,0],[1836,1846,3,1,14,0]];
// Baustelle hinter Ranstadt mit Leitbaken am rechten Rand
export const BAUSTELLE=[166,246];
