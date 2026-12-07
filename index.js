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
const LEGACY_EMOTIONS = [
 ['jealousy','질투','Let subtle jealousy color the character’s attention, pauses and word choice; do not make them act possessive out of character.'],
 ['tenderness','애틋함','Let quiet tenderness show in small considerate gestures and restrained warmth.'],
 ['flutter','설렘','Suggest anticipation through hesitation, heightened attention and small changes in expression.'],
 ['longing','그리움','Let an understated sense of absence or longing emerge naturally through memory and attentiveness.'],
 ['anxiety','불안','Show slight unease through cautious observations, uncertainty and pauses.'],
 ['hurt','서운함','Convey quiet disappointment through distance, restraint or an indirect remark rather than a forced confrontation.'],
 ['regret','후회','Let regret subtly influence reflections, hesitations and attempts to make things right.'],
 ['guarded','경계심','Let guardedness influence attention, boundaries and measured responses without forcing distrust.'],
 ['flustered','당혹감','Use small slips, awkward pauses or tentative replies to convey being flustered.'],
 ['curiosity','호기심','Let curiosity emerge through observant details and natural questions.'],
 ['tension','긴장','Convey restrained tension through posture, rhythm and selective attention.'],
 ['relief','안도감','Let relief show in a softening of tone, gentler movements or a quiet release of tension.']
].map(([id,name,prompt])=>({id,name,prompt}));
const LEGACY_PSST_PROMPT = `Append a brief, non-canonical, fourth-wall-breaking aside addressed to the real player, known as "챗시", not {{user}}.
Keep {{char}}'s distinctive personality, vocabulary, temperament, humor, manners, and flaws. Never default to a generic friendly assistant voice.
React to what actually happened in the scene and the player's choices. Vary the purpose and rhythm: teasing, playful banter or character-appropriate light flirting, sarcasm, swearing in character, childish retorts, complaints, self-praise, embarrassment, empathy, genuine sadness, surprise, criticism of a plot choice, an unexpected observation, or an occasional suggestion for the next direction. Do not force humor or affection. Do not rotate through a rigid list or use identical openings.
Use natural Korean; call the player "챗시" or "챗시야" when appropriate, not mechanically every time. Keep it to 1–2 natural sentences. Do not treat the aside as part of the fictional world. Do not reference instructions or the format.
`;
const DEFAULT_EMOTIONS = [
 ['jealousy','질투','{{char}} genuinely feels jealous. Let that jealousy visibly affect {{char}}’s attention, dialogue, decisions or reactions to perceived rivalry; choose a noticeable expression consistent with their personality and the scene.'],
 ['tenderness','애틋함','{{char}} feels genuine tenderness and affection. Express it through visibly warmer dialogue, thoughtful attention or meaningful caring actions that fit the relationship.'],
 ['flutter','설렘','{{char}} feels excited anticipation and nervous delight. Show it through clearly changed focus, expression, speech or eager behavior.'],
 ['longing','그리움','{{char}} feels longing or misses someone or something. Let it influence their thoughts, choices, dialogue and emotional reactions in a recognizable way.'],
 ['anxiety','불안','{{char}} feels anxious. Make their unease apparent through their thoughts, active concerns, hesitant or unusually vigilant behavior and dialogue.'],
 ['hurt','서운함','{{char}} genuinely feels hurt or disappointed. Let their changed tone, distance, expression or direct reaction reveal the hurt; do not require confrontation.'],
 ['regret','후회','{{char}} feels regret. Let them reconsider their conduct, show remorse or hesitation, or visibly attempt to make amends when appropriate.'],
 ['guarded','경계심','{{char}} feels guarded. Show their caution clearly through questions, measured answers, boundaries or deliberate observation.'],
 ['flustered','당혹감','{{char}} feels flustered or taken aback. Make the disruption to their usual composure noticeable through awkwardness, interrupted speech, expression or an uncharacteristic reaction.'],
 ['curiosity','호기심','{{char}} feels genuinely curious. Let it drive their attention, questions, active exploration or desire to understand something.'],
 ['tension','긴장','{{char}} feels tense. Show a clear change in their posture, speech, thoughts or readiness to react, in a way that matches the current stakes.'],
 ['relief','안도감','{{char}} feels genuine relief. Make the release of tension apparent through their words, expression, movement or changed choices.']
].map(([id,name,prompt])=>({id,name,prompt}));
const DEFAULT_PSST_PROMPT = `After the narrative, {{char}} briefly breaks the fourth wall to speak directly to the real player ("챗시"), not the fictional {{user}}.
Make the aside sound unmistakably like {{char}}: their personality, vocabulary, humor, manners, flaws and current emotional state. A sarcastic or foul-mouthed character may banter, swear or give a childish retort; a gentle one may respond sincerely. Do not force politeness, affection, humor or agreement.
Treat 챗시 as the audience and co-author. Address the player's taste, narrative choices, expectations, or the absurdity of the situation; surprise them with a fresh observation, a challenge, mock praise, self-praise, dry wit, sympathy, a sudden emotional reaction or an occasional suggestion.
Do not merely recount, report or complain about {{user}}'s fictional behavior. If referencing the scene, turn it into a direct, original comment to 챗시. Avoid recycled openings and catchphrases.
Use natural Korean, and say "챗시" or "챗시야" only when it fits. Prefer one punchy sentence, at most two short sentences. No exposition or plot summary. This is non-canonical and must not alter the story.
`;
const PSST_ANGLES = [
 'Directly tease 챗시 about their storytelling taste or predictable choices, without recapping the fictional user.',
 'Offer playful banter or a cheeky challenge to 챗시 in {{char}}’s own voice.',
 'Deliver a sharp, ironic observation about the scene or narrative convention, directed at 챗시.',
 'Be sincerely moved, relieved, surprised or saddened by the story; share that feeling with 챗시.',
 'Make a childish retort, mock complaint or irreverent joke about the player’s direction, if it fits {{char}}.',
 'Make a confident boast or a self-deprecating joke about {{char}}’s own performance.',
 'Suggest an unexpected next direction or pose a playful question to 챗시, without changing the actual scene.',
 'Address 챗시 with an unexpected observation about the broader story, recurring pattern or absurd little detail.',
 'Give a candid reaction or dry criticism of 챗시’s narrative decision, not a complaint log about {{user}}.',
 'Offer a brief, funny or sincere aside about the player’s expectations versus what actually happened.'
];
const PSST_FORMAT = 'Append exactly one separate final line in the format [psst]...[/psst]. Do not put this aside into the narrative. Do not add another aside if one is already present.';
const defaultGlobalConfig = {
  toolbarEnabled:false, theme:"porcelain", customModes:[], emotions:DEFAULT_EMOTIONS, psstPrompt:DEFAULT_PSST_PROMPT,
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
  // Update only unchanged v4.0.6 defaults; keep customized names, prompts, ordering and deletions.
  if(s.config.promptRevision!==2){
    for(const e of s.config.emotions||[]){
      const old=LEGACY_EMOTIONS.find(x=>x.id===e.id), next=DEFAULT_EMOTIONS.find(x=>x.id===e.id);
      if(old&&next&&String(e.prompt).trim()===old.prompt.trim())e.prompt=next.prompt;
    }
    if(String(s.config.psstPrompt).trim()===LEGACY_PSST_PROMPT.trim())s.config.psstPrompt=DEFAULT_PSST_PROMPT;
    s.config.promptRevision=2;
  }
  s.recentByCharacter ||= {};

  s.version=DATA_VERSION;
  for(const k of ['maxTokens','condomState','soundMode','sceneMode','favoriteTabEnabled','sfwFavoriteTabEnabled']) delete s.config[k];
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
const activeEmotions=new Set();
let psstEnabled=false, applyFeedback='', applyFeedbackTimer=null;
function getActiveEmotionPrompts(){
 return getStore().config.emotions.filter(e=>activeEmotions.has(e.id)).map(e=>String(e.prompt??'').trim()).filter(Boolean);
}
let psstAngleBag=[],lastPsstAngle=-1;
function nextPsstAngle(){
 if(!psstAngleBag.length){
   psstAngleBag=PSST_ANGLES.map((_,i)=>i);
   for(let i=psstAngleBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[psstAngleBag[i],psstAngleBag[j]]=[psstAngleBag[j],psstAngleBag[i]];}
   if(psstAngleBag[0]===lastPsstAngle&&psstAngleBag.length>1)[psstAngleBag[0],psstAngleBag[1]]=[psstAngleBag[1],psstAngleBag[0]];
 }
 lastPsstAngle=psstAngleBag.shift();return lastPsstAngle;
}
function psstPromptFor(type='normal'){
 if(!getStore().config.toolbarEnabled||!psstEnabled||['quiet','impersonate','continue'].includes(type))return '';
 const angle=lastPsstAngle>=0?'\nSuggested angle for this turn (adapt to the scene and character; do not announce this choice): '+PSST_ANGLES[lastPsstAngle]:'';
 return String(getStore().config.psstPrompt||DEFAULT_PSST_PROMPT).trim()+'\nDirectly address the real player 챗시. Do not merely summarize or complain about the fictional {{user}}. Keep the aside short, specific, and different in purpose from the last turn.'+angle+'\n'+PSST_FORMAT;
}
function emotionChange(action,id,name,prompt){
 const list=getStore().config.emotions;
 if(action==='toggle'){if(!list.some(e=>e.id===id))return false;activeEmotions.has(id)?activeEmotions.delete(id):activeEmotions.add(id);}
 else if(action==='clear')activeEmotions.clear();
 else if(action==='delete'){const i=list.findIndex(e=>e.id===id);if(i<0)return false;list.splice(i,1);activeEmotions.delete(id);}
 else if(action==='move'){const from=list.findIndex(e=>e.id===id),to=Number(name);if(from<0||!Number.isInteger(to)||to<0||to>=list.length)return false;list.splice(to,0,list.splice(from,1)[0]);}
 else if(action==='save'){
   name=String(name??'').trim().slice(0,40);prompt=String(prompt??'').trim();if(!name||!prompt||list.some(e=>e.id!==id&&e.name===name))return false;
   const e=list.find(e=>e.id===id);if(e){e.name=name;e.prompt=prompt;}else list.push({id:uid(),name,prompt});
 }else return false;
 if(!['toggle','clear'].includes(action))saveStore();
 refreshPrompt();return true;
}
function setPsst(on){psstEnabled=!!on;refreshPrompt();return psstEnabled;}
function persistentReady(){
 return getStore().config.toolbarEnabled&&(activeDirectives().size>0||getActiveModePrompts().length>0||getActiveEmotionPrompts().length>0||psstEnabled);
}

function getActiveModePrompts(){
 return getStore().config.customModes.filter(m=>activeModes.has(m.id)&&(m.scope==='both'||m.scope===tbMode)).map(m=>String(m.prompt??'').trim()).filter(Boolean);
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
 for(const b of document.querySelectorAll?.('.pc-psst-bubble')||[])b.setAttribute('data-pc-theme',theme);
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
    const emotions=enabled?getActiveEmotionPrompts():[];
    setExtensionPrompt(MODULE_NAME+'_emotion',emotions.length?'[Emotion Layer]\nThese selected emotions belong specifically to {{char}}, not {{user}}, the narrator, or the general atmosphere. {{char}} genuinely experiences them now. Make at least one clear, recognizable expression of the selected emotional state in this response through {{char}}’s thoughts, speech, reactions, expressions, choices or behavior. If several emotions are selected, integrate them coherently. Keep {{char}}’s established personality and the current scene; do not reduce the emotions to imperceptible hints or force unrelated actions.\n'+emotions.join('\n'):'',1,0);
    setExtensionPrompt(MODULE_NAME+'_psst',psstPromptFor(),1,0);
    syncToolbarFeedback();
    // Clear prompt keys retired from earlier releases.
    for(const key of ['_sound','_scene']) setExtensionPrompt(MODULE_NAME+key,'',1,0);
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
let tbMode='sfw', tbCollapsed=false, tbActiveGroup='daily', tbSelected=[], applying=false, tbEditMode=false;
const ICONS={
 peach:'<path d="M12 7C6 2 1.5 9 4 15.5C5.5 20 10 22 12 19.5C14 22 18.5 20 20 15.5C22.5 9 18 2 12 7ZM12 7C9 10 9 15 12 19.5M12 7C11 4 12 2 13 1.5M12 5C14 1 18 1 19 2C18 5 15 6 12 5Z"/>',
 waves:'<path d="M2 6c2 0 2-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2M2 12c2 0 2-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2M2 18c2 0 2-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2"/>',
 psst:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-5.5a8.5 8.5 0 1 1 16.1-4Z"/><circle cx="8" cy="11.5" r=".65"/><circle cx="12" cy="11.5" r=".65"/><circle cx="16" cy="11.5" r=".65"/>',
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
  return [...base, ...custom];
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
 return '<div id="'+TOOLBAR_ID+'" data-pc-theme="'+currentTheme()+'"><div class="pc-tb-wrap"><div class="pc-tb-topbar">'+btn(isNsfw()?'peach':'cloud','pcToggleMode()','Switch mode')+'<span class="pc-tb-line"></span>'+modes.map(m=>'<button type="button" class="pc-tb-icon-btn pc-tb-mode '+(activeModes.has(m.id)?'active':'')+'" data-mid="'+html(m.id)+'" title="'+html(m.name)+'" aria-label="'+html(m.name)+'" aria-pressed="'+activeModes.has(m.id)+'">'+icon(m.icon)+'<i></i></button>').join('')+'<span class="pc-tb-spacer"></span>'+btn('waves','pcToggleEmotionPopup(event,this)','Emotion Layer','pc-tb-emotion')+btn('psst','pcTogglePsst()','Psst!','pc-tb-psst')+btn('edit','pcToggleEdit()','Edit tags',tbEditMode?'active':'')+btn(tbCollapsed?'up':'down','pcTbCollapse()','Collapse')+btn('x','pcTbClose()','Close')+'</div><div id="pc-tb-collapsible" class="pc-tb-collapsible'+(tbCollapsed?' hidden':'')+'"><div class="pc-tb-tabs" id="pc-tb-tabs">'+tabs+'</div><div class="pc-tb-tag-area" id="pc-tb-tag-area"></div><div class="pc-tb-selected-area" id="pc-tb-selected-area"><div class="pc-tb-selected-wrap" id="pc-tb-selected-wrap"></div></div></div><div class="pc-tb-footer"><input id="pc-tb-input" class="pc-tb-input" aria-label="Additional instruction" autocomplete="off">'+btn('pin','pcToggleDirective()','Directives','pc-tb-pin')+btn('reset','pcTbReset()','Reset')+btn('check','pcTbApply()','Apply','pc-tb-apply')+'</div></div></div>';
}
window.pcToggleMode=()=>{tbMode=isNsfw()?'sfw':'nsfw';tbSelected=[];tbEditMode=false;tbActiveGroup=getVisibleGroups()[0]?.id||'__recent__';refreshPrompt();renderToolbar();};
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
      chip.className='pc-tb-combo-chip'; chip.innerHTML=html(t.tag)+' '+roleIcon(t.role);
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
      combo.tags.forEach(t=>{ const chip=document.createElement('span'); chip.className='pc-tb-combo-chip'; chip.innerHTML=html(t.tag)+' '+roleIcon(t.role); tagsWrap.appendChild(chip); });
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
      const lb=document.createElement('span'); lb.textContent=tag;
      const xBtn=document.createElement('span'); xBtn.className='pc-tb-tag-x'; xBtn.textContent='×';
      xBtn.onclick=(e)=>{ e.stopPropagation(); if(isNsfw()) store.config.favoriteTags.splice(i,1); else store.config.sfwFavoriteTags.splice(i,1); saveStore(); renderFavPane(); };
      el.appendChild(lb); el.appendChild(xBtn);
      el.onclick=(e)=>{ e.stopPropagation();if(tbSelected.some(x=>x.tag===tag&&x.group==='__fav__')){tbSelected=tbSelected.filter(x=>x.tag!==tag||x.group!=='__fav__');renderFavPane();renderToolbarSelected();}else pcShowMiniPopup(el,tag,'__fav__'); };
      wrap.appendChild(el);
    });
    area.appendChild(wrap);
  }

  if (!savedCombos.length && !favTags.length) {
    const empty=document.createElement('div'); empty.className='pc-tb-empty'; empty.textContent='즐겨찾기가 없어요'; area.appendChild(empty);
  }
}

