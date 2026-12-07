export function render(){
 const p=window.parent,c=p.__PC_GLOBAL_STORE__.config,defs=p.__PC_STYLE_DEFAULTS__,a=document.getElementById('scroll-area');
 a.innerHTML='<div class="pc-section-head"><span>Style · SFW / NSFW</span></div>';
 for(const m of defs){
  const row=document.createElement('div');row.className='pc-row';row.innerHTML=icon(m.icon)+'<div class="grow">'+esc(m.name)+'</div><button class="pc-mini" title="Edit">'+icon('edit',14)+'</button>';
  row.querySelector('button').onclick=()=>edit(m);a.append(row);
 }
 function edit(m){
  a.innerHTML='<div class="pc-form"><div class="pc-section-head">'+icon(m.icon)+esc(m.name)+'</div><label class="pc-label">SFW</label><textarea id="style-sfw" rows="5"></textarea><label class="pc-label">NSFW</label><textarea id="style-nsfw" rows="5"></textarea><div class="pc-style-actions"><button class="pc-mini" id="style-reset" title="Restore defaults">'+icon('reset')+'</button><button class="pc-mini" id="style-cancel" title="Cancel">'+icon('x')+'</button><button class="pc-mini" id="style-save" title="Save">'+icon('check')+'</button></div></div>';
  for(const k of ['sfw','nsfw'])document.getElementById('style-'+k).value=c.stylePrompts[m.id]?.[k]??m[k];
  document.getElementById('style-reset').onclick=()=>{for(const k of ['sfw','nsfw'])document.getElementById('style-'+k).value=m[k];};
  document.getElementById('style-cancel').onclick=render;
  document.getElementById('style-save').onclick=()=>{c.stylePrompts[m.id]={sfw:document.getElementById('style-sfw').value.trim(),nsfw:document.getElementById('style-nsfw').value.trim()};doSave();render();};
 }
}
