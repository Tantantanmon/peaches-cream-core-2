const list=()=>window.parent.__PC_GLOBAL_STORE__.config.emotions;
const change=(...args)=>window.parent.__PC_EMOTION_CHANGE__(...args);
function button(ic,label,fn){const b=document.createElement('button');b.type='button';b.className='pc-mini';b.innerHTML=icon(ic,14);b.title=label;b.setAttribute('aria-label',label);b.onclick=fn;return b;}
export function render(){
 const a=document.getElementById('scroll-area');a.replaceChildren();
 const top=document.createElement('div');top.className='pc-section-head';const t=document.createElement('span');t.textContent=list().length+' EMOTIONS';top.append(t,button('plus','New emotion',()=>form()));a.append(top);
 for(const [i,e] of list().entries()){
   const row=document.createElement('div');row.className='pc-row pc-emotion-row';row.dataset.emotionId=e.id;
   const label=document.createElement('div');label.className='grow';label.textContent=e.name;
   const move=to=>{if(change('move',e.id,to))render();};
   const grip=button('grip','Drag to reorder',()=>{});grip.classList.add('pc-emotion-grip');
   grip.onkeydown=ev=>{if(ev.key==='ArrowUp'||ev.key==='ArrowDown'){ev.preventDefault();move(i+(ev.key==='ArrowUp'?-1:1));}};
   let pointer=null,target=i;
   grip.onpointerdown=ev=>{if(ev.pointerType==='mouse'&&ev.button!==0)return;ev.preventDefault();pointer=ev.pointerId;target=i;grip.setPointerCapture?.(pointer);row.classList.add('dragging');};
   grip.onpointermove=ev=>{if(ev.pointerId!==pointer)return;ev.preventDefault();const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.pc-emotion-row');
     a.querySelectorAll('.drag-target').forEach(x=>x.classList.remove('drag-target'));if(hit){target=list().findIndex(x=>x.id===hit.dataset.emotionId);if(target!==i)hit.classList.add('drag-target');}
     if(ev.clientY>innerHeight-25)window.scrollBy(0,12);else if(ev.clientY<35)window.scrollBy(0,-12);
   };
   const finish=ev=>{if(ev.pointerId!==pointer)return;pointer=null;row.classList.remove('dragging');a.querySelectorAll('.drag-target').forEach(x=>x.classList.remove('drag-target'));if(ev.type==='pointerup'&&target!==i&&target>=0)move(target);};
   grip.onpointerup=finish;grip.onpointercancel=finish;
   const up=button('up','Move up',()=>move(i-1)),down=button('down','Move down',()=>move(i+1));up.disabled=i===0;down.disabled=i===list().length-1;
   row.append(grip,label,up,down,button('edit','Edit emotion',()=>form(e)),button('trash','Delete emotion',()=>showModal({title:'Delete emotion?',desc:e.name,danger:true,onConfirm:()=>{change('delete',e.id);render();}})));a.append(row);
 }
}
function form(e){
 const a=document.getElementById('scroll-area');a.innerHTML='<div class="pc-form"><label class="pc-label" for="emotion-name">NAME</label><input id="emotion-name" maxlength="40"><label class="pc-label" for="emotion-prompt">PROMPT</label><textarea id="emotion-prompt" rows="5"></textarea><div class="pc-form-actions"></div></div>';
 const name=a.querySelector('#emotion-name'),prompt=a.querySelector('#emotion-prompt');name.value=e?.name||'';prompt.value=e?.prompt||'';
 const actions=a.querySelector('.pc-form-actions');actions.append(button('x','Cancel',render),button('check','Save',()=>{if(change('save',e?.id,name.value,prompt.value))render();else showToast('이름과 프롬프트를 확인해 주세요');}));
}
