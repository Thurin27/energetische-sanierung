/* Rechenmodell Lippetal Umweltdienste. Alle Jahreswerte folgen der Formelsammlung des Kurses,
   die Stundenrechnung (8760 h) liefert nur Eigenverbrauch, Autarkie und Lastspitze. */
const D={ // Bestandsdaten
 preis:{gas:0.08,strom:0.22,diesel:1.70,pellet:0.07,einsp:0.06},
 co2:{gas:0.240,strom:0.350,diesel:3.1,pellet:0.030},
 Gt:3500, qs:15, qi:22, etag:0.95, qww:5, n:0.5, dT:30,
 verw:{l:24,b:12,h:6.4,AF:110,AN:520,Aw:350.8,Ad:288,Ab:288,Ah:1036.8,V:1843.2,VL:1475,Uf:2.90,Ub:1.20,Fb:0.6,etaK:0.85,strom:35000},
 wand:[['Innenputz',0.015,0.70],['Hochlochziegel',0.24,0.42],['Außenputz',0.020,0.87]],
 dach:[['Deckenputz',0.015,0.70],['Stahlbeton',0.18,2.30],['alte Dämmung',0.05,0.040]],
 halle:{Q:60000,eta:0.85,strom:85000,kompP:15,kompT:2500,led:30000,last:40},
 aufb:{strom:110000},
 erw:{strom:30000,Qmin:24000,Qeff:12000,lastMin:16,lastEff:9},
 fz:{tr:{n:6,l:1800,kwh:5600,mehr:9000},lkw:{n:4,l:8750,kwh:32500,mehr:160000},rad:{n:1,l:9000,kwh:22000,mehr:55000}},
 budget:650000, netz:150
};
const Rsum=s=>s.reduce((a,x)=>a+x[1]/x[2],0);
D.RW=0.13+Rsum(D.wand)+0.04; D.RD=0.10+Rsum(D.dach)+0.04; D.UW=1/D.RW; D.UD=1/D.RD;

