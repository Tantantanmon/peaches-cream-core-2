const p=window.parent;
document.documentElement.setAttribute('data-pc-theme',p.__PC_GLOBAL_STORE__?.config?.theme||'porcelain');
let store=p.__PC_STORE__||{}, saveStore=p.__PC_SAVE__, refreshPrompt=p.__PC_REFRESH_PROMPT__;
const icon=(name,size=16)=>p.__PC_ICON__?.(name,size)||'';
const uid=()=>p.__PC_UID__();
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function syncStore(){store=p.__PC_STORE__||{};}
function closeApp(){p.__PC_CLOSE__?.();}
const SCREENS={home:'home',profile:'profile','toolbar-settings':'toolbar-settings','sfw-settings':'sfw-settings',modes:'modes',directives:'directives',style:'style'};
const LABELS={home:'Peaches & Cream',profile:'Profile','toolbar-settings':'NSFW Tags','sfw-settings':'SFW Tags',modes:'Custom Modes',directives:'Directives',style:'Style'};
let nav=0;
const router={current:'home',async go(id){
 if(!SCREENS[id])id='home';this.current=id;const n=++nav;
 document.querySelectorAll('.save-bar').forEach(x=>x.remove());const a=document.getElementById('scroll-area');a.style.padding='';a.style.background='';a.textContent='';a.scrollTop=0;
 document.getElementById('topbar-left').innerHTML=id==='home'?'':'<button class="back-btn" onclick="router.go(\'home\')">‹</button>';
 document.getElementById('topbar-center').innerHTML='<span class="topbar-title">'+(id==='home'?icon('peach-outline'):'')+LABELS[id]+'</span>';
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


function moveGroupIds(groups,from,to){
 const ids=groups.map(g=>g.id);if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=ids.length||to>=ids.length||from===to)return null;
 const [id]=ids.splice(from,1);ids.splice(to,0,id);return ids;
}
function addCategoryGrip(item,container,move){
 const grip=document.createElement('button');grip.type='button';grip.className='tbs-drag-grip';grip.title='Drag to reorder';grip.setAttribute('aria-label','Drag to reorder '+item.textContent);
 grip.innerHTML='<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="5" cy="3" r="1.1"/><circle cx="11" cy="3" r="1.1"/><circle cx="5" cy="8" r="1.1"/><circle cx="11" cy="8" r="1.1"/><circle cx="5" cy="13" r="1.1"/><circle cx="11" cy="13" r="1.1"/></svg>';
 let from=-1,target=-1,pointer=null;
 const clear=()=>{item.classList.remove('dragging');container.querySelectorAll('.drag-over').forEach(el=>el.classList.remove('drag-over'));};
 grip.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;e.preventDefault();e.stopPropagation();pointer=e.pointerId;from=Number(item.dataset.idx);target=from;grip.setPointerCapture?.(pointer);item.classList.add('dragging');});
 grip.addEventListener('pointermove',e=>{if(pointer!==e.pointerId)return;e.preventDefault();e.stopPropagation();const rect=container.getBoundingClientRect();if(e.clientX<rect.left+18)container.scrollLeft-=12;else if(e.clientX>rect.right-18)container.scrollLeft+=12;
 const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.tbs-sb-item');container.querySelectorAll('.drag-over').forEach(el=>el.classList.remove('drag-over'));if(hit&&hit.parentElement===container){target=Number(hit.dataset.idx);if(target!==from)hit.classList.add('drag-over');}});
 const finish=e=>{if(pointer!==e.pointerId)return;e.preventDefault();e.stopPropagation();const a=from,b=target;pointer=null;clear();if(e.type==='pointerup'&&a!==b)move(a,b);};
 grip.addEventListener('pointerup',finish);grip.addEventListener('pointercancel',finish);
 grip.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});item.prepend(grip);
}
function syncCategoryArrows(prefix,groups,active){
 const i=groups.findIndex(g=>g.id===active);
 const l=document.getElementById(prefix+'-left'),r=document.getElementById(prefix+'-right');
 if(l)l.disabled=i<=0;if(r)r.disabled=i<0||i>=groups.length-1;
}

