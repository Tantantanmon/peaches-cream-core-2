// screens/toolbar-settings.js — Peaches & Cream Core v3.0

const TB_DEFAULT_GROUPS = [
  { id:'sfw',      label:'SFW' },
  { id:'mood',     label:'Mood & Place' },
  { id:'foreplay', label:'Foreplay' },
  { id:'position', label:'Position' },
  { id:'action',   label:'Action' },
  { id:'finish',   label:'Finish' },
  { id:'orgasm',   label:'Orgasm' },
  { id:'fetish',   label:'Fetish' },
];

const TB_FIXED = {
  sfw:      ['Kiss','Hug','Cuddle','Head Pat','Back Hug','Forehead Kiss','Pout','Whisper in Ear'],
  mood:     ['Romantic','Dominant','Bed','Wall','Angry'],
  foreplay: ['Kissing','Fingering','Blowjob','Cunnilingus'],
  position: ['Missionary','Doggy','Cowgirl','Standing'],
  action:   ['Slow','Fast','Rough','Penetrate','Continue'],
  finish:   ['Internal','External','On Body'],
  orgasm:   ['Squirt','Scream'],
  fetish:   ['Tie','Blindfold','Choke','Spank','Hair Pull'],
};

let tbsActiveGroup = 'sfw';
let tbsMenuOpen = false;

// ── drag state ──
let dragSrc = null;
let dragSrcIdx = null;

