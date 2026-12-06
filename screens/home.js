export function render(){
 const c=window.parent.__PC_GLOBAL_STORE__.config,d=window.parent.__PC_STORE__.directives;
 const a=document.getElementById('scroll-area');
 const row=(ic,text,page,meta='')=>'<button class="home-row" onclick="router.go(\''+page+'\')">'+icon(ic)+'<span class="home-label">'+text+'</span><small class="home-meta">'+meta+'</small>›</button>';
 a.innerHTML='<div class="home-section">GENERAL</div><button id="toolbar-toggle" class="home-row">'+icon('settings')+'<span class="home-label">Toolbar</span><div class="home-toggle '+(c.toolbarEnabled?'on':'')+'"><i></i></div></button>'+row('settings','Custom Modes','modes',c.customModes.length+' / 4')+row('pin','Directives','directives',d.filter(x=>x.active).length+' active')+'<div class="home-section">TAGS</div>'+row('cloud','SFW Tags','sfw-settings')+row('peach-outline','NSFW Tags','toolbar-settings')+'<div class="home-section">CHARACTER</div>'+row('user','Profile','profile')+'<div class="home-version">Peaches &amp; Cream · v4.0.3</div>';
 document.getElementById('toolbar-toggle').onclick=()=>{window.parent.__PC_TOOLBAR_TOGGLE__(!c.toolbarEnabled);render();};
}
