// The guide: facts, pros and cons for every card and membership, worked out from cards.js and members.js.
// app pages (browse.js) and the search-engine pages (build.js) both draw from here.
const GUIDE='Canadian Credit Card & Rewards Guide';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const feeText=c=>c.fee==null?'Not confirmed':c.fee===0?'No annual fee':typeof c.fee==='string'?c.fee+' a year':'$'+c.fee.toLocaleString('en-CA')+' a year';
const and=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];
const up=s=>s[0].toUpperCase()+s.slice(1);
const trim=n=>String(+n.toFixed(2));
// Dollars back per $100 at a rate, and the rate in words
const per100=(c,r)=>{const p=PROG[c.p];return p.cash?r:p.unit?r*100:r*p.v};
const rateText=(c,r)=>{const p=PROG[c.p];return p.cash||p.unit?trim(per100(c,r))+'%'+(p.unit?' in BONUSDOLLARS':''):`${trim(r)} ${r===1?'point':'points'} per $1`};
const LOW=/low rate|preferred rate|select rate|reduced rate|fixed-rate|true line|value visa|flexi|syncro/i;
const kindOf=c=>c.biz?'Business':/prepaid/i.test(c.n)?'Prepaid':/secured|guaranteed/i.test(c.n)?'Credit building':c.p==='none'?(c.r.o===0||LOW.test(c.n)?'Low rate or basic':'Rewards not confirmed'):c.p==='cash'?'Cash back':['aeroplan','westjet','avios','viporter','asia','united','fb','bonvoy','hilton'].includes(c.p)?'Airline and hotel':'Bank and store points';
// An example household: $2,000 a month, $24,000 a year
const BASKET={g:600,d:250,f:150,b:200,r:300,h:50,t:50,s:30,e:50,o:320};
function yearOf(c){
 if(c.no)return null;
 const picks=c.pick?[...c.pick[2]].sort((a,b)=>(BASKET[b]||0)-(BASKET[a]||0)).slice(0,c.pick[0]):[];let v=0;
 for(const k in BASKET){const monthly=c.c?.[k]?.[1]==='mo',e=earn(c,{amt:BASKET[k]*(monthly?1:12),cat:k},null,picks);v+=e.dollars*(monthly?12:1)}
 return{reward:v,net:v-feeNum(c)}}
let ORDER=null;
const order=()=>ORDER||(ORDER=CARDS.filter(c=>!c.no&&!c.biz&&c.fee!=null).map(c=>[c.id,yearOf(c).net]).sort((a,b)=>b[1]-a[1]));
const placeOf=c=>{const i=order().findIndex(x=>x[0]===c.id);return i<0?null:[i+1,order().length]};
// Category rates above the everyday rate, best first, joined when equal
function topRates(c){const g={};for(const k in c.r)if(k!=='o'&&c.r[k]>(c.r.o||0))(g[c.r[k]]=g[c.r[k]]||[]).push(CATS[k]);
 return Object.entries(g).map(([r,k])=>[+r,k]).sort((a,b)=>b[0]-a[0])}
