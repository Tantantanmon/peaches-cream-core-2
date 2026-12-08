// index.js — Peaches & Cream Core v4.0
const MODULE_NAME  = 'peaches-cream-core';
const DATA_VERSION = '4.0';
// Resolve assets relative to the actual installed module, not the repository name.
const ASSET_BASE = new URL('.', import.meta.url);

function ctx() { return SillyTavern.getContext(); }
function getCharKey() {
  try {
    const c = ctx();
    const avatar = c?.characters?.[c?.characterId]?.avatar?.replace(/\.[^/.]+$/, '')
                || c?.characters?.[c?.characterId]?.filename?.replace(/\.[^/.]+$/, '');
    const name = c?.name2 || c?.characters?.[c?.characterId]?.name || 'default';
    return (avatar ? `${name}_${avatar}` : name).replace(/[^a-zA-Z0-9가-힣]/g, '_');
  } catch(e) { return 'default'; }
}

const defaultCharData = {charBody:'', charErogenous:'', charPreferences:'', directives:[], recentDirectives:[]};
const DEFAULT_STYLES = [
  {
    "id": "sweet",
    "name": "Sweet",
    "icon": "heart",
    "sfw": "Show warmth through small gestures, individual habits, shared jokes and understated care. Keep the character’s established temperament; avoid generic sweetness or forced romance.",
    "nsfw": "For an already intimate scene between consenting adults, emphasize trust, mutual care, affectionate dialogue and emotional connection. Keep the character individual; use restrained, non-graphic romantic expression."
  },
  {
    "id": "sensual",
    "name": "Sensual",
    "icon": "flame",
    "sfw": "Build subtle tension through eye contact, pauses, voice, distance and atmosphere. Convey attraction only where established; never redirect an ordinary scene into intimacy.",
    "nsfw": "In an existing adult romantic scene, use restrained suggestion, atmosphere, meaningful pauses and emotional anticipation. Favor implication and lingering resonance over direct description."
  },
  {
    "id": "raw",
    "name": "Raw",
    "icon": "zap",
    "sfw": "Use candid, unpolished, character-specific language, imperfect sentences and emotional honesty. Allow slang, profanity or awkwardness where appropriate; avoid forced aggression and ornate metaphors.",
    "nsfw": "In an existing adult intimate scene, preserve candid emotional reactions, distinctive speech, vulnerability and awkwardness without romanticizing pressure or ignoring boundaries. Keep description non-graphic."
  },
  {
    "id": "playful",
    "name": "Playful",
    "icon": "smile",
    "sfw": "Use character-specific wit, banter, teasing, childish rivalry or unexpected responses when appropriate. Build on the relationship and current dialogue; do not force jokes in serious moments.",
    "nsfw": "In an existing adult romantic scene, preserve individual humor, affectionate teasing, awkward jokes and mutual comfort. Respect boundaries and keep the scene’s emotional tone."
  },
  {
    "id": "cinema",
    "name": "Cinema",
    "icon": "film",
    "sfw": "Compose the scene with selective, concrete visual and sensory detail: light, shadow, ambient sounds, temperature, texture, expressions, gesture and spatial continuity. Slow down meaningful beats and compress routine ones. Show rather than explain; avoid mechanical lists, camera jargon, repetitive metaphors or increasing length for its own sake.",
    "nsfw": "For an existing adult romantic scene, emphasize non-graphic cinematic atmosphere: light, framing through prose, ambient sound, clothing texture, voice, facial expressions, meaningful pauses and spatial continuity. Use implication and emotional resonance; do not initiate or intensify sexual activity."
  },
  {
    "id": "voice",
    "name": "Voice",
    "icon": "quote",
    "sfw": "Prioritize distinctive dialogue. Reflect upbringing, era, culture, social background, education, occupation, values, intelligence, insecurity, humor and lived experience in vocabulary and rhythm. Use established shared memories, private jokes and relationship history; never invent them. Respond specifically to the latest speech. Allow subtext, contradictions, slang, swearing, awkward wording, interruptions and silence as appropriate. Avoid stock AI lines, repeated pet names and overpolished speeches. Prioritize character specificity, timing and quality over quantity.",
    "nsfw": "In existing adult romantic moments, preserve the character’s distinctive vocabulary, wit, bluntness, pride, awkwardness and emotional vulnerability especially carefully. Draw on established shared memories and relationship dynamics; avoid interchangeable romantic clichés, repetitive exclamations and generic flirtation. Let silence, hesitation, unexpected humor and candid non-graphic dialogue carry the emotional beat; never invent shared history."
  }
];
const DEFAULT_CUSTOM_MODES = [
 {id:'pc-default-hours',name:'몇 시간 후',icon:'sun',displayType:'text',scope:'both',prompt:'Advance the story by a few hours to the next meaningful moment. Briefly summarize what happened during the intervening time, maintaining continuity with the current situation. Establish the new scene naturally. Do not write dialogue or decide significant actions for {{user}}.'},
 {id:'pc-default-days',name:'3일 후',icon:'moon',displayType:'text',scope:'both',prompt:'Advance the story by three days. Describe relevant events and developments during the intervening days. Create a believable and imaginative reason for {{char}} and {{user}} to meet again, and establish the next scene. Do not write dialogue or decide significant actions for {{user}}.'},
 {id:'pc-default-independent',name:'독립 행동',icon:'leaf',displayType:'text',scope:'both',prompt:'Allow {{char}} to live and act independently of {{user}}. Depict their personal responsibilities, work, hobbies, friendships, social encounters, and private concerns according to their established personality and background. Develop events beyond their relationship with {{user}}, without artificially forcing an encounter or constantly redirecting their thoughts toward {{user}}.'},
 {id:'pc-default-event',name:'새로운 사건',icon:'star',displayType:'text',scope:'both',prompt:"Introduce an original and believable event that develops naturally from the established setting, supporting characters, or unresolved circumstances. Let {{char}} respond proactively according to their personality and motivations. Create fresh narrative possibilities without forcing an arbitrary crisis or deciding {{user}}'s response."}
];
function seedCustomModes(config){
 if(config.defaultModesSeeded)return false;
 config.customModes=Array.isArray(config.customModes)?config.customModes:[];
 for(const m of DEFAULT_CUSTOM_MODES){
  if(config.customModes.length>=4)break;
  if(!config.customModes.some(x=>x.id===m.id||String(x.name).replace(/\s/g,'')===m.name.replace(/\s/g,'')))config.customModes.push(structuredClone(m));
 }
 config.defaultModesSeeded=true;return true;
}
const defaultGlobalConfig = {
  toolbarEnabled:false, theme:"porcelain", customModes:[], stylePrompts:{}, tagVariants:{sfw:{},nsfw:{}}, parentTagOrder:{sfw:{},nsfw:{}},
  customTags:{}, deletedTags:{}, deletedGroups:[], customGroups:[],
  favoriteTags:[], tbGroupOrder:[], recentCombos:[], savedCombos:[],
  sfwCustomTags:{}, sfwDeletedTags:{}, sfwDeletedGroups:[], sfwCustomGroups:[],
  sfwFavoriteTags:[], sfwGroupOrder:[], sfwRecentCombos:[], sfwSavedCombos:[],
};
// ═══════════════════════════════════════════
// STORE
// ═══════════════════════════════════════════
function getStore() {
  const {extensionSettings}=ctx();
  const s=extensionSettings[MODULE_NAME] ||= {};
  s.config ||= {}; s.chars ||= {}; s.personas ||= {};
  for (const [k,v] of Object.entries(defaultGlobalConfig)) if(s.config[k]===undefined) s.config[k]=structuredClone(v);
  if (!['porcelain','sage','mist','black'].includes(s.config.theme)) s.config.theme='porcelain';
  for(const k of ['emotions','psstPrompt','promptRevision']) delete s.config[k];
  const modesSeeded=seedCustomModes(s.config);
  for(const m of s.config.customModes) if(!m.displayType)m.displayType='icon';
  s.config.tagVariants.sfw ||= {};s.config.tagVariants.nsfw ||= {};
  s.recentByCharacter ||= {};

  s.version=DATA_VERSION;
  for(const k of ['maxTokens','condomState','soundMode','sceneMode','favoriteTabEnabled','sfwFavoriteTabEnabled']) delete s.config[k];
  if(modesSeeded)ctx().saveSettingsDebounced?.();
  return s;
}
function getCharStore(){
  const s=getStore(), key=getCharKey(), d=s.chars[key] ||= {};
  for(const [k,v] of Object.entries(defaultCharData)) if(d[k]===undefined) d[k]=structuredClone(v);
  if(d.charMarks){d.charBody=[d.charBody,d.charMarks].filter(Boolean).join('\n'); delete d.charMarks;}
  if(d.directiveText){d.directives.push({id:uid(),text:d.directiveText,active:!!d.directiveEnabled});}
  delete d.directiveText; delete d.directiveEnabled;
  for(const row of d.directives) delete row.active;
  return d;
}
function getPersonaKey(){
  const c=ctx(), p=c.powerUserSettings || {};
  return String(p.avatar_current || c.userAvatar || p.persona_id || c.name1 || 'default');
}
function getPersonaStore(){
  const s=getStore(), key=getPersonaKey(), d=s.personas[key] ||= {body:'',privateDetails:''};
  const old=getCharStore();
  if(!d.migrated && !d.body && (old.userBody||old.userMarks)) d.body=[old.userBody,old.userMarks].filter(Boolean).join('\n');
  if(!d.migrated && !d.privateDetails && old.userErogenous) d.privateDetails=old.userErogenous;
  d.migrated=true;
  // Keep legacy user fields in character settings to avoid losing conflicting profiles.
  return d;
}
function uid(){return globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2);}
function saveStore(){ctx().saveSettingsDebounced();}
const activeModes=new Set();
const activeStyles=new Set();
let applyFeedback='', applyFeedbackTimer=null;
function getActiveStylePrompts(){
 return DEFAULT_STYLES.filter(m=>activeStyles.has(m.id)).map(m=>String(getStore().config.stylePrompts?.[m.id]?.[tbMode]??m[tbMode]).trim()).filter(Boolean);
}
function toggleStyle(id){
 if(!DEFAULT_STYLES.some(m=>m.id===id))return;
 if(activeStyles.has(id))activeStyles.delete(id);
 else {if(DEFAULT_STYLES.slice(0,4).some(m=>m.id===id))for(const m of DEFAULT_STYLES.slice(0,4))activeStyles.delete(m.id);activeStyles.add(id);}
 refreshPrompt();
}
function persistentReady(){
 return getStore().config.toolbarEnabled&&(activeDirectives().size>0||getActiveModePrompts().length>0||getActiveStylePrompts().length>0);
}

