// Store memberships and loyalty cards, read on 25 Dec 2026 from the program's own page where possible, otherwise a 2026 guide.
// at = points per $1 by store (or % for cash programs), litre = points per litre of fuel, k = PROG key for the points,
// offers = stores where the card alone earns only on loaded offers, block = earns only on each full $N,
// off = credit cards that already include this program's reward at these stores, fee = $ a year.
Object.assign(PROG,{
petro:{n:'Petro-Points',v:.1,tip:'1,000 points are worth about $1 toward fuel savings, eGift cards or CT Money.',avoid:'Link only one fuel partner bonus at a time.'},
journie:{n:'Journie',v:1.67,tip:'Best use: 300 points for $5 off in store.',avoid:'The 3¢ a litre reward is worth less unless you fill a large tank.'},
sbux:{n:'Starbucks Stars',v:3.3,one:'Stars',tip:'60 Stars take $2 off. 100 or 200 Stars can be worth more on a pricier item.',avoid:'Avoid using 25 Stars for a small add-on.'},
tims:{n:'Tims Rewards',v:.5,tip:'Drinks cost the same points in every size, so order the largest.',avoid:'Espresso drinks usually give less per point.'},
ikea:{n:'IKEA Family',v:10,tip:'Each point is worth about 10¢ at IKEA.',avoid:'Gift cards do not earn points.'},
plum:{n:'plum',v:.2,tip:'2,500 points take $5 off at Indigo. Larger redemptions give a little more.',avoid:'No need to redeem at the smallest step if you shop there often.'},
tnt:{n:'T&T Rewards',v:.5,tip:'5,000 points are worth $25 during gift card events.',avoid:'Points come in full $20 steps, so small shops can earn nothing.'},
ld:{n:'LDExtras',v:.1,tip:'5,000 points give a $5 London Drugs voucher.',avoid:'Apple products and prescriptions do not earn points.'},
bewell:{n:'Be Well',v:.04,tip:'25,000 points take $10 off at Rexall.',avoid:'You need at least 25,000 points to redeem.'}
});
const MEMBERS=[
{id:'pc',n:'PC Optimum',k:'pc',at:{shoppers:15},litre:{esso:10},offers:['loblaw'],says:'15 points per $1 at Shoppers, 10 a litre at Esso, loaded offers at Loblaw stores'},
{id:'scene',n:'Scene+',k:'scene',at:{cineplex:3,homehardware:1},litre:{shell:1},offers:['sobeys'],says:'3 points per $1 at Cineplex, 1 per $1 at Home Hardware, 1 a litre at Shell, loaded offers at Sobeys, Safeway and IGA'},
{id:'triangle',n:'Triangle Rewards',cash:'CT Money',at:{canadiantire:.4,tims:2},litre:{petro:.5},off:{canadiantire:['tr-we','tr-m'],petro:['tr-we','tr-m']},link:{tims:'Tims Rewards',petro:'Petro-Points'},says:'0.4% CT Money at Canadian Tire, Sport Chek and Mark\'s, 2% at Tim Hortons once accounts are linked'},
{id:'costcox',n:'Costco Executive',cash:'yearly Costco reward',at:{costco:2,costcoca:2},fee:130,says:'2% back at Costco, up to $1,250 a year. Not on gas, pharmacy or the food court'},
{id:'moiqc',n:'Moi (Quebec, New Brunswick)',k:'moi',at:{metro:1,jeancoutu:1},off:{},says:'1 point per $1 at Metro, Super C, Jean Coutu and Brunet'},
{id:'moion',n:'Moi (Ontario)',k:'moi',at:{metro:1/3},offers:['foodbasics'],says:'1 point per $3 at Metro, promoted products only at Food Basics'},
{id:'more',n:'More Rewards',k:'more',at:{saveon:1},says:'1 point per $1 at Save-On-Foods'},
{id:'petro',n:'Petro-Points',k:'petro',litre:{petro:10},says:'10 points a litre at Petro-Canada'},
{id:'journie',n:'Journie Rewards',k:'journie',litre:{journie:1},says:'1 point a litre at Ultramar, Pioneer, Chevron and Fas Gas'},
{id:'aeroplan',n:'Aeroplan',k:'aeroplan',at:{lcbo:.25,ubereats:1},min:{ubereats:40},says:'1 point per $4 at the LCBO, 1 per $1 on Uber Eats orders of $40 or more'},
{id:'bluer',n:'Blue Rewards',k:'blue',at:{pharmasave:1.6},says:'16 points per $10 at Pharmasave'},
{id:'bewell',n:'Be Well',k:'bewell',at:{rexall:10},says:'10 points per $1 at Rexall. Closed in Quebec since December 18, 2026'},
{id:'ld',n:'LDExtras',k:'ld',at:{londondrugs:10},says:'10 points per $1 at London Drugs'},
{id:'sbux',n:'Starbucks Rewards',k:'sbux',at:{starbucks:1},says:'1 Star per $1 at the starting Green level'},
{id:'tims',n:'Tims Rewards',k:'tims',at:{tims:10},says:'10 points per $1 at Tim Hortons'},
{id:'tnt',n:'T&T Rewards',k:'tnt',at:{tnt:1},block:20,says:'20 points for each $20 at T&T'},
{id:'ikea',n:'IKEA Family',k:'ikea',at:{ikea:.2},says:'1 point per $5 at IKEA, worth about 10¢ each'},
{id:'plum',n:'plum (free level)',k:'plum',at:{indigo:5},says:'5 points per $1 at Indigo'}
];
// What each membership in `ids` adds to one purchase paid with `card` (card may be missing)
function loyal(p,ids,card,vals,gas=1.5){
 if(!p.shop||p.foreign||!(p.amt>0))return[];
 return MEMBERS.filter(m=>ids.includes(m.id)).map(m=>{
  if(m.off?.[p.shop]?.includes(card?.id))return null;
  if(m.link?.[p.shop]&&!ids.includes({tims:'tims',petro:'petro'}[p.shop]))return null;
  if(m.min?.[p.shop]>p.amt)return null;
  const l=m.litre?.[p.shop],r=m.at?.[p.shop];if(l==null&&r==null)return null;
  const amt=m.block?Math.floor(p.amt/m.block)*m.block:p.amt,litres=l!=null?Math.floor(p.amt/gas):0;
  const raw=l!=null?litres*l:amt*r;
  // cash programs hold % of the price, or cents a litre
  if(m.cash)return{m,litres,cash:true,pts:null,dollars:raw/100};
  const pts=Math.floor(raw+1e-9);return{m,litres,cash:false,pts,dollars:pts*(vals?.[m.k]??PROG[m.k].v)/100}
 }).filter(e=>e&&e.dollars>0)}
