// Ladeanzeige: Beim Aufbau der Strecke wird zwischendurch kurz Luft geholt, damit der Browser die Prozente zeichnen kann.
let zeig=null,von=0,bis=100,hoch=0;
// f bekommt die Prozente von 0 bis 100, null schaltet die Anzeige ab
export const anzeigen=f=>{zeig=f;von=0;bis=100;hoch=0};
// Der nächste Abschnitt zählt von a bis b Prozent
export const abschnitt=(a,b)=>{von=a;bis=b;melde(0)};
// Die Anzeige läuft nie rückwärts
export const melde=x=>{const p=von+(bis-von)*Math.max(0,Math.min(1,x));if(zeig&&p>=hoch){hoch=p;zeig(Math.min(100,Math.round(p)))}};
export const atem=async x=>{melde(x);if(zeig)await new Promise(r=>setTimeout(r,14))};
