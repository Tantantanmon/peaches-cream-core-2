const getState=()=>window.parent.__PC_DIRECTIVE_STATE__();
function change(action,text,next){return window.parent.__PC_DIRECTIVE_CHANGE__(action,text,next);}
function button(name,label,fn){const b=document.createElement('button');b.type='button';b.className='pc-mini';b.title=label;b.setAttribute('aria-label',label);b.innerHTML=icon(name,15);b.onclick=fn;return b;}
export function render(){
 const a=document.getElementById('scroll-area'),s=getState();a.replaceChildren();
 function section(title,count,add){
   const h=document.createElement('div');h.className='pc-section-head';
   const l=document.createElement('span');l.textContent=title+(count===null?'':' · '+count);h.append(l);
   if(add)h.append(button('plus','New '+title.toLowerCase(),add));a.append(h);
 }
 function row(text,actions){const r=document.createElement('div');r.className='pc-row pc-directive-row';const l=document.createElement('div');l.className='grow';l.textContent=text;r.append(l,...actions);a.append(r);}
 function act(name,label,action,text){return button(name,label,()=>{change(action,text);render();});}
 section('ACTIVE',s.active.length,()=>form('pin'));
 for(const t of s.active)row(t,[...(!s.saved.some(x=>x.text===t)?[act('bookmark','Save permanently','save',t)]:[]),act('x','Unpin','unpin',t)]);
 section('RECENT',s.recent.length);
 for(const t of s.recent)row(t,[act(s.active.includes(t)?'x':'pin',s.active.includes(t)?'Unpin':'Pin',s.active.includes(t)?'unpin':'pin',t),act('bookmark','Save permanently','save',t)]);
 section('SAVED',s.saved.length,()=>form('save'));
 for(const d of s.saved){const t=d.text;row(t,[act(s.active.includes(t)?'x':'pin',s.active.includes(t)?'Unpin':'Pin',s.active.includes(t)?'unpin':'pin',t),button('edit','Edit',()=>form('edit',t)),button('trash','Delete',()=>showModal({title:'Delete saved directive?',desc:t,danger:true,onConfirm:()=>{change('delete',t);render();}}))]);}
}
function form(action,text=''){
 const a=document.getElementById('scroll-area');a.innerHTML='<div class="pc-form"><label class="pc-label">Directive</label><textarea id="directive" rows="4">'+esc(text)+'</textarea><div class="pc-form-actions"></div></div>';
 const input=document.getElementById('directive'),actions=a.querySelector('.pc-form-actions');
 const apply=()=>{const val=input.value.trim();if(!val)return;if(change(action,action==='edit'?text:val,val)===false){showToast('이미 저장된 지시예요');return;}render();};
 actions.append(button('x','Cancel',render),button(action==='pin'?'pin':'check',action==='pin'?'Pin':'Save',apply));
}
