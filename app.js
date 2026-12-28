const $=q=>document.querySelector(q),KEY='plata1';
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
S=S||{s:{...DEF},months:{},od:[],pin:''};S.s={...DEF,...S.s};
const now=new Date();let cur=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0'),tab='home';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){alert('Čuvanje nije uspelo. Napravi rezervnu kopiju.')}};
const M=(k=cur)=>S.months[k]||{d:{}},edit=()=>S.months[cur]=S.months[cur]||{d:{}};
const res=(k=cur)=>{const x=M(k);return calc(k,x,x.closed?x.closed.s:S.s,x.closed?x.closed.od:S.od)};
const f=n=>n.toLocaleString('sr-Latn-RS',{maximumFractionDigits:2})+' RSD';
const NAMES='Januar Februar Mart April Maj Jun Jul Avgust Septembar Oktobar Novembar Decembar'.split(' ');
const title=k=>NAMES[+k.slice(5)-1]+' '+k.slice(0,4)+'.';
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const row=(a,b,c='')=>`<div class="row ${c}"><span>${a}</span><b>${b}</b></div>`;
const opts=(o,v)=>Object.entries(o).map(([k,t])=>`<option value="${k}"${k==v?' selected':''}>${t}</option>`).join('');
const views={
home(r){return `<section>${row('Radni sati',r.h)}${row('Radni dani',r.days)}${row('Zarada za sate',f(r.hours))}${row('Topli obrok i prevoz',f(r.meal+r.trans))}${row('Regres i dodaci',f(r.regres+r.extra))}${row('Odbici','− '+f(r.ded))}</section><button class="main" onclick="go('days')">Unesi sate</button>`},
days(){const[y,m]=cur.split('-').map(Number),x=M(),s=x.closed?x.closed.s:S.s,dis=x.closed?'disabled':'';let h='';
 for(let d=1;d<=new Date(y,m,0).getDate();d++){const e=x.d[d]||{},k=kind(y,m,d,e),w=['ned','pon','uto','sre','čet','pet','sub'][new Date(y,m-1,d).getDay()];
 const sel=(p,o,v,l)=>`<select aria-label="${l}" ${dis} onchange="day(${d},'${p}',this.value)">${opts(o,v)}</select>`;
 h+=`<section class="day ${k}"><div class="row"><span>${d}. ${w}</span><b id="a${d}">${f(dayPay(y,m,d,e,s))}</b></div><div class="grid"><label class="wide">Redovni sati<input ${dis} type="number" inputmode="decimal" min="0" max="24" step="0.5" value="${e.h??''}" onchange="day(${d},'h',this.value)"></label><label class="wide">Prekovremeni sati<input ${dis} type="number" inputmode="decimal" min="0" max="24" step="0.5" value="${e.ot??''}" onchange="day(${d},'ot',this.value)"></label>${sel('sm',{1:'Prva smena',2:'Druga smena',3:'Treća smena'},e.sm||1,'Smena')}${sel('st',{r:'Radio/la',sl:'Slobodan dan',go:'Godišnji',bo:'Bolovanje'},e.st||'r','Status')}${sel('t',{r:'Radni dan',s:'Subota',n:'Nedelja'},k,'Vrsta dana')}</div></section>`}return h},
report(r){const x=M(),dis=x.closed?'disabled':'';return `<section><h2>Sati</h2>${row('Ukupno',r.h)}${row('Prva smena',r.h1)}${row('Druga smena',r.h2)}${row('Treća smena',r.h3)}${row('Prekovremeni',r.ot)}${row('Radne subote',r.sn)}${row('Radne nedelje',r.nn)}</section>
<section><h2>Zarada</h2>${row('Prva smena',f(r.p1))}${row('Druga smena',f(r.p2))}${row('Treća smena',f(r.p3))}${row('Od toga dodatak za treću',f(r.d3))}${row('Od toga dodatak za prekovremeni',f(r.pot))}${row('Subotom (već u smenama)',f(r.ps))}${row('Nedeljom (već u smenama)',f(r.pn))}${row('Godišnji odmor',f(r.go))}${row('Bolovanje',f(r.bo))}${row('Zarada za sate',f(r.hours),'sum')}${row('Dodatni obroci (12 h)',r.m2)}${row('Topli obrok',f(r.meal))}${row('Prevoz',f(r.trans))}
<label>Regres (RSD)<input type="number" inputmode="decimal" ${dis} value="${x.regres||''}" onchange="extra('regres',this.value)"></label><label>Ostali dodaci (RSD)<input type="number" inputmode="decimal" ${dis} value="${x.extra||''}" onchange="extra('extra',this.value)"></label>${row('Pre odbitaka',f(r.gross),'sum')}</section>
<section><h2>Odbici</h2>${r.list.map(o=>row(esc(o.n),f(+o.a))).join('')||'<p>Nema odbitaka.</p>'}${row('Ukupno odbici',f(r.ded),'sum')}${row('Za isplatu',f(r.net),'sum')}</section>
<button class="main" onclick="lock()">${x.closed?'Otključaj mesec':'Zaključi mesec'}</button><button onclick="csv()">Izvezi u Excel</button>`},
ded(){if(M().closed)return `<section><p>Mesec je zaključen. Njegovi odbici su sačuvani u Obračunu. Izaberi otvoren mesec za izmene.</p></section>`;
 return `<section><h2>Novi odbitak</h2><input id="on" placeholder="Naziv, npr. Kredit"><input id="oa" type="number" inputmode="decimal" placeholder="Iznos (RSD)"><select id="om">${opts({f:'Fiksni mesečni',j:'Jednokratni'},'f')}</select><button class="main" onclick="addOd()">Dodaj odbitak</button><p>Važi od izabranog meseca: ${title(cur)}</p></section>`+S.od.map((o,i)=>`<section><input aria-label="Naziv" value="${esc(o.n)}" onchange="od(${i},'n',this.value)"><input aria-label="Iznos" type="number" inputmode="decimal" value="${o.a}" onchange="od(${i},'a',+this.value)"><select aria-label="Tip" onchange="od(${i},'m',this.value)">${opts({f:'Fiksni mesečni',j:'Jednokratni'},o.m)}</select><p>${o.m=='f'?'Od':'Samo'}: ${title(o.from)}</p><button onclick="od(${i},'on',${!o.on})">${o.on?'Uključen (isključi)':'Isključen (uključi)'}</button><button onclick="delOd(${i})">Obriši</button></section>`).join('')},
hist(){const k=Object.keys(S.months).sort().reverse();return k.map(k=>{const r=res(k);return `<section onclick="cur='${k}';go('report')"><h2>${title(k)} ${S.months[k].closed?'🔒':''}</h2>${row('Sati',r.h)}${row('Zarađeno',f(r.gross))}${row('Odbijeno',f(r.ded))}${row('Isplata',f(r.net),'sum')}<button>Otvori obračun</button></section>`}).join('')||'<section><p>Još nema unetih meseci. Unesi prve sate u kartici Sati.</p></section>'},
set(){const L={rate:'Osnovna satnica (RSD)',n3:'Dodatak za treću smenu (%)',sub:'Koeficijent za subotu',ned:'Koeficijent za nedelju',meal:'Topli obrok po danu (RSD)',trans:'Prevoz po danu (RSD)',go:'Godišnji (% satnice)',bol:'Bolovanje (% satnice)',ot:'Dodatak za prekovremeni (%)',two:'Drugi obrok od koliko sati'};
 return `<section><p>Izmene važe za sve nezaključene mesece.</p>${Object.entries(L).map(([k,t])=>`<label>${t}<input type="number" inputmode="decimal" min="0" value="${S.s[k]}" onchange="setv('${k}',this.value)"></label>`).join('')}</section>
<section><h2>PIN zaštita</h2><input id="pin" type="password" inputmode="numeric" placeholder="Novi PIN (4–8 cifara)"><button onclick="setPin()">Sačuvaj PIN</button>${S.pin?'<button onclick="S.pin=\'\';save();render()">Ukloni PIN</button>':''}</section>
<section><h2>Rezervna kopija</h2><button onclick="backup()">Napravi kopiju</button><label>Vrati iz kopije<input type="file" accept=".json,application/json" onchange="restore(this.files[0])"></label></section>`}};
function render(){const r=res();$('#month').value=cur;$('#net').textContent=f(r.net);$('#state').textContent=M().closed?'Zaključen mesec':'';
 $('main').innerHTML=views[tab](r);document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.t==tab))}