const OPT={
 wand:{keine:{n:'Bestand lassen'},eps:{n:'WDVS mit EPS',lam:0.035,a:150,b:2.5,g:80,t:'günstig, brennbar (Brandriegel nötig), Erdölprodukt'},mw:{n:'WDVS mit Mineralwolle',lam:0.035,a:165,b:3.0,g:50,t:'nicht brennbar, mittlerer Preis'},hf:{n:'WDVS mit Holzfaser',lam:0.040,a:180,b:4.0,g:-30,t:'nachwachsend, guter Hitzeschutz, etwas dicker nötig'}},
 dach:{keine:{n:'Bestand lassen'},pir:{n:'Neue Abdichtung mit PIR',lam:0.024,a:110,b:5.0,t:'dünn und leicht, Attika bleibt niedrig'},mw:{n:'Neue Abdichtung mit Mineralwolle',lam:0.036,a:110,b:3.2,t:'nicht brennbar, braucht mehr Aufbauhöhe'}},
 fenster:{keine:{n:'Bestand lassen',U:2.90,p:0},zwei:{n:'2-fach-Verglasung',U:1.30,p:620},drei:{n:'3-fach-Verglasung',U:0.90,p:760},passiv:{n:'3-fach, Passivhausfenster',U:0.80,p:880}},
 boden:{keine:{n:'Bestand lassen',U:1.20,k:0},innen:{n:'Dämmung unter neuem Estrich',U:0.35,k:59000}},
 lueft:{keine:{n:'Fensterlüftung wie bisher',n50:0.5,k:0,s:0},ampel:{n:'Fensterlüftung mit CO₂-Ampeln',n50:0.45,k:3000,s:0},wrg:{n:'Lüftungsanlage mit Wärmerückgewinnung',n50:0.20,k:46800,s:2500}},
 heiz:{bestand:{n:'Alten Gaskessel weiter betreiben',a:0,b:0},gas:{n:'Gas-Brennwertkessel',a:16000,b:140,eta:0.95},luft:{n:'Luft-Wasser-Wärmepumpe',a:20000,b:1300},sole:{n:'Sole-Wasser-Wärmepumpe mit Erdsonden',a:30000,b:2300},pellet:{n:'Pelletkessel mit Silo',a:30000,b:650,eta:0.90}},
 ort:{ost:{n:'Ost: Containerplatz, schon versiegelt',k:15000},west:{n:'West: Grünfläche',k:35000}},
 std:{min:{n:'Gesetzlicher Mindeststandard',k:0},eff:{n:'Hocheffizient in Holzbauweise',k:48000}},
 edach:{bitumen:{n:'Bitumendach',k:0},gruen:{n:'Gründach',k:24000},solar:{n:'Solar-Gründach',k:33000}},
 regen:{keine:{n:'Einleitung in den Kanal',k:0},rigole:{n:'Rigole (Versickerung)',k:28000}},
 strat:{sofort:{n:'Sofort laden bei Ankunft',k:0},smart:{n:'Lastmanagement und PV-Überschussladen',k:7000},bidi:{n:'Bidirektional (Fahrzeuge speisen zurück)',k:7000}}
};
const PV={ // Flächen: Name, max kWp, spez. Ertrag, €/kWp, Profil
 hs:{n:'Werkstatthalle Süddach',max:80,y:950,p:950,o:'s'},
 hn:{n:'Werkstatthalle Norddach',max:70,y:760,p:950,o:'s'},
 vw:{n:'Verwaltung Flachdach (Ost/West)',max:35,y:880,p:1100,o:'ow'},
 er:{n:'Dach der Erweiterung (Ost/West)',max:90,y:890,p:950,o:'ow'},
 cp:{n:'Carport auf dem Parkplatz',max:40,y:900,p:1900,o:'s'},
 fa:{n:'Südfassade der Verwaltung',max:15,y:650,p:1700,o:'s'}
};
const leer=()=>({wand:'keine',wd:16,dach:'keine',dd:18,fenster:'keine',boden:'keine',lueft:'keine',heiz:'bestand',nahw:0,wrg:0,led:0,
 ort:'ost',std:'min',edach:'bitumen',regen:'keine',hs:0,hn:0,vw:0,er:0,cp:0,fa:0,wind:0,h2:0,bat:0,ac:0,dc:0,strat:'sofort',tr:0,lkw:0,rad:0});

/* ---------- Wetter und Profile (einmalig, reproduzierbar) ---------- */
const N=8760,W=(()=>{let s=20270101;const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};
 const T=new Float32Array(N),ps=new Float64Array(N),po=new Float64Array(N),hz=new Float64Array(N),wk=new Uint8Array(365);
 let w=0.6,off=0;const lat=51.5*Math.PI/180;
 for(let d=0;d<365;d++){w=Math.min(1,Math.max(0.12,w*0.45+rnd()*0.72));off=off*0.7+(rnd()-0.5)*5;wk[d]=(d+4)%7<5?1:0; // 1.1.2027 = Freitag
  const dec=-23.44*Math.PI/180*Math.cos(2*Math.PI*(d+10)/365),se=0.70+0.30*Math.sin(2*Math.PI*(d-90)/365);
  const mean=10.6-8.6*Math.cos(2*Math.PI*(d-18)/365)+off;
  for(let h=0;h<24;h++){const i=d*24+h,ha=(h+0.5-12.4)*15*Math.PI/180,el=Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(ha);
   T[i]=mean+3.2*Math.sin(2*Math.PI*(h-9)/24);
   if(el>0){const az=Math.sin(ha)*Math.cos(dec),q=w*(0.9+0.2*rnd());
    ps[i]=Math.max(0,el*0.86+0.42*Math.max(0,Math.cos(ha)*Math.cos(dec)-el*0.2)*(1-se*0.5))*q;
    po[i]=el*(1+0.10*Math.abs(az))*q}
   hz[i]=T[i]<15?20-T[i]:0}}
 const nrm=a=>{let t=0;for(const x of a)t+=x;for(let i=0;i<a.length;i++)a[i]/=t};nrm(ps);nrm(po);nrm(hz);return{T,ps,po,hz,wk}})();