function getActiveModePrompts(){
 return getStore().config.customModes.filter(m=>activeModes.has(m.id)&&(m.scope==='both'||m.scope===tbMode)).map(m=>String(m.prompt??'').trim().replace(/\{\{char\}\}/gi,()=>getCurrentCharName()).replace(/\{\{user\}\}/gi,()=>getCurrentUserName())).filter(Boolean);
}
const activeByCharacter=new Map();
function activeDirectives(){
 const key=getCharKey();if(!activeByCharacter.has(key))activeByCharacter.set(key,new Set());
 return activeByCharacter.get(key);
}
function directiveState(){
 const d=getCharStore();return {active:[...activeDirectives()],recent:[...d.recentDirectives],saved:d.directives.map(x=>({...x}))};
}
function directiveChange(action,text,newText){
 const d=getCharStore(), a=activeDirectives();text=String(text??'').trim();newText=String(newText??'').trim();if(!text)return;
 const saved=()=>d.directives.find(x=>x.text===text);
 if(action==='pin'){
   a.add(text);
   if(!saved())d.recentDirectives=[text,...d.recentDirectives.filter(x=>x!==text)].slice(0,3);
 }else if(action==='unpin')a.delete(text);
 else if(action==='save'){
   if(!saved())d.directives.push({id:uid(),text});
   d.recentDirectives=d.recentDirectives.filter(x=>x!==text);
 }else if(action==='delete'){
   d.directives=d.directives.filter(x=>x.text!==text);
 }else if(action==='edit'&&newText&&saved()){
   const old=saved();if(d.directives.some(x=>x!==old&&x.text===newText))return false;
   old.text=newText;if(a.delete(text))a.add(newText);
   d.recentDirectives=d.recentDirectives.filter(x=>x!==text&&x!==newText);
 }
 saveStore();refreshPrompt();return true;
}
function currentTheme(){return getStore().config.theme;}
function setTheme(theme){
 if(!['porcelain','sage','mist','black'].includes(theme))return false;
 getStore().config.theme=theme;saveStore();
 for(const id of [TOOLBAR_ID,'pc-tb-mini-popup',POPUP_ID])document.getElementById(id)?.setAttribute('data-pc-theme',theme);

 return true;
}

