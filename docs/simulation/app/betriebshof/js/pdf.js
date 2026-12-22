/* PDF ohne fremde Bibliothek: Der Bericht wird direkt als PDF-Datei geschrieben (Helvetica, A4).
   Es wird nichts nachgeladen und nichts abfotografiert, deshalb funktioniert es auch auf Handys, iPads und offline.
   Eingabe: Liste von Blöcken {h1|h2|p|tab|bild|ab}. */
const PDFB=(()=>{
const WN=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,278,222,556,333,1000,556,556,333,1000,667,333,1000,278,611,278,278,222,222,333,333,350,556,1000,333,1000,500,333,944,278,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500],WF=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,278,278,556,500,1000,556,556,333,1000,667,333,1000,278,611,278,278,278,278,500,500,350,556,1000,333,1000,556,333,944,278,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556];
const CP={8364:128,8218:130,402:131,8222:132,8230:133,8224:134,8225:135,710:136,8240:137,352:138,8249:139,338:140,381:142,8216:145,8217:146,8220:147,8221:148,8226:149,8211:150,8212:151,732:152,8482:153,353:154,8250:155,339:156,382:158,376:159};
const ERS={'₂':'2','₀':'0','≤':'max.','≥':'mind.','✓':'ja','✗':'nein','λ':'Lambda','Δ':'Delta ','η':'eta','→':'->','−':'-','\u202f':' ','\u2009':' ','★':'*','☆':'-','≈':'ca.'};
const enc=s=>{let o='';for(const ch of String(s)){const t=ERS[ch]??ch;for(const c of t){const n=c.codePointAt(0);if(n<256&&(n<128||n>159))o+=String.fromCharCode(n);else if(CP[n])o+=String.fromCharCode(CP[n]);else{const g=c.normalize('NFD').replace(/[\u0300-\u036f]/g,'')||'';const h={'ı':'i','ł':'l','Ł':'L','đ':'d','Đ':'D'}[c]||g;o+=/^[\x20-\x7e]+$/.test(h)?h:'?'}}}return o};
const br=(s,f,g)=>{const W=f?WF:WN;let t=0;for(let i=0;i<s.length;i++)t+=W[s.charCodeAt(i)-32]||0;return t*g/1000};
const esc=s=>s.replace(/[\\()]/g,'\\$&');
const umbruch=(s,b,f,g)=>{const z=[];for(const ab of enc(s).split('\n')){let l='';for(let w of ab.split(' ')){while(br(w,f,g)>b){let n=w.length;while(n>1&&br(w.slice(0,n),f,g)>b)n--;if(l){z.push(l);l=''}z.push(w.slice(0,n));w=w.slice(n)}const t=l?l+' '+w:w;if(br(t,f,g)>b){z.push(l);l=w}else l=t}z.push(l)}return z};
function mache(bl,fuss){const B=595.28,H=841.89,L=56,R=56,O=54,U=60,TB=B-L-R;const seiten=[],bilder=[];let s='',y=0;
 const neu=()=>{if(s)seiten.push(s);s='';y=H-O};const platz=h=>{if(y-h<U)neu()};
 const txt=(t,x,yy,f,g,c='0.08 0.10 0.11')=>{s+=`BT /F${f?2:1} ${g} Tf ${c} rg ${x.toFixed(2)} ${yy.toFixed(2)} Td (${esc(t)}) Tj ET\n`};
 const recht=(x,yy,w,h,c)=>{s+=`${c} rg ${x.toFixed(2)} ${yy.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f\n`};
 neu();
 for(const b of bl){
  if(b.h1){platz(60);umbruch(b.h1,TB,1,20).forEach(l=>{y-=22;txt(l,L,y,1,20)});y-=6;recht(L,y,TB,2.2,'0.95 0.42 0.11');y-=10}
  else if(b.h2){platz(70);y-=12;umbruch(b.h2,TB,1,13.5).forEach(l=>{y-=16;txt(l,L,y,1,13.5)});y-=5}
  else if(b.p!=null){for(const l of umbruch(b.p||'–',TB,b.f,10.5)){platz(15);y-=14.5;txt(l,L,y,b.f,10.5)}y-=5}
  else if(b.bild){const h=TB*b.bild.h/b.bild.w;platz(h+8);y-=h+4;bilder.push(b.bild);s+=`q ${TB.toFixed(2)} 0 0 ${h.toFixed(2)} ${L} ${y.toFixed(2)} cm /I${bilder.length} Do Q\n`;y-=8}
  else if(b.tab){const w=b.tab.b.map(x=>x*TB),g=9.5;const zeile=(z,kopf,gr)=>{const c=z.map((t,i)=>umbruch(t??'',w[i]-10,kopf||(b.tab.fett&&i===0),g)),h=Math.max(...c.map(x=>x.length))*12+7;if(y-h<U){neu();if(!kopf&&b.tab.kopf)zeile(b.tab.kopf,true)}
    if(kopf)recht(L,y-h,TB,h,'0.14 0.16 0.17');else if(gr)recht(L,y-h,TB,h,'0.945 0.95 0.945');let x=L;c.forEach((ls,i)=>{const re=b.tab.r&&b.tab.r.includes(i);ls.forEach((l,j)=>txt(l,re?x+w[i]-5-br(l,kopf||(b.tab.fett&&i===0),g):x+5,y-12-j*12,kopf||(b.tab.fett&&i===0),g,kopf?'1 1 1':undefined));x+=w[i]});y-=h;s+=`0.8 0.82 0.82 RG 0.5 w ${L} ${y.toFixed(2)} m ${(B-R).toFixed(2)} ${y.toFixed(2)} l S\n`};
   y-=4;if(b.tab.kopf)zeile(b.tab.kopf,true);b.tab.z.forEach((z,i)=>zeile(z,false,i%2));y-=9}
  else if(b.ab)y-=b.ab;
 }
 seiten.push(s);const obj=[];const n=seiten.length,ni=bilder.length;const P0=5+ni;// 1 Katalog 2 Seiten 3,4 Schrift 5.. Bilder
 obj[1]='<< /Type /Catalog /Pages 2 0 R >>';obj[2]=`<< /Type /Pages /Count ${n} /Kids [${seiten.map((_,i)=>`${P0+i*2} 0 R`).join(' ')}] >>`;
 obj[3]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';obj[4]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
 bilder.forEach((b,i)=>{const d=atob(b.d.split(',')[1]);obj[5+i]=`<< /Type /XObject /Subtype /Image /Width ${b.w} /Height ${b.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${d.length} >>\nstream\n${d}\nendstream`});
 const XO=ni?`/XObject << ${bilder.map((_,i)=>`/I${i+1} ${5+i} 0 R`).join(' ')} >>`:'';
 seiten.forEach((c,i)=>{const f=enc(fuss),se=enc(`Seite ${i+1} von ${n}`);c+=`BT /F1 8.5 Tf 0.4 0.43 0.45 rg ${L} 34 Td (${esc(f)}) Tj ET\nBT /F1 8.5 Tf ${(B-R-br(se,0,8.5)).toFixed(2)} 34 Td (${se}) Tj ET\n`;
  obj[P0+i*2]=`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${B} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> ${XO} >> /Contents ${P0+i*2+1} 0 R >>`;obj[P0+i*2+1]=`<< /Length ${c.length} >>\nstream\n${c}\nendstream`});
 let o='%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';const off=[];for(let i=1;i<obj.length;i++){off[i]=o.length;o+=`${i} 0 obj\n${obj[i]}\nendobj\n`}
 const x=o.length;o+=`xref\n0 ${obj.length}\n0000000000 65535 f \n`;for(let i=1;i<obj.length;i++)o+=String(off[i]).padStart(10,'0')+' 00000 n \n';o+=`trailer\n<< /Size ${obj.length} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
 const u=new Uint8Array(o.length);for(let i=0;i<o.length;i++)u[i]=o.charCodeAt(i)&255;return new Blob([u],{type:'application/pdf'})}
return{mache}})();