function renderToolbarTags() {
 const area=document.getElementById('pc-tb-tag-area');if(!area)return;
 if(tbActiveGroup==='__recent__'){area.style.display='block';renderComboPane('__recent__');return;}
 if(tbActiveGroup==='__fav__'){renderFavPane();return;}
 area.style.display='flex';area.replaceChildren();
 const group=tbActiveGroup,tags=getVisibleTags(group);
 for(const tag of tags){
   const selected=tbSelected.some(x=>x.tag===tag&&x.group===group);
   const el=document.createElement(tbEditMode?'div':'button');if(!tbEditMode)el.type='button';
   el.className='pc-tb-tag'+(selected?' active':'')+(tbEditMode?' editing':'');
   const label=document.createElement('span');label.textContent=tag;el.append(label);
   if(tbEditMode){
     for(const [name,fn,title] of [['edit',()=>pcShowTagEdit(el,group,tag),'Edit tag'],['x',()=>pcShowTagEdit(el,group,tag,true),'Delete tag']]){
       const b=document.createElement('button');b.type='button';b.className='pc-tb-edit-action';b.innerHTML=icon(name,12);b.title=title;b.setAttribute('aria-label',title+' '+tag);b.onclick=e=>{e.stopPropagation();fn();};el.append(b);
     }
   }else el.onclick=e=>{e.stopPropagation();if(selected){tbSelected=tbSelected.filter(x=>x.tag!==tag||x.group!==group);pcHideMiniPopup();renderToolbarTags();renderToolbarSelected();}else pcShowMiniPopup(el,tag,group);};
   area.append(el);
 }
 if(tbEditMode&&getVisibleGroups().some(g=>g.id===group)){
   const b=document.createElement('button');b.type='button';b.className='pc-tb-tag pc-tb-add-tag';b.innerHTML=icon('plus',12);b.title='Add tag';b.setAttribute('aria-label','Add tag');b.onclick=e=>{e.stopPropagation();pcShowTagEdit(b,group,null);};area.append(b);
 }else if(!tags.length){const empty=document.createElement('div');empty.className='pc-tb-empty';empty.textContent='No tags';area.append(empty);}
}
function updateToolbarTag(group,oldTag,newTag){
 const c=getStore().config, ns=isNsfw(), custom=ns?c.customTags:c.sfwCustomTags, deleted=ns?c.deletedTags:c.sfwDeletedTags, groups=ns?c.customGroups:c.sfwCustomGroups;
 if(newTag!==null){newTag=newTag.trim();if(!newTag||newTag===oldTag||getVisibleTags(group).includes(newTag))return false;}
 if(oldTag!==null&&!getVisibleTags(group).includes(oldTag))return false;
 const cg=groups.find(x=>x.id===group);
 const oldCustom=custom[group]||[], fixed=getFixedTags(group);
 if(oldTag!==null){
   if(fixed.includes(oldTag)){deleted[group]??=[];if(!deleted[group].includes(oldTag))deleted[group].push(oldTag);}
   if(cg)cg.tags=(cg.tags||[]).filter(x=>x!==oldTag);
   custom[group]=oldCustom.filter(x=>x!==oldTag);
   tbSelected=tbSelected.flatMap(x=>x.group===group&&x.tag===oldTag?(newTag?[{...x,tag:newTag}]:[]):[x]);
 }
 if(newTag!==null){custom[group]??=[];const oldIndex=oldCustom.indexOf(oldTag);if(oldIndex>=0)custom[group].splice(oldIndex,0,newTag);else custom[group].push(newTag);}
 if(oldTag!==null){
   const stillExists=getVisibleGroups().some(g=>getVisibleTags(g.id).includes(oldTag));
   if(!stillExists){const k=ns?'favoriteTags':'sfwFavoriteTags';c[k]=[...new Set(c[k].flatMap(t=>t===oldTag?(newTag?[newTag]:[]):[t]))];}
 }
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
function pcShowMiniPopup(el, tag, group) {
  pcHideMiniPopup();
  const popup=document.createElement('div'); popup.id='pc-tb-mini-popup'; popup.className='pc-tb-mini-popup show';popup.style.position='fixed';
  ROLE_OPTIONS.forEach(r=>{
    const btn=document.createElement('button'); btn.className='pc-tb-mini-role'; btn.innerHTML=roleIcon(r.id); btn.title=r.label; btn.setAttribute('aria-label',r.label);
    btn.onclick=(ev)=>{ ev.stopPropagation(); tbSelected=tbSelected.filter(x=>x.tag!==tag||x.group!==group);tbSelected.push({tag,group,role:r.id}); pcHideMiniPopup(); renderToolbarTags(); renderToolbarSelected(); };
    popup.appendChild(btn);
  });
  placeTagPopup(popup,el);
}

function pcHideMiniPopup() { document.getElementById('pc-tb-mini-popup')?.remove();  }

function renderToolbarSelected(){
 syncToolbarFeedback(); const area=document.getElementById('pc-tb-selected-area'),wrap=document.getElementById('pc-tb-selected-wrap');if(!area||!wrap)return;
 area.classList.toggle('show',!!tbSelected.length);wrap.replaceChildren();
 tbSelected.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.className='pc-tb-sel-chip';b.innerHTML=html(s.tag)+'<span class="pc-tb-role">'+roleIcon(s.role)+'</span>'+icon('x',11);b.title='Remove '+s.tag;b.onclick=()=>{tbSelected.splice(i,1);renderToolbarTags();renderToolbarSelected();};wrap.append(b);});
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
 const pin=pick('.pc-tb-pin'), wave=pick('.pc-tb-emotion'), psst=pick('.pc-tb-psst'), apply=pick('.pc-tb-apply');
 function state(el,on,ic,fill=false){
   if(!el)return;const prev=el.getAttribute('aria-pressed')==='true';el.classList.toggle('active',on);el.setAttribute('aria-pressed',String(on));
   if(prev!==on||!el.querySelector('svg')){el.innerHTML=icon(ic,15,fill&&on);el.classList.remove('pc-state-pop');void el.offsetWidth;el.classList.add('pc-state-pop');}
 }
 state(pin,activeDirectives().size>0,'pin',true);
 state(wave,getActiveEmotionPrompts().length>0,'waves');
 state(psst,psstEnabled,'psst');
 if(apply){
   const ready=!!document.getElementById('pc-tb-input')?.value.trim()||tbSelected.length>0||persistentReady();
   const status=applying?'busy':applyFeedback|| (ready?'ready':'idle');
   if(apply.dataset.state!==status){apply.dataset.state=status;apply.innerHTML=icon(status==='busy'?'loader':status==='done'?'doublecheck':status==='error'?'x':'check',16);}
   apply.disabled=applying;apply.setAttribute('aria-busy',String(applying));
 }
}
function markApplyResult(result){
 applyFeedback=result;if(applyFeedbackTimer)clearTimeout(applyFeedbackTimer);
 applyFeedbackTimer=setTimeout(()=>{applyFeedback='';syncToolbarFeedback();},750);
}
window.pcToggleEmotionPopup=(event,anchor)=>{
 event?.stopPropagation();const existing=document.getElementById('pc-tb-mini-popup');
 if(existing?.classList.contains('pc-emotion-popup')){pcHideMiniPopup();return;}
 pcHideMiniPopup();
 const popup=document.createElement('div');popup.id='pc-tb-mini-popup';popup.className='pc-tb-mini-popup pc-emotion-popup';
 const draw=()=>{
   popup.replaceChildren();
   for(const e of getStore().config.emotions){
      const b=document.createElement('button');b.type='button';b.className='pc-emotion-tag';b.textContent=e.name;b.setAttribute('aria-pressed',String(activeEmotions.has(e.id)));
      b.onclick=ev=>{ev.stopPropagation();emotionChange('toggle',e.id);b.setAttribute('aria-pressed',String(activeEmotions.has(e.id)));};popup.append(b);
   }
   if(!getStore().config.emotions.length){const em=document.createElement('span');em.className='pc-emotion-empty';em.textContent='등록된 감정 없음';popup.append(em);}
   const reset=document.createElement('button');reset.type='button';reset.className='pc-emotion-reset';reset.innerHTML=icon('reset',13);reset.title='Clear emotions';reset.setAttribute('aria-label','Clear emotions');reset.onclick=ev=>{ev.stopPropagation();emotionChange('clear');draw();};popup.append(reset);
 };
 draw();placeTagPopup(popup,anchor,true);
};
window.pcTogglePsst=()=>setPsst(!psstEnabled);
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
function pcDocClick(e){const p=document.getElementById('pc-tb-mini-popup');if(!p||p.contains(e.target))return;if(p.classList.contains('pc-emotion-popup')){if(!e.target.closest('.pc-tb-emotion'))pcHideMiniPopup();}else if(!e.target.closest('.pc-tb-tag'))pcHideMiniPopup();}
function removeToolbar(){pcHideMiniPopup();document.getElementById(TOOLBAR_ID)?.remove();document.removeEventListener('click',pcDocClick);}
window.pcTbCollapse=()=>{tbCollapsed=!tbCollapsed;renderToolbar();};
window.pcSwitchTab=(id)=>{tbActiveGroup=id;pcHideMiniPopup();document.querySelectorAll('.pc-tb-tab').forEach(t=>t.classList.toggle('active',t.dataset.gid===id));renderToolbarTags();};
window.pcToggleDirective=()=>{const inp=document.getElementById('pc-tb-input'),t=inp?.value.trim();if(t){inp.value='';directiveChange('pin',t);}else openMainHub('directives');};
window.pcTbReset=()=>{tbSelected=[];pcHideMiniPopup();const i=document.getElementById('pc-tb-input');if(i)i.value='';renderToolbarTags();renderToolbarSelected();};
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

