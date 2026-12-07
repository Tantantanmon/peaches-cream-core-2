export function render(){
 const c=window.parent.__PC_GLOBAL_STORE__.config,d=window.parent.__PC_STORE__.directives;
 const a=document.getElementById('scroll-area');
 const row=(ic,text,page,meta='')=>'<button class="home-row" onclick="router.go(\''+page+'\')">'+icon(ic)+'<span class="home-label">'+text+'</span><small class="home-meta">'+meta+'</small>›</button>';
 a.innerHTML='<div class="home-section">GENERAL</div><button id="toolbar-toggle" class="home-row">'+icon('settings')+'<span class="home-label">Toolbar</span><div class="home-toggle '+(c.toolbarEnabled?'on':'')+'"><i></i></div></button>'+row('settings','Custom Modes','modes',c.customModes.length+' / 4')+row('pin','Directives','directives',window.parent.__PC_DIRECTIVE_STATE__().active.length+' active') +row('waves','Emotion Layer','emotions',String(c.emotions.length))+row('psst','Psst!','psst')+'<div class="home-section">TAGS</div>'+row('cloud','SFW Tags','sfw-settings')+row('peach-outline','NSFW Tags','toolbar-settings')+'<div class="home-section">CHARACTER</div>'+row('user','Profile','profile')+'<div class="home-section">APPEARANCE</div><div id="theme-options" class="pc-themes"></div><div class="home-version">Peaches &amp; Cream · v4.0.6</div>';
 const themes=[['porcelain','Porcelain','#ffffff','#e4e6e9'],['sage','Sage','#fafbf9','#eaf0e7'],['mist','Mist Blue','#fafbfc','#e0e8f0'],['black','Black','#171819','#414345']];
 const options=document.getElementById('theme-options');
 for(const [key,label,bg,accent] of themes){
   const b=document.createElement('button');b.type='button';b.className='pc-theme-option';b.setAttribute('aria-pressed',String(c.theme===key));b.innerHTML='<span class="pc-theme-swatch" style="background:'+bg+'"><i style="background:'+accent+'"></i></span><span>'+label+'</span>';
   b.onclick=()=>{if(window.parent.__PC_THEME__(key)){document.documentElement.setAttribute('data-pc-theme',key);render();}};options.append(b);
 }
 document.getElementById('toolbar-toggle').onclick=()=>{window.parent.__PC_TOOLBAR_TOGGLE__(!c.toolbarEnabled);render();};
}