export function render() {


  const globalStore = window.parent?.__PC_GLOBAL_STORE__;
  if (!globalStore) return;

  if (!globalStore.config.deletedTags)   globalStore.config.deletedTags   = {};
  if (!globalStore.config.deletedGroups) globalStore.config.deletedGroups = [];
  if (!globalStore.config.customGroups)  globalStore.config.customGroups  = [];
  if (!globalStore.config.favoriteTags)  globalStore.config.favoriteTags  = [];
  if (!globalStore.config.tbGroupOrder)  globalStore.config.tbGroupOrder  = [];

  const area = document.getElementById('scroll-area');
  area.style.padding = '0';
  area.style.background = 'var(--surface)';

  area.innerHTML = `
    <div class="tbs-layout">
      <div class="tbs-sidebar">
        <div class="tbs-sb-top">
          <button class="tbs-hamburger" id="tbs-hamburger">
            <div class="tbs-hamburger-icon">
              <div class="tbs-hamburger-line"></div>
              <div class="tbs-hamburger-line"></div>
              <div class="tbs-hamburger-line"></div>
            </div>
          </button>
        </div>
        <div class="tbs-sb-items" id="tbs-sidebar"></div>
      </div>
      <div class="tbs-main">
        <div class="tbs-header">
          <span class="tbs-header-label" id="tbs-header-label"></span>
          <button class="pc-mini" id="tbs-left" title="Move left">‹</button><button class="pc-mini" id="tbs-right" title="Move right">›</button><button class="tbs-del-group" id="tbs-del-group">그룹 삭제</button>
        </div>
        <div class="tbs-tag-area" id="tbs-tag-area"></div>
        <div class="tbs-bottom">
          <button class="tbs-save-btn" id="tbs-save-btn">저장</button>
          <button class="tbs-reset-btn" id="tbs-reset-btn">초기화</button>
        </div>
      </div>
      <div class="tbs-menu-overlay" id="tbs-menu-overlay"></div>
      <div class="tbs-menu" id="tbs-menu">
        <div class="tbs-menu-item" id="tbs-menu-clear-fav">
          <span class="tbs-menu-item-icon">☆</span>
          <span>즐겨찾기 전체 초기화</span>
        </div>
        <div class="tbs-menu-divider"></div>
        <div class="tbs-menu-item" id="tbs-menu-export">
          <span class="tbs-menu-item-icon">↑</span>
          <span>설정 내보내기</span>
        </div>
        <div class="tbs-menu-item" id="tbs-menu-import">
          <span class="tbs-menu-item-icon">↓</span>
          <span>설정 가져오기</span>
        </div>
        <div class="tbs-menu-divider"></div>
        <div class="tbs-menu-item danger" id="tbs-menu-reset">
          <span class="tbs-menu-item-icon">↻</span>
          <span>전체 초기화</span>
        </div>
      </div>
    </div>
  `;

  const visibleGroups = getOrderedGroups(globalStore);
  if (visibleGroups.length > 0 && !visibleGroups.find(g => g.id === tbsActiveGroup)) {
    tbsActiveGroup = visibleGroups[0].id;
  }

  renderSidebar();
  renderTags();
  for(const [id,step] of [["tbs-left",-1],["tbs-right",1]]) document.getElementById(id).onclick=()=>{const groups=getOrderedGroups(globalStore),i=groups.findIndex(g=>g.id===tbsActiveGroup);if(i>=0&&i+step>=0&&i+step<groups.length)tbsReorder(i,i+step);};

  // hamburger
  document.getElementById('tbs-hamburger').onclick = (e) => { e.stopPropagation(); tbsToggleMenu(); };
  document.getElementById('tbs-menu-overlay').onclick = () => tbsToggleMenu(false);

  // 즐겨찾기 전체 초기화
  document.getElementById('tbs-menu-clear-fav').onclick = () => {
    tbsToggleMenu(false);
    showModal({
      title: '즐겨찾기 초기화',
      desc: '즐겨찾기에 저장된 태그를 전부 삭제할까요?',
      confirmText: '초기화',
      danger: true,
      onConfirm: () => {
        const gs = window.parent?.__PC_GLOBAL_STORE__;
        if (!gs) return;
        gs.config.favoriteTags = [];
        if (saveStore) saveStore();
        renderTags();
        showToast('즐겨찾기 초기화됐어요');
      }
    });
  };

  // export
  document.getElementById('tbs-menu-export').onclick = () => {
    tbsToggleMenu(false);
    const gs = window.parent?.__PC_GLOBAL_STORE__;
    if (!gs) { showToast('스토어를 불러올 수 없어요'); return; }
    const groups = getOrderedGroups(gs);
    const exportData = {
      groups: groups.map(g => {
        const isDefault = TB_DEFAULT_GROUPS.some(dg => dg.id === g.id);
        const fixed = isDefault ? (TB_FIXED[g.id] || []) : [];
        const deleted = gs.config.deletedTags?.[g.id] || [];
        const custom = gs.config.customTags?.[g.id] || [];
        const customGroup = gs.config.customGroups?.find(cg => cg.id === g.id);
        const base = isDefault ? fixed.filter(t => !deleted.includes(t)) : (customGroup?.tags || []);
        const customFiltered = custom.filter(t => !base.includes(t));
        return { id: g.id, label: g.label, tags: [...base, ...customFiltered] };
      }),
      favoriteTags: gs.config.favoriteTags || []
    };
    const json = JSON.stringify(exportData, null, 2);

    const doCopy = async () => {
      // method 1: modern clipboard API
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(json);
          showToast('클립보드에 복사됨 ✓');
          return;
        } catch(e) { /* fall through */ }
      }
      // method 2: execCommand (SillyTavern iframe 호환)
      try {
        const ta = document.createElement('textarea');
        ta.value = json;
        ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) { showToast('클립보드에 복사됨 ✓'); return; }
      } catch(e) { /* fall through */ }
      // method 3: prompt 폴백 (수동 복사)
      prompt('아래 JSON을 복사하세요 (Ctrl+A → Ctrl+C):', json);
    };

    doCopy();
  };

  // import
  document.getElementById('tbs-menu-import').onclick = () => {
    tbsToggleMenu(false);
    const val = prompt('태그를 붙여넣으세요:\n\n[그룹명]\n태그1\n태그2\n\n또는 JSON 형식도 가능해요.');
    if (!val || !val.trim()) return;
    const gs = window.parent?.__PC_GLOBAL_STORE__;
    if (!gs) return;

    // ── JSON 시도
    try {
      const data = JSON.parse(val.trim());
      if (data.groups && Array.isArray(data.groups)) {
        data.groups.forEach(ig => {
          const isDefault = TB_DEFAULT_GROUPS.some(dg => dg.id === ig.id);
          if (isDefault) {
            gs.config.deletedGroups = (gs.config.deletedGroups || []).filter(id => id !== ig.id);
            gs.config.deletedTags[ig.id] = [];
            const fixed = TB_FIXED[ig.id] || [];
            const newCustom = (ig.tags || []).filter(t => !fixed.includes(t));
            if (!gs.config.customTags[ig.id]) gs.config.customTags[ig.id] = [];
            newCustom.forEach(t => { if (!gs.config.customTags[ig.id].includes(t)) gs.config.customTags[ig.id].push(t); });
          } else {
            if (!gs.config.customGroups.find(cg => cg.id === ig.id)) {
              gs.config.customGroups.push({ id: ig.id, label: ig.label, tags: [] });
            }
            const existing = gs.config.customGroups.find(cg => cg.id === ig.id);
            const allExisting = [...(existing.tags||[]), ...(gs.config.customTags[ig.id]||[])];
            if (!gs.config.customTags[ig.id]) gs.config.customTags[ig.id] = [];
            (ig.tags || []).forEach(t => { if (!allExisting.includes(t)) gs.config.customTags[ig.id].push(t); });
          }
        });
        if (data.favoriteTags && Array.isArray(data.favoriteTags)) {
          data.favoriteTags.forEach(t => { if (!gs.config.favoriteTags.includes(t)) gs.config.favoriteTags.push(t); });
        }
        if (saveStore) saveStore();
        showToast('가져오기 완료 ✓');
        renderSidebar(); renderTags();
        return;
      }
    } catch(e) { /* JSON 아님 — 자유 형식으로 파싱 */ }

    // ── 자유 형식 파싱: [그룹명] + 태그 목록
    const lines = val.split(/\r?\n/).map(l => l.trim()).filter(l => l);
    let currentGroup = null;
    let added = 0, skipped = 0;

    lines.forEach(line => {
      const groupMatch = line.match(/^\[(.+)\]$/);
      if (groupMatch) {
        currentGroup = groupMatch[1].trim();
        // 그룹 없으면 생성
        const isDefault = TB_DEFAULT_GROUPS.some(g => g.label.toLowerCase() === currentGroup.toLowerCase());
        if (!isDefault && !gs.config.customGroups.find(g => g.label === currentGroup)) {
          const id = 'custom_' + currentGroup.toLowerCase().replace(/[^a-z0-9가-힣]/g,'_') + '_' + Date.now() + '_' + Math.random().toString(36).slice(2,6);
          gs.config.customGroups.push({ id, label: currentGroup, tags: [] });
          if (!gs.config.customTags[id]) gs.config.customTags[id] = [];
        }
        return;
      }

      if (!currentGroup || !line) return;

      // 그룹 ID 찾기
      const defaultGroup = TB_DEFAULT_GROUPS.find(g => g.label.toLowerCase() === currentGroup.toLowerCase());
      const customGroup  = gs.config.customGroups.find(g => g.label === currentGroup);
      const groupId      = defaultGroup?.id || customGroup?.id;
      if (!groupId) return;

      // 중복 체크
      const fixed    = TB_FIXED[groupId] || [];
      const deleted  = gs.config.deletedTags?.[groupId] || [];
      const custom   = gs.config.customTags?.[groupId]  || [];
      const cg       = gs.config.customGroups?.find(g => g.id === groupId);
      const existing = [...fixed.filter(t => !deleted.includes(t)), ...(cg?.tags||[]), ...custom];

      if (existing.includes(line)) { skipped++; return; }

      if (!gs.config.customTags[groupId]) gs.config.customTags[groupId] = [];
      gs.config.customTags[groupId].push(line);
      added++;
    });

    if (added === 0 && skipped === 0) { showToast('추가할 태그가 없어요'); return; }
    if (saveStore) saveStore();
    showToast(`${added}개 추가, ${skipped}개 중복 건너뜀 ✓`);
    renderSidebar(); renderTags();
  };

  // reset all
  document.getElementById('tbs-menu-reset').onclick = () => {
    tbsToggleMenu(false);
    showModal({
      title: '전체 초기화',
      desc: '모든 그룹과 태그를 기본값으로 복원할까요? 커스텀 그룹과 태그가 전부 삭제돼요.',
      confirmText: '초기화',
      danger: true,
      onConfirm: () => {
        const gs = window.parent?.__PC_GLOBAL_STORE__;
        if (!gs) return;
        gs.config.deletedTags    = {};
        gs.config.deletedGroups  = [];
        gs.config.customGroups   = [];
        gs.config.tbGroupOrder   = [];
        gs.config.customTags     = { sfw:[], mood:[], foreplay:[], position:[], action:[], finish:[], orgasm:[], fetish:[] };
        gs.config.favoriteTags   = [];
        if (saveStore) saveStore();
        tbsActiveGroup = 'sfw';
        showToast('전체 초기화됐어요');
        renderSidebar();
        renderTags();
      }
    });
  };

  // group delete
  document.getElementById('tbs-del-group').onclick = () => {
    const gs = window.parent?.__PC_GLOBAL_STORE__;
    if (!gs) return;
    showModal({
      title: '그룹 삭제',
      desc: `"${getActiveGroupLabel(gs)}" 그룹을 삭제할까요?`,
      confirmText: '삭제',
      danger: true,
      onConfirm: () => {
        const isDefault = TB_DEFAULT_GROUPS.some(dg => dg.id === tbsActiveGroup);
        if (isDefault) {
          if (!gs.config.deletedGroups.includes(tbsActiveGroup)) gs.config.deletedGroups.push(tbsActiveGroup);
        } else {
          gs.config.customGroups = gs.config.customGroups.filter(cg => cg.id !== tbsActiveGroup);
          delete gs.config.customTags[tbsActiveGroup];
          delete gs.config.deletedTags[tbsActiveGroup];
        }
        // 순서 배열에서도 제거
        gs.config.tbGroupOrder = (gs.config.tbGroupOrder || []).filter(id => id !== tbsActiveGroup);
        if (saveStore) saveStore();
        const visible = getOrderedGroups(gs);
        if (visible.length > 0) tbsActiveGroup = visible[0].id;
        renderSidebar();
        renderTags();
        showToast('삭제됐어요');
      }
    });
  };

  // save
  document.getElementById('tbs-save-btn').onclick = () => {
    if (saveStore) saveStore();
    const btn = document.getElementById('tbs-save-btn');
    btn.textContent = '저장됨 ✓';
    btn.style.background = '#2a7a40';
    setTimeout(() => { btn.textContent = '저장'; btn.style.background = '#1a1a2e'; }, 1200);
  };

  // reset group
  document.getElementById('tbs-reset-btn').onclick = () => {
    showModal({
      title: '이 그룹 초기화',
      desc: '삭제된 기본 태그를 복원하고 커스텀 태그를 삭제할까요?',
      confirmText: '초기화',
      danger: true,
      onConfirm: () => {
        const gs = window.parent?.__PC_GLOBAL_STORE__;
        if (!gs) return;
        const isDefault = TB_DEFAULT_GROUPS.some(g => g.id === tbsActiveGroup);
        if (isDefault) {
          gs.config.deletedTags[tbsActiveGroup] = [];
          gs.config.customTags[tbsActiveGroup]  = [];
        } else {
          gs.config.customTags[tbsActiveGroup] = [];
          const cg = gs.config.customGroups.find(g => g.id === tbsActiveGroup);
          if (cg) cg.tags = [];
        }
        if (saveStore) saveStore();
        showToast('초기화됐어요');
        renderTags();
      }
    });
  };
}