// ═══════════════════════════════════════════
// 프롬프트 빌더
// ═══════════════════════════════════════════
function refreshPrompt(){
  try {
    const {setExtensionPrompt}=ctx(), ch=getCharStore(), u=getPersonaStore(), enabled=getStore().config.toolbarEnabled;
    const facts=[u.body&&'User appearance: '+u.body,ch.charBody&&'Character appearance: '+ch.charBody].filter(Boolean);
    setExtensionPrompt(MODULE_NAME,facts.length?'[Profile]\nTreat these as background facts. Maintain consistency; mention details only when naturally relevant. Never redirect a scene merely to mention them.\n'+facts.join('\n'):'',3,0);
    const privateFacts=enabled&&isNsfw()?[u.privateDetails&&'User: '+u.privateDetails,ch.charErogenous&&'Character: '+ch.charErogenous,ch.charPreferences&&'Character preferences and boundaries: '+ch.charPreferences].filter(Boolean):[];
    setExtensionPrompt(MODULE_NAME+'_sex',privateFacts.length?'[Contextual private profile]\nReference these details only when relevant to the existing scene. Do not initiate or redirect the scene because of this profile.\n'+privateFacts.join('\n'):'',1,0);
    const modes=enabled?getActiveModePrompts():[];
    setExtensionPrompt(MODULE_NAME+'_custom',modes.join('\n\n'),1,0);
    const ds=enabled?[...activeDirectives()]:[];
    setExtensionPrompt(MODULE_NAME+'_directive',ds.join('\n'),1,0);
    const styles=enabled?getActiveStylePrompts():[];
    setExtensionPrompt(MODULE_NAME+'_style',styles.length?'[Writing style]\nPreserve established character, world, current scene and user agency. Apply the selected styles recognizably without announcing them. Do not force changes in plot or intimacy.\n'+styles.join('\n\n'):'',1,0);
    syncToolbarFeedback();
    // Clear prompt keys retired from earlier releases.
    for(const key of ['_sound','_scene','_emotion','_psst']) setExtensionPrompt(MODULE_NAME+key,'',1,0);
  }catch(e){console.warn('[PC] prompt refresh',e);}
}
function getCurrentCharName(){return ctx().name2 || '{{char}}';}
function getCurrentUserName(){return ctx().name1 || '{{user}}';}
function html(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
// ═══════════════════════════════════════════
// 툴바 데이터
// ═══════════════════════════════════════════
const TOOLBAR_ID = 'pc-nsfw-toolbar';

// NSFW 고정 그룹/태그
const NSFW_FIXED_TAGS = {
  sfw:      ['Kiss','Hug','Cuddle','Head Pat','Back Hug','Forehead Kiss','Pout','Whisper in Ear'],
  mood:     ['Romantic','Dominant','Bed','Wall','Angry'],
  foreplay: ['Kissing','Fingering','Blowjob','Cunnilingus'],
  position: ['Missionary','Doggy','Cowgirl','Standing'],
  action:   ['Slow','Fast','Rough','Penetrate','Continue'],
  finish:   ['Internal','External','On Body'],
  orgasm:   ['Squirt','Scream'],
  fetish:   ['Tie','Blindfold','Choke','Spank','Hair Pull'],
};
const NSFW_DEFAULT_GROUPS = [
  {id:'sfw',label:'SFW'},{id:'mood',label:'Mood & Place'},
  {id:'foreplay',label:'Foreplay'},{id:'position',label:'Position'},
  {id:'action',label:'Action'},{id:'finish',label:'Finish'},
  {id:'orgasm',label:'Orgasm'},{id:'fetish',label:'Fetish'},
];

// SFW 고정 그룹 (태그 없음)
const SFW_FIXED_TAGS = { daily:[], emotion:[], physical:[] };
const SFW_DEFAULT_GROUPS = [
  {id:'daily',label:'Daily'},
  {id:'emotion',label:'Emotion'},
  {id:'physical',label:'Physical'},
];

const ROLE_OPTIONS=[{id:'c2u',label:'캐릭터 → 유저'},{id:'u2c',label:'유저 → 캐릭터'},{id:'c',label:'캐릭터'},{id:'u',label:'유저'},{id:'both',label:'쌍방'},{id:'none',label:'없음'}];
let expandedTag=null, tbMode='sfw', tbCollapsed=false, tbActiveGroup='daily', tbSelected=[], applying=false, tbEditMode=false;
const ICONS={
 aperture:'<circle cx="12" cy="12" r="9"/><path d="m12 3 5 9m3-5-10 1m11 5-6 8m-3 0-5-9m-3 5 10-1M3 11l6-8"/>',
 smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14s1 3 4 3 4-3 4-3M9 9h.01M15 9h.01"/>',
 film:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4m-4 8h4m10-8h4m-4 8h4"/>',
 quote:'<path d="M10 5H4v7h6v-2c0 5-2 7-5 8m15-13h-6v7h6v-2c0 5-2 7-5 8"/>',

 peach:'<path d="M12 7C6 2 1.5 9 4 15.5C5.5 20 10 22 12 19.5C14 22 18.5 20 20 15.5C22.5 9 18 2 12 7ZM12 7C9 10 9 15 12 19.5M12 7C11 4 12 2 13 1.5M12 5C14 1 18 1 19 2C18 5 15 6 12 5Z"/>',
 loader:'<path d="M21 12a9 9 0 0 1-9 9M3 12a9 9 0 0 1 9-9"/>',
 doublecheck:'<path d="m3 12 4 4L18 5m-7 11 3 3 9-10"/>',
 grip:'<circle cx="9" cy="5" r=".9"/><circle cx="15" cy="5" r=".9"/><circle cx="9" cy="12" r=".9"/><circle cx="15" cy="12" r=".9"/><circle cx="9" cy="19" r=".9"/><circle cx="15" cy="19" r=".9"/>',
 cloud:'<path d="M5 18a4 4 0 1 1 .5-8 6 6 0 0 1 11-2 5 5 0 0 1 1.5 10Z"/>',
 heart:'<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"/>',
 bookmark:'<path d="M6 3h12v18l-6-4-6 4Z"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 10v7m4-7v7"/>',
 flame:'<path d="M12 3c2 5 7 7 7 13a7 7 0 0 1-14 0c0-4 2-7 4-9 0 4 2 5 3 6 2-4 1-7 0-10Z"/>',
 moon:'<path d="M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10Z"/>',
 feather:'<path d="M3 21 17 7M7 17C2 7 13 1 21 3c2 8-4 19-14 14ZM10 14h7"/>',
 star:'<path d="m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
 leaf:'<path d="M5 19C1 7 10 3 21 3c0 11-4 20-16 16Zm0 0L16 8"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 book:'<path d="M12 5C8 3 4 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-2-1-6-1-10 1Zm0 0v16"/>',
 zap:'<path d="m13 2-9 12h7l-1 8 10-12h-8Z"/>',
 settings:'<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="M10 2h4l.7 3 2 .9 2.7-1.5 2.8 2.8-1.5 2.7.9 2 3 .7v4l-3 .7-.9 2 1.5 2.7-2.8 2.8-2.7-1.5-2 .9-.7 3h-4l-.7-3-2-.9-2.7 1.5-2.8-2.8 1.5-2.7-.9-2-3-.7v-4l3-.7.9-2L2.9 7.2l2.8-2.8 2.7 1.5 2-.9Z" transform="translate(2 0) scale(.82)"/>',
 edit:'<path d="m4 16 12-12a2 2 0 0 1 4 4L8 20l-5 1 1-5Zm10-10 4 4"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 down:'<path d="m6 9 6 6 6-6"/>',up:'<path d="m6 15 6-6 6 6"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m4 12 5 5 11-11"/>',
 pin:'<path d="m15 3 6 6-4 1-4 4-1 4-6-6 4-1 4-4ZM9 15l-6 6"/>',
 reset:'<path d="M3 11a9 9 0 1 1 3 7M3 4v7h7"/>',
 arrow:'<path d="M3 12h18m-6-6 6 6-6 6"/>',minus:'<path d="M5 12h14"/>',
 history:'<path d="M3 11a9 9 0 1 1 3 7M3 4v7h7m2-4v5l3 2"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/>',
};
function icon(name,size=16,fill=false){if(name==='peach')return '<span class="pc-peach" aria-hidden="true">🍑</span>';if(name==='peach-outline')name='peach';return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(ICONS[name]||ICONS.star)+'</svg>';}
function roleIcon(id){
 const f=()=>icon('heart',12,true),h=()=>icon('heart',12),a=()=>icon('arrow',10);
 return ({c2u:f()+a()+h(),u2c:h()+a()+f(),c:f(),u:h(),both:f()+h(),none:icon('minus',11)})[id]||icon('minus',11);
}

// ── 모드별 데이터 접근 헬퍼 ──
function isNsfw() { return tbMode === 'nsfw'; }
function getFixedTags(groupId) { return isNsfw() ? (NSFW_FIXED_TAGS[groupId]||[]) : (SFW_FIXED_TAGS[groupId]||[]); }
function getDefaultGroups()    { return isNsfw() ? NSFW_DEFAULT_GROUPS : SFW_DEFAULT_GROUPS; }

function getVisibleGroups() {
  const store  = getStore();
  const order  = isNsfw() ? (store.config.tbGroupOrder||[])    : (store.config.sfwGroupOrder||[]);
  const dg     = isNsfw() ? (store.config.deletedGroups||[])   : (store.config.sfwDeletedGroups||[]);
  const cg     = isNsfw() ? (store.config.customGroups||[])    : (store.config.sfwCustomGroups||[]);
  const defaults = getDefaultGroups().filter(g => !dg.includes(g.id));
  const all    = [...defaults, ...cg];
  if (!order.length) return all;
  return [...order.map(id => all.find(g => g.id===id)).filter(Boolean), ...all.filter(g => !order.includes(g.id))];
}

function getVisibleTags(groupId) {
  const store     = getStore();
  const isDefault = getDefaultGroups().some(g => g.id===groupId);
  const fixed     = getFixedTags(groupId);
  const deleted   = isNsfw() ? (store.config.deletedTags?.[groupId]||[])    : (store.config.sfwDeletedTags?.[groupId]||[]);
  const custom    = isNsfw() ? (store.config.customTags?.[groupId]||[])     : (store.config.sfwCustomTags?.[groupId]||[]);
  const cg        = isNsfw() ? (store.config.customGroups||[]).find(g => g.id===groupId) : (store.config.sfwCustomGroups||[]).find(g => g.id===groupId);
  const base      = isDefault ? fixed.filter(t => !deleted.includes(t)) : (cg?.tags||[]);
  const all=[...new Set([...base,...custom])],order=store.config.parentTagOrder?.[tbMode]?.[groupId]||[];
  return [...order.filter(t=>all.includes(t)),...all.filter(t=>!order.includes(t))];
}

function variantKey(group,tag){return JSON.stringify([group,tag]);}
function getVariants(group,tag,mode=tbMode){return getStore().config.tagVariants[mode]?.[variantKey(group,tag)]||[];}
function displayTag(t){return t.variantName?t.tag+' · '+t.variantName:t.tag;}
function sameTagChoice(x,group,tag,id){return x.group===group&&x.tag===tag&&(x.variantId||null)===(id||null);}
function parentLabel(group,tag){const selected=tbSelected.filter(x=>x.group===group&&x.tag===tag);return selected.length>1?tag+' · '+selected.length:displayTag(selected[0]||{tag});}
function updateTagSelection(mode,changes=[]){
 if(mode!==tbMode)return;
 for(const c of changes){
  tbSelected=tbSelected.map(t=>t.group===c.group&&t.tag===c.tag&&(!c.id||t.variantId===c.id)?{...t,group:c.toGroup,tag:c.toTag}:t);
  if(!c.id&&expandedTag?.group===c.group&&expandedTag.tag===c.tag)expandedTag={group:c.toGroup,tag:c.toTag};
 }
 const groups=getVisibleGroups();
 tbSelected=tbSelected.flatMap(t=>{
  if(t.group==='__fav__')return getFavTags().includes(t.tag)?[t]:[];
  if(!groups.some(g=>g.id===t.group)||!getVisibleTags(t.group).includes(t.tag))return [];
  if(!t.variantId&&!t.variantName)return [t];
  const v=getVariants(t.group,t.tag).find(x=>x.id===t.variantId)||getVariants(t.group,t.tag).find(x=>x.name===t.variantName);
  return v?[{...t,variantId:v.id,variantName:v.name,variantPrompt:v.prompt}]:[];
 });
 if(expandedTag&&(!groups.some(g=>g.id===expandedTag.group)||!getVisibleTags(expandedTag.group).includes(expandedTag.tag)))expandedTag=null;
}

function getRecentCharacterKey(){
 const c=ctx(),char=c?.characters?.[c?.characterId];
 const avatar=char?.avatar||char?.filename;
 return avatar?'avatar:'+String(avatar):'character:'+getCharKey();
}
function getRecentCombos(key=getRecentCharacterKey(),mode=tbMode){
 const s=getStore();const bucket=s.recentByCharacter[key] ||= {sfw:[],nsfw:[]};
 return bucket[mode==='nsfw'?'nsfw':'sfw'] ||= [];
}
function getSavedCombos()  { const s=getStore(); return isNsfw() ? (s.config.savedCombos||[])  : (s.config.sfwSavedCombos||[]); }
function getFavTags()      { const s=getStore(); return isNsfw() ? (s.config.favoriteTags||[])  : (s.config.sfwFavoriteTags||[]); }

function pushRecentCombo(combo,key=getRecentCharacterKey(),mode=tbMode) {
 const list=getRecentCombos(key,mode);list.unshift(combo);list.splice(3);
}
function pushSavedCombo(combo) {
  const s = getStore();
  if (isNsfw()) { if (!s.config.savedCombos.some(c => JSON.stringify(c)===JSON.stringify(combo))) s.config.savedCombos.unshift(combo); }
  else          { if (!s.config.sfwSavedCombos.some(c => JSON.stringify(c)===JSON.stringify(combo))) s.config.sfwSavedCombos.unshift(combo); }
}

// ═══════════════════════════════════════════
// CSS 주입
// ═══════════════════════════════════════════

// ═══════════════════════════════════════════
// 툴바 HTML 빌드
// ═══════════════════════════════════════════
function buildToolbarHTML(){
 const st=getStore(), gs=getVisibleGroups();
 if(!gs.some(g=>g.id===tbActiveGroup)&&!['__recent__','__fav__'].includes(tbActiveGroup))tbActiveGroup=gs[0]?.id||'__recent__';
 const modes=st.config.customModes.filter(m=>m.scope==='both'||m.scope===tbMode).slice(0,4);
 const btn=(ic,fn,label,extra='')=>'<button type="button" class="pc-tb-icon-btn '+extra+'" title="'+html(label)+'" aria-label="'+html(label)+'" onclick="'+fn+'">'+icon(ic)+'</button>';
 const tabs=[{id:'__recent__',label:icon('history',13)},{id:'__fav__',label:icon('star',13)},...gs.map(g=>({id:g.id,label:html(g.label)}))].map(g=>'<button type="button" class="pc-tb-tab'+(g.id===tbActiveGroup?' active':'')+'" data-gid="'+html(g.id)+'">'+g.label+'</button>').join('');
 return '<div id="'+TOOLBAR_ID+'" data-pc-theme="'+currentTheme()+'"><div class="pc-tb-wrap"><div class="pc-tb-topbar">'+btn(isNsfw()?'peach':'cloud','pcToggleMode()','Switch mode')+'<span class="pc-tb-line"></span><div class="pc-mode-track">'+modes.map(m=>'<button type="button" class="pc-tb-icon-btn pc-tb-mode '+(m.displayType==='text'?'pc-mode-text-btn ':'')+' '+(activeModes.has(m.id)?'active':'')+'" data-mid="'+html(m.id)+'" title="'+html(m.name)+'" aria-label="'+html(m.name)+'" aria-pressed="'+activeModes.has(m.id)+'">'+(m.displayType==='text'?'<span class="pc-mode-text">'+html(m.name)+'</span>':icon(m.icon))+'<i></i></button>').join('')+'</div><span class="pc-tb-spacer"></span>'+btn('aperture','pcToggleStylePopup(event,this)','Style','pc-tb-style')+btn('edit','pcToggleEdit()','Edit tags',tbEditMode?'active':'')+btn(tbCollapsed?'up':'down','pcTbCollapse()','Collapse')+btn('x','pcTbClose()','Close')+'</div><div id="pc-tb-collapsible" class="pc-tb-collapsible'+(tbCollapsed?' hidden':'')+'"><div class="pc-tb-tabs" id="pc-tb-tabs">'+tabs+'</div><div class="pc-tb-tag-area" id="pc-tb-tag-area"></div><div class="pc-tb-selected-area" id="pc-tb-selected-area"><div class="pc-tb-selected-wrap" id="pc-tb-selected-wrap"></div></div></div><div class="pc-tb-footer"><input id="pc-tb-input" class="pc-tb-input" aria-label="Additional instruction" autocomplete="off">'+btn('pin','pcToggleDirective()','Directives','pc-tb-pin')+btn('reset','pcTbReset()','Reset')+btn('check','pcTbApply()','Apply','pc-tb-apply')+'</div></div></div>';
}
window.pcToggleMode=()=>{tbMode=isNsfw()?'sfw':'nsfw';tbSelected=[];expandedTag=null;tbEditMode=false;tbActiveGroup=getVisibleGroups()[0]?.id||'__recent__';refreshPrompt();renderToolbar();};
window.pcOpenHub=()=>openMainHub();
window.pcToggleEdit=()=>{tbEditMode=!tbEditMode;tbCollapsed=false;renderToolbar();};
// ── 최근/즐겨찾기 패널 ──
function renderComboPane(type) {
  const area = document.getElementById('pc-tb-tag-area');
  if (!area) return;
  const list = type==='__recent__' ? getRecentCombos() : getSavedCombos();
  area.innerHTML = '';
  area.style.display = 'block';

  if (!list.length) {
    const empty = document.createElement('div');
    empty.className='pc-tb-empty';
    empty.textContent = type==='__recent__' ? 'Apply한 조합이 없어요' : '저장된 조합이 없어요';
    area.appendChild(empty); return;
  }

  list.forEach((combo, i) => {
    const card = document.createElement('div');
    card.className='pc-tb-combo-card';
    card.onclick = (e) => {
      if (e.target.classList.contains('pc-tb-combo-star')||e.target.classList.contains('pc-tb-combo-x')) return;
      tbSelected = combo.tags.map(t => ({...t}));
      const inputEl = document.getElementById('pc-tb-input');
      if (inputEl) inputEl.value = combo.inputText||'';
      renderToolbarTags(); renderToolbarSelected();
    };
    const tagsWrap = document.createElement('div');
    tagsWrap.className='pc-tb-combo-tags';
    combo.tags.forEach(t => {
      const chip = document.createElement('span');
      chip.className='pc-tb-combo-chip'; chip.innerHTML=html(displayTag(t))+' '+roleIcon(t.role);
      tagsWrap.appendChild(chip);
    });
    if (combo.inputText) {
      const txt = document.createElement('span');
      txt.className='pc-tb-combo-text'; txt.textContent=`"${combo.inputText}"`;
      tagsWrap.appendChild(txt);
    }
    const starBtn = document.createElement('button');
    starBtn.className='pc-tb-combo-star'+(type==='__fav__'?' on':'');
    starBtn.textContent = type==='__fav__'?'★':'☆';
    starBtn.onclick = (e) => {
      e.stopPropagation();
      if (type==='__recent__') { pushSavedCombo({...combo}); saveStore(); starBtn.textContent='★'; starBtn.classList.add('on'); }
    };
    const xBtn = document.createElement('button');
    xBtn.className='pc-tb-combo-x'; xBtn.textContent='×';
    xBtn.onclick = (e) => {
      e.stopPropagation();
      const s = getStore();
      if (type==='__recent__') { list.splice(i,1); }
      else                     { if(isNsfw()) s.config.savedCombos.splice(i,1);  else s.config.sfwSavedCombos.splice(i,1); }
      saveStore(); renderComboPane(type);
    };
    card.appendChild(tagsWrap); card.appendChild(starBtn); card.appendChild(xBtn);
    area.appendChild(card);
  });
}

function renderFavPane() {
  const area = document.getElementById('pc-tb-tag-area');
  if (!area) return;
  area.innerHTML = '';
  area.style.display = 'flex';
  const store = getStore();
  const savedCombos = getSavedCombos();
  const favTags     = getFavTags();

  if (savedCombos.length) {
    const sec = document.createElement('div'); sec.className='pc-tb-section-label'; sec.textContent='저장된 조합'; area.appendChild(sec);
    savedCombos.forEach((combo,i) => {
      const card = document.createElement('div'); card.className='pc-tb-combo-card';
      card.onclick = (e) => {
        if (e.target.classList.contains('pc-tb-combo-x')) return;
        tbSelected = combo.tags.map(t=>({...t}));
        const inputEl=document.getElementById('pc-tb-input'); if(inputEl) inputEl.value=combo.inputText||'';
        renderToolbarTags(); renderToolbarSelected();
      };
      const tagsWrap = document.createElement('div'); tagsWrap.className='pc-tb-combo-tags';
      combo.tags.forEach(t=>{ const chip=document.createElement('span'); chip.className='pc-tb-combo-chip'; chip.innerHTML=html(displayTag(t))+' '+roleIcon(t.role); tagsWrap.appendChild(chip); });
      if (combo.inputText) { const txt=document.createElement('span'); txt.className='pc-tb-combo-text'; txt.textContent=`"${combo.inputText}"`; tagsWrap.appendChild(txt); }
      const xBtn=document.createElement('button'); xBtn.className='pc-tb-combo-x'; xBtn.textContent='×';
      xBtn.onclick=(e)=>{ e.stopPropagation(); if(isNsfw()) store.config.savedCombos.splice(i,1); else store.config.sfwSavedCombos.splice(i,1); saveStore(); renderFavPane(); };
      card.appendChild(tagsWrap); card.appendChild(xBtn); area.appendChild(card);
    });
  }

  if (favTags.length) {
    const sec2=document.createElement('div'); sec2.className='pc-tb-section-label'; sec2.textContent='개별 태그'; area.appendChild(sec2);
    const wrap=document.createElement('div'); wrap.style.cssText='display:flex;flex-wrap:wrap;gap:7px;';
    favTags.forEach((tag,i) => {
      const el=document.createElement('div'); el.className='pc-tb-tag fav-tag'+(tbSelected.some(x=>x.tag===tag&&x.group==='__fav__')?' active':'');
      const lb=document.createElement('span'); const sourceGroup=getVisibleGroups().find(g=>getVisibleTags(g.id).includes(tag)&&getVariants(g.id,tag).length)?.id;
      if(sourceGroup&&tbSelected.some(x=>x.tag===tag&&x.group===sourceGroup))el.classList.add('active');
      lb.textContent=parentLabel(sourceGroup||'__fav__',tag);
      if(sourceGroup){const arrow=document.createElement('span');arrow.innerHTML=icon('down',10);el.append(arrow);}
      const xBtn=document.createElement('span'); xBtn.className='pc-tb-tag-x'; xBtn.textContent='×';
      xBtn.onclick=(e)=>{ e.stopPropagation(); if(isNsfw()) store.config.favoriteTags.splice(i,1); else store.config.sfwFavoriteTags.splice(i,1); saveStore(); renderFavPane(); };
      el.appendChild(lb); el.appendChild(xBtn);
      el.onclick=(e)=>{ e.stopPropagation();if(sourceGroup){expandedTag=expandedTag?.tag===tag&&expandedTag.group===sourceGroup?null:{tag,group:sourceGroup};pcHideMiniPopup();renderToolbarTags();return;}if(tbSelected.some(x=>x.tag===tag&&x.group==='__fav__')){tbSelected=tbSelected.filter(x=>x.tag!==tag||x.group!=='__fav__');renderFavPane();renderToolbarSelected();}else pcShowMiniPopup(el,tag,'__fav__'); };
      wrap.appendChild(el);
    });
    area.appendChild(wrap);
  }

  if (!savedCombos.length && !favTags.length) {
    const empty=document.createElement('div'); empty.className='pc-tb-empty'; empty.textContent='즐겨찾기가 없어요'; area.appendChild(empty);
  }
}

function renderToolbarTags() {
 document.getElementById('pc-tb-variants')?.remove();
 const area=document.getElementById('pc-tb-tag-area');if(!area)return;
 if(tbActiveGroup==='__recent__'){area.style.display='block';renderComboPane('__recent__');return;}
 if(tbActiveGroup==='__fav__'){renderFavPane();renderVariantRow();return;}
 area.style.display='flex';area.replaceChildren();
 const group=tbActiveGroup,tags=getVisibleTags(group);
 for(const tag of tags){
   const selected=tbSelected.some(x=>x.tag===tag&&x.group===group);
   const el=document.createElement(tbEditMode?'div':'button');if(!tbEditMode)el.type='button';
   el.className='pc-tb-tag'+(selected?' active':'')+(tbEditMode?' editing':'');
   const label=document.createElement('span');label.textContent=parentLabel(group,tag);el.append(label);
   const variations=getVariants(group,tag);if(variations.length&&!tbEditMode){const arrow=document.createElement('span');arrow.innerHTML=icon(expandedTag?.tag===tag&&expandedTag.group===group?'up':'down',10);el.append(arrow);}
   if(tbEditMode){
     const expand=document.createElement('button');expand.type='button';expand.className='pc-tb-edit-action';expand.innerHTML=icon(expandedTag?.tag===tag&&expandedTag.group===group?'up':'down',12);expand.title='Edit variations';expand.setAttribute('aria-label','Edit variations '+tag);expand.onclick=e=>{e.stopPropagation();pcHideMiniPopup();expandedTag=expandedTag?.tag===tag&&expandedTag.group===group?null:{tag,group};renderToolbarTags();};el.append(expand);
     label.onclick=e=>expand.click();
     for(const [name,fn,title] of [['edit',()=>pcShowTagEdit(el,group,tag),'Edit tag'],['x',()=>pcShowTagEdit(el,group,tag,true),'Delete tag']]){
       const b=document.createElement('button');b.type='button';b.className='pc-tb-edit-action';b.innerHTML=icon(name,12);b.title=title;b.setAttribute('aria-label',title+' '+tag);b.onclick=e=>{e.stopPropagation();fn();};el.append(b);
     }
   }else el.onclick=e=>{e.stopPropagation();if(variations.length){pcHideMiniPopup();expandedTag=expandedTag?.tag===tag&&expandedTag.group===group?null:{tag,group};renderToolbarTags();return;}if(selected){tbSelected=tbSelected.filter(x=>x.tag!==tag||x.group!==group);pcHideMiniPopup();renderToolbarTags();renderToolbarSelected();}else pcShowMiniPopup(el,tag,group);};
   area.append(el);
 }
 if(tbEditMode&&getVisibleGroups().some(g=>g.id===group)){
   const b=document.createElement('button');b.type='button';b.className='pc-tb-tag pc-tb-add-tag';b.innerHTML=icon('plus',12);b.title='Add tag';b.setAttribute('aria-label','Add tag');b.onclick=e=>{e.stopPropagation();pcShowTagEdit(b,group,null);};area.append(b);
 }else if(!tags.length){const empty=document.createElement('div');empty.className='pc-tb-empty';empty.textContent='No tags';area.append(empty);}
 renderVariantRow();
}
function renderVariantRow(){
 if(!expandedTag||(expandedTag.group!==tbActiveGroup&&tbActiveGroup!=='__fav__'))return;
 const {tag,group}=expandedTag, variants=getVariants(group,tag);
 if(!getVisibleTags(group).includes(tag)||(!variants.length&&!tbEditMode))return;
 const row=document.createElement('div');row.id='pc-tb-variants';row.className='pc-tb-variants';
 if(tbEditMode){
  for(const v of variants){
   const chip=document.createElement('div');chip.className='pc-tb-tag editing';const label=document.createElement('span');label.textContent=v.name;chip.append(label);
   for(const [ic,remove,title] of [['edit',false,'Edit variation'],['x',true,'Delete variation']]){
    const b=document.createElement('button');b.type='button';b.className='pc-tb-edit-action';b.innerHTML=icon(ic,12);b.title=title;b.setAttribute('aria-label',title+' '+v.name);b.onclick=e=>{e.stopPropagation();pcShowVariantEdit(b,group,tag,v,remove);};chip.append(b);
   }row.append(chip);
  }
  const add=document.createElement('button');add.type='button';add.className='pc-tb-tag pc-tb-add-tag';add.innerHTML=icon('plus',12);add.title='Add variation';add.setAttribute('aria-label','Add variation '+tag);add.onclick=e=>{e.stopPropagation();pcShowVariantEdit(add,group,tag);};row.append(add);
 }else{
  for(const v of variants){
   const b=document.createElement('button');b.type='button';b.className='pc-tb-tag';b.textContent=v.name;
   b.classList.toggle('active',tbSelected.some(t=>t.tag===tag&&t.group===group&&(t.variantId||null)===(v?.id||null)));
   b.onclick=e=>{e.stopPropagation();if(tbSelected.some(t=>sameTagChoice(t,group,tag,v?.id))){tbSelected=tbSelected.filter(t=>!sameTagChoice(t,group,tag,v?.id));pcHideMiniPopup();renderToolbarTags();renderToolbarSelected();}else pcShowMiniPopup(b,tag,group,v);};row.append(b);
  }
 }
 document.getElementById('pc-tb-tag-area')?.after(row);
}
function updateToolbarVariant(group,tag,id,name,prompt,remove=false){
 if(!getVisibleTags(group).includes(tag))return false;
 const map=getStore().config.tagVariants[tbMode],key=variantKey(group,tag),rows=getVariants(group,tag),old=rows.find(v=>v.id===id);
 if(id&&!old)return false;
 name=String(name??'').trim();prompt=String(prompt??'').trim();
 if(!remove&&(!name||name.length>40||!prompt||rows.some(v=>v.id!==id&&v.name===name)))return false;
 if(remove&&!old)return false;
 const next=remove?rows.filter(v=>v.id!==id):old?rows.map(v=>v.id===id?{...v,name,prompt}:v):[...rows,{id:uid(),name,prompt}];
 if(next.length)map[key]=next;else delete map[key];
 if(old)tbSelected=tbSelected.flatMap(t=>t.group===group&&t.tag===tag&&t.variantId===id?(remove?[]:[{...t,variantName:name,variantPrompt:prompt}]):[t]);
 saveStore();return true;
}
function pcShowVariantEdit(anchor,group,tag,variant=null,remove=false){
 pcHideMiniPopup();
 const popup=document.createElement('div');popup.id='pc-tb-mini-popup';popup.className='pc-tb-mini-popup pc-tag-editor pc-variant-popup';
 let input,detail;
 if(remove){const msg=document.createElement('span');msg.textContent='삭제: '+variant.name;popup.append(msg);}
 else{
  input=document.createElement('input');input.type='text';input.maxLength=40;input.placeholder='하위 태그 이름';input.value=variant?.name||'';input.setAttribute('aria-label','Variation name');
  detail=document.createElement('textarea');detail.rows=2;detail.placeholder='개별 프롬프트';detail.value=variant?.prompt||'';detail.setAttribute('aria-label','Variation prompt');popup.append(input,detail);
 }
 const actions=document.createElement('div');actions.className='pc-variant-popup-actions';
 const save=document.createElement('button');save.type='button';save.className='pc-tb-mini-role';save.innerHTML=icon('check');save.title=remove?'Delete':'Save';save.setAttribute('aria-label',save.title);
 const cancel=document.createElement('button');cancel.type='button';cancel.className='pc-tb-mini-role';cancel.innerHTML=icon('x');cancel.title='Cancel';cancel.setAttribute('aria-label','Cancel');
 const done=()=>{if(updateToolbarVariant(group,tag,variant?.id,input?.value,detail?.value,remove)){pcHideMiniPopup();renderToolbarTags();renderToolbarSelected();}else if(input){input.setCustomValidity('이름과 프롬프트를 입력하고 이름 중복을 확인하세요.');input.reportValidity();}};
 save.onclick=e=>{e.stopPropagation();done();};cancel.onclick=e=>{e.stopPropagation();pcHideMiniPopup();};if(input){input.oninput=detail.oninput=()=>input.setCustomValidity('');input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();done();}};}
 actions.append(save,cancel);popup.append(actions);placeTagPopup(popup,anchor);if(input)input.focus();
}
function updateToolbarTag(group,oldTag,newTag){
 const c=getStore().config, ns=isNsfw(), custom=ns?c.customTags:c.sfwCustomTags, deleted=ns?c.deletedTags:c.sfwDeletedTags, groups=ns?c.customGroups:c.sfwCustomGroups;
 if(newTag!==null){newTag=newTag.trim();if(!newTag||newTag===oldTag||getVisibleTags(group).includes(newTag)||c.tagVariants[tbMode][variantKey(group,newTag)]?.length)return false;}
 if(oldTag!==null&&!getVisibleTags(group).includes(oldTag))return false;
 const oldOrder=getVisibleTags(group);const cg=groups.find(x=>x.id===group);
 const oldCustom=custom[group]||[], fixed=getFixedTags(group);
 if(oldTag!==null){
   if(fixed.includes(oldTag)){deleted[group]??=[];if(!deleted[group].includes(oldTag))deleted[group].push(oldTag);}
   if(cg)cg.tags=(cg.tags||[]).filter(x=>x!==oldTag);
   custom[group]=oldCustom.filter(x=>x!==oldTag);
   tbSelected=tbSelected.flatMap(x=>x.group===group&&x.tag===oldTag?(newTag?[{...x,tag:newTag}]:[]):[x]);
 }
 if(newTag!==null){custom[group]??=[];const oldIndex=oldCustom.indexOf(oldTag);if(oldIndex>=0)custom[group].splice(oldIndex,0,newTag);else custom[group].push(newTag);}
 if(oldTag!==null){
   if(expandedTag?.group===group&&expandedTag.tag===oldTag)expandedTag=newTag?{group,tag:newTag}:null;
   const map=c.tagVariants[tbMode],key=variantKey(group,oldTag);if(map[key]){if(newTag!==null)map[variantKey(group,newTag)]=map[key];delete map[key];}
   const stillExists=getVisibleGroups().some(g=>getVisibleTags(g.id).includes(oldTag));
   if(!stillExists){const k=ns?'favoriteTags':'sfwFavoriteTags';c[k]=[...new Set(c[k].flatMap(t=>t===oldTag?(newTag?[newTag]:[]):[t]))];}
 }
 c.parentTagOrder??={sfw:{},nsfw:{}};c.parentTagOrder[tbMode]??={};
 c.parentTagOrder[tbMode][group]=oldTag===null?[...oldOrder,newTag]:oldOrder.flatMap(t=>t===oldTag?(newTag?[newTag]:[]):[t]);
 saveStore();return true;
}
function placeTagPopup(popup,el,above=false){
 popup.setAttribute('data-pc-theme',currentTheme());document.body.append(popup);popup.style.position='fixed';bindToolbarGestures(popup);
 const r=el.getBoundingClientRect(),vv=window.visualViewport,x0=vv?.offsetLeft||0,y0=vv?.offsetTop||0,w=vv?.width||window.innerWidth,h=vv?.height||window.innerHeight,m=8;
 const left=Math.max(x0+m,Math.min(r.left,x0+w-popup.offsetWidth-m));
 const top=Math.max(y0+m,Math.min(above||r.bottom+4+popup.offsetHeight>y0+h-m?r.top-popup.offsetHeight-4:r.bottom+4,y0+h-popup.offsetHeight-m));
 Object.assign(popup.style,{left:left+'px',top:top+'px',zIndex:'2147483646'});
}
function pcShowTagEdit(el,group,tag,remove=false){
 pcHideMiniPopup();
 const popup=document.createElement('div');popup.id='pc-tb-mini-popup';popup.className='pc-tb-mini-popup pc-tag-editor';
 let input;
 if(remove){const msg=document.createElement('span');msg.textContent='삭제: '+tag;popup.append(msg);}
 else{input=document.createElement('input');input.type='text';input.value=tag||'';input.setAttribute('aria-label','Tag name');popup.append(input);}
 const save=document.createElement('button');save.type='button';save.className='pc-tb-mini-role';save.innerHTML=icon('check');save.title=remove?'Delete':'Save';
 const cancel=document.createElement('button');cancel.type='button';cancel.className='pc-tb-mini-role';cancel.innerHTML=icon('x');cancel.title='Cancel';
 const done=()=>{if(updateToolbarTag(group,tag,remove?null:input.value)){pcHideMiniPopup();renderToolbarTags();renderToolbarSelected();}else if(input){input.setCustomValidity('Empty or duplicate tag');input.reportValidity();}};
 save.onclick=e=>{e.stopPropagation();done();};cancel.onclick=e=>{e.stopPropagation();pcHideMiniPopup();};if(input){input.oninput=()=>input.setCustomValidity('');input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();done();}};}
 popup.append(save,cancel);placeTagPopup(popup,el);if(input)input.focus();
}
function pcShowMiniPopup(el, tag, group, variant=null) {
  pcHideMiniPopup();
  const popup=document.createElement('div'); popup.id='pc-tb-mini-popup'; popup.className='pc-tb-mini-popup show';popup.style.position='fixed';
  ROLE_OPTIONS.forEach(r=>{
    const btn=document.createElement('button'); btn.type='button';btn.className='pc-tb-mini-role'; btn.innerHTML=roleIcon(r.id); btn.title=r.label; btn.setAttribute('aria-label',r.label);
    btn.onclick=(ev)=>{ ev.stopPropagation(); tbSelected=tbSelected.filter(x=>!sameTagChoice(x,group,tag,variant?.id));tbSelected.push({tag,group,role:r.id,...(variant?{variantId:variant.id,variantName:variant.name,variantPrompt:variant.prompt}:{})}); pcHideMiniPopup(); renderToolbarTags(); renderToolbarSelected(); };
    popup.appendChild(btn);
  });
  placeTagPopup(popup,el);
}