const worthNote=(c,r)=>PROG[c.p].cash||PROG[c.p].unit?'':`, worth about ${trim(per100(c,r))}¢`;
function profile(c,today){
 const pros=[],cons=[],top=topRates(c),base=c.r.o,v=base==null?null:per100(c,base),none=c.p==='none';
 if(c.fee===0)pros.push('No annual fee.');
 for(const[r,k]of top.slice(0,2))if(per100(c,r)>=2)pros.push(`${rateText(c,r)} on ${and(k)}${worthNote(c,r)}.`);
 if(c.pick)pros.push(`${rateText(c,c.pick[1])} in ${c.pick[0]} categories you choose.`);
 const m=Object.entries(c.m||{}).filter(x=>per100(c,x[1])>=2&&SHOPS[x[0]]).sort((a,b)=>b[1]-a[1]).slice(0,2);
 for(const[s,r]of m)pros.push(`${rateText(c,r)} at ${SHOPS[s][0]}${worthNote(c,r)}.`);
 if(!c.no&&v>=1.5)pros.push(`Strong everyday rate: ${rateText(c,base)} on everything else${worthNote(c,base)}.`);
 if(c.fx===0)pros.push('No foreign transaction fee.');
 if(c.x&&c.x[0]>(c.r.v||c.r.o||0))pros.push(`${rateText(c,c.x[0])} on travel booked through ${c.x[1]}.`);
 if(live(c,today)&&/fee[^,]*(rebat|waiv)/i.test(c.of))pros.push('The current offer covers the first-year fee.');
 if(['mr','avion'].includes(c.p))pros.push('Points can move to airline partners, where they are often worth the most.');
 if(c.p==='cash'&&!c.no&&!c.points)pros.push('Cash back, so there are no points to manage.');
 if(LOW.test(c.n))pros.push('Sold as a low-rate card, for people who sometimes carry a balance.');
 if(/secured|guaranteed/i.test(c.n))pros.push('Aimed at people building or rebuilding credit.');
 if(/u\.s\. dollar/i.test(c.n))pros.push('Bills in US dollars, so US purchases are not converted.');
 if(/prepaid/i.test(c.n))pros.push('Prepaid, so you spend only what you load.');
 if(c.p==='aeroplan')pros.push('Aeroplan points do not expire for the main cardholder.');
 if(!pros.length&&live(c,today))pros.push(`Welcome offer open now: ${c.of}.`);
 if(feeNum(c)>0)cons.push(`${up(feeText(c))} in fees.`);
 if(c.fee==null)cons.push('We have not confirmed the annual fee.');
 if(c.soon)cons.push(c.soon+'.');
 const caps={};for(const k in c.c||{}){const x=c.c[k][0]+' '+c.c[k][1];(caps[x]=caps[x]||[]).push(CATS[k])}
 for(const x in caps){const[n,t]=x.split(' ');cons.push(`The higher rate on ${and(caps[x])} stops after $${plain(n)} a ${t==='mo'?'month':'year'}${caps[x].length>1?' in each':''}.`)}
 if(c.capAll)cons.push(`The rate drops after $${plain(c.capAll[0])} of spending a ${c.capAll[1]==='mo'?'month':'year'}.`);
 if(none&&base===0)cons.push('No rewards on purchases.');
 else if(c.no)cons.push('We have not confirmed the earn rates, so we do not rank this card.');
 else if(v<1)cons.push(`Low everyday rate: ${rateText(c,base)}${worthNote(c,base)}.`);
 if(!c.no&&!none&&!top.length&&!c.pick&&!Object.keys(c.m||{}).length)cons.push('The same rate everywhere, with no higher-earning categories.');
 const only={pc:'Loblaw stores and Shoppers Drug Mart',moi:'Metro-family stores'}[c.p];if(only)cons.push(`Points are worth the most only at ${only}.`);
 if(c.nofx)cons.push('No rewards on foreign purchases.');
 if(c.fx>0)cons.push(`${c.fx}% foreign transaction fee.`);
 if(c.net==='A')cons.push('Some stores do not take American Express, and Costco warehouses do not.');
 else if(c.net==='V')cons.push('Costco warehouses in Canada do not take Visa credit cards.');
 return{pros,cons,top,year:yearOf(c),rank:placeOf(c),notes:[c.note,c.third&&!/guide/.test(c.note||'')?'Some of these facts come from an independent guide, not the issuer.':'',c.est===1?'We found the category rates but not the everyday rate, so that one is assumed.':'',c.fx==null&&!/u\.s\. dollar/i.test(c.n)?'We did not find the foreign transaction fee. Most cards charge 2.5%.':''].filter(Boolean)}}
function memberProfile(m){
 const u=USE[m.k||(m.id==='triangle'?'ct':'cx')],pros=[],cons=[];
 pros.push(m.fee?`2% back at Costco covers the $${m.fee} yearly fee once you spend about $${plain(m.fee/.02)} a year there.`:'Free to join.');
 pros.push('Points add to what your credit card earns on the same purchase.');
 if(u.step&&!PROG[m.k]?.unit&&m.k)pros.push(`${plain(u.step.min||u.step.pts)} points are enough to start redeeming.`);
 else if(u.tiers)pros.push(`Rewards start at ${plain(u.tiers[0][0])} ${PROG[m.k].one||'points'}: ${u.tiers[0][1]}.`);
 if(m.fee)cons.push(`$${m.fee} a year.`);
 if(m.offers)cons.push(`At ${and(m.offers.map(s=>SHOPS[s][0]))}, you earn only on offers you load first.`);
 if(m.link)cons.push(`Some partners need linked accounts: ${and(Object.values(m.link))}.`);
 if(m.block)cons.push(`Points come only on each full $${m.block}.`);
 if(!/do not expire|no expiry/i.test(u.exp)||/but/.test(u.exp))cons.push(u.exp);
 return{pros,cons,u}}