// ── 순서 고려한 그룹 목록 ──
function getOrderedGroups(gs) {
  const dg = gs.config.deletedGroups || [];
  const defaults = TB_DEFAULT_GROUPS.filter(g => !dg.includes(g.id));
  const custom   = gs.config.customGroups || [];
  const all      = [...defaults, ...custom];
  const order    = gs.config.tbGroupOrder || [];
  if (!order.length) return all;
  const ordered = order.map(id => all.find(g => g.id === id)).filter(Boolean);
  const rest     = all.filter(g => !order.includes(g.id));
  return [...ordered, ...rest];
}

function tbsToggleMenu(show) {
  const m = document.getElementById('tbs-menu');
  const o = document.getElementById('tbs-menu-overlay');
  if (!m || !o) return;
  tbsMenuOpen = typeof show === 'boolean' ? show : !tbsMenuOpen;
  m.classList.toggle('show', tbsMenuOpen);
  o.classList.toggle('show', tbsMenuOpen);
}

function getActiveGroupLabel(gs) {
  const g = getOrderedGroups(gs).find(gr => gr.id === tbsActiveGroup);
  return g ? g.label : '';
}

// ── 사이드바 렌더 + 드래그앤드롭 ──
function renderSidebar() {
  const sb = document.getElementById('tbs-sidebar');
  if (!sb) return;
  const gs = window.parent?.__PC_GLOBAL_STORE__;
  if (!gs) return;
  const groups = getOrderedGroups(gs);
  sb.innerHTML = '';

  groups.forEach((g, idx) => {
    const item = document.createElement('div');
    item.className = 'tbs-sb-item' + (g.id === tbsActiveGroup ? ' active' : '');
    item.textContent = g.label;
    item.dataset.id  = g.id;
    item.dataset.idx = idx;
    item.draggable   = true;

    item.onclick = () => { tbsActiveGroup = g.id; renderSidebar(); renderTags(); };

    // ── mouse drag ──
    item.addEventListener('dragstart', e => {
      dragSrc    = item;
      dragSrcIdx = idx;
      e.dataTransfer.effectAllowed = 'move';
      setTimeout(() => item.classList.add('dragging'), 0);
    });
    item.addEventListener('dragend', () => {
      item.classList.remove('dragging');
      sb.querySelectorAll('.tbs-sb-item').forEach(el => el.classList.remove('drag-over'));
    });
    item.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; item.classList.add('drag-over'); });
    item.addEventListener('dragleave', () => item.classList.remove('drag-over'));
    item.addEventListener('drop', e => {
      e.preventDefault();
      item.classList.remove('drag-over');
      if (!dragSrc || dragSrc === item) return;
      const targetIdx = parseInt(item.dataset.idx);
      tbsReorder(dragSrcIdx, targetIdx);
    });

    sb.appendChild(item);
  });

  // + Group
  const addDiv = document.createElement('div');
  addDiv.className = 'tbs-sb-add';
  addDiv.textContent = '+ Group';
  addDiv.onclick = () => {
    const name = prompt('그룹 이름:');
    if (!name || !name.trim()) return;
    const trimmed = name.trim();
    const gs2 = window.parent?.__PC_GLOBAL_STORE__;
    if (!gs2) return;
    if (gs2.config.customGroups.find(g => g.label === trimmed)) { showToast('이미 있는 그룹이에요'); return; }
    const id = 'custom_' + trimmed.toLowerCase().replace(/[^a-z0-9가-힣]/g, '_') + '_' + Date.now() + '_' + Math.random().toString(36).slice(2,6);
    gs2.config.customGroups.push({ id, label: trimmed, tags: [] });
    if (!gs2.config.customTags[id]) gs2.config.customTags[id] = [];
    if (saveStore) saveStore();
    tbsActiveGroup = id;
    renderSidebar();
    renderTags();
  };
  sb.appendChild(addDiv);
}

