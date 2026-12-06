const p=window.parent;
let store=p.__PC_STORE__||{}, saveStore=p.__PC_SAVE__, refreshPrompt=p.__PC_REFRESH_PROMPT__;
const icon=(name,size=16)=>p.__PC_ICON__?.(name,size)||'';
const uid=()=>p.__PC_UID__();
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function syncStore(){store=p.__PC_STORE__||{};}
function closeApp(){p.__PC_CLOSE__?.();}
const SCREENS={home:'home',profile:'profile','toolbar-settings':'toolbar-settings','sfw-settings':'sfw-settings',modes:'modes',directives:'directives'};
const LABELS={home:'Peaches & Cream',profile:'Profile','toolbar-settings':'NSFW Tags','sfw-settings':'SFW Tags',modes:'Custom Modes',directives:'Directives'};
let nav=0;
const router={current:'home',async go(id){
 if(!SCREENS[id])id='home';this.current=id;const n=++nav;
 document.querySelectorAll('.save-bar').forEach(x=>x.remove());const a=document.getElementById('scroll-area');a.style.padding='';a.style.background='';a.textContent='';a.scrollTop=0;
 document.getElementById('topbar-left').innerHTML=id==='home'?'':'<button class="back-btn" onclick="router.go(\'home\')">‹</button>';
 document.getElementById('topbar-center').innerHTML='<span class="topbar-title">'+(id==='home'?icon('peach'):'')+LABELS[id]+'</span>';
 document.getElementById('topbar-right').innerHTML='<button class="close-btn" onclick="closeApp()" aria-label="Close">'+icon('x')+'</button>';

 try{const m=await import('./screens/'+SCREENS[id]+'.js');if(n===nav)m.render();}catch(e){console.error(e);if(n===nav)a.textContent='화면 로딩 실패';}
}};
function showToast(msg){const t=document.getElementById('save-toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1800);}
function showModal({title,desc,confirmText='확인',onConfirm,danger=false}){const o=document.getElementById('modal-overlay');document.getElementById('modal-title').textContent=title;document.getElementById('modal-desc').textContent=desc;const b=document.getElementById('modal-confirm');b.textContent=confirmText;b.style.background=danger?'#a44':'#555';o.classList.add('show');document.getElementById('modal-cancel').onclick=()=>o.classList.remove('show');b.onclick=()=>{o.classList.remove('show');onConfirm?.();};}
function doSave(fn){fn?.();saveStore?.();refreshPrompt?.();showToast('저장됨');}
// The frame must fit its natural content rather than always occupying a viewport.
function reportSize(){
 const shell=document.querySelector('.shell');if(!shell)return;
 let height=shell.getBoundingClientRect().height;
 const modal=document.querySelector('.modal-overlay.show .modal');
 if(modal)height=Math.max(height,modal.getBoundingClientRect().height+40);
 const menu=document.querySelector('.tbs-menu.show');if(menu)height=Math.max(height,menu.getBoundingClientRect().bottom-shell.getBoundingClientRect().top+8);
 p.__PC_RESIZE__?.(Math.ceil(height));
}
let queued=false;
function queueSize(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;reportSize();});}
if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(queueSize);ro.observe(document.querySelector('.shell'));ro.observe(document.getElementById('modal'));}
new MutationObserver(queueSize).observe(document.body,{childList:true,subtree:true,attributes:true,characterData:true});
window.addEventListener('resize',queueSize);window.__PC_NAVIGATE__=id=>router.go(id);
router.go(p.__PC_SCREEN__||'home').then(queueSize);

