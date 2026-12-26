// Follow-up questions about one purchase. Pure functions: app.js draws what they return.
// followUp() gives {items} when the purchase changes, {say:[lines]} when we can answer from our own data,
// or null when the question needs Claude.
const cash=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-CA',{minimumFractionDigits:2,maximumFractionDigits:2});
const place=p=>p.shop?SHOPS[p.shop][0]:CATS[p.cat];
const cardName=c=>c.i+' '+c.n;
const earns=e=>e.cash?cash(e.gross)+' cash back':e.unit?cash(e.gross)+' in BONUSDOLLARS':`${plain(Math.round(e.pts))} ${PROG[e.card.p].n} points, worth about ${cash(e.dollars)}`;
const COMMON=new Set('card cards visa mastercard amex american express infinite world elite platinum gold cash back cashback rewards reward the and of no fee annual bank business credit plus low rate student canada national first travel financial preferred everyday select classic my for all in one us with to your this new more our big big student'.split(' '));
const words=s=>s.toLowerCase().replace(/[’']/g,'').split(/[^a-z0-9+&]+/).filter(w=>w.length>1);
// Which card the question names. Held cards win; another card needs a word from its own name, not only its bank.
function namedCard(q,held,all){
 const has=new Set(words(q)),shop=/\bcard\b/i.test(q)&&!/\b(at|from)\b/i.test(q)?null:readOne(q).shop,shopWords=new Set(shop?words(SHOPS[shop][0]):[]);
 const score=(c,own)=>{let n=0,named=0;for(const w of new Set(words(c.n)))if(has.has(w)&&!shopWords.has(w)){n+=COMMON.has(w)?.1:2;if(!COMMON.has(w))named=1}
  for(const w of words(c.i))if(has.has(w)&&!shopWords.has(w)&&(!COMMON.has(w)||w==='amex'||w==='american'))n+=1;
  if(c.net==='A'&&has.has('amex'))n+=1;return own?(n>=1?n:0):named?n:0};
 const top=(L,own)=>L.map(c=>[score(c,own),c]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0])[0]?.[1];
 return top(held,true)||top(all,false)||null}
const EXAMPLES='Try "why this card?", "what if it\'s $200?", "what about at Costco?", "should I wait for a promotion?" or "how do I use these points?"';
function followUp(q,items,x){
 const t=' '+q.toLowerCase().replace(/’/g,"'")+' ',r=readOne(q),priced=items.filter(p=>p.amt>0),many=items.length>1;
 const ranked=p=>rank(x.cards,p,x.vals,x.picks,x.by);
 const lead=p=>many?`${cash(p.amt)} at ${place(p)}: `:'';
 // Adding a purchase
 const more=q.match(/^\s*(?:and|also|plus|add)\s+(.*\d.*)$/i);
 if(more){const add=readAll(more[1]).filter(p=>p.amt>0);if(add.length)return{items:[...items,...add]}}
 // Their own 20x offer
 const mult=typed(q);
 if(mult){const strip=s=>s.replace(/(?:with )?\d{1,3}\s?(?:x|times)(?![\w$])/gi,'').trim(),at=r.shop&&items.some(p=>p.shop===r.shop)?p=>p.shop===r.shop:p=>MEMBERS.some(m=>x.mem.includes(m.id)&&m.at?.[p.shop]&&!m.cash);
  if(!items.some(at))return{say:['That offer needs a membership you ticked that earns points at this store. Tick it under "Your memberships", then ask again.']};
  return{items:items.map(p=>at(p)?{...p,text:strip(p.text)+` with ${mult}x`}:p)}}
 const side=/insurance|warrant|lounge|benefit|perk|protect|credit score|apply|approv/.test(t);
 // A different amount
 const bare=/^\s*(?:(?:what|how) (?:if|about)|make it|if|it's|its)?\s*(?:it's|it is|it was|i spend|only|i only spend)?\s*\$?\s*[\d,.]+\s*k?\s*(?:dollars|bucks)?\s*(?:instead)?\s*\??\s*$/i.test(q);
 const amt=!side&&(bare||/\$\s*\d|\d\s*(?:dollars|bucks)/i.test(q))?money(q.replace(/\?/g,' ')):null;
 const swap=/\b(what if|what about|how about|instead|if i|at|from|in)\b/.test(t);
 const card=namedCard(q,x.cards,x.all);
 if(amt>0||!side&&!card&&r.known&&swap&&(r.shop||/instead|what if|what about|how about/.test(t))||!side&&r.foreign){
  const same=p=>r.shop?p.shop===r.shop:r.known&&p.cat===r.cat,hits=items.filter(same),blank=items.filter(p=>!(p.amt>0));
  const target=hits.length===1?hits[0]:items.length===1?items[0]:amt>0&&!r.known&&blank.length===1?blank[0]:null;
  if(!target)return{say:[`Which purchase do you mean? Name the store, such as "${amt>0?cash(amt).replace('.00',''):'$100'} at ${place(items[0])}".`]};
  const next={...target};if(amt>0)next.amt=amt;
  if(r.known&&!same(target)){next.shop=r.shop;next.cat=r.cat;next.known=true;next.text=place(next)}
  if(r.foreign)next.foreign=true;
  return{items:items.map(p=>p===target?next:p)}}
 if(!priced.length)return{say:['Tell me how much you will spend first, such as "$120".']};
 if(!x.cards.length)return{say:['Add a card with a confirmed earn rate first, then ask again.']};
 // A named card against the best pick
 if(card&&!side&&!/\bfee\b|expir|redeem/.test(t)){
  if(card.no)return{say:[`We have not confirmed the earn rate for ${cardName(card)}, so we can't compare it yet.`]};
  const held=x.cards.includes(card);
  return{say:priced.map(p=>{const w=ranked(p).ok[0],e=earn(card,p,x.vals,x.picks[card.id]||[]);
   if(!e||e.refused)return`${lead(p)}${place(p)} does not take ${cardName(card)}.`;
   const d=w?e.dollars-w.dollars:0,base=`${lead(p)}${cardName(card)} earns ${earns(e)}, at its ${e.why}.`;
   if(w&&w.card===card)return`${base} It is already the best pick.`;
   return`${base} ${!w?'':Math.abs(d)<.005?`That is the same as ${cardName(w.card)}.`:`That is ${cash(Math.abs(d))} ${d>0?'more':'less'} than ${cardName(w.card)}.`}${held?'':' You have not added this card'+(typeof card.fee==='number'&&card.fee?`, which costs $${plain(card.fee)} a year.`:'.')}`})}}
 if(/\bwhy\b|how come|explain|reason/.test(t))return{say:priced.map(p=>{const[w,n]=ranked(p).ok;if(!w)return`${lead(p)}none of your cards are accepted there.`;
  const v=w.cash||w.unit?'':` We count each point as ${x.vals?.[w.card.p]??PROG[w.card.p].v}¢.`;
  return`${lead(p)}${cardName(w.card)} earns ${earns(w)}, at its ${w.why}.${v}${n?` Your next best is ${cardName(n.card)}, which earns ${earns(n)}${Math.abs(w.dollars-n.dollars)<.005?', the same value':`, or ${cash(w.dollars-n.dollars)} less`}.`:''}`})};
 // Points: how to use them, when, and when they expire
 if(/expir|redeem|cash (?:them )?in|(?:use|spend|worth|value).*(?:point|star|reward|ct money|miles)|(?:point|star|reward|miles).*(?:use|spend|worth|value)/.test(t)){
  const ks=[...new Set(priced.flatMap(p=>{const w=ranked(p).ok[0];return[w&&!w.cash?w.card.p:null,...loyal(p,x.mem,w?.card,x.vals,x.gas).map(e=>e.m.k||(e.m.id==='triangle'?'ct':'cx'))]}).filter(k=>k&&USE[k]))];
  if(!ks.length)return{say:['Your best pick here pays cash back. Take it as a statement credit or deposit as soon as the card pays it.']};
  return{say:ks.map(k=>{const u=USE[k],n=PROG[k].n;return/expir/.test(t)?`${n}: ${u.exp}`:`${n}: ${u.best} ${u.when} ${goal(k,x.bal?.(k)||0)}`.trim()})}}
 if(/promo|offer|\bdeals?\b|\bsale\b|\bwait\b|bonus|when should i buy|buy (?:it )?now/.test(t)){
  const L=priced.flatMap(p=>{const g=promo(p,x.mem,x.cards,x.today,x.vals),up=e=>e?` It adds about ${e.cash?cash(e.dollars)+' '+e.m.cash:plain(e.pts)+' points, worth '+cash(e.dollars)}.`:'';
   return[...g.add.map(e=>`Buy now: ${e.tag} is already counted in your total.`),...g.notes.map(({pr,ph,met,e})=>`${ph==='soon'?`${pr.check?'It may pay to wait':'Wait'} until ${longDay(pr.from)}`:met?'On now':`Spend ${cash(pr.min-p.amt)} more to qualify`}: ${pr.n}.${up(e)} ${pr.d}${pr.check?' Only one deals site lists this, so check first.':''}`)]});
  return{say:L.length?L:['We know of no promotion for this purchase with the cards and memberships you picked, so there is no reason to wait. Check the store\'s app for offers sent only to you.']}}
 if(/\bfees?\b/.test(t)){const L=card?[card]:[...new Set(priced.map(p=>ranked(p).ok[0]?.card).filter(Boolean))];
  return{say:L.map(c=>`${cardName(c)}: ${c.fee==null?'we have not confirmed its yearly fee':c.fee===0?'no yearly fee':typeof c.fee==='string'?c.fee+' a year':'$'+plain(c.fee)+' a year'}. Foreign transaction fee: ${c.fx==null?'about 2.5%, which we assume':c.fx?c.fx+'%':'none'}.`)}}
 return null}
const longDay=d=>new Date(d+'T12:00:00').toLocaleDateString('en-CA',{month:'long',day:'numeric'});
// What Claude may use to answer anything else
function facts(items,x){return{today:x.today,
 purchases:items.map(p=>({purchase:p.text,store:place(p),amountCAD:p.amt,foreign:!!p.foreign,
  cards:p.amt>0?rank(x.cards,p,x.vals,x.picks,x.by).ok.map(e=>({card:cardName(e.card),earns:earns(e),valueCAD:+e.dollars.toFixed(2),why:e.why,yearlyFee:e.card.fee??'not confirmed'})):[],
  memberships:loyal(p,x.mem,p.amt>0?rank(x.cards,p,x.vals,x.picks,x.by).ok[0]?.card:null,x.vals,x.gas).map(e=>({program:e.m.n,addsCAD:+e.dollars.toFixed(2)})),
  promotions:[...promo(p,x.mem,x.cards,x.today,x.vals).notes.map(n=>n.pr.n+'. '+n.pr.d)]})),
 pointsRules:Object.fromEntries([...new Set([...x.cards.map(c=>c.p),...x.mem.map(i=>MEMBERS.find(m=>m.id===i)?.k)])].filter(k=>USE[k]).map(k=>[PROG[k].n,USE[k]]))}}
