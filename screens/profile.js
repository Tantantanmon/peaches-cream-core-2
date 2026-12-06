let tab='user';
export function render(){
 const a=document.getElementById('scroll-area'),u=window.parent.__PC_PERSONA__,c=window.parent.__PC_STORE__;
 const field=(label,id,value,placeholder)=>'<label class="pc-label" for="'+id+'">'+label+'</label><textarea id="'+id+'" rows="4" placeholder="'+placeholder+'">'+esc(value)+'</textarea>';
 a.innerHTML='<div class="tab-bar"><button id="pf-user" class="tab-item '+(tab==='user'?'active':'')+'">User</button><button id="pf-char" class="tab-item '+(tab==='char'?'active':'')+'">Character</button></div><div class="pc-form">'+(tab==='user'?field('BODY & APPEARANCE','body',u.body,'Appearance and physical background')+field('PRIVATE DETAILS · NSFW ONLY','private',u.privateDetails,'Private profile details'):field('BODY & APPEARANCE','body',c.charBody,'Appearance and physical background')+field('PRIVATE DETAILS · NSFW ONLY','private',c.charErogenous,'Private profile details')+field('INTIMACY STYLE & PREFERENCES · NSFW ONLY','pref',c.charPreferences,'Preferences, boundaries and relationship style'))+'<div class="pc-sub">Profile details are contextual background, not a scene transition.</div><button class="pc-action primary" id="pf-save">'+icon('check')+' Save</button></div>';
 const persist=()=>{const val=id=>document.getElementById(id)?.value||'';if(tab==='user'){u.body=val('body');u.privateDetails=val('private');u.migrated=true;}else{c.charBody=val('body');c.charErogenous=val('private');c.charPreferences=val('pref');}saveStore();refreshPrompt();};
 document.getElementById('pf-save').onclick=()=>{persist();showToast('저장됨');};
 for(const t of ['user','char'])document.getElementById('pf-'+t).onclick=()=>{persist();tab=t;render();};
}
