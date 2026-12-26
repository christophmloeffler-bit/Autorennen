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
 // Hirzenhain
 241:{t:6,f:W,h:5.4,r:S},239:{t:6,f:W,h:5.4,r:S},237:{t:6,f:W,h:5.4,r:S},240:{t:10,f:CR,h:5.4,r:S,s:ST2},236:{t:10,f:BEIGE,h:5,r:S},233:{t:2,f:[.72,.62,.52],h:6,r:R,s:ST},231:{t:2,f:[.72,.62,.52],h:6,r:R,s:ST},228:{t:10,f:CR,h:5.6,r:R},226:{t:10,f:CR,h:6.4,r:R},223:{t:10,f:GELB,h:5.4,r:B},218:{t:10,f:CR,h:5.6,r:S},216:{t:10,f:CR,h:4.6,r:R},214:{t:8,f:[.20,.12,.08],h:2.8,r:R},211:{t:8,f:[.20,.12,.08],h:2.8,r:R},215:{t:8,f:[.20,.12,.08],h:3,r:R},209:{t:10,f:[1,.66,.24],h:5.8,r:S},203:{t:10,f:[.85,.42,.16],h:3,r:B},202:{t:10,f:[.86,.74,.50],h:4,r:S},
 227:{t:10,f:W,h:5.4,r:S},224:{t:2,f:[.55,.48,.44],h:6.8,r:B},219:{t:2,f:[.55,.48,.44],h:6.8,r:B,s:[10,BEIGE,3]},210:{t:10,f:[.62,.90,.68],h:5,r:B},206:{t:5,f:[.48,.46,.42],h:5.4,r:B},201:{t:5,f:[.48,.46,.42],h:5.4,r:B},199:{t:10,f:[.86,.88,.84],h:6.2,r:S},
 185:{t:2,f:[1,.72,.6],h:10,r:R},183:{t:10,f:W,h:4.6,r:R},178:{t:10,f:W,h:4.6,r:R},184:{t:10,f:W,h:6.2,r:R,s:[2,[1,.75,.65],2.8]},174:{t:10,f:W,h:6.2,r:R,s:[2,[1,.75,.65],2.8]},172:{t:5,f:SW,h:8.4,r:S},173:{t:5,f:SW,h:8.4,r:S},166:{t:5,f:SW,h:8.4,r:S},165:{t:10,f:CR,h:6,r:S,s:[2,W,1]},169:{t:8,f:[.12,.22,.55],h:2.5,r:S},177:{t:10,f:W,h:3,r:S},
 // Lißberg
 505:{t:10,f:GOLD,h:6.2,r:R},502:{t:10,f:GOLD,h:6.2,r:R},504:{t:10,f:GOLD,h:6.2,r:R},496:{t:10,f:W,h:5.6,r:S},498:{t:10,f:W,h:5.6,r:S},499:{t:8,f:[.35,.14,.09],h:3,r:B},493:{t:4,f:[1.2,1.2,1.2],h:5.8,r:S},488:{t:4,f:[1.2,1.2,1.2],h:5.8,r:S},460:{t:8,f:CR,h:3,r:O},
 373:{t:10,f:[.52,.52,.49],h:5.8,r:S},400:{t:2,f:[1.5,1.1,.6],h:5.8,r:B},398:{t:10,f:W,h:6,r:S},392:{t:10,f:GELB,h:7,r:S},376:{t:10,f:BEIGE,h:5.6,r:R},370:{t:10,f:W,h:5.6,r:S},385:{t:10,f:W,h:5.6,r:S},374:{t:10,f:W,h:5.6,r:S},372:{t:10,f:W,h:5,r:S},364:{t:10,f:W,h:5,r:S},386:{t:5,f:SW,h:8.4,r:B},394:{t:5,f:SW,h:5.6,r:B},382:{t:0,f:W,h:7.4,r:S},365:{t:10,f:CR,h:4,r:B},361:{t:10,f:CR,h:4,r:B},353:{t:10,f:W,h:5.4,r:S},356:{t:0,f:W,h:5.6,r:R},359:{t:0,f:W,h:5.6,r:R},362:{t:10,f:GELB,h:10.6,r:S},358:{t:10,f:GELB,h:10.6,r:S},366:{t:10,f:W,h:7,r:S},378:{t:0,f:CR,h:5.6,r:S},383:{t:0,f:CR,h:5.6,r:B},379:{t:10,f:GELB,h:4.6,r:R}};