W.tagS=Array.from({length:365},(_,d)=>{let t=0;for(let h=0;h<24;h++)t+=W.ps[d*24+h];return t});
W.tag=(mitte,anteil,wk)=>{const L=[];for(let d=mitte-24;d<=mitte+24;d++)if(d>=0&&(wk?W.wk[d]:(d+4)%7===6))L.push(d);L.sort((a,b)=>W.tagS[a]-W.tagS[b]);return L[Math.round((L.length-1)*anteil)]}; // typischer Tag rund um ein Datum
W.erstWerktag=m=>[W.tag(24,0.35,1),W.tag(104,0.7,1),W.tag(186,0.8,1),W.tag(287,0.5,1)][m];
const prof=(von,bis,sa,stand)=>{const a=new Float64Array(N);let t=0;for(let d=0;d<365;d++)for(let h=0;h<24;h++){const act=h>=von&&h<bis;
 let v=stand;if(W.wk[d]&&act)v=1-(h===12?0.25:0);else if(sa&&(d+4)%7===5&&act&&h<13)v=0.5;a[d*24+h]=v;t+=v}for(let i=0;i<N;i++)a[i]/=t;return a};
const P={buero:prof(7,18,0,0.12),halle:prof(6,16,1,0.08),aufb:prof(7,16,1,0.04),erw:prof(7,16,0,0.10)};

/* ---------- Bilanz ---------- */
function rechne(k,m={}){ // m: Abweichungen im Betrieb (Monitoring)
 const v=D.verw,r={k};
 const w=OPT.wand[k.wand],da=OPT.dach[k.dach];
 r.Uw=k.wand==='keine'?D.UW:1/(D.RW+k.wd/100/w.lam); r.Ud=(k.dach==='keine'?D.UD:1/(D.RD+k.dd/100/da.lam))*(m.feucht||1);
 r.Uf=OPT.fenster[k.fenster].U; r.Ub=OPT.boden[k.boden].U;
 r.dUwb=k.wand!=='keine'&&k.fenster!=='keine'?0.05:0.10;
 r.HT=r.Uw*v.Aw+r.Uf*v.AF+r.Ud*v.Ad+r.Ub*v.Ab*v.Fb+r.dUwb*v.Ah;
 r.nL=OPT.lueft[k.lueft].n50; const HV=0.34*r.nL*v.VL, gt=D.Gt*(m.gt||1);
 r.QT=r.HT*gt*24/1000; r.QV=HV*gt*24/1000*(m.lueft||1); r.QS=D.qs*v.AN; r.QI=D.qi*v.AN; r.QWW=D.qww*v.AN;
 r.QH=Math.max(4000,r.QT+r.QV-D.etag*(r.QS+r.QI));
 r.phi=(r.HT+HV)*D.dT/1000; const phi0=rechne.phi0||(rechne.phi0=r.phi);
 r.VL=Math.round(Math.max(40,35+35*r.phi/phi0));
 r.Qerw=k.std==='eff'?D.erw.Qeff:D.erw.Qmin; r.wrgQ=k.wrg?D.halle.kompP*D.halle.kompT*0.9*0.6:0;
 r.Qhalle=Math.max(0,D.halle.Q*(m.gt||1)-r.wrgQ);
 r.last=r.phi+(k.std==='eff'?D.erw.lastEff:D.erw.lastMin)+(k.nahw?D.halle.last*(k.wrg?0.8:1):0);
 r.Qz=r.QH+r.QWW+r.Qerw*(m.gt||1)+(k.nahw?r.Qhalle:0); // Wärme der Heizzentrale
 const h=OPT.heiz[k.heiz]; r.gas=0;r.pel=0;r.wpS=0;r.jaz=null;
 if(!k.nahw)r.gas+=r.Qhalle/D.halle.eta;
 if(k.heiz==='bestand')r.gas+=r.Qz/v.etaK; else if(k.heiz==='gas')r.gas+=r.Qz/(h.eta-(m.jaz?0.05:0)); else if(k.heiz==='pellet')r.pel=r.Qz/(h.eta-(m.jaz?0.05:0));
 else{r.jaz=Math.min(3.6,Math.max(2.3,2.4+(70-r.VL)*0.04))+(k.heiz==='sole'?0.9:0)-(m.jaz||0);r.jaz=Math.round(r.jaz*10)/10;r.wpS=r.Qz/r.jaz}
 // Fuhrpark
 const f=D.fz;r.diesel=(f.tr.n-k.tr)*f.tr.l+(f.lkw.n-k.lkw)*f.lkw.l+(f.rad.n-k.rad)*f.rad.l;
 r.evS=(k.tr*f.tr.kwh+k.lkw*f.lkw.kwh+k.rad*f.rad.kwh)*(m.ev||1);
 r.lastS=D.verw.strom+D.halle.strom+D.aufb.strom+D.erw.strom-(k.led?D.halle.led*0.55:0)+OPT.lueft[k.lueft].s;
 r.kwp=0;r.pvE=0;const yf=m.pv||1;let es=0,eo=0;for(const i in PV){r.kwp+=k[i];const y=PV[i].y*(i==='er'&&k.edach==='solar'?1.03:1);const e=k[i]*y*yf;r.pvE+=e;if(PV[i].o==='s')es+=e;else eo+=e}
 r.windE=k.wind?6000:0;
 sim(r,k,es,eo,m); kosten(r,k); 
 r.kEn=r.gas*D.preis.gas+r.pel*D.preis.pellet+r.netzB*D.preis.strom+r.diesel*D.preis.diesel-r.einsp*D.preis.einsp;
 r.co2=(r.gas*D.co2.gas+r.pel*D.co2.pellet+r.netzB*D.co2.strom+r.diesel*D.co2.diesel)/1000;
 r.co2z=(r.gas*D.co2.gas+r.pel*D.co2.pellet+r.netzB*0.125+r.diesel*D.co2.diesel)/1000; // Strommix 2035
 r.endVerw=(r.QH+r.QWW)/(k.heiz==='bestand'?v.etaK:h.eta||r.jaz);
 return r}
