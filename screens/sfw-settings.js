// screens/sfw-settings.js — Peaches & Cream Core v3.3

const SFW_DEFAULT_GROUPS = [
  { id:'daily',    label:'Daily'    },
  { id:'emotion',  label:'Emotion'  },
  { id:'physical', label:'Physical' },
];

let sfwActiveGroup = 'daily';

export function render() {


  const gs = window.parent?.__PC_GLOBAL_STORE__;
  if (!gs) return;
  if (!gs.config.sfwCustomTags)    gs.config.sfwCustomTags    = {};
  if (!gs.config.sfwDeletedTags)   gs.config.sfwDeletedTags   = {};
  if (!gs.config.sfwDeletedGroups) gs.config.sfwDeletedGroups = [];
  if (!gs.config.sfwCustomGroups)  gs.config.sfwCustomGroups  = [];
  if (!gs.config.sfwFavoriteTags)  gs.config.sfwFavoriteTags  = [];
  if (!gs.config.sfwGroupOrder)    gs.config.sfwGroupOrder    = [];

  const area = document.getElementById('scroll-area');
  area.style.padding    = '0';
  area.style.background = 'var(--surface)';

  area.innerHTML = `
    <div class="tbs-layout">
      <div class="tbs-sidebar">
        <div class="tbs-sb-top">
          <button class="tbs-hamburger" id="sfw-hamburger">
            <div class="tbs-hamburger-icon">
              <div class="tbs-hamburger-line"></div>
              <div class="tbs-hamburger-line"></div>
              <div class="tbs-hamburger-line"></div>
            </div>
          </button>
        </div>
        <div class="tbs-sb-items" id="sfw-sidebar"></div>
      </div>
      <div class="tbs-main">
        <div class="tbs-header">
          <span class="tbs-header-label" id="sfw-header-label"></span>
          <button class="pc-mini" id="sfw-left" title="Move left" aria-label="Move group left">←</button><button class="pc-mini" id="sfw-right" title="Move right" aria-label="Move group right">→</button><button class="tbs-del-group" id="sfw-del-group">그룹 삭제</button>
        </div>
        <div class="tbs-tag-area" id="sfw-tag-area"></div>
        <div class="tbs-bottom">
          <button class="tbs-save-btn" id="sfw-save-btn">저장</button>
          <button class="tbs-reset-btn" id="sfw-reset-btn">초기화</button>
        </div>
      </div>
      <div class="tbs-menu-overlay" id="sfw-menu-overlay"></div>
      <div class="tbs-menu" id="sfw-menu">
        <div class="tbs-menu-item" id="sfw-menu-export"><span>↑</span><span>설정 내보내기</span></div>
        <div class="tbs-menu-item" id="sfw-menu-import"><span>↓</span><span>설정 가져오기</span></div>
        <div class="tbs-menu-divider"></div>
        <div class="tbs-menu-item danger" id="sfw-menu-reset"><span>↻</span><span>전체 초기화</span></div>
      </div>
    </div>
  `;

  sfwRenderSidebar();
  sfwRenderTags();
  for(const [id,step] of [["sfw-left",-1],["sfw-right",1]])document.getElementById(id).onclick=()=>{const groups=sfwGetOrderedGroups(gs),i=groups.findIndex(g=>g.id===sfwActiveGroup);sfwReorder(i,i+step);};

  document.getElementById('sfw-hamburger').onclick = (e) => { e.stopPropagation(); sfwToggleMenu(); };
  document.getElementById('sfw-menu-overlay').onclick = () => sfwToggleMenu(false);

  document.getElementById('sfw-menu-export').onclick = () => {
    sfwToggleMenu(false);
    const gs2 = window.parent?.__PC_GLOBAL_STORE__;
    if (!gs2) return;
    const groups = sfwGetOrderedGroups(gs2);
    const data = { groups: groups.map(g => {
      const isDefault = SFW_DEFAULT_GROUPS.some(dg => dg.id===g.id);
      const deleted   = gs2.config.sfwDeletedTags?.[g.id]||[];
      const custom    = gs2.config.sfwCustomTags?.[g.id]||[];
      const cg        = gs2.config.sfwCustomGroups?.find(cg => cg.id===g.id);
      const base      = isDefault ? [] : (cg?.tags||[]);
      return { id:g.id, label:g.label, tags:[...base.filter(t=>!deleted.includes(t)), ...custom] };
    }),tagVariants:gs2.config.tagVariants.sfw};
    const json=JSON.stringify(data,null,2); if(navigator.clipboard?.writeText) navigator.clipboard.writeText(json).then(()=>showToast('클립보드에 복사됨 ✓')).catch(()=>prompt('JSON 복사',json)); else prompt('JSON 복사',json);
  };

  document.getElementById('sfw-menu-import').onclick = () => {
    sfwToggleMenu(false);
    const val = prompt('태그를 붙여넣으세요:\n\n[그룹명]\n태그1\n태그2\n\n또는 JSON 형식도 가능해요.');
    if (!val?.trim()) return;
    const gs2 = window.parent?.__PC_GLOBAL_STORE__;
    if (!gs2) return;

    // ── JSON 시도
    try {
      const data = JSON.parse(val.trim());
      if (data.groups && Array.isArray(data.groups)) {
        data.groups.forEach(ig => {
          const isDefault = SFW_DEFAULT_GROUPS.some(dg => dg.id===ig.id);
          if (!isDefault) {
            if (!gs2.config.sfwCustomGroups.find(cg => cg.id===ig.id))
              gs2.config.sfwCustomGroups.push({ id:ig.id, label:ig.label, tags:[] });
          }
          if (!gs2.config.sfwCustomTags[ig.id]) gs2.config.sfwCustomTags[ig.id]=[];
          const existing = [...(gs2.config.sfwCustomTags[ig.id]||[])];
          (ig.tags||[]).forEach(t => { if (!existing.includes(t)) gs2.config.sfwCustomTags[ig.id].push(t); });
        });
        mergeImportedVariants(gs2.config.tagVariants.sfw,data.tagVariants);
        if (saveStore) saveStore();
        showToast('가져오기 완료 ✓');
        sfwRenderSidebar(); sfwRenderTags();
        return;
      }
    } catch(e) { /* 자유 형식으로 파싱 */ }

    // ── 자유 형식 파싱: [그룹명] + 태그 목록
    const lines = val.split(/\r?\n/).map(l => l.trim()).filter(l => l);
    let currentGroup = null;
    let added = 0, skipped = 0;

    lines.forEach(line => {
      const groupMatch = line.match(/^\[(.+)\]$/);
      if (groupMatch) {
        currentGroup = groupMatch[1].trim();
        const isDefault = SFW_DEFAULT_GROUPS.some(g => g.label.toLowerCase() === currentGroup.toLowerCase());
        if (!isDefault && !gs2.config.sfwCustomGroups.find(g => g.label === currentGroup)) {
          const id = 'sfw_custom_' + currentGroup.replace(/[^a-zA-Z0-9가-힣]/g,'_') + '_' + Date.now() + '_' + Math.random().toString(36).slice(2,6);
          gs2.config.sfwCustomGroups.push({ id, label: currentGroup, tags: [] });
          if (!gs2.config.sfwCustomTags[id]) gs2.config.sfwCustomTags[id] = [];
        }
        return;
      }
      if (!currentGroup || !line) return;

      const defaultGroup = SFW_DEFAULT_GROUPS.find(g => g.label.toLowerCase() === currentGroup.toLowerCase());
      const customGroup  = gs2.config.sfwCustomGroups.find(g => g.label === currentGroup);
      const groupId      = defaultGroup?.id || customGroup?.id;
      if (!groupId) return;

      const deleted  = gs2.config.sfwDeletedTags?.[groupId] || [];
      const custom   = gs2.config.sfwCustomTags?.[groupId]  || [];
      const cg       = gs2.config.sfwCustomGroups?.find(g => g.id === groupId);
      const existing = [...(cg?.tags||[]).filter(t=>!deleted.includes(t)), ...custom];

      if (existing.includes(line)) { skipped++; return; }
      if (!gs2.config.sfwCustomTags[groupId]) gs2.config.sfwCustomTags[groupId] = [];
      gs2.config.sfwCustomTags[groupId].push(line);
      added++;
    });

    if (added === 0 && skipped === 0) { showToast('추가할 태그가 없어요'); return; }
    if (saveStore) saveStore();
    showToast(`${added}개 추가, ${skipped}개 중복 건너뜀 ✓`);
    sfwRenderSidebar(); sfwRenderTags();
  };

  document.getElementById('sfw-menu-reset').onclick = () => {
    sfwToggleMenu(false);
    showModal({ title:'전체 초기화', desc:'SFW 모든 그룹과 태그를 초기화할까요?', confirmText:'초기화', danger:true, onConfirm:() => {
      const gs2 = window.parent?.__PC_GLOBAL_STORE__;
      if (!gs2) return;
      gs2.config.sfwCustomTags    = {};
      gs2.config.sfwDeletedTags   = {};
      gs2.config.sfwDeletedGroups = [];
      gs2.config.sfwCustomGroups  = [];
      gs2.config.sfwGroupOrder    = [];
      gs2.config.sfwFavoriteTags  = [];
      if (saveStore) saveStore();
      sfwActiveGroup = 'daily';
      showToast('초기화됐어요');
      sfwRenderSidebar(); sfwRenderTags();
    }});
  };

  document.getElementById('sfw-del-group').onclick = () => {
    const gs2 = window.parent?.__PC_GLOBAL_STORE__;
    if (!gs2) return;
    const group = sfwGetOrderedGroups(gs2).find(g => g.id===sfwActiveGroup);
    showModal({ title:'그룹 삭제', desc:`"${group?.label||sfwActiveGroup}" 그룹을 삭제할까요?`, confirmText:'삭제', danger:true, onConfirm:() => {
      const isDefault = SFW_DEFAULT_GROUPS.some(g => g.id===sfwActiveGroup);
      if (isDefault) { if (!gs2.config.sfwDeletedGroups.includes(sfwActiveGroup)) gs2.config.sfwDeletedGroups.push(sfwActiveGroup); }
      else { gs2.config.sfwCustomGroups = gs2.config.sfwCustomGroups.filter(g => g.id!==sfwActiveGroup); }
      gs2.config.sfwGroupOrder = (gs2.config.sfwGroupOrder||[]).filter(id => id!==sfwActiveGroup);
      if (saveStore) saveStore();
      const visible = sfwGetOrderedGroups(gs2);
      sfwActiveGroup = visible[0]?.id || 'daily';
      sfwRenderSidebar(); sfwRenderTags();
      showToast('삭제됐어요');
    }});
  };

  document.getElementById('sfw-save-btn').onclick = () => {
    if (saveStore) saveStore();
    const btn = document.getElementById('sfw-save-btn');
    btn.textContent='저장됨 ✓'; btn.style.background='#2a7a40';
    setTimeout(()=>{ btn.textContent='저장'; btn.style.background='#2a6a9a'; },1200);
  };

  document.getElementById('sfw-reset-btn').onclick = () => {
    showModal({ title:'이 그룹 초기화', desc:'이 그룹의 태그를 초기화할까요?', confirmText:'초기화', danger:true, onConfirm:() => {
      const gs2 = window.parent?.__PC_GLOBAL_STORE__;
      if (!gs2) return;
      gs2.config.sfwDeletedTags[sfwActiveGroup] = [];
      gs2.config.sfwCustomTags[sfwActiveGroup]  = [];
      if (saveStore) saveStore();
      showToast('초기화됐어요'); sfwRenderTags();
    }});
  };
}