// Ready-made lists, each a page of its own for search
const pct=(c,k)=>c.no?-1:per100(c,Math.max(c.r[k]||0,c.r.o||0,c.pick&&c.pick[2].includes(k)?c.pick[1]:0));
const byCat=(k,min)=>({pick:c=>!c.biz&&!c.no&&pct(c,k)>=min,sort:(a,b)=>pct(b,k)-pct(a,k)||feeNum(a)-feeNum(b),show:c=>`${trim(pct(c,k))}% back in value`});
const byYear={sort:(a,b)=>(yearOf(b)?.net??-1e9)-(yearOf(a)?.net??-1e9),show:c=>{const y=yearOf(c);return y?`$${plain(Math.round(y.net))} a year after fees`:''}};
const LISTS=[
{id:'groceries',n:'Best credit cards for groceries in Canada',s:'Groceries',d:'Cards that return at least 3% in value at grocery stores, highest first.',...byCat('g',3)},
{id:'gas',n:'Best credit cards for gas in Canada',s:'Gas',d:'Cards that return at least 2.5% in value on gas, highest first.',...byCat('f',2.5)},
{id:'dining',n:'Best credit cards for restaurants in Canada',s:'Dining',d:'Cards that return at least 3% in value on dining, highest first.',...byCat('d',3)},
{id:'travel',n:'Best credit cards for travel purchases in Canada',s:'Travel',d:'Cards that return at least 2.5% in value on flights, hotels and other travel, highest first.',...byCat('v',2.5)},
{id:'no-fee',n:'Best no annual fee credit cards in Canada',s:'No annual fee',d:'Personal cards with no annual fee, ordered by what our example household would earn.',...byYear,pick:c=>!c.biz&&c.fee===0&&!c.no&&c.p!=='none'},
{id:'no-foreign-fee',n:'Canadian credit cards with no foreign transaction fee',s:'No foreign fee',d:'Cards whose issuer says they charge no foreign transaction fee.',...byYear,pick:c=>c.fx===0},
{id:'cash-back',n:'Best cash back credit cards in Canada',s:'Cash back',d:'Personal cash back cards, ordered by what our example household would earn after the fee.',...byYear,pick:c=>!c.biz&&c.p==='cash'&&!c.no},
{id:'aeroplan',n:'Aeroplan credit cards in Canada compared',s:'Aeroplan',d:'Every Aeroplan card we list, personal and business.',...byYear,pick:c=>c.p==='aeroplan'},
{id:'low-rate',n:'Low rate and basic credit cards in Canada',s:'Low rate',d:'Cards sold for a lower interest rate or as a simple card. We do not list interest rates yet, so check the issuer.',pick:c=>kindOf(c)==='Low rate or basic',sort:(a,b)=>feeNum(a)-feeNum(b),show:()=>''},
{id:'business',n:'Business credit cards in Canada compared',s:'Business',d:'Every business card we list.',...byYear,pick:c=>!!c.biz}
];
const listCards=l=>CARDS.filter(l.pick).sort(l.sort);
// ---- drawing. x: {today, to(kind,id) -> link, pic(card,size) -> picture, day(date)}
const ul=(L,none)=>L.length?`<ul>${L.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:`<p>${none}</p>`;
const bestRate=c=>{const t=topRates(c)[0];return c.p==='none'&&c.r.o===0?'No rewards':c.no?'Earn rate not confirmed':t?`Up to ${rateText(c,t[0])} on ${t[1].length>2?t[1].slice(0,2).join(', ')+' and more':and(t[1])}`:c.pick?`${rateText(c,c.pick[1])} in ${c.pick[0]} categories you choose`:`${rateText(c,c.r.o)} on everything`};
const cardRow=(c,x,extra='')=>`<a class="grow" href="${x.to('card',c.id)}">${x.pic(c,'mid')}<span><b>${esc(cardName(c))}</b><span class="s">${esc(feeText(c))} · ${esc(bestRate(c))}</span>${live(c,x.today)?`<span class="soon">${esc(c.of)}${c.u?', ends '+x.day(c.u):''}</span>`:''}</span>${extra?`<span class="gval">${esc(extra)}</span>`:''}</a>`;
const promosFor=(x,f)=>PROMOS.filter(p=>phase(p,x.today)&&f(p));
const promoHtml=(L,x)=>L.map(p=>`<div class="offer"><h3>${esc(p.n)}</h3><span class="soon">${p.from||p.to?[p.from?'From '+x.day(p.from):'',p.to?'until '+x.day(p.to):''].filter(Boolean).join(' '):'Dates not confirmed'}</span><span>${esc(p.d)}</span>${p.check?'<span class="s">Not confirmed: found on one deals site.</span>':''}</div>`).join('');
const crumbs=(x,name)=>`<p class="s"><a href="${x.to('guide')}">${esc(GUIDE)}</a> / ${esc(name)}</p>`;
function cardHtml(c,x){
 const f=profile(c,x.today),p=PROG[c.p],y=f.year,u=USE[c.p],deals=promosFor(x,q=>mine_(q,[],[c]));
 const rates=[...Object.entries(c.m||{}).filter(([s])=>SHOPS[s]).map(([s,r])=>[SHOPS[s][0],r]),...Object.entries(c.r).filter(([k])=>k!=='o').map(([k,r])=>[up(CATS[k]),r]),...(c.r.o!=null&&!(c.no&&!c.r.o)?[['Everything else',c.r.o]]:[])].sort((a,b)=>(a[0]==='Everything else')-(b[0]==='Everything else')||b[1]-a[1]);
 const same=CARDS.filter(o=>o!==c&&!o.no&&!c.biz===!o.biz&&kindOf(o)===kindOf(c)).sort((a,b)=>Math.abs(feeNum(a)-feeNum(c))-Math.abs(feeNum(b)-feeNum(c))||(yearOf(b)?.net||0)-(yearOf(a)?.net||0)).slice(0,4);
 return`${crumbs(x,cardName(c))}<div class="ghead">${x.pic(c,'')}<div><h1>${esc(cardName(c))}</h1><p>${kindOf(c)==='Rewards not confirmed'?'We have not confirmed what this card earns.':`${esc(kindOf(c).replace('Bank and store points','Points').replace('Low rate or basic','Basic'))} card${p.cash||c.p==='none'?'':' earning '+esc(p.n)}. ${esc(bestRate(c))}.`}</p><div class="gfacts"><div><b>${esc(feeText(c))}</b><span class="s">annual fee</span></div>${y&&!c.biz?`<div><b>${y.net<0?'−':''}$${plain(Math.abs(Math.round(y.net)))}</b><span class="s">a year for our example household, after the fee</span></div>`:''}${f.rank?`<div><b>${f.rank[0]} of ${f.rank[1]}</b><span class="s">among personal cards on that example</span></div>`:''}</div>${x.act?x.act('card',c.id):''}</div></div>
