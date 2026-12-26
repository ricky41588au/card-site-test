// Shows the guide inside the app. Addresses: #guide, #card-<id>, #member-<id>, #list-<id>.
{
const $=i=>document.getElementById(i),A=window.APP,F={q:'',i:'',t:'',s:'year',all:false};
const x={today:A.today,day:A.day,pic:A.pic,to:(k,id)=>k==='guide'?'#guide':`#${k}-${id}`,
 act:(k,id)=>{const on=A.has(k,id);return`<p><button class="${on?'':'go'}" data-act="${k}" data-id="${id}">${on?'Remove from my '+(k==='card'?'cards':'memberships'):'Add to my '+(k==='card'?'cards':'memberships')}</button></p>`}};
const SORTS={year:['Best for our example household',(a,b)=>(yearOf(b)&&!b.biz?yearOf(b).net:-1e9)-(yearOf(a)&&!a.biz?yearOf(a).net:-1e9)||cardName(a).localeCompare(cardName(b))],fee:['Lowest fee',(a,b)=>(a.fee==null)-(b.fee==null)||feeNum(a)-feeNum(b)||cardName(a).localeCompare(cardName(b))],name:['Bank A to Z',(a,b)=>cardName(a).localeCompare(cardName(b))],offer:['Promotion ending soonest',(a,b)=>!!live(b,x.today)-!!live(a,x.today)||(a.u||'9').localeCompare(b.u||'9')]};
const opts=(L,v)=>L.map(([k,n])=>`<option value="${esc(k)}"${k===v?' selected':''}>${esc(n)}</option>`).join('');
function rows(){const w=F.q.toLowerCase().split(/\s+/).filter(Boolean),hit=t=>w.every(k=>t.toLowerCase().includes(k));
 const L=CARDS.filter(c=>(!F.i||c.i===F.i)&&(!F.t||kindOf(c)===F.t)&&hit(cardName(c)+' '+PROG[c.p].n+' '+kindOf(c)+' '+(c.net==='A'?'amex':''))).sort(SORTS[F.s][1]);
 const M=F.i||F.t&&F.t!=='Membership'?[]:MEMBERS.filter(m=>hit(m.n+' '+m.says));
 $('gcount').textContent=`${F.t==='Membership'?0:L.length} cards, ${M.length} memberships`;
 $('gcards').innerHTML=(F.all?L:L.slice(0,24)).map(c=>{const y=!c.biz&&yearOf(c);return cardRow(c,x,F.s==='year'&&y?`${y.net<0?'−':''}$${plain(Math.abs(Math.round(y.net)))} a year`:'')}).join('');
 $('gmore').hidden=F.all||L.length<=24;$('gmore').textContent=`Show all ${L.length} cards`;
 $('gmem').innerHTML=M.map(m=>memberRow(m,x)).join('');$('gmemh').hidden=!M.length;$('gcardh').hidden=!L.length;
 $('gnone').hidden=!!(L.length||M.length)}
function hub(){return`<h1>${esc(GUIDE)}</h1><p>Every card and membership we list: fees, promotions, pros and cons. Open one for the details.</p>${listLinks(x)}
<div id="gfind"><input id="gq" type="search" placeholder="Search: Cobalt, no fee, Scene+" aria-label="Search the guide" value="${esc(F.q)}"><select id="gi" aria-label="Bank">${opts([['','All banks'],...[...new Set(CARDS.map(c=>c.i))].sort().map(i=>[i,i])],F.i)}</select><select id="gt" aria-label="Type">${opts([['','All types'],...[...new Set(CARDS.map(kindOf)),'Membership'].map(t=>[t,t])],F.t)}</select><select id="gs" aria-label="Sort">${opts(Object.entries(SORTS).map(([k,v])=>[k,v[0]]),F.s)}</select></div>
<p class="s" id="gcount" aria-live="polite"></p><p id="gnone" hidden>Nothing matches. Try the bank’s name.</p><h2 id="gcardh">Credit cards</h2><div class="glist" id="gcards"></div><button id="gmore"></button><h2 id="gmemh">Memberships</h2><div class="glist" id="gmem"></div>${method}`}
let last='';
function route(){const h=location.hash.slice(1),[,k,id]=h.match(/^(card|member|list)-(.+)$/)||[],box=$('gbox');
 const c=k==='card'&&CARDS.find(c=>c.id===id),m=k==='member'&&MEMBERS.find(m=>m.id===id),l=k==='list'&&LISTS.find(l=>l.id===id),on=h==='guide'||!!(c||m||l);
 $('tool').hidden=on;$('guide').hidden=!on;for(const a of document.querySelectorAll('#nav a'))a.toggleAttribute('aria-current',/guide/.test(a.getAttribute('href'))===on);
 if(on){box.innerHTML=c?cardHtml(c,x):m?memberHtml(m,x):l?listHtml(l,x):hub();if(!(c||m||l))rows()}
 if(h!==last){scrollTo({top:0,behavior:'instant'});if(last&&on)box.querySelector('h1').focus({preventScroll:true})}
 last=h}
$('gbox').addEventListener('input',e=>{const k={gq:'q',gi:'i',gt:'t',gs:'s'}[e.target.id];if(k){F[k]=e.target.value;F.all=false;if(F.t==='Membership'&&k!=='t')F.t=$('gt').value;rows();if(F.t==='Membership'){$('gcards').innerHTML='';$('gcardh').hidden=$('gmore').hidden=true}}});
$('gbox').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='gmore'){F.all=true;rows()}
 else if(b.dataset.act){A.toggle(b.dataset.act,b.dataset.id);const s=scrollY;route();scrollTo({top:s,behavior:'instant'});$('gbox').querySelector('[data-act]').focus({preventScroll:true})}});
addEventListener('hashchange',route);A.ready(route);
}
