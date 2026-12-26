// Turns a purchase into a ranking. No page code here, so it can be tested on its own.
const CATS={g:'groceries',f:'gas or charging',d:'dining',v:'travel',t:'transit or rideshare',b:'recurring bills',s:'streaming',h:'drugstore',e:'entertainment',w:'warehouse club',r:'retail shopping',o:'everything else'};
// Merchant: [label, category, words, networks refused, may be uncertain note]
const SHOPS={
costcogas:['Costco gas','f',/costco\s*(gas|fuel)|(gas|fuel)\s*(at|from)\s*costco/,'VA'],
costcoca:['Costco.ca','w',/costco\.ca|costco online/,'A'],
costco:['Costco','w',/costco/,'VA'],
tnt:['T&T Supermarket','g',/t ?& ?t\b/,'A'],
foodbasics:['Food Basics','g',/food basics/,''],
esso:['Esso','f',/\besso\b/,''],
petro:['Petro-Canada','f',/petro[- ]?can(ada)?\b|\bpetro\b/,''],
shell:['Shell','f',/\bshell\b/,''],
journie:['Ultramar, Pioneer, Chevron or Fas Gas','f',/ultramar|\bpioneer\b|chevron|fas gas/,''],
cineplex:['Cineplex','e',/cineplex/,''],
starbucks:['Starbucks','d',/starbucks/,''],
tims:['Tim Hortons','d',/tim ?hortons?|\btims\b/,''],
ubereats:['Uber Eats','d',/uber ?eats/,''],
jeancoutu:['Jean Coutu or Brunet','h',/jean coutu|\bbrunet\b/,''],
pharmasave:['Pharmasave','h',/pharmasave/,''],
rexall:['Rexall','h',/rexall/,''],
londondrugs:['London Drugs','h',/london drugs/,''],
ikea:['IKEA','r',/\bikea\b/,''],
indigo:['Indigo or Chapters','r',/\bindigo\b|\bchapters\b/,''],
lcbo:['LCBO','o',/\blcbo\b/,''],
loblaw:['Loblaw stores','g',/loblaws?|no\s?frills|superstore|zehrs|fortinos|provigo|maxi\b|your independent|valu-?mart/,'A'],
shoppers:['Shoppers Drug Mart','h',/shoppers|pharmaprix/,''],
sobeys:['Sobeys, Safeway, IGA or FreshCo','g',/sobeys|safeway|\biga\b|freshco|foodland|farm boy|longo'?s/,''],
metro:['Metro or Super C','g',/\bmetro\b(?! ?pass)|super c\b/,''],
saveon:['Save-On-Foods','g',/save[- ]?on([- ]?foods)?|quality foods|buy-?low/,'A'],
wholefoods:['Whole Foods','g',/whole ?foods/,''],
walmart:['Walmart','r',/wal-?mart/,''],
amazon:['Amazon.ca','r',/amazon/,''],
canadiantire:['Canadian Tire family','r',/canadian tire|sport ?chek|mark'?s\b/,''],
homehardware:['Home Hardware','r',/home hardware/,''],
rogers:['Rogers','b',/\brogers\b|\bfido\b/,''],
aircanada:['Air Canada','v',/air canada/,''],
westjet:['WestJet','v',/west ?jet|sunwing/,''],
porter:['Porter','v',/\bporter\b/,''],
ba:['British Airways','v',/british airways/,''],
cathay:['Cathay Pacific','v',/cathay/,''],
united:['United Airlines','v',/united air|united flight/,''],
marriott:['Marriott','v',/marriott|sheraton|westin/,''],
hilton:['Hilton','v',/hilton|hampton inn|doubletree/,''],
hyatt:['Hyatt','v',/hyatt/,''],
hotel:['Hotel','v',/hotel|motel|\binn\b/,'']
};
const WORDS=[
['s',/netflix|spotify|disney\+?|crave|apple music|youtube premium|streaming/],
['b',/phone bill|internet|hydro|electricity|utilit|insurance|gym|membership|subscription|\bbills?\b|telus|\bbell\b|koodo|cell ?phone plan/],
['t',/uber(?! ?eats)|lyft|taxi|\bcab\b|transit|\bttc\b|presto|\bstm\b|translink|compass|\bbus\b|subway pass|go train|metro ?pass/],
['d',/restaurants?|dinner|lunch|brunch|breakfast|coffee|starbucks|tim ?hortons|\btims\b|mcdonald'?s|a&w|pizza|sushi|\bpub\b|\bbar\b|takeout|take-out|uber ?eats|doordash|skip ?the ?dishes|\bskip\b|dining|\beat(ing)?\b|cafe/],
['f',/\bgas\b|fuel|petro|\besso\b|\bshell\b|mobil\b|ultramar|ev charg|charging/],
['g',/grocer|supermarket|\bfood\b|produce|\bmeat\b/],
['h',/drug ?store|pharmacy|prescription|rexall|london drugs|jean coutu/],
['v',/flights?|airfare|airline|plane|airbnb|vacation|travel|\btrip\b|cruise|car rental|rental car|expedia|via rail|booking\.com/],
['e',/movies?|cineplex|cinema|concert|tickets?\b|theatre|theater/],
['r',/clothes|clothing|shoes|laptop|\btv\b|television|furniture|ikea|best ?buy|computer|toys?|gifts?|winners|mall|jacket|headphones|ipad|iphone|home depot|rona|shopping|jewel/]
];
const FOREIGN=/\b(usd|us\$|u\.?s\.? dollars?|foreign|overseas|abroad|euros?|pesos?|yen)\b|\bin (the )?(us|usa|u\.s\.|states|mexico|japan|france|italy|spain|europe|uk|england|china|hong kong|india|germany|portugal|korea|cuba|florida|new york|hawaii|las vegas|thailand)\b/;
function money(t){
 const m=t.match(/(?:us\$|\$)\s*(\d[\d,]*(?:\.\d{1,2})?)\s*(k\b)?/i)||t.match(/(\d[\d,]*(?:\.\d{1,2})?)\s*(k\b)?\s*(?:dollars?|bucks|cad|usd|\$)/i)||t.match(/(?:^|\s)(\d[\d,]*(?:\.\d{1,2})?)(k)?(?=\s|$)/i);
 return m?+m[1].replace(/,/g,'')*(m[2]?1000:1):null}
function readOne(text){
 const t=' '+text.toLowerCase().replace(/’/g,"'")+' ';let shop=null,cat=null;
 for(const k in SHOPS)if(SHOPS[k][2].test(t)){shop=k;break}
 if(shop){cat=SHOPS[shop][1];
  // words beat the shop only when the shop sells more than one kind of thing
  if(shop==='loblaw'||shop==='sobeys'||shop==='metro'){if(/\bgas\b/.test(t))cat='f'}}
 else for(const[c,re]of WORDS)if(re.test(t)){cat=c;break}
 return{text:text.trim(),shop,cat:cat||'o',known:!!cat,amt:money(t),foreign:FOREIGN.test(t)}}
function readAll(text){
 const parts=text.replace(/(\d),(\d{3})/g,'$1$2').split(/\s*(?:[,;\n+]|\band then\b|\bthen\b|\bplus\b|\band\b|\bet\b)\s*/i).filter(p=>p.trim());
 const out=[];
 for(const p of parts){const r=readOne(p),prev=out[out.length-1];
  if(prev&&r.amt==null&&!r.known){prev.text+=' and '+r.text;if(r.foreign)prev.foreign=true;continue}
  // "dinner and drinks $120": one purchase, so keep whichever half we recognised
  if(prev&&prev.amt==null&&(!prev.known||!r.known)){
   if(prev.known){r.cat=prev.cat;r.shop=prev.shop;r.known=true}
   r.text=prev.text+' and '+r.text;r.foreign=r.foreign||prev.foreign;out.pop()}
  out.push(r)}
 return out}
const accepts=(card,shop)=>!shop||!SHOPS[shop][3].includes(card.net);
// What one card earns on one purchase. picks: categories chosen on a Tangerine-style card.
function earn(card,p,vals,picks){
 if(card.no)return null;
 if(!accepts(card,p.shop))return{card,refused:true,dollars:-1,pts:0};
 const prog=PROG[card.p],v=prog.unit?1:(vals?.[card.p]??prog.v),a=p.amt;
 const fxFee=p.foreign?(card.fx??2.5):0;let rate=card.r.o||0,why='everywhere-else rate',cap=null,over=card.r.o||0,cat=p.cat;
 if(p.foreign){rate=card.nofx?0:(card.rf??card.r.o??0);why=card.nofx?'no rewards on foreign purchases':'foreign-currency rate';
  if(card.capAll){cap=card.capAll;over=cap[2]}}
 else{
  if(card.r[cat]!=null&&!(card.ex||[]).includes(p.shop)){rate=card.r[cat];why=CATS[cat]+' rate';cap=card.c?.[cat]||null;over=card.over?.[cat]??card.r.o}
  if(card.pick&&(picks||[]).includes(cat)){rate=card.pick[1];why='one of your chosen categories'}
  if(p.shop&&card.m?.[p.shop]!=null&&card.m[p.shop]>=rate){rate=card.m[p.shop];why=SHOPS[p.shop][0]+' rate';cap=null}
  if(card.capAll&&!cap){cap=card.capAll;over=cap[2]}
 }
 const inCap=cap?Math.min(a,cap[0]):a,raw=inCap*rate+(a-inCap)*over;
 // cash: percent. BONUSDOLLARS: already dollars. points: count times cents.
 const dollarsGross=prog.cash?raw/100:prog.unit?raw:raw*v/100;
 return{card,rate,why,pts:prog.cash?null:raw,gross:dollarsGross,fxCost:a*fxFee/100,dollars:dollarsGross-a*fxFee/100,capped:cap&&a>cap[0]?cap:null,cap,cash:!!prog.cash,unit:prog.unit}}
function rank(cards,p,vals,picks={},by='value'){
 const all=cards.map(c=>earn(c,p,vals,picks[c.id])).filter(Boolean);
 const ok=all.filter(e=>!e.refused);
 const key=by==='points'?e=>(e.cash?-1e9+e.dollars:e.unit?e.pts:e.pts):e=>e.dollars;
 ok.sort((x,y)=>key(y)-key(x)||y.dollars-x.dollars||feeNum(x.card)-feeNum(y.card));
 return{ok,refused:all.filter(e=>e.refused)}}
const feeNum=c=>typeof c.fee==='number'?c.fee:c.fee==null?0:+String(c.fee).replace(/[^\d.]/g,'');
const live=(c,today)=>c.of&&(!c.u||c.u>=today);
if(typeof module!=='undefined')module.exports={readAll,earn,rank,live,SHOPS,CATS};