<div class="two"><div><h2>Pros</h2>${ul(f.pros,'Nothing we have confirmed yet.')}</div><div><h2>Cons</h2>${ul(f.cons,'Nothing that stands out in what we checked.')}</div></div>
<h2>Current promotion</h2>${live(c,x.today)?`<p><b>${esc(c.of)}</b>${c.u?`, ends ${x.day(c.u)}`:', no end date given'}. This is for new cardholders; read the terms before applying.</p>`:'<p>We found no welcome offer for this card.</p>'}${deals.length?`<h3>Points promotions for ${esc(p.n)}</h3><div class="offers">${promoHtml(deals,x)}</div>`:''}
${rates.length&&c.p!=='none'?`<h2>What it earns</h2><table><thead><tr><th>Purchase</th><th>Rate</th><th>Back on $100</th></tr></thead><tbody>${rates.map(([n,r])=>`<tr><td>${esc(n)}</td><td>${esc(rateText(c,r))}</td><td>$${per100(c,r).toFixed(2)}</td></tr>`).join('')}</tbody></table>`:''}
${u?`<h2>How to use ${esc(p.n)}</h2><p>${esc(u.best)}</p><p><b>When:</b> ${esc(u.when)}</p><p><b>Avoid:</b> ${esc(u.avoid)}</p><p><b>Expiry:</b> ${esc(u.exp)}</p>`:''}
${f.notes.length?`<h2>Good to know</h2>${ul(f.notes)}`:''}
<p><a href="${esc(c.url)}" target="_blank" rel="noopener">${/milesopedia|princeoftravel/.test(c.url)?'Where we read this':esc(c.i)+'’s page'}</a>. Read in December 2026. We do not cover interest rates, income rules or insurance yet, so check those with ${esc(c.i)}.</p>
${same.length?`<h2>Similar cards</h2><div class="glist">${same.map(o=>cardRow(o,x)).join('')}</div>`:''}`}
function memberHtml(m,x){
 const f=memberProfile(m),k=m.k||(m.id==='triangle'?'ct':'cx'),deals=promosFor(x,q=>q.mem.includes(m.id)),cards=CARDS.filter(c=>c.p===k||m.id==='triangle'&&c.id.startsWith('tr-')||m.id==='costcox'&&/costco/i.test(c.n));
 return`${crumbs(x,m.n)}<h1>${esc(m.n)}</h1><p>${esc(m.says)}.</p><div class="gfacts"><div><b>${m.fee?'$'+m.fee+' a year':'Free'}</b><span class="s">to join</span></div>${PROG[k].unit?'':`<div><b>${trim(PROG[k].v)}¢</b><span class="s">our estimate of each ${esc(PROG[k].one?'Star':'point')}</span></div>`}</div>${x.act?x.act('member',m.id):''}