function sfwToggleMenu(show) {
  const m = document.getElementById('sfw-menu');
  const o = document.getElementById('sfw-menu-overlay');
  if (!m||!o) return;
  const val = typeof show==='boolean' ? show : !m.classList.contains('show');
  m.classList.toggle('show', val);
  o.classList.toggle('show', val);
}

function sfwGetOrderedGroups(gs) {
  const dg       = gs.config.sfwDeletedGroups||[];
  const defaults = SFW_DEFAULT_GROUPS.filter(g => !dg.includes(g.id));
  const custom   = gs.config.sfwCustomGroups||[];
  const all      = [...defaults, ...custom];
  const order    = gs.config.sfwGroupOrder||[];
  if (!order.length) return all;
  return [...order.map(id=>all.find(g=>g.id===id)).filter(Boolean), ...all.filter(g=>!order.includes(g.id))];
}

function sfwRenderSidebar() {
  const sb = document.getElementById('sfw-sidebar');
  if (!sb) return;
  const gs = window.parent?.__PC_GLOBAL_STORE__;
  if (!gs) return;
  const groups = sfwGetOrderedGroups(gs);
  sb.innerHTML = '';

  groups.forEach((g, idx) => {
    const item = document.createElement('div');
    item.className = 'tbs-sb-item' + (g.id===sfwActiveGroup?' active':'');
    item.textContent = g.label;
    item.dataset.id  = g.id;
    item.dataset.idx = idx;
    item.onclick = () => { sfwActiveGroup=g.id; sfwRenderSidebar(); sfwRenderTags(); };
    addCategoryGrip(item,sb,sfwReorder);
    sb.appendChild(item);
  });

  const addDiv = document.createElement('div');
  addDiv.className = 'tbs-sb-add';
  addDiv.innerHTML = icon('plus',15);addDiv.title='New category';addDiv.setAttribute('aria-label','New category');addDiv.setAttribute('role','button');addDiv.tabIndex=0;addDiv.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();addDiv.click();}};
  addDiv.onclick = () => {
    const name = prompt('그룹 이름:');
    if (!name?.trim()) return;
    const gs2 = window.parent?.__PC_GLOBAL_STORE__;
    if (!gs2) return;
    if (gs2.config.sfwCustomGroups.find(g => g.label===name.trim())) { showToast('이미 있는 그룹이에요'); return; }
    const id = 'sfw_custom_' + Date.now();
    gs2.config.sfwCustomGroups.push({ id, label:name.trim(), tags:[] });
    if (!gs2.config.sfwCustomTags[id]) gs2.config.sfwCustomTags[id]=[];
    if (saveStore) saveStore();
    sfwActiveGroup = id;
    sfwRenderSidebar(); sfwRenderTags();
  };
  sb.appendChild(addDiv);
  syncCategoryArrows('sfw',groups,sfwActiveGroup);
  sb.querySelector('.tbs-sb-item.active')?.scrollIntoView?.({block:'nearest',inline:'nearest'});
}
function sfwReorder(from,to){
 const gs=window.parent?.__PC_GLOBAL_STORE__;if(!gs)return;
 const ids=moveGroupIds(sfwGetOrderedGroups(gs),from,to);if(!ids)return;
 gs.config.sfwGroupOrder=ids;saveStore?.();sfwRenderSidebar();sfwRenderTags();
}