function go(t){tab=t;render();scrollTo(0,0)}
function month(n){const d=new Date(+cur.slice(0,4),+cur.slice(5)-1+n,1);cur=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');render()}
function day(d,p,v){if(M().closed)return;const x=edit(),e=x.d[d]=x.d[d]||{sm:1,st:'r'};
 if(p=='h'||p=='ot'){if(v==='')delete e[p];else e[p]=Math.min(24,Math.max(0,+v))}else e[p]=p=='sm'?+v:v;
 if(p=='st'&&(v=='go'||v=='bo')&&!e.h)e.h=8;save();
 const[y,m]=cur.split('-').map(Number);
 if(p=='st'||p=='t'){const at=window.scrollY;render();scrollTo(0,at)}else{$('#a'+d).textContent=f(dayPay(y,m,d,e,S.s));$('#net').textContent=f(res().net)}}
function extra(k,v){edit()[k]=+v;save();$('#net').textContent=f(res().net);setTimeout(()=>{if(!/INPUT/.test(document.activeElement?.tagName))render()},100)}
function lock(){const x=edit();if(x.closed){if(!confirm('Otključati? Obračun će koristiti trenutna podešavanja i odbitke.'))return;delete x.closed}
 else{if(!confirm('Zaključiti '+title(cur)))return;x.closed=JSON.parse(JSON.stringify({s:S.s,od:activeOd(S.od,cur)}))}save();render()}
function addOd(){const n=$('#on').value.trim(),a=+$('#oa').value;if(!n||!(a>0))return alert('Unesi naziv i iznos.');S.od.push({n,a,m:$('#om').value,on:true,from:cur});edit();save();render()}
function od(i,k,v){S.od[i][k]=v;save();render()}
function delOd(i){if(confirm('Obrisati odbitak iz svih otvorenih meseci? Za prestanak možeš ga samo isključiti.')){S.od.splice(i,1);save();render()}}
function setv(k,v){if(v===''||+v<0)return render();S.s[k]=+v;save();$('#net').textContent=f(res().net)}
function setPin(){const p=$('#pin').value;if(!/^\d{4,8}$/.test(p))return alert('PIN mora imati 4–8 cifara.');S.pin=p;save();alert('PIN je sačuvan.');render()}
async function share(name,text,type){const file=new File([text],name,{type});
 if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]})}catch(e){}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click()}