// Häuser, die auf der Karte fehlen: [Streckenpunkt, Abstand vom Fahrbahnrand (links +, rechts -), Länge, Tiefe, Giebel zur Straße, Aussehen]
export const DAZU=[
 [1838,-3,11,9,0,{t:10,f:CR,h:5.6,r:O}],
 [3296,4,11,9,1,{t:4,f:W,h:5,r:S,s:[10,W,2.6]}],[3300,3,12,9,0,{t:10,f:CR,h:5.2,r:S,s:[8,[.14,.15,.17],1]}],[3305,3,10,9,0,{t:8,f:[.2,.13,.1],h:3.4,r:B}],[3310,2.5,13,8,0,{t:10,f:[1,.55,.22],h:6,r:R,s:[2,W,1.2]}],[3313,2.5,8,9,1,{t:2,f:[.5,.42,.4],h:6,r:B,s:ST}],[3316,2.5,12,9,0,{t:5,f:[.8,.75,.72],h:8,r:S}],[3322,2.5,14,9,0,{t:0,f:W,h:4.6,r:R,s:[8,W,2.4]}],
 [3308,-4,9,8,1,{t:10,f:CR,h:7,r:B}],[3316,-4,10,8,1,{t:2,f:[.5,.42,.4],h:4.6,r:B}],[3319,-5,9,9,1,{t:10,f:W,h:5.6,r:B}],[3323,-4,8,8,1,{t:10,f:CR,h:4.6,r:O}]];