function variantEditor(mode,group,tag,refresh){
 const area=document.getElementById('scroll-area'),cfg=p.__PC_GLOBAL_STORE__.config;
 const key=JSON.stringify([group,tag]),map=cfg.tagVariants[mode];
 let draft=structuredClone(map[key]||[]);
 const editor=document.createElement('div');editor.className='pc-variant-editor';
 document.getElementById('pc-variant-editor')?.remove();editor.id='pc-variant-editor';area.append(editor);
 function draw(){
  editor.replaceChildren();
  const top=document.createElement('div');top.className='pc-section-head';const label=document.createElement('span');label.textContent=tag+' · Variations';top.append(label);
  const add=document.createElement('button');add.type='button';add.className='pc-mini';add.innerHTML=icon('plus',14);add.title='Add variation';add.onclick=()=>{draft.push({id:uid(),name:'',prompt:''});draw();editor.querySelectorAll('input')[draft.length-1]?.focus();};top.append(add);editor.append(top);
  draft.forEach((v,i)=>{
   const block=document.createElement('div');block.className='pc-variant-edit-row';
   block.innerHTML='<div class="pc-variant-edit-top"><input aria-label="Variation name" placeholder="하위 태그 이름" maxlength="40" value="'+esc(v.name)+'"><button class="pc-mini" title="Move up">'+icon('up',12)+'</button><button class="pc-mini" title="Move down">'+icon('down',12)+'</button><button class="pc-mini" title="Delete">'+icon('x',12)+'</button></div><textarea rows="2" placeholder="개별 프롬프트">'+esc(v.prompt)+'</textarea>';
   const [up,down,del]=block.querySelectorAll('button');up.disabled=i===0;down.disabled=i===draft.length-1;
   block.querySelector('input').oninput=e=>v.name=e.target.value;
   block.querySelector('textarea').oninput=e=>v.prompt=e.target.value;
   up.onclick=()=>{[draft[i-1],draft[i]]=[draft[i],draft[i-1]];draw();};down.onclick=()=>{[draft[i+1],draft[i]]=[draft[i],draft[i+1]];draw();};del.onclick=()=>{draft.splice(i,1);draw();};editor.append(block);
  });
  const footer=document.createElement('div');footer.className='pc-style-actions';footer.innerHTML='<button class="pc-mini" title="Cancel">'+icon('x')+'</button><button class="pc-mini" title="Save">'+icon('check')+'</button>';
  const [cancel,save]=footer.querySelectorAll('button');cancel.onclick=()=>editor.remove();save.onclick=()=>{for(const v of draft){v.name=v.name.trim();v.prompt=v.prompt.trim();}if(draft.some(v=>!v.name||!v.prompt)||new Set(draft.map(v=>v.name)).size!==draft.length){showToast('이름과 프롬프트를 입력하고 중복을 제거하세요');return;}if(draft.length)map[key]=draft;else delete map[key];doSave();editor.remove();refresh();};editor.append(footer);
 }
 draw();editor.scrollIntoView?.({block:'nearest'});
}
function variantSettingsButton(mode,group,tag,refresh){
 const b=document.createElement('button');b.type='button';b.className='pc-variant-settings';const count=p.__PC_GLOBAL_STORE__.config.tagVariants[mode]?.[JSON.stringify([group,tag])]?.length||0;b.innerHTML=icon('down',11)+(count?'<small>'+count+'</small>':'');b.title='Edit variations';b.setAttribute('aria-label',tag+' variations');b.onclick=e=>{e.stopPropagation();variantEditor(mode,group,tag,refresh);};return b;
}

