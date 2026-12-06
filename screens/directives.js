const data=()=>window.parent.__PC_STORE__.directives;
export function render(){
 const a=document.getElementById('scroll-area');a.innerHTML='<div class="pc-sub">'+data().filter(d=>d.active).length+' active · 캐릭터별 저장</div>';
 data().forEach((d,i)=>{const row=document.createElement('div');row.className='pc-row';row.innerHTML='<button class="pc-mini '+(d.active?'on':'')+'" aria-label="Toggle">'+(d.active?'✓':'○')+'</button><div class="grow">'+esc(d.text)+'</div><button class="pc-mini" title="Edit">✎</button><button class="pc-mini" title="Delete">'+icon('x')+'</button>';const [toggle,edit,del]=row.querySelectorAll('button');toggle.onclick=()=>{d.active=!d.active;doSave();render();};edit.onclick=()=>form(i);del.onclick=()=>showModal({title:'Delete directive?',desc:d.text,danger:true,onConfirm:()=>{data().splice(i,1);doSave();render();}});a.append(row);});
 const b=document.createElement('button');b.className='pc-action';b.textContent='+ New Directive';b.onclick=()=>form(-1);a.append(b);
}
function form(i){
 const a=document.getElementById('scroll-area');a.innerHTML='<div class="pc-form"><label class="pc-label">Directive</label><textarea id="directive" rows="6">'+esc(i<0?'':data()[i].text)+'</textarea><button class="pc-action primary" id="save">Save</button><button class="pc-action" id="cancel">Cancel</button></div>';
 document.getElementById('save').onclick=()=>{const text=document.getElementById('directive').value.trim();if(!text)return;if(i<0)data().push({id:uid(),text,active:true});else data()[i].text=text;doSave();render();};document.getElementById('cancel').onclick=render;
}