function tbsReorder(fromIdx, toIdx) {
  if (fromIdx === toIdx) return;
  const gs = window.parent?.__PC_GLOBAL_STORE__;
  if (!gs) return;
  const groups = getOrderedGroups(gs);
  const ids    = groups.map(g => g.id);
  const [moved] = ids.splice(fromIdx, 1);
  ids.splice(toIdx, 0, moved);
  gs.config.tbGroupOrder = ids;
  if (saveStore) saveStore();
  renderSidebar();
  renderTags();
}

// ── 태그 렌더 ──
function renderTags() {
  const tagArea = document.getElementById('tbs-tag-area');
  const header  = document.getElementById('tbs-header-label');
  if (!tagArea || !header) return;
  const gs = window.parent?.__PC_GLOBAL_STORE__;
  if (!gs) return;

  const groups = getOrderedGroups(gs);
  if (groups.length === 0) {
    header.textContent = '';
    tagArea.innerHTML  = '<div class="tbs-empty">그룹이 없어요 — 사이드바에서 추가하세요</div>';
    return;
  }

  const group = groups.find(g => g.id === tbsActiveGroup);
  if (!group) { tbsActiveGroup = groups[0].id; renderSidebar(); renderTags(); return; }

  header.textContent = group.label;
  const isDefault  = TB_DEFAULT_GROUPS.some(dg => dg.id === tbsActiveGroup);
  const fixed      = isDefault ? (TB_FIXED[tbsActiveGroup] || []) : [];
  const deleted    = gs.config.deletedTags?.[tbsActiveGroup] || [];
  const custom     = gs.config.customTags?.[tbsActiveGroup]  || [];
  const customGroup= gs.config.customGroups?.find(g => g.id === tbsActiveGroup);
  const baseTags   = isDefault ? fixed.filter(t => !deleted.includes(t)) : (customGroup?.tags || []);
  const allTags    = [...baseTags, ...custom];

  // 즐겨찾기 탭이면 favoriteTags 목록 보여줌
  const isFavTab   = tbsActiveGroup === '__fav__';
  const displayTags = isFavTab ? (gs.config.favoriteTags || []) : allTags;

  tagArea.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'tbs-tag-wrap';

  displayTags.forEach((tag, i) => {
    const chip  = document.createElement('div');
    chip.className = 'tbs-tag';

    const label = document.createElement('span');
    label.textContent = tag;

    const fav    = document.createElement('span');
    const isFav  = (gs.config.favoriteTags || []).includes(tag);
    fav.className = 'tbs-fav' + (isFav ? ' on' : '');
    fav.textContent = isFav ? '★' : '☆';
    fav.onclick = () => {
      if (!gs.config.favoriteTags) gs.config.favoriteTags = [];
      if (isFav) {
        gs.config.favoriteTags = gs.config.favoriteTags.filter(t => t !== tag);
      } else {
        gs.config.favoriteTags.push(tag);
      }
      if (saveStore) saveStore();
      renderTags();
    };

    const xBtn = document.createElement('span');
    xBtn.className  = 'tbs-tag-x';
    xBtn.textContent = '×';
    xBtn.onclick = () => {
      if (isFavTab) {
        // 즐겨찾기 탭에서 삭제
        gs.config.favoriteTags = (gs.config.favoriteTags || []).filter(t => t !== tag);
        if (saveStore) saveStore();
        renderTags();
        return;
      }
      // 일반 탭에서 삭제 — favoriteTags에서도 동시 제거
      gs.config.favoriteTags = (gs.config.favoriteTags || []).filter(t => t !== tag);
      if (i < baseTags.length) {
        if (isDefault) {
          if (!gs.config.deletedTags[tbsActiveGroup]) gs.config.deletedTags[tbsActiveGroup] = [];
          gs.config.deletedTags[tbsActiveGroup].push(tag);
        } else {
          if (customGroup) customGroup.tags = customGroup.tags.filter(t => t !== tag);
        }
      } else {
        gs.config.customTags[tbsActiveGroup] = (gs.config.customTags[tbsActiveGroup] || []).filter(t => t !== tag);
      }
      if (saveStore) saveStore();
      renderTags();
    };

    chip.appendChild(label);
    chip.appendChild(fav);
    chip.appendChild(xBtn);
    wrap.appendChild(chip);
  });

  // add input (Enter로만 추가, 버튼 없음)
  if (!isFavTab) {
    const addInput = document.createElement('input');
    addInput.className   = 'tbs-add-input';
    addInput.type        = 'text';
    addInput.placeholder = 'Tag name... ↵';
    addInput.onkeydown   = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const val = addInput.value.trim();
        if (!val) return;
        // check full visible tags (base + custom) to prevent any duplicate
        const fullTags = [...baseTags, ...custom];
        if (fullTags.includes(val)) { showToast('이미 있는 태그예요'); addInput.value = ''; return; }
        if (!gs.config.customTags[tbsActiveGroup]) gs.config.customTags[tbsActiveGroup] = [];
        gs.config.customTags[tbsActiveGroup].push(val);
        if (saveStore) saveStore();
        addInput.value = '';
        renderTags();
      }
    };
    wrap.appendChild(addInput);
  }

  if (displayTags.length === 0) {
    const empty = document.createElement('div');
    empty.className  = 'tbs-empty';
    empty.textContent = isFavTab ? '즐겨찾기한 태그가 없어요' : '태그가 없어요 — 추가하거나 초기화하세요';
    wrap.insertBefore(empty, wrap.firstChild);
  }

  tagArea.appendChild(wrap);
}