function sim(r,k,es,eo,m){
 const g=r.g={pv:new Float32Array(N),last:new Float32Array(N),wp:new Float32Array(N),ev:new Float32Array(N),bat:new Float32Array(N),soc:new Float32Array(N),netz:new Float32Array(N)};
 const l0=D.verw.strom+OPT.lueft[k.lueft].s,l1=D.halle.strom-(k.led?D.halle.led*0.55:0),ww=r.QWW/Math.max(1,r.Qz);
 const evTag=r.evS/W.wk.reduce((a,b)=>a+b,0),pAC=(k.tr+k.rad)*11,pDC=k.lkw*50*0.5,pEV=pAC+pDC,anteil=pEV?0.3*k.tr*11/pEV:0;
 let back=0,soc=k.bat*0.3,soc2=0,h2=0,bez=0,ein=0,peak=0,pvs=0,verbr=0;const cap2=k.strat==='bidi'?k.tr*30:0;
 for(let i=0;i<N;i++){const h=i%24,d=(i-h)/24;if(h===16&&W.wk[d])back+=evTag;
  const pv=W.ps[i]*es+W.po[i]*eo+(r.windE/N),wp=r.wpS*((1-ww)*W.hz[i]+ww/N);
  let last=P.buero[i]*l0+P.halle[i]*l1+P.aufb[i]*D.aufb.strom+P.erw[i]*D.erw.strom+wp,ev=0;
  const weg=W.wk[d]&&h>=7&&h<16,da=weg?anteil:1;
  if(back>0.01){ if(k.strat==='sofort'){if(!weg)ev=Math.min(back,pEV)}
   else{const ub=Math.max(0,pv-last);ev=Math.min(back,pEV*da,ub);
    if(!weg){let dn=h>=16?d+1:d,rest=h>=16?24-h+7:7-h;if(h>=7&&h<16)rest=24-h+7,dn=d+1;while(dn<365&&!W.wk[dn]){dn++;rest+=24}
     if(rest<=15)ev=Math.max(ev,Math.min(back,pEV,back/Math.max(1,rest)))}}
   back-=ev}
  last+=ev;let sal=pv-last,b=0; // + Überschuss
  const c=k.bat,pm=c*0.5;
  if(sal>0){const x=Math.min(sal,pm,(c-soc)/0.95);soc+=x*0.95;b-=x;sal-=x;
   if(cap2){const y=Math.min(sal,k.tr*11*da,(cap2*da-soc2)/0.92);if(y>0){soc2+=y*0.92;b-=y;sal-=y}}
   if(k.h2&&sal>0){const y=Math.min(sal,30);h2+=y*0.6;b-=y;sal-=y}}
  else{const x=Math.min(-sal,pm,soc*0.95);soc-=x/0.95;b+=x;sal+=x;
   if(cap2&&!weg&&sal<0){const y=Math.min(-sal,k.tr*11,soc2*0.92);soc2-=y/0.92;b+=y;sal+=y}
   if(k.h2&&sal<0&&(d<75||d>300)){const y=Math.min(-sal,15,h2*0.5);h2-=y/0.5;b+=y;sal+=y}}
  if(sal>0)ein+=sal;else{bez-=sal;if(-sal>peak)peak=-sal}
  pvs+=pv;verbr+=last;g.pv[i]=pv;g.last[i]=last-wp-ev;g.wp[i]=wp;g.ev[i]=ev;g.bat[i]=b;g.soc[i]=c?soc/c:0;g.netz[i]=-sal}
 r.netzB=bez;r.einsp=ein;r.peak=peak;r.verbr=verbr;r.erz=pvs;r.aut=verbr?1-bez/verbr:0;r.eigen=pvs>1?1-ein/pvs:0}