function csv(){const r=res(),x=M(),[y,m]=cur.split('-').map(Number),s=x.closed?x.closed.s:S.s,n=v=>String(Math.round(v*100)/100).replace('.',',');
 const q=t=>'"'+String(t).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
 const L=[['Obračun',title(cur)],['Dan','Redovni','Prekovremeni','Smena','Status','Vrsta','Zarada']];
 for(const[d,e]of Object.entries(x.d))L.push([d,n(e.h||0),n(e.ot||0),e.sm,{r:'Rad',sl:'Slobodan',go:'Godišnji',bo:'Bolovanje'}[e.st],{r:'Radni',s:'Subota',n:'Nedelja'}[kind(y,m,d,e)],n(dayPay(y,m,d,e,s))]);
 [['Sati ukupno',r.h],['Sati 1. smena',r.h1],['Sati 2. smena',r.h2],['Sati 3. smena',r.h3],['Prekovremeni sati',r.ot],['Dodatak za prekovremeni',r.pot],['Subote',r.sn],['Nedelje',r.nn],['Prva smena',r.p1],['Druga smena',r.p2],['Treća smena',r.p3],['Dodatak za treću',r.d3],['Subotom',r.ps],['Nedeljom',r.pn],['Godišnji',r.go],['Bolovanje',r.bo],['Topli obrok',r.meal],['Prevoz',r.trans],['Regres',r.regres],['Ostali dodaci',r.extra],['Pre odbitaka',r.gross],...r.list.map(o=>['Odbitak: '+o.n,+o.a]),['Odbici ukupno',r.ded],['ZA ISPLATU',r.net]].forEach(([a,b])=>L.push([a,n(b)]));
 share('plata-'+cur+'.csv','\ufeff'+L.map(l=>l.map(q).join(';')).join('\r\n'),'text/csv')}
function backup(){share('plata-kopija-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({...S,pin:''}),'application/json')}
async function restore(file){if(!file)return;try{const d=JSON.parse(await file.text());if(!d.s||!d.months||!Array.isArray(d.od))throw 0;
 if(!confirm('Zameniti sve trenutne podatke kopijom?'))return;S={...d,s:{...DEF,...d.s},pin:S.pin};save();render()}catch(e){alert('Ovo nije ispravna kopija.')}}
function lockScreen(){if(S.pin){$('#lock').hidden=false;$('#code').value=''}}
function unlock(){if($('#code').value===S.pin)$('#lock').hidden=true;else alert('Pogrešan PIN.')}
document.addEventListener('visibilitychange',()=>{if(document.hidden)lockScreen()});
render();lockScreen();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();
