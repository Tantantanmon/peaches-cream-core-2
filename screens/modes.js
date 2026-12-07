const choices=['heart','flame','moon','feather','star','sun','leaf','eye','book','zap'];
const data=()=>window.parent.__PC_GLOBAL_STORE__.config.customModes;
export function render(){
 const a=document.getElementById('scroll-area');a.innerHTML='<div class="pc-section-head"><span>최대 4개 · 각각 독립적으로 활성화 가능</span></div>';
 data().forEach((m,i)=>{
  const row=document.createElement('div');row.className='pc-row';row.innerHTML=(m.displayType==='text'?'<span class="pc-mode-letter">Aa</span>':icon(m.icon))+'<div class="grow">'+esc(m.name)+'<div class="pc-sub">'+esc(m.scope.toUpperCase())+'</div></div><button class="pc-mini" title="Move up">↑</button><button class="pc-mini" title="Move down">↓</button><button class="pc-mini" title="Edit">✎</button><button class="pc-mini" title="Delete">'+icon('x')+'</button>';
  const [up,down,edit,del]=row.querySelectorAll('button');up.disabled=i===0;down.disabled=i===data().length-1;const move=j=>{[data()[i],data()[j]]=[data()[j],data()[i]];doSave();render();};up.onclick=()=>move(i-1);down.onclick=()=>move(i+1);edit.onclick=()=>form(i);del.onclick=()=>showModal({title:'Delete mode?',desc:m.name,danger:true,onConfirm:()=>{data().splice(i,1);doSave();render();}});a.append(row);
 });
 if(data().length<4){const b=document.createElement('button');b.type='button';b.className='pc-mini';b.innerHTML=icon('plus',15);b.title='New mode';b.setAttribute('aria-label','New mode');b.onclick=()=>form(-1);a.querySelector('.pc-section-head').append(b);}
}
function form(i){
 let m=i<0?{id:uid(),name:'',icon:'heart',displayType:'text',scope:'both',prompt:''}:{...data()[i]};
 if(!choices.includes(m.icon))m.icon='heart';
 const a=document.getElementById('scroll-area');a.innerHTML='<div class="pc-form"><label class="pc-label">Name</label><input id="mode-name" maxlength="40" value="'+esc(m.name)+'"><label class="pc-label">Display type</label><select id="mode-display"><option value="text">Text</option><option value="icon">Icon</option></select><div class="pc-options" id="icons"></div><label class="pc-label">Display</label><select id="mode-scope"><option value="both">Both</option><option value="sfw">SFW</option><option value="nsfw">NSFW</option></select><label class="pc-label">Prompt</label><textarea id="mode-prompt" rows="6">'+esc(m.prompt)+'</textarea><button class="pc-action primary" id="mode-save">Save</button><button class="pc-action" id="mode-cancel">Cancel</button></div>';
 document.getElementById('mode-scope').value=m.scope;
 const display=document.getElementById('mode-display');display.value=m.displayType||'icon';
 const syncDisplay=()=>{m.displayType=display.value;document.getElementById('icons').hidden=m.displayType==='text';};display.onchange=syncDisplay;syncDisplay();
 const draw=()=>{const el=document.getElementById('icons');el.innerHTML='';choices.forEach(k=>{const b=document.createElement('button');b.className='pc-mini '+(m.icon===k?'on':'');b.innerHTML=icon(k);b.title=k;b.onclick=()=>{m.icon=k;draw();};el.append(b);});};draw();
 document.getElementById('mode-save').onclick=()=>{m.name=document.getElementById('mode-name').value.trim();m.prompt=document.getElementById('mode-prompt').value.trim();m.scope=document.getElementById('mode-scope').value;if(!m.name||!m.prompt){showToast('이름과 프롬프트를 입력하세요');return;}if(i<0){if(data().length>=4)return;data().push(m);}else data()[i]=m;doSave();render();};
 document.getElementById('mode-cancel').onclick=render;
}