// Gelbe Wegweiser: [Streckenpunkt, geradeaus, rechts]
export const WEISER=[[1081,['Lauterbach','Ortenberg'],['Büdingen']],[1458,['Lauterbach','Hirzenhain'],['Usenborn','Bergheim']],[676,['Lauterbach','Büdingen'],['Effolderbach']]];
// Hohe Bäume am Straßenrand: [von, bis, Abstand, Seite, Höhe, Art] Art 1: Säuleneiche mit braunem Laub
export const BAEUME=[[1352,1373,4,1,9.5,1],[1836,1846,3,1,14,0]];
// Kurventafeln: [von, bis, Seite]
export const KURVEN=[[2839,2852,-1],[2874,2892,-1]];
// Baustelle hinter Ranstadt mit Leitbaken am rechten Rand
export const BAUSTELLE=[166,246];
// So sieht der Straßenrand in den Videos aus. Je Seite s (1 links, -1 rechts) von Punkt a bis b:
// pl: Leitplanke (1 einfach, 2 doppelt), H: Hang in m (minus: fällt ab), br: Breite des Hangs, n: Bäume je 5 m, h: Baumhöhe, d: Abstand hinter der Planke, t: Tiefe des Waldes, bu: Büsche je 5 m, mauer: Betonsockel unter der Planke
export const RAND=[
 // Ranstadt hinauf: links Planke, Hecke und große Bäume, rechts Baustelle am Hang
 {a:138,b:200,s:1,pl:1,H:0,n:.30,h:[13,20],d:3,t:12,bu:.9},{a:204,b:262,s:1,pl:1,H:0,n:.55,h:[12,20],d:3,t:22,bu:1.1},
 {a:142,b:200,s:-1,pl:0,H:8,br:34,n:.22,h:[8,15],d:14,t:24,bu:.5,bd:9},{a:200,b:262,s:-1,pl:0,H:13,br:36,n:1.0,h:[9,16],d:9,t:26,bu:1.0,bd:7},
 // Über den Berg durch den Wald
 {a:262,b:492,s:1,pl:1,H:5,br:26,n:1.2,h:[15,22],d:2,t:40,bu:.6},{a:262,b:492,s:-1,pl:1,H:4,br:26,n:1.3,h:[15,23],d:2,t:40,bu:.6},
 // Bergab nach Selters: erst Bäume auf beiden Seiten, dann freie Sicht ins Tal
 {a:590,b:622,s:1,pl:1,H:2,br:14,n:.9,h:[11,17],d:2.5,t:16,bu:1},{a:622,b:656,s:1,pl:1,H:0,n:.30,h:[6,9],d:5,t:24},{a:656,b:661,s:1,pl:0,H:0,n:.4,h:[15,18],d:3,t:3},{a:664,b:700,s:1,pl:0,H:4,br:16},{a:700,b:712,s:1,pl:0,H:3,br:14,n:.4,h:[9,13],d:4,t:6,bu:.6},
 {a:590,b:666,s:-1,pl:1,H:-3,br:26,n:.10,h:[11,16],d:2.5,t:5},{a:646,b:664,s:-1,pl:1,H:-3,br:26,bu:1.3},{a:716,b:726,s:-1,pl:0,H:-2,br:20,bu:1.4},{a:744,b:830,s:-1,pl:1,H:-2,br:24,bu:.35,n:.06,h:[8,12],d:3,t:8},{a:752,b:830,s:1,pl:1,H:0,n:.08,h:[8,13],d:3,t:14},
 // Selters bis Ortenberg: Baumreihe links, bewaldeter Berg rechts
 {a:1113,b:1138,s:1,pl:0,H:0,n:1.1,h:[17,24],d:2.5,t:14,bu:.6},{a:1138,b:1338,s:1,pl:1,H:-1,br:20,n:.22,h:[11,17],d:3,t:16,bu:.25},{a:1137,b:1345,s:-1,pl:1,H:34,br:95,n:3.4,h:[12,19],d:2.5,t:75,bu:1.2},
 // Hinter Ortenberg: der Berg steht links direkt an der Straße
 {a:1530,b:1600,s:1,pl:1,H:52,br:120,n:5.5,h:[13,20],d:3,t:95,bu:1.0},{a:1558,b:1600,s:-1,pl:0,H:0,n:.28,h:[12,16],d:2.5,t:2},
 // Eckartsborn
 {a:1742,b:1786,s:1,pl:1,H:14,br:46,n:1.6,h:[10,17],d:4,t:40,bu:.8},{a:1851,b:1962,s:1,pl:0,H:11,br:32,n:1.2,h:[9,16],d:2.5,t:30,bu:1.3},{a:1851,b:1962,s:-1,pl:0,H:-3,br:20,n:.40,h:[11,18],d:3,t:14,bu:.9},
 // Hinter Lißberg
 {a:2203,b:2262,s:-1,pl:1,H:-6,br:30,n:.65,h:[11,18],d:2,t:18,bu:.8},{a:2216,b:2262,s:1,pl:0,H:13,br:34,n:1.3,h:[15,22],d:3,t:34,bu:1.2},
 // Lißberg bis Hirzenhain: Hochwald auf beiden Seiten, links steiler Hang
 {a:2262,b:2738,s:1,pl:1,H:9,br:30,n:1.5,h:[17,25],d:1.8,t:42,bu:.6},{a:2262,b:2738,s:-1,pl:1,H:-3,br:26,n:1.5,h:[17,25],d:1.6,t:40,bu:.5},
 {a:2738,b:2790,s:1,pl:0,H:12,br:30,n:1.8,h:[17,24],d:2.2,t:36,bu:.8},{a:2790,b:2936,s:1,pl:2,H:27,br:44,n:1.9,h:[14,21],d:1.6,t:46,bu:1.4,mauer:1},{a:2738,b:2936,s:-1,pl:2,H:-4,br:26,n:1.7,h:[19,27],d:1.4,t:36,bu:.5},
 // Hirzenhain bis Merkenfritz
 {a:3076,b:3200,s:1,pl:0,H:12,br:40,n:1.2,h:[12,19],d:3,t:42,bu:1.0},{a:3076,b:3200,s:-1,pl:1,H:-2,br:24,n:.7,h:[12,19],d:3,t:26,bu:.6},{a:3200,b:3262,s:1,pl:0,H:26,br:110,n:2.4,h:[9,15],d:2.2,t:60,bu:1.5},{a:3200,b:3282,s:-1,pl:0,H:-3,br:18,n:.20,h:[10,15],d:2.5,t:4,bu:.45}];
// Sperrflächen in der Straßenmitte: [von, bis, halbe Breite]
export const SPERR=[[706,744,1.25],[940,957,1.1],[1519,1531,1.1]];
