const DEF={rate:410,n3:30,sub:2,ned:3,meal:500,trans:190,go:100,bol:65,ot:30,two:12};
const otHours=e=>!e.st||e.st=='r'?+e.ot||0:0;
const total=e=>(+e.h||0)+otHours(e);
function kind(y,m,d,e){if(e&&e.t)return e.t;const w=new Date(y,m-1,d).getDay();return w==6?'s':w==0?'n':'r'}
function dayPay(y,m,d,e,s){if(!e||!(total(e)>0)||e.st=='sl')return 0;const b=(e.h||0)*s.rate;
 if(e.st=='go')return b*s.go/100;if(e.st=='bo')return b*s.bol/100;
 const k=kind(y,m,d,e);return (b+otHours(e)*s.rate*(1+(s.ot||0)/100))*(e.sm==3?1+s.n3/100:1)*(k=='s'?s.sub:k=='n'?s.ned:1)}
function activeOd(od,key){return od.filter(o=>o.on&&(o.m=='j'?o.from==key:o.from<=key))}
function calc(key,mo,s,od){const[y,m]=key.split('-').map(Number);
 const r={h:0,h1:0,h2:0,h3:0,p1:0,p2:0,p3:0,d3:0,sn:0,nn:0,ps:0,pn:0,ot:0,pot:0,m2:0,days:0,go:0,bo:0,hours:0};
 for(const[d,e]of Object.entries(mo.d||{})){const p=dayPay(y,m,+d,e,s);if(!p)continue;r.hours+=p;
  if(e.st=='go'){r.go+=p;continue}if(e.st=='bo'){r.bo+=p;continue}
  const sm=e.sm||1,k=kind(y,m,+d,e);r.days++;const o=otHours(e);if(o){const q=(s.ot||0)/100;r.ot+=o;r.pot+=p*o*q/((e.h||0)+o*(1+q))}const t=total(e);r.h+=t;r['h'+sm]+=t;if(s.two&&t>=s.two)r.m2++;r['p'+sm]+=p;
  if(sm==3)r.d3+=p-p/(1+s.n3/100);if(k=='s'){r.sn++;r.ps+=p}if(k=='n'){r.nn++;r.pn+=p}}
 r.meal=(r.days+r.m2)*s.meal;r.trans=r.days*s.trans;r.regres=+mo.regres||0;r.extra=+mo.extra||0;
 r.gross=r.hours+r.meal+r.trans+r.regres+r.extra;r.list=activeOd(od,key);
 r.ded=r.list.reduce((a,o)=>a+(+o.a||0),0);r.net=r.gross-r.ded;return r}
if(typeof module!='undefined')module.exports={DEF,calc,dayPay,activeOd};