function kosten(r,k){const v=D.verw,L=r.pos=[];const add=(g,id,n,b,f,t)=>{if(b)L.push({g,id,n,b:Math.round(b),f:Math.round(b*0+f),t})};
 const w=OPT.wand[k.wand],da=OPT.dach[k.dach],fe=OPT.fenster[k.fenster],h=OPT.heiz[k.heiz];
 if(w.a){const b=v.Aw*(w.a+w.b*k.wd);add('Hülle','wand',`${w.n}, ${k.wd} cm`,b,r.Uw<=0.2004?b*0.15:0,'BEG EM 15 %, wenn U ≤ 0,20')}
 if(da.a){const b=v.Ad*(da.a+da.b*k.dd);add('Hülle','dach',`${da.n}, ${k.dd} cm`,b,r.Ud<=0.1404?b*0.15:0,'BEG EM 15 %, wenn U ≤ 0,14')}
 if(fe.p){const b=v.AF*fe.p;add('Hülle','fenster',fe.n,b,fe.U<=0.95?b*0.15:0,'BEG EM 15 %, wenn U_W ≤ 0,95')}
 add('Hülle','boden',OPT.boden[k.boden].n,OPT.boden[k.boden].k,0,'');
 {const b=OPT.lueft[k.lueft].k;add('Technik','lueft',OPT.lueft[k.lueft].n,b,k.lueft==='wrg'?b*0.15:0,'BEG EM 15 %')}
 if(h.a||h.b){const b=h.a+h.b*r.last,wp=k.heiz==='luft'||k.heiz==='sole',ok=(wp&&r.jaz>=3)||k.heiz==='pellet';add('Technik','heiz',`${h.n}, ${Math.ceil(r.last)} kW`,b,ok?Math.min(b,91410)*0.30:0,wp&&!ok?'keine Förderung: JAZ unter 3,0':ok?'KfW 522: 30 %':'keine Förderung')}
 if(k.nahw)add('Technik','nahw','Nahwärmeleitung zur Werkstatthalle',34000,0,'');
 if(k.wrg)add('Technik','wrg','Wärmerückgewinnung am Kompressor',9000,0,'');if(k.led)add('Technik','led','LED-Beleuchtung Werkstatthalle',22000,0,'');
 add('Erweiterung','erw',`Standort ${k.ort==='ost'?'Ost':'West'}`,OPT.ort[k.ort].k,0,k.ort==='ost'?'Container umsetzen':'Ausgleichsfläche');
 add('Erweiterung','erw',OPT.std[k.std].n,OPT.std[k.std].k,0,'Mehrkosten');add('Erweiterung','erw',OPT.edach[k.edach].n,OPT.edach[k.edach].k,0,'Mehrkosten');add('Erweiterung','rigole',OPT.regen[k.regen].n,OPT.regen[k.regen].k,0,'');
 for(const i in PV)if(k[i])add('Strom','pv_'+i,`PV ${PV[i].n}, ${k[i]} kWp`,k[i]*PV[i].p,0,'');
 if(r.kwp>=100)add('Strom','zert','Anlagenzertifikat und Direktvermarktung',8000,0,'Pflicht ab 100 kWp');
 if(k.wind)add('Strom','wind','Kleinwindanlage 10 kW',65000,0,'');if(k.h2)add('Strom','h2','Elektrolyseur, H₂-Speicher, Brennstoffzelle',290000,0,'');
 if(k.bat)add('Strom','bat',`Batteriespeicher ${k.bat} kWh`,8000+430*k.bat,0,'');
 const acp=k.strat==='bidi'?5200:2800;if(k.ac)add('Mobilität','laden',`${k.ac} Ladepunkte 11 kW${k.strat==='bidi'?' bidirektional':''}`,k.ac*acp,0,'');
 if(k.dc)add('Mobilität','laden',`${k.dc} Depot-Ladepunkte 50 kW für Lkw`,k.dc*28000,0,'');
 if((k.ac||k.dc)&&OPT.strat[k.strat].k)add('Mobilität','laden','Energiemanagement',OPT.strat[k.strat].k,0,'');
 if(k.tr)add('Mobilität','fz',`${k.tr} E-Transporter`,k.tr*D.fz.tr.mehr,0,'Mehrpreis gegenüber Diesel');if(k.lkw)add('Mobilität','fz',`${k.lkw} E-Lkw`,k.lkw*D.fz.lkw.mehr,0,'Mehrpreis gegenüber Diesel');if(k.rad)add('Mobilität','fz','E-Radlader',D.fz.rad.mehr,0,'Mehrpreis gegenüber Diesel');
 r.inv=L.reduce((a,x)=>a+x.b,0);r.foe=L.reduce((a,x)=>a+x.f,0);r.eig=r.inv-r.foe}