<div class="two"><div><h2>Pros</h2>${ul(f.pros)}</div><div><h2>Cons</h2>${ul(f.cons,'Nothing that stands out in what we checked.')}</div></div>
<h2>Current promotions</h2>${deals.length?`<div class="offers">${promoHtml(deals,x)}</div>`:'<p>We know of no promotion right now. Check the program’s app for offers sent only to you.</p>'}
<h2>How and when to use it</h2><p>${esc(f.u.best)}</p><p><b>When:</b> ${esc(f.u.when)}</p><p><b>Avoid:</b> ${esc(f.u.avoid)}</p><p><b>Expiry:</b> ${esc(f.u.exp)}</p>
${cards.length?`<h2>Credit cards that go with it</h2><div class="glist">${cards.map(c=>cardRow(c,x)).join('')}</div>`:''}
<p class="s">Read on ${x.day('2026-12-25')}, partly from independent guides. Check the program before you redeem.</p>`}
const memberRow=(m,x)=>`<a class="grow plain" href="${x.to('member',m.id)}"><span><b>${esc(m.n)}</b><span class="s">${m.fee?'$'+m.fee+' a year':'Free'} · ${esc(m.says)}</span>${promosFor(x,q=>q.mem.includes(m.id)&&!q.check).slice(0,1).map(p=>`<span class="soon">${esc(p.n)}</span>`).join('')}</span></a>`;
function listHtml(l,x){const L=listCards(l);
 return`${crumbs(x,l.s)}<h1>${esc(l.n)}</h1><p>${esc(l.d)} ${L.length} cards. No card pays to be here.</p><div class="glist">${L.map(c=>cardRow(c,x,l.show(c))).join('')}</div>${method}`}
const method=`<details><summary>How we work this out</summary><ul><li>The example household spends $2,000 a month: ${and(Object.entries(BASKET).map(([k,v])=>`$${v} on ${k==='o'?'everything else':CATS[k]}`))}. We subtract the annual fee and leave out welcome offers.</li><li>Point values are estimates, so a points card can be worth more or less to you.</li><li>Pros and cons come from the fees, rates and limits we read on each issuer’s page.</li></ul></details>`;
const listLinks=x=>`<nav class="row glinks" aria-label="Popular lists">${LISTS.map(l=>`<a href="${x.to('list',l.id)}">${esc(l.s)}</a>`).join('')}</nav>`;