function sfwRenderTags() {
  document.getElementById("pc-variant-editor")?.remove();
  const tagArea = document.getElementById('sfw-tag-area');
  const header  = document.getElementById('sfw-header-label');
  if (!tagArea||!header) return;
  const gs = window.parent?.__PC_GLOBAL_STORE__;
  if (!gs) return;

  const groups = sfwGetOrderedGroups(gs);
  if (!groups.length) { header.textContent=''; tagArea.innerHTML='<div class="tbs-empty">그룹이 없어요</div>'; return; }
  const group = groups.find(g=>g.id===sfwActiveGroup);
  if (!group) { sfwActiveGroup=groups[0].id; sfwRenderSidebar(); sfwRenderTags(); return; }

  header.textContent = group.label;
  const isDefault = SFW_DEFAULT_GROUPS.some(g=>g.id===sfwActiveGroup);
  const deleted   = gs.config.sfwDeletedTags?.[sfwActiveGroup]||[];
  const custom    = gs.config.sfwCustomTags?.[sfwActiveGroup]||[];
  const cg        = gs.config.sfwCustomGroups?.find(g=>g.id===sfwActiveGroup);
  const base      = isDefault ? [] : (cg?.tags||[]);
  const allTags   = [...base.filter(t=>!deleted.includes(t)), ...custom];

  tagArea.innerHTML='';
  const wrap = document.createElement('div');
  wrap.className='tbs-tag-wrap';

  allTags.forEach((tag, i) => {
    const chip = document.createElement('div');
    chip.className='tbs-tag';
    const label = document.createElement('span'); label.textContent=tag;
    const fav = document.createElement('span');
    const isFav = (gs.config.sfwFavoriteTags||[]).includes(tag);
    fav.className='tbs-fav'+(isFav?' on':''); fav.textContent=isFav?'★':'☆';
    fav.onclick=()=>{
      if (!gs.config.sfwFavoriteTags) gs.config.sfwFavoriteTags=[];
      if (isFav) gs.config.sfwFavoriteTags=gs.config.sfwFavoriteTags.filter(t=>t!==tag);
      else gs.config.sfwFavoriteTags.push(tag);
      if (saveStore) saveStore(); sfwRenderTags();
    };
    const xBtn=document.createElement('span'); xBtn.className='tbs-tag-x'; xBtn.textContent='×';
    xBtn.onclick=()=>{
      gs.config.sfwFavoriteTags=(gs.config.sfwFavoriteTags||[]).filter(t=>t!==tag);
      if (i<base.length) { if (!gs.config.sfwDeletedTags[sfwActiveGroup]) gs.config.sfwDeletedTags[sfwActiveGroup]=[]; gs.config.sfwDeletedTags[sfwActiveGroup].push(tag); }
      else { gs.config.sfwCustomTags[sfwActiveGroup]=(gs.config.sfwCustomTags[sfwActiveGroup]||[]).filter(t=>t!==tag); if(cg) cg.tags=cg.tags.filter(t=>t!==tag); }
      if (saveStore) saveStore(); sfwRenderTags();
    };
    chip.appendChild(label); if(sfwActiveGroup!=='__fav__')chip.appendChild(variantSettingsButton('sfw',sfwActiveGroup,tag,sfwRenderTags)); chip.appendChild(fav); chip.appendChild(xBtn);
    wrap.appendChild(chip);
  });

  const addInput=document.createElement('input');
  addInput.className='tbs-add-input'; addInput.type='text'; addInput.placeholder='Tag name... ↵';
  addInput.onkeydown=(e)=>{
    if (e.key==='Enter') {
      e.preventDefault();
      const val=addInput.value.trim();
      if (!val) return;
      if (allTags.includes(val)) { showToast('이미 있는 태그예요'); return; }
      if (!gs.config.sfwCustomTags[sfwActiveGroup]) gs.config.sfwCustomTags[sfwActiveGroup]=[];
      gs.config.sfwCustomTags[sfwActiveGroup].push(val);
      if (saveStore) saveStore(); addInput.value=''; sfwRenderTags();
    }
  };
  wrap.appendChild(addInput);

  if (!allTags.length) {
    const empty=document.createElement('div'); empty.className='tbs-empty'; empty.textContent='태그가 없어요 — 추가하세요';
    wrap.insertBefore(empty, addInput);
  }

  tagArea.appendChild(wrap);
}