const BASIS=rechne(leer());
const kennz=r=>{r.dK=BASIS.kEn-r.kEn;r.dC=1-r.co2/BASIS.co2;r.T=r.dK>0?r.eig/r.dK:Infinity;return r};
kennz(BASIS);BASIS.eig=0;
const voll=(k,m)=>kennz(rechne(k,m));

/* ---------- Muss-Kriterien der Geschäftsführung ---------- */
const KRIT=[
 {id:'budget',n:'Eigenanteil höchstens 617 500 € (650 000 € Budget minus 5 % Reserve)',s:'Budget',w:r=>r.eig,f:x=>eur(x),ok:r=>r.eig<=D.budget*0.95,tip:'Sucht die Position mit der schlechtesten Wirkung je Euro. Muss jede Maßnahme jetzt kommen?'},
 {id:'co2',n:'CO₂-Ausstoß des Standorts mindestens 35 % niedriger',s:'CO₂',w:r=>r.dC,f:x=>pz(x),ok:r=>r.dC>=0.35,tip:'Schaut in eure CO₂-Bilanz: Welcher Energieträger hat den größten Anteil, und habt ihr ihn überhaupt angefasst?'},
 {id:'amort',n:'Statische Amortisation des Gesamtpakets höchstens 12 Jahre',s:'Amortisation',w:r=>r.T,f:x=>isFinite(x)?fmt(x,3)+' a':'keine',ok:r=>r.T<=12,tip:'Kombiniert langsame Maßnahmen (Hülle) mit schnellen (Abwärme, PV-Eigenverbrauch, Fahrzeuge).'},
 {id:'verw',n:'Heizwärmebedarf der Verwaltung mindestens halbiert',s:'Heizwärme',w:r=>1-r.QH/BASIS.QH,f:x=>pz(x),ok:r=>r.QH<=BASIS.QH*0.5,tip:'Vergleicht die Anteile der Bauteile am H_T. Eine Maßnahme allein reicht nicht.'},
 {id:'gesetz',n:'Geänderte Bauteile halten die gesetzlichen U-Werte ein (0,24; 0,20 Flachdach; 1,30)',s:'U-Werte',w:r=>[r.k.wand==='keine'||r.Uw<=0.244,r.k.dach==='keine'||r.Ud<=0.204,r.k.fenster==='keine'||r.Uf<=1.3].every(Boolean),f:x=>x?'eingehalten':'verfehlt',ok:r=>(r.k.wand==='keine'||r.Uw<=0.244)&&(r.k.dach==='keine'||r.Ud<=0.204),tip:'Erhöht die Dämmdicke, bis der Höchstwert eingehalten ist.'},
 {id:'aut',n:'Mindestens 30 % des Stroms aus eigener Erzeugung',s:'Autarkie',w:r=>r.aut,f:x=>pz(x),ok:r=>r.aut>=0.30,tip:'Mehr PV auf ertragreiche Flächen. Prüft auch, ob ein Speicher den Überschuss in den Abend bringt.'},
 {id:'ev',n:'Mindestens 3 Fahrzeuge elektrisch, jedes mit Ladepunkt',s:'E-Fahrzeuge',w:r=>r.k.tr+r.k.lkw+r.k.rad,f:x=>String(x),ok:r=>r.k.tr+r.k.lkw+r.k.rad>=3&&r.k.ac>=r.k.tr+r.k.rad&&r.k.dc*2>=r.k.lkw,tip:'Je Transporter und Radlader ein 11-kW-Punkt, je zwei Lkw ein Depot-Ladepunkt.'},
 {id:'netz',n:'Lastspitze am Netzanschluss höchstens 150 kW',s:'Netzanschluss',w:r=>r.peak,f:x=>fmt(x,3)+' kW',ok:r=>r.peak<=D.netz,tip:'Wann laden die Fahrzeuge? Um 16 Uhr kommen alle gleichzeitig zurück.'},
 {id:'regen',n:'Regenwasser der Erweiterung wird zurückgehalten (Auflage der Stadt)',s:'Regenwasser',w:r=>r.k.edach!=='bitumen'||r.k.regen!=='keine',f:x=>x?'erfüllt':'fehlt',ok:r=>r.k.edach!=='bitumen'||r.k.regen!=='keine',tip:'Gründach, Solar-Gründach oder Rigole einplanen.'}
];
/* ---------- Zahlenformat ---------- */
function fmt(x,s=4){if(x==null||!isFinite(x))return'–';if(x===0)return'0';const d=Math.max(0,s-1-Math.floor(Math.log10(Math.abs(x))));let t=x.toFixed(Math.min(d,6));let[a,b]=t.split('.');if(a.replace('-','').length>4)a=a.replace(/\B(?=(\d{3})+(?!\d))/g,' ');return b?a+','+b:a}
const eur=x=>{const t=String(Math.round(x));return(t.replace('-','').length>4?t.replace(/\B(?=(\d{3})+(?!\d))/g,' '):t)+' €'},pz=x=>fmt(x*100,3)+' %',mwh=x=>fmt(x/1000,3)+' MWh';
if(typeof module!=='undefined')module.exports={D,OPT,PV,leer,rechne,voll,BASIS,KRIT,fmt,eur,pz,W};