// Import into a draft first. Only the explicitly imported groups may be replaced.
function parseTagImport(raw){
 const input=String(raw??'').trim();if(!input)throw new Error('가져올 내용이 없어요');
 let data;
 if(input.startsWith('{')){try{data=JSON.parse(input);}catch{throw new Error('JSON 형식이 올바르지 않아요');}}
 else{
  const groups=[];let group;
  for(const line of input.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)){
   const m=line.match(/^\[(.+)\]$/);
   if(m){const label=m[1].trim();if(!label)throw new Error('그룹 이름을 확인하세요');group=groups.find(g=>g.label===label);if(!group){group={id:uid(),label,tags:[]};groups.push(group);}}
   else{if(!group)throw new Error('먼저 [그룹명]을 입력하세요');group.tags.push(line);}
  }
  data={groups};
 }
 if(!Array.isArray(data?.groups)||!data.groups.length)throw new Error('가져올 그룹이 없어요');
 const ids=new Set();
 for(const g of data.groups){
  if(!g||typeof g.id!=='string'||!g.id.trim()||(Object.prototype.hasOwnProperty.call(Object.prototype,g.id)||['prototype','__fav__','__recent__'].includes(g.id))||ids.has(g.id)||typeof g.label!=='string'||!g.label.trim()||!Array.isArray(g.tags)||g.tags.some(t=>typeof t!=='string'||!t.trim()))throw new Error('그룹 ID, 이름 또는 태그 형식을 확인하세요');
  ids.add(g.id);
 }
 if(data.tagVariants!==undefined&&(!data.tagVariants||typeof data.tagVariants!=='object'||Array.isArray(data.tagVariants)))throw new Error('하위 태그 형식을 확인하세요');
 for(const [key,rows] of Object.entries(data.tagVariants||{})){
  let pair;try{pair=JSON.parse(key);}catch{throw new Error('하위 태그 키 형식을 확인하세요');}
  if(!Array.isArray(pair)||pair.length!==2||pair.some(x=>typeof x!=='string')||!Array.isArray(rows)||rows.some(v=>!v||typeof v.name!=='string'||!v.name.trim()||typeof v.prompt!=='string'||!v.prompt.trim()))throw new Error('하위 태그 이름과 프롬프트를 확인하세요');
 }
 return data;
}
function buildTagImport(config,mode,data,replace,defaults,fixed){
 const sfw=mode==='sfw',keys=sfw?{custom:'sfwCustomTags',deleted:'sfwDeletedTags',hidden:'sfwDeletedGroups',groups:'sfwCustomGroups',order:'sfwGroupOrder',fav:'sfwFavoriteTags'}:{custom:'customTags',deleted:'deletedTags',hidden:'deletedGroups',groups:'customGroups',order:'tbGroupOrder',fav:'favoriteTags'};
 const draft={};for(const k of Object.values(keys))draft[k]=structuredClone(config[k]??([keys.custom,keys.deleted].includes(k)?{}:[]));
 const variations=structuredClone(config.tagVariants?.[mode]||{});
 const unique=arr=>[...new Set(arr)];const custom=draft[keys.custom],deleted=draft[keys.deleted],groups=draft[keys.groups],hidden=draft[keys.hidden];
 const idMap=new Map(),incoming=new Map();
 const visible=id=>{const cg=groups.find(g=>g.id===id);return unique([...(defaults.some(g=>g.id===id)?(fixed[id]||[]).filter(t=>!(deleted[id]||[]).includes(t)):(cg?.tags||[])),...(custom[id]||[])]);};
 for(const g of data.groups){
  const label=g.label.trim(),all=[...defaults,...groups];
  const match=all.find(x=>x.id===g.id)||all.find(x=>x.label.trim().toLowerCase()===label.toLowerCase());
  const id=match?.id||g.id;
  if(!match)groups.push({id,label,tags:[]});
  idMap.set(g.id,id);
  const entry=incoming.get(id)||{tags:[],sourceIds:[]};entry.tags=unique([...entry.tags,...g.tags.map(t=>t.trim())]);entry.sourceIds.push(g.id);incoming.set(id,entry);
 }
 for(const [id,{tags}] of incoming){
  const isDefault=defaults.some(g=>g.id===id),baseFixed=isDefault?(fixed[id]||[]):[],cg=groups.find(g=>g.id===id);
  draft[keys.hidden]=draft[keys.hidden].filter(x=>x!==id);
  if(replace){
   if(cg)cg.tags=[];
   deleted[id]=baseFixed.filter(t=>!tags.includes(t));
   custom[id]=tags.filter(t=>!baseFixed.includes(t));
   for(const k of Object.keys(variations)){try{if(JSON.parse(k)[0]===id)delete variations[k];}catch{}}
  }else{
   const old=visible(id);
   if(cg)cg.tags=unique(cg.tags||[]);
   deleted[id]=(deleted[id]||[]).filter(t=>!tags.includes(t));
   const merged=unique([...old,...tags]);
   custom[id]=merged.filter(t=>!baseFixed.includes(t)&&!(cg?.tags||[]).includes(t));
  }
 }
 for(const [k,rows] of Object.entries(data.tagVariants||{})){
  const [source,tag]=JSON.parse(k),id=idMap.get(source);
  if(!id||!visible(id).includes(tag))continue;
  const target=JSON.stringify([id,tag]),list=variations[target]||[],used=new Set(list.map(v=>v.name));
  for(const v of rows){
   const name=v.name.trim().slice(0,40);if(used.has(name))continue;used.add(name);
   list.push({id:uid(),name,prompt:v.prompt.trim()});
  }
  if(list.length)variations[target]=list;
 }
 // Favorites are independent of importing individual groups. Merge only explicit entries.
 if(Array.isArray(data.favoriteTags))draft[keys.fav]=unique([...draft[keys.fav],...data.favoriteTags.filter(t=>typeof t==='string'&&t.trim()).map(t=>t.trim())]);
 return {draft,variations,count:incoming.size};
}
function openTagImport(mode,replace,defaults,fixed,refresh){
 const val=prompt((replace?'덮어쓰기':'추가')+' 가져오기\n태그 JSON 또는 [그룹명] 형식의 텍스트를 붙여넣으세요.');
 if(!val?.trim())return;
 let data;try{data=parseTagImport(val);}catch(e){showToast(e.message);return;}
 const commit=()=>{
  try{
   const cfg=p.__PC_GLOBAL_STORE__.config,result=buildTagImport(cfg,mode,data,replace,defaults,fixed);
   Object.assign(cfg,result.draft);cfg.tagVariants??={};cfg.tagVariants[mode]=result.variations;
   saveStore?.();refresh();showToast(result.count+'개 그룹 '+(replace?'덮어쓰기':'추가')+' 완료');
  }catch(e){console.error('[PC] import',e);showToast('가져오기에 실패했어요');}
 };
 if(replace)showModal({title:'그룹 덮어쓰기',desc:'가져오는 그룹의 기존 태그와 하위 태그만 교체합니다. 다른 그룹과 기록은 유지됩니다.',confirmText:'덮어쓰기',danger:true,onConfirm:commit});
 else commit();
}
