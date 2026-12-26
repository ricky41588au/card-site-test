// Light or dark background. Runs in the head so the page never flashes the wrong one.
{
const KEY='bestcard-look',root=document.documentElement;
let look='';try{look=localStorage.getItem(KEY)||''}catch{}
const put=v=>{if(v==='light'||v==='dark')root.dataset.look=v;else delete root.dataset.look};
put(look);
addEventListener('DOMContentLoaded',()=>{const box=document.getElementById('set');if(!box)return;
 for(const r of box.querySelectorAll('input'))r.checked=r.value===(root.dataset.look||'');
 box.addEventListener('change',e=>{put(e.target.value);try{localStorage.setItem(KEY,e.target.value)}catch{}});
 document.addEventListener('click',e=>{if(!box.contains(e.target))box.open=false});
 box.addEventListener('keydown',e=>{if(e.key==='Escape'){box.open=false;box.querySelector('summary').focus()}})});
}
