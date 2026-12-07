export function render(){
 const c=window.parent.__PC_GLOBAL_STORE__.config,a=document.getElementById('scroll-area');
 a.innerHTML='<div class="pc-form"><label class="pc-label" for="psst-prompt">PROMPT</label><textarea id="psst-prompt" rows="10"></textarea><div class="pc-form-actions"></div></div>';
 const input=a.querySelector('#psst-prompt');input.value=c.psstPrompt;
 const actions=a.querySelector('.pc-form-actions'),button=(ic,label,fn)=>{const b=document.createElement('button');b.type='button';b.className='pc-mini';b.title=label;b.setAttribute('aria-label',label);b.innerHTML=icon(ic);b.onclick=fn;return b;};
 actions.append(button('reset','Restore default prompt',()=>{input.value=window.parent.__PC_PSST_DEFAULT__;}),button('check','Save',()=>{if(!input.value.trim()){showToast('프롬프트를 입력해 주세요');return;}c.psstPrompt=input.value.trim();doSave();}));
}