window.pcTbApply=async()=>{
 if(applying)return;
 const text=document.getElementById('pc-tb-input')?.value.trim()||'',tags=tbSelected.map(x=>({...x}));
 const parts=tags.map(s=>buildRoleInstruction(s.tag,s.role));if(text)parts.push(text);
 const persistent=persistentReady();
 const recentKey=getRecentCharacterKey(),recentMode=tbMode;
 if(!parts.length&&!persistent)return;
 applying=true;applyFeedback='';if(applyFeedbackTimer)clearTimeout(applyFeedbackTimer);syncToolbarFeedback();
 try{
   const {setExtensionPrompt,generate}=ctx();
   // Persistent instructions and modes are already injected separately; don't duplicate them.
   refreshPrompt();
   setExtensionPrompt(MODULE_NAME+'_action',parts.length?'Apply the following instructions in your next response, staying in character:\n'+parts.join('\n'):'',1,0);
   await generate('normal',{});
   if(parts.length){pushRecentCombo({tags,inputText:text},recentKey,recentMode);saveStore();}
   window.pcTbReset();markApplyResult('done');
 }
 catch(e){console.error('[PC] apply',e);markApplyResult('error');}
 finally{applying=false;try{ctx().setExtensionPrompt(MODULE_NAME+'_action','',1,0);}catch{}syncToolbarFeedback();}
};
window.pcTbClose=()=>window.__PC_TOOLBAR_TOGGLE__(false);
window.__PC_TOOLBAR_TOGGLE__=enabled=>{getStore().config.toolbarEnabled=enabled;if(!enabled){tbMode='sfw';activeModes.clear();activeEmotions.clear();psstEnabled=false;tbSelected=[];tbEditMode=false;removeToolbar();}else renderToolbar();saveStore();refreshPrompt();};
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
  __PC_EMOTION_CHANGE__:emotionChange,__PC_PSST_DEFAULT__:DEFAULT_PSST_PROMPT,__PC_SCREEN__:screen,__PC_RESIZE__:(height)=>{if(Number.isFinite(height)&&height>0){wantedHeight=height;resize();}},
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
// Psst comments are display-only; strip completed blocks from the generation copy.
function psstBlocks(text){return [...String(text??'').matchAll(/\[psst\]([\s\S]*?)\[\/psst\]/gi)];}
function stripPsst(text){return String(text??'').replace(/\[psst\][\s\S]*?\[\/psst\]/gi,'').trimEnd();}
window.pcPsstIntercept=async function(chat,contextSize,abort,type){
 if(Array.isArray(chat))for(let i=0;i<chat.length;i++){
   const m=chat[i];if(!m||m.is_user||m.is_system||typeof m.mes!=='string'||!psstBlocks(m.mes).length)continue;
   // Clone the entry, never mutate the actual stored message object.
   chat[i]={...m,mes:stripPsst(m.mes)};
 }
 try{if(psstPromptFor(type))nextPsstAngle();ctx().setExtensionPrompt(MODULE_NAME+'_psst',psstPromptFor(type),1,0);}catch(e){console.warn('[PC] Psst injection',e);}
};
function decoratePsstMessage(root){
 const walker=document.createTreeWalker(root,4);
 const nodes=[];let n,total='';
 while((n=walker.nextNode())){
   if(n.parentElement?.closest('.pc-psst-bubble'))continue;
   nodes.push({n,start:total.length});total+=n.nodeValue||'';
 }
 const matches=psstBlocks(total);if(!matches.length)return;
 const text=matches[0][1].trim().replace(/\s+/g,' ');
 // Remove markers from the rendered DOM without rewriting the normal Markdown or raw chat.
 const locate=(pos,end=false)=>{
   for(const item of nodes){const limit=item.start+(item.n.nodeValue||'').length;if(pos<limit||(pos===limit&&end))return [item.n,pos-item.start];}
   return nodes.length?[nodes.at(-1).n,nodes.at(-1).n.nodeValue.length]:null;
 };
 for(const m of matches.slice().reverse()){
   const a=locate(m.index),b=locate(m.index+m[0].length,true);if(!a||!b)continue;
   const range=document.createRange();range.setStart(...a);range.setEnd(...b);range.deleteContents();
 }
 root.querySelectorAll('.pc-psst-bubble').forEach(e=>e.remove());
 if(!text)return;
 const bubble=document.createElement('div');bubble.className='pc-psst-bubble';bubble.setAttribute('data-pc-theme',currentTheme());
 const cloud=document.createElement('span');cloud.className='pc-psst-cloud';cloud.innerHTML=icon('cloud',14);
 const msg=document.createElement('span');msg.className='pc-psst-text';msg.textContent=text;
 bubble.append(cloud,msg);root.append(bubble);
}
let psstObserver=null,psstObservedChat=null,psstRenderQueued=false;
function queuePsstRender(){
 if(psstRenderQueued||typeof requestAnimationFrame!=='function')return;
 psstRenderQueued=true;requestAnimationFrame(()=>{
   psstRenderQueued=false;const chat=document.getElementById('chat');if(!chat)return;
   for(const root of chat.querySelectorAll('.mes[is_user="false"]:not([is_system="true"]) .mes_text')){
     if(!/\[psst\]/i.test(root.textContent||''))continue;
     try{decoratePsstMessage(root);}catch(e){console.warn('[PC] Psst render',e);}
   }
 });
}
function installPsstRendering(){
 if(typeof MutationObserver==='undefined')return;
 const chat=document.getElementById('chat');if(!chat||chat===psstObservedChat)return;
 psstObserver?.disconnect();psstObservedChat=chat;
 psstObserver=new MutationObserver(queuePsstRender);psstObserver.observe(chat,{childList:true,subtree:true,characterData:true});queuePsstRender();
}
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
 eventSource.on(event_types.MESSAGE_RECEIVED,()=>{refreshPrompt();installPsstRendering();queuePsstRender();});
 for(const key of ['CHARACTER_MESSAGE_RENDERED','MESSAGE_SWIPED','MESSAGE_UPDATED','APP_READY','APP_INITIALIZED'])if(event_types[key])eventSource.on(event_types[key],()=>{installPsstRendering();queuePsstRender();});
 eventSource.on(event_types.CHAT_CHANGED,()=>{tbSelected=[];tbEditMode=false;tbMode='sfw';activeModes.clear();activeEmotions.clear();psstEnabled=false;const inp=document.getElementById('pc-tb-input');if(inp)inp.value='';if(window.__PC_IFRAME__)closeMainHub();refreshPrompt();renderToolbar();installPsstRendering();queuePsstRender();});
 for(const key of ['PERSONA_CHANGED','CHARACTER_SELECTED'])if(event_types[key])eventSource.on(event_types[key],refreshPrompt);
 refreshPrompt();renderToolbar();saveStore();
 installPsstRendering();
 console.log('[PC] v4.0.7 loaded');
})();