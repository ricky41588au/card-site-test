// Points promotions, separate from card welcome offers. Refresh this file to refresh the page.
// k = PROG key, mem / cards = who can use it, from / to = first and last day. No `to`: hidden 7 days after PROMO_READ.
// mult = total points multiple of the membership's normal rate; pct = extra % back; min = spend needed in one purchase.
// check = reported by one deals site only, so it is shown but never added to a total.
const PROMO_READ='2026-12-25';
const PROMOS=[
{k:'pc',mem:['pc'],shop:'shoppers',n:'20x PC Optimum points at Shoppers Drug Mart',d:'Listed as $30 back on $100. Check the minimum spend in your PC Optimum app. Prescriptions do not count.',from:'2026-12-26',to:'2026-12-31',mult:20,min:100,check:1,url:'https://deals.smartcanucks.ca/shoppers-drug-mart-canada'},
{k:'pc',mem:['pc'],use:1,n:'Bonus Boxing Day redemption at Shoppers Drug Mart',d:'A deals site lists this event, but we could not read its dates or values. Check your PC Optimum app before you use points.',check:1,url:'https://deals.smartcanucks.ca/shoppers-drug-mart-canada'},
{k:'ct',mem:['triangle'],cards:'tr-',shop:'canadiantire',not:/sport ?chek|mark'?s\b/i,n:'30x bonus CT Money at Canadian Tire',d:'On one purchase of $250 or more before tax, on almost everything. Stores closed on December 26 run it December 27 and 28.',from:'2026-12-26',to:'2026-12-27',pct:12,min:250,url:'https://triangle.canadiantire.ca/en/bonus-days.html'},
{k:'bewell',mem:['bewell'],shop:'rexall',n:'25,000 Be Well points at Rexall',d:'Worth $10. Load the offer in the Be Well app first; the app shows the minimum spend.',from:'2026-12-26',to:'2026-12-27',url:'https://blog.rewardscanada.ca/bonus-offers/weekly-shopping-bonuses/'},
{k:'pc',mem:['pc'],shop:'esso',n:'2,500 PC Optimum points at Esso and Mobil',d:'For two fill-ups of $40 or more. Check your app to see if you need to load it.',to:'2026-12-30',url:'https://blog.rewardscanada.ca/bonus-offers/weekly-shopping-bonuses/'},
{k:'blue',mem:['bluer'],n:'1,500 Blue Rewards points per restaurant brand',d:'Spend $1 or more with a linked Mastercard at Mucho Burrito, Mr. Sub, Manchu Wok or Jugo Juice. Opt in first. Each brand is worth about $10.',to:'2026-12-31',url:'https://blog.rewardscanada.ca/bonus-offers/weekly-shopping-bonuses/'},
{k:'blue',mem:['bluer'],shop:'amazon',n:'25x Blue Rewards points on Amazon',d:'On $20 or more in eligible categories, when you start from Blue Rewards Shops.',from:'2026-12-26',url:'https://blog.rewardscanada.ca/bonus-offers/weekly-shopping-bonuses/'},
{k:'scene',mem:['scene'],n:'Up to 2,000 Scene+ points on liquor',d:'1,000 points when you spend $150, or 2,000 when you spend $250, at Scene+ partner liquor stores. No need to load it.',url:'https://blog.rewardscanada.ca/bonus-offers/weekly-shopping-bonuses/'},
{k:'moi',mem:['moiqc','moion'],n:'3,000 Moi points with an RBC credit card',d:'Link the card to your Moi account by December 31, 2026, then shop with it at Moi stores by January 31, 2027. Worth $24.',to:'2026-12-31',url:'https://blog.rewardscanada.ca/bonus-offers/weekly-shopping-bonuses/'}
];
// Events where points buy more than usual. tiers: [points, dollars off]
const EVENTS={
pc:{n:'Shoppers Super Redemption Event',from:'2026-12-11',to:'2026-12-16',seen:'Shoppers has run at least three since October.',tiers:[[50000,75],[130000,200],[250000,400],[300000,500],[400000,700],[500000,900]]},
avion:{n:'30% bonus on transfers to Avios',from:'2026-11-01',to:'2026-11-30',seen:'RBC usually repeats it a couple of times a year.',min:10000,bonus:.3,to_:'Avios'}
};
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
// 'now', 'soon' (starts within 7 days) or null
function phase(p,today){
 if((p.to||addDays(PROMO_READ,7))<today)return null;
 if(!p.from||p.from<=today)return'now';
 return p.from<=addDays(today,7)?'soon':null}
const mine_=(p,ids,cards)=>(p.mem||[]).some(i=>ids.includes(i))||cards.some(c=>c.p===p.k||!!p.cards&&c.id.startsWith(p.cards));
// "$80 at Shoppers with 20x": an offer from the person's own app or flyer
const typed=t=>{const m=t.match(/(?:^|\s)(\d{1,3})\s?(?:x|times)(?![\w$])(?!\s*\$?\d)/i),n=m?+m[1]:0;return n>1&&n<=100?n:0};
// Extra reward from one promotion on one purchase, on top of loyal()
function extraFrom(p,pr,vals){
 const m=MEMBERS.find(x=>pr.mem.includes(x.id));
 if(pr.pct)return{m,cash:true,pts:null,dollars:p.amt*pr.pct/100,tag:pr.n};
 if(!pr.mult)return null;
 const pts=Math.floor(p.amt*(m.at?.[p.shop]||0)*(pr.mult-1)+1e-9);
 return pts>0?{m,cash:false,pts,dollars:pts*(vals?.[m.k]??PROG[m.k].v)/100,tag:pr.n}:null}
// add = extras counted now, notes = promotions worth telling the person about
function promo(p,ids,cards,today,vals){
 const add=[],notes=[];if(!p.shop||p.foreign||!(p.amt>0))return{add,notes};
 const x=typed(p.text);
 if(x)for(const m of MEMBERS)if(ids.includes(m.id)&&m.at?.[p.shop]&&!m.cash){const e=extraFrom(p,{mem:[m.id],mult:x,n:`your ${x}x offer`},vals);if(e)add.push(e)}
 for(const pr of PROMOS){const ph=phase(pr,today);
  if(!ph||pr.use||pr.shop!==p.shop||pr.not?.test(p.text)||!mine_(pr,ids,cards)||x&&pr.mult)continue;
  const met=p.amt>=(pr.min||0),e=extraFrom(met?p:{...p,amt:pr.min},pr,vals);
  if(ph==='now'&&met&&e&&!pr.check)add.push(e);else notes.push({pr,ph,met,e})}
 return{add,notes}}
// What a balance would do in a redemption event
function event(k,b,today){
 const v=EVENTS[k];if(!v)return'';
 const on=v.from<=today&&today<=v.to,d=n=>n.toLocaleString('en-CA'),span=[v.from,v.to].map(x=>new Date(x+'T12:00:00').toLocaleDateString('en-CA',{month:'long',day:'numeric'})).join(' to ');
 let gain='';
 if(v.tiers){const t=v.tiers.filter(t=>b>=t[0]).pop()||(b?null:v.tiers[0]);
  gain=t?`${d(t[0])} points ${on?'take':'took'} off $${d(t[1])} instead of $${d(t[0]*PROG[k].v/100)}.`:`it needed at least ${d(v.tiers[0][0])} points.`}
 else gain=b>=v.min?`${d(b)} points ${on?'become':'became'} ${d(Math.floor(b*(1+v.bonus)))} ${v.to_}.`:`the minimum was ${d(v.min)} points.`;
 return on?`Good time to redeem: ${v.n} is on until ${span.split(' to ')[1]}. ${gain[0].toUpperCase()+gain.slice(1)}`:`Last event: ${v.n}, ${span}. In it, ${gain} ${v.seen}`}