function pcHideMiniPopup() { document.getElementById('pc-tb-mini-popup')?.remove();  }

function renderToolbarSelected(){
 syncToolbarFeedback(); const area=document.getElementById('pc-tb-selected-area'),wrap=document.getElementById('pc-tb-selected-wrap');if(!area||!wrap)return;
 area.classList.toggle('show',!!tbSelected.length);wrap.replaceChildren();
 tbSelected.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.className='pc-tb-sel-chip';b.innerHTML=html(displayTag(s))+'<span class="pc-tb-role">'+roleIcon(s.role)+'</span>'+icon('x',11);b.title='Remove '+s.tag;b.onclick=()=>{tbSelected.splice(i,1);renderToolbarTags();renderToolbarSelected();};wrap.append(b);});
}
let suppressToolbarClickUntil=0,suppressSendUntil=0;
function bindToolbarGestures(el){
 let start=null,moved=false;
 const markMove=(x,y)=>{if(start&&Math.hypot(x-start.x,y-start.y)>8)moved=true;};
 el.addEventListener('touchstart',e=>{e.stopPropagation();const t=e.touches[0];if(t){start={x:t.clientX,y:t.clientY};moved=false;suppressToolbarClickUntil=0;}},{passive:true});
 el.addEventListener('touchmove',e=>{e.stopPropagation();const t=e.touches[0];if(t)markMove(t.clientX,t.clientY);},{passive:true});
 el.addEventListener('touchend',e=>{e.stopPropagation();const t=e.changedTouches[0];if(t)markMove(t.clientX,t.clientY);if(moved){suppressToolbarClickUntil=Date.now()+400;suppressSendUntil=Date.now()+400;if(e.cancelable)e.preventDefault();}start=null;moved=false;},{passive:false});
 el.addEventListener('touchcancel',e=>{e.stopPropagation();if(start){suppressToolbarClickUntil=Date.now()+400;suppressSendUntil=Date.now()+400;}start=null;moved=false;},{passive:true});
 for(const evt of ['pointerdown','pointermove','pointerup','pointercancel'])el.addEventListener(evt,e=>{e.stopPropagation();if(evt==='pointercancel'&&e.pointerType==='touch'){suppressToolbarClickUntil=Date.now()+400;suppressSendUntil=Date.now()+400;}},{passive:true});
 el.addEventListener('click',e=>{if(Date.now()<suppressToolbarClickUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
 // A genuine new tap on the send button must remain usable immediately.
}
function installSendGestureGuard(){
 const isSend=e=>!!e.target.closest?.('#send_but,#send_button,#send_form [type="submit"]');
 document.addEventListener('pointerdown',e=>{if(isSend(e))suppressSendUntil=0;},true);
 document.addEventListener('touchstart',e=>{if(isSend(e))suppressSendUntil=0;},{capture:true,passive:true});
 document.addEventListener('click',e=>{if(Date.now()<suppressSendUntil&&isSend(e)){e.preventDefault();e.stopImmediatePropagation();}},true);
}
function syncToolbarFeedback(){
 const pick=sel=>document.querySelector?.('#'+TOOLBAR_ID+' '+sel);
 const pin=pick('.pc-tb-pin'), style=pick('.pc-tb-style'), apply=pick('.pc-tb-apply');
 function state(el,on,ic,fill=false){
   if(!el)return;const prev=el.getAttribute('aria-pressed')==='true';el.classList.toggle('active',on);el.setAttribute('aria-pressed',String(on));
   if(prev!==on||!el.querySelector('svg')){el.innerHTML=icon(ic,15,fill&&on);el.classList.remove('pc-state-pop');void el.offsetWidth;el.classList.add('pc-state-pop');}
 }
 state(pin,activeDirectives().size>0,'pin',true);
 state(style,activeStyles.size>0,'aperture');
 if(apply){
   const ready=!!document.getElementById('pc-tb-input')?.value.trim()||tbSelected.length>0||persistentReady();
   const status=(applying||nativeBusy)?'busy':applyFeedback|| (ready?'ready':'idle');
   if(apply.dataset.state!==status){apply.dataset.state=status;apply.innerHTML=icon(status==='busy'?'loader':status==='done'?'doublecheck':status==='error'?'x':'check',16);}
   apply.disabled=applying||nativeBusy;apply.setAttribute('aria-busy',String(applying||nativeBusy));
 }
}
function markApplyResult(result){
 applyFeedback=result;if(applyFeedbackTimer)clearTimeout(applyFeedbackTimer);
 applyFeedbackTimer=setTimeout(()=>{applyFeedback='';syncToolbarFeedback();},750);
}
window.pcToggleStylePopup=(event,anchor)=>{
 event?.stopPropagation();const existing=document.getElementById('pc-tb-mini-popup');
 if(existing?.classList.contains('pc-style-popup')){pcHideMiniPopup();return;}
 pcHideMiniPopup();const popup=document.createElement('div');popup.id='pc-tb-mini-popup';popup.className='pc-tb-mini-popup pc-style-popup';
 for(const [i,m] of DEFAULT_STYLES.entries()){
  if(i===4){const line=document.createElement('span');line.className='pc-style-line';popup.append(line);}
  const b=document.createElement('button');b.type='button';b.className='pc-style-option '+m.id;b.innerHTML=icon(m.icon,15)+'<small>'+html(m.name)+'</small>';b.title=m.name;b.setAttribute('aria-pressed',String(activeStyles.has(m.id)));b.onclick=e=>{e.stopPropagation();toggleStyle(m.id);for(const [j,x] of popup.querySelectorAll('button').entries())x.setAttribute('aria-pressed',String(activeStyles.has(DEFAULT_STYLES[j].id)));};popup.append(b);
 }placeTagPopup(popup,anchor,true);
};
function renderToolbar(){
 const prev=document.getElementById('pc-tb-input')?.value||'';
 removeToolbar(); if(!getStore().config.toolbarEnabled)return;
 const div=document.createElement('div');div.innerHTML=buildToolbarHTML();const el=div.firstElementChild;
 const form=document.getElementById('send_form');if(form)form.before(el);else document.body.append(el);
 el.querySelector('#pc-tb-input').value=prev;el.querySelector('#pc-tb-input').addEventListener('input',syncToolbarFeedback);
 bindToolbarGestures(el);
 el.querySelectorAll('[data-gid]').forEach(b=>b.onclick=()=>pcSwitchTab(b.dataset.gid));
 el.querySelectorAll('[data-mid]').forEach(b=>b.onclick=()=>{const id=b.dataset.mid;activeModes.has(id)?activeModes.delete(id):activeModes.add(id);b.classList.toggle('active',activeModes.has(id));b.setAttribute('aria-pressed',String(activeModes.has(id)));refreshPrompt();});
 renderToolbarTags();renderToolbarSelected();syncToolbarFeedback();document.addEventListener('click',pcDocClick);
}
function pcDocClick(e){const p=document.getElementById('pc-tb-mini-popup');if(!p||p.contains(e.target))return;if(p.classList.contains('pc-style-popup')){if(!e.target.closest('.pc-tb-style'))pcHideMiniPopup();}else if(!e.target.closest('.pc-tb-tag'))pcHideMiniPopup();}
function removeToolbar(){pcHideMiniPopup();document.getElementById(TOOLBAR_ID)?.remove();document.removeEventListener('click',pcDocClick);}
window.pcTbCollapse=()=>{tbCollapsed=!tbCollapsed;renderToolbar();};
window.pcSwitchTab=(id)=>{tbActiveGroup=id;expandedTag=null;pcHideMiniPopup();document.querySelectorAll('.pc-tb-tab').forEach(t=>t.classList.toggle('active',t.dataset.gid===id));renderToolbarTags();};
window.pcToggleDirective=()=>{const inp=document.getElementById('pc-tb-input'),t=inp?.value.trim();if(t){inp.value='';directiveChange('pin',t);}else openMainHub('directives');};
window.pcTbReset=()=>{tbSelected=[];expandedTag=null;pcHideMiniPopup();const i=document.getElementById('pc-tb-input');if(i)i.value='';renderToolbarTags();renderToolbarSelected();};
function buildRoleInstruction(tag, role) {
  const cname=getCurrentCharName(), uname=getCurrentUserName();
  switch(role) {
    case 'c2u': return `${cname} performs "${tag}" on/toward ${uname}`;
    case 'u2c': return `${uname} performs "${tag}" on/toward ${cname}`;
    case 'c':   return `${cname} independently does "${tag}"`;
    case 'u':   return `${uname} independently does "${tag}"`;
    case 'both': return `${cname} and ${uname}: ${tag}`;
    default: return tag;
  }
}

let pendingGeneration=null,nativeBusy=false;
function snapshotAction(){
 const text=document.getElementById('pc-tb-input')?.value.trim()||'',tags=tbSelected.map(x=>({...x}));
 return {tags,inputText:text,key:getRecentCharacterKey(),mode:tbMode};
}
function prepareAction(snap){
 const parts=snap.tags.map(s=>buildRoleInstruction(s.tag,s.role)+(s.variantPrompt?' — '+s.variantPrompt:''));
 if(snap.inputText)parts.push(snap.inputText);
 ctx().setExtensionPrompt(MODULE_NAME+'_action',parts.length?'Apply the following instructions in your next response, staying in character:\n'+parts.join('\n'):'',1,0);
}
function clearAction(){try{ctx().setExtensionPrompt(MODULE_NAME+'_action','',1,0);}catch{}}
function finishAction(success){
 const snap=pendingGeneration;pendingGeneration=null;clearAction();
 if(snap&&success){
  if(snap.tags.length||snap.inputText){pushRecentCombo({tags:snap.tags,inputText:snap.inputText},snap.key,snap.mode);saveStore();}
  if(snap.key===getRecentCharacterKey()&&snap.mode===tbMode){
   const now=snapshotAction();if(JSON.stringify(now.tags)===JSON.stringify(snap.tags)&&now.inputText===snap.inputText)window.pcTbReset();
  }
 }
 applying=false;if(snap)markApplyResult(success?'done':'error');syncToolbarFeedback();
}
window.pcActionIntercept=async function(chat,contextSize,abort,type){
 if(!getStore().config.toolbarEnabled||!['normal',undefined].includes(type)){if(!pendingGeneration)clearAction();return;}
 refreshPrompt();
 if(!pendingGeneration){const snap=snapshotAction();if(!snap.tags.length&&!snap.inputText)return;pendingGeneration=snap;applying=true;applyFeedback='';syncToolbarFeedback();}
 prepareAction(pendingGeneration);
};
window.pcTbApply=async()=>{
 if(applying||pendingGeneration||nativeBusy)return;
 const snap=snapshotAction();
 if(!snap.tags.length&&!snap.inputText&&!persistentReady())return;
 applying=true;pendingGeneration=snap;applyFeedback='';if(applyFeedbackTimer)clearTimeout(applyFeedbackTimer);syncToolbarFeedback();
 try{
   refreshPrompt();prepareAction(snap);
   await ctx().generate('normal',{});
   // A completion event handles success; if no event arrived, preserve draft on failure.
   if(pendingGeneration===snap){nativeBusy=false;finishAction(false);}
 }catch(e){nativeBusy=false;console.error('[PC] apply',e);if(pendingGeneration===snap)finishAction(false);syncToolbarFeedback();}
};
window.pcTbClose=()=>window.__PC_TOOLBAR_TOGGLE__(false);
window.__PC_TOOLBAR_TOGGLE__=enabled=>{getStore().config.toolbarEnabled=enabled;if(!enabled){if(pendingGeneration)finishAction(false);tbMode='sfw';activeModes.clear();activeStyles.clear();tbSelected=[];expandedTag=null;tbEditMode=false;removeToolbar();}else renderToolbar();saveStore();refreshPrompt();};
function addWandMenuItem(){
 const menu=document.getElementById('extensionsMenu');if(!menu||menu.querySelector('#pc-wand-btn'))return;
 const item=document.createElement('div');item.id='pc-wand-btn';item.className='list-group-item flex-container flexGap5';item.setAttribute('role','button');item.tabIndex=0;
 item.innerHTML='<span>'+icon('peach')+'</span><span>Peaches &amp; Cream Core</span>';
 let last=0;
 const launch=e=>{e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const now=Date.now();if(now-last<450)return;last=now;menu.style.display='none';setTimeout(()=>openMainHub('home'),60);};
 item.addEventListener('click',launch,true);
 item.addEventListener('touchend',launch,{passive:false,capture:true});
 item.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')launch(e);});
 menu.append(item);
}
// ═══════════════════════════════════════════
// POPUP / BRIDGE
// ═══════════════════════════════════════════
const POPUP_ID='pc-popup-overlay';

let hubResizeHandler=null;
function openMainHub(screen='home'){
 const existing=document.getElementById(POPUP_ID);if(existing){try{existing.querySelector('iframe')?.contentWindow?.__PC_NAVIGATE__?.(screen);}catch{}return;}
 pcHideMiniPopup();
 let wantedHeight=120;
 const bridgeData={
  __PC_STORE__:getCharStore(),__PC_GLOBAL_STORE__:getStore(),__PC_PERSONA__:getPersonaStore(),
  __PC_CLOSE__:closeMainHub,__PC_CHAR__:getCurrentCharName(),__PC_USER__:getCurrentUserName(),
  __PC_SAVE__:saveStore,__PC_REFRESH_PROMPT__:refreshPrompt,
  __PC_TOOLBAR_TOGGLE__:window.__PC_TOOLBAR_TOGGLE__,__PC_ICON__:icon,__PC_UID__:uid,
  __PC_DIRECTIVE_STATE__:directiveState,__PC_DIRECTIVE_CHANGE__:directiveChange,__PC_THEME__:setTheme,
  __PC_STYLE_DEFAULTS__:DEFAULT_STYLES,__PC_TAG_SELECTION_SYNC__:updateTagSelection,__PC_SCREEN__:screen,__PC_RESIZE__:(height)=>{if(Number.isFinite(height)&&height>0){wantedHeight=height;resize();}},
 };
 const supportsDialog=typeof HTMLDialogElement!=='undefined'&&typeof HTMLDialogElement.prototype.showModal==='function';
 const overlay=document.createElement(supportsDialog?'dialog':'div');overlay.id=POPUP_ID;
 overlay.setAttribute('aria-label','Peaches & Cream');overlay.setAttribute('data-pc-theme',currentTheme());
 const wrap=document.createElement('div');wrap.id='pc-popup-wrap';
 const iframe=document.createElement('iframe');iframe.id='pc-iframe';iframe.title='Peaches & Cream';
 const resize=()=>{const vv=window.visualViewport,vh=vv?.height||window.innerHeight;wrap.style.height=Math.max(72,Math.min(Math.ceil(wantedHeight),Math.max(72,vh-24)))+'px';
  if(vv){overlay.style.setProperty('top',vv.offsetTop+'px','important');overlay.style.setProperty('left',vv.offsetLeft+'px','important');overlay.style.setProperty('height',vh+'px','important');overlay.style.setProperty('width',vv.width+'px','important');}
 };
 Object.assign(window,bridgeData);
 overlay.addEventListener('click',e=>{if(e.target===overlay)closeMainHub();});
 overlay.addEventListener('cancel',e=>{e.preventDefault();closeMainHub();});
 wrap.append(iframe);overlay.append(wrap);document.body.append(overlay);
 window.__PC_IFRAME__=iframe;resize();
 if(supportsDialog){try{overlay.showModal();}catch(e){overlay.setAttribute('open','');}}
 hubResizeHandler=resize;window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);window.visualViewport?.addEventListener('scroll',resize);
 iframe.src=new URL('main.html',ASSET_BASE).href;
}
function closeMainHub(){
 if(hubResizeHandler){window.removeEventListener('resize',hubResizeHandler);window.visualViewport?.removeEventListener('resize',hubResizeHandler);window.visualViewport?.removeEventListener('scroll',hubResizeHandler);hubResizeHandler=null;}
 document.getElementById(POPUP_ID)?.remove();window.__PC_IFRAME__=null;refreshPrompt();if(getStore().config.toolbarEnabled)renderToolbar();
}
// ═══════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════
function registerQuickCommands(){
 const {SlashCommandParser,SlashCommand,SlashCommandArgument,ARGUMENT_TYPE}=ctx();
 if(!SlashCommandParser?.addCommandObject||!SlashCommand?.fromProps)return;
 const add=(name,help,callback,argument=false)=>{
   const props={name,helpString:help,callback};
   if(argument&&SlashCommandArgument?.fromProps&&ARGUMENT_TYPE)props.unnamedArgumentList=[SlashCommandArgument.fromProps({description:'on, off or toggle',typeList:[ARGUMENT_TYPE.STRING],isRequired:false,defaultValue:'toggle'})];
   SlashCommandParser.addCommandObject(SlashCommand.fromProps(props));
 };
 try{
   add('pc-home','Open Peaches & Cream.',()=>{openMainHub('home');return '';});
   add('pc-toolbar','Show, hide or toggle the toolbar.',(_args,value)=>{const v=String(value||'toggle').trim().toLowerCase();if(!['on','off','toggle'].includes(v))return '';window.__PC_TOOLBAR_TOGGLE__(v==='toggle'?!getStore().config.toolbarEnabled:v==='on');return '';},true);
   add('pc-directives','Open directive manager.',()=>{openMainHub('directives');return '';});
   add('pc-reset','Reset toolbar input and selected tags.',()=>{window.pcTbReset();return '';});
 }catch(e){console.warn('[PC] slash registration',e);}
}
(function init(){
 const store=getStore();store.config.toolbarEnabled=false;addWandMenuItem();installSendGestureGuard();registerQuickCommands();
 const {eventSource,event_types}=ctx();
 for(const event of ['APP_READY','APP_INITIALIZED'])if(event_types[event])eventSource.on(event_types[event],addWandMenuItem);
 const ensureWand=e=>{if(e.target.closest?.('#extensionsMenuButton,#extensionsMenu,#extensions_menu_button')){addWandMenuItem();setTimeout(addWandMenuItem,100);}};
 document.addEventListener('pointerdown',ensureWand,true);document.addEventListener('click',ensureWand,true);
 eventSource.on(event_types.MESSAGE_RECEIVED,(id)=>{const msg=ctx().chat?.[id];if(pendingGeneration&&!msg?.is_user&&!msg?.is_system)finishAction(true);refreshPrompt();});
 if(event_types.GENERATION_STARTED)eventSource.on(event_types.GENERATION_STARTED,(type,_options,dryRun)=>{if(!dryRun&&(type==='normal'||type===undefined)){nativeBusy=true;syncToolbarFeedback();}});
 if(event_types.GENERATION_STOPPED)eventSource.on(event_types.GENERATION_STOPPED,()=>{nativeBusy=false;if(pendingGeneration)finishAction(false);syncToolbarFeedback();});
 if(event_types.GENERATION_ENDED)eventSource.on(event_types.GENERATION_ENDED,()=>{nativeBusy=false;syncToolbarFeedback();const snap=pendingGeneration;if(snap)setTimeout(()=>{if(pendingGeneration===snap)finishAction(false);},0);});
 eventSource.on(event_types.CHAT_CHANGED,()=>{nativeBusy=false;if(pendingGeneration)finishAction(false);tbSelected=[];expandedTag=null;tbEditMode=false;tbMode='sfw';activeModes.clear();activeStyles.clear();const inp=document.getElementById('pc-tb-input');if(inp)inp.value='';if(window.__PC_IFRAME__)closeMainHub();refreshPrompt();renderToolbar();});
 for(const key of ['PERSONA_CHANGED','CHARACTER_SELECTED'])if(event_types[key])eventSource.on(event_types[key],refreshPrompt);
 clearAction();refreshPrompt();renderToolbar();saveStore();
 console.log('[PC] v4.0.11 loaded');
})();