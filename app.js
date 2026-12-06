(() => {
  const companies = window.FOUNDRY_COMPANIES || [];
  const KEYS = { profile:'foundry.profile.v1', saved:'foundry.saved.v1', drafts:'foundry.drafts.v1' };
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  let profile = read(KEYS.profile, { name:'', role:'', skills:'', interests:'', note:'' });
  let saved = new Set(read(KEYS.saved, []));
  let drafts = read(KEYS.drafts, []);
  let filter = 'All', query = '', sortHigh = true, currentView = 'discover';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const esc = (s='') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tokens = value => String(value || '').toLowerCase().split(/[,\s;|/]+/).filter(x => x.length > 2);
  const score = company => {
    const interests = tokens(profile.interests), skills = tokens(profile.skills), role = tokens(profile.role);
    if (!interests.length && !skills.length && !role.length) return company.featured ? 92 : Math.max(72, 88 - companies.indexOf(company)*2);
    let s=60;
    const blob = [company.sector,company.stage,company.description,...company.roles,...company.signals].join(' ').toLowerCase();
    const matched = [...interests,...skills,...role].filter(t => blob.includes(t));
    s += Math.min(34, matched.length*8);
    if (interests.some(t => company.sector.toLowerCase().includes(t))) s += 8;
    return Math.min(99, s);
  };
  const matchText = company => {
    const interests=tokens(profile.interests), skills=tokens(profile.skills), all=[...interests,...skills,...tokens(profile.role)];
    const hit=all.find(t => [company.sector,company.stage,...company.roles,...company.signals].join(' ').toLowerCase().includes(t));
    if (hit) return `Your interest in ${hit} meets their work in ${company.sector.toLowerCase()}.`;
    if (!all.length) return company.why;
    return `This team’s ${company.sector.toLowerCase()} focus may fit the work you want to explore.`;
  };
  const card = c => {
    const active = saved.has(c.id), pct=score(c);
    return `<article class="company-card" data-id="${esc(c.id)}"><div class="card-top"><span class="company-logo ${esc(c.logoClass)}">${esc(c.logo)}</span><button class="save-button ${active?'saved':''}" data-save="${esc(c.id)}" aria-label="${active?'Remove from':'Save'} ${esc(c.name)}" title="${active?'Saved':'Save company'}">${active?'♥':'♡'}</button></div><div class="company-meta"><span>${esc(c.sector)}</span><i>·</i><span>${esc(c.stage)}</span></div><h3>${esc(c.name)}</h3><p class="company-desc">${esc(c.description)}</p><div class="match-wrap"><div class="match-head"><span class="match-label"><span class="match-star">✳</span> WHY IT COULD FIT</span><span class="match-score">${pct}%</span></div><p>${esc(matchText(c))}</p><div class="match-meter"><span style="width:${pct}%"></span></div></div><div class="card-bottom"><span class="location">⌖ &nbsp;${esc(c.city)}</span><button class="view-company" data-open="${esc(c.id)}">Explore team <span>↗</span></button></div></article>`;
  };
  function renderGrid(target, list, empty) {
    const el=$(target); el.innerHTML=list.map(card).join('');
    if (empty) $(empty).classList.toggle('hidden', list.length>0);
    el.classList.toggle('hidden', list.length===0);
    $$('[data-save]',el).forEach(btn=>btn.addEventListener('click',e=>{e.stopPropagation();toggleSaved(btn.dataset.save)}));
    $$('[data-open]',el).forEach(btn=>btn.addEventListener('click',()=>openCompany(btn.dataset.open)));
  }
  function shownCompanies() {
    let list=companies.filter(c=>(filter==='All'||c.sector===filter)&&(!query||[c.name,c.description,c.sector,c.stage,c.city,...c.founders,...c.roles].join(' ').toLowerCase().includes(query)));
    return list.sort((a,b)=>sortHigh?score(b)-score(a):score(a)-score(b));
  }
  function render() {
    const all=shownCompanies(); renderGrid('#companyGrid',all,'#emptyState');
    $('#resultCount').textContent=`${all.length} ${all.length===1?'team':'teams'}`;
    $('#navCount').textContent=String(companies.length).padStart(2,'0');
    $('#savedCount').textContent=String(saved.size).padStart(2,'0');
    $('#draftCount').textContent=String(drafts.length).padStart(2,'0');
    $('#sideName').textContent=profile.name||'Your profile'; $('#sideRole').textContent=profile.role||'Add your background';
    $('#topAvatar').textContent=(profile.name||'A').trim().charAt(0).toUpperCase();
    $('#profileCtaText').textContent=profile.name?'Edit your profile':'Make it yours';
    $('#profileBanner').classList.toggle('hidden',!!(profile.interests||profile.skills||profile.role));
    $('#crumbCurrent').textContent=currentView[0].toUpperCase()+currentView.slice(1);
    const sList=companies.filter(c=>saved.has(c.id)); renderGrid('#savedGrid',sList,'#savedEmpty'); $('#savedMeta').textContent=`${sList.length} saved`;
    renderDrafts();
  }
  function toggleSaved(id) { if(saved.has(id)) saved.delete(id); else saved.add(id); write(KEYS.saved,[...saved]); render(); toast(saved.has(id)?'Added to your saved teams.':'Removed from your saved teams.'); }
  function goto(view) { currentView=view; $$('.view').forEach(v=>v.classList.remove('active')); $(`#${view}View`).classList.add('active'); $$('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.view===view)); $('#crumbCurrent').textContent=view[0].toUpperCase()+view.slice(1); window.scrollTo({top:0,behavior:'smooth'}); }
  function modal(html, klass='') { $('#modalContent').innerHTML=html; $('#modalOverlay').classList.remove('hidden'); $('.modal').className=`modal ${klass}`; document.body.classList.add('modal-open'); $('#modalClose').focus(); }
  function closeModal() { $('#modalOverlay').classList.add('hidden'); document.body.classList.remove('modal-open'); }
  const companyById=id=>companies.find(c=>c.id===id);
  function openCompany(id) {
    const c=companyById(id); if(!c)return; const pct=score(c);
    modal(`<div class="detail-heading"><span class="company-logo ${esc(c.logoClass)}">${esc(c.logo)}</span><div><div class="company-meta">${esc(c.sector)} <i>·</i> ${esc(c.stage)}</div><h2 id="modalTitle">${esc(c.name)}</h2><p>${esc(c.city)} <span>·</span> Founded ${esc(c.founded)}</p></div><button class="save-button detail-save ${saved.has(id)?'saved':''}" data-save="${esc(id)}">${saved.has(id)?'♥':'♡'} <span>${saved.has(id)?'Saved':'Save team'}</span></button></div><div class="detail-rule"></div><div class="detail-columns"><div><div class="section-kicker">WHAT THEY’RE BUILDING</div><p class="detail-copy">${esc(c.description)}</p><div class="section-kicker detail-kicker">WHY IT MAY RESONATE</div><p class="detail-copy fit-copy">${esc(matchText(c))}</p><div class="signal-list">${c.signals.map(x=>`<span>${esc(x)}</span>`).join('')}</div></div><aside class="detail-aside"><div class="section-kicker">FOUNDING TEAM</div><p class="founders">${c.founders.map(esc).join('<br/>')}</p><div class="section-kicker aside-kicker">GOOD ROLES TO EXPLORE</div><ul>${c.roles.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="score-badge"><span>✳</span><b>${pct}%</b><small>fit indicator</small></div></aside></div><div class="evidence-box"><span class="evidence-mark">↗</span><div><b>Start with the source.</b><p>Company and founder context from a public company page. Check recent details before reaching out.</p><a href="${esc(c.source)}" target="_blank" rel="noopener noreferrer">Open company source ↗</a></div><a class="source-link" href="${esc(c.founderSource)}" target="_blank" rel="noopener noreferrer" title="Founder source">Founder source ↗</a></div><div class="detail-footer"><span>✳ &nbsp;Not a verified email or personal connection</span><button class="primary-button" data-draft="${esc(c.id)}">Write a first note <span>→</span></button></div>`, 'detail-modal');
    const saveBtn=$('[data-save]');saveBtn.addEventListener('click',()=>{toggleSaved(id);closeModal();openCompany(id)});$('[data-draft]').addEventListener('click',()=>openDraft(id));
  }
  function openProfile() {
    modal(`<div class="form-eyebrow">A LITTLE CONTEXT GOES A LONG WAY</div><h2 id="modalTitle">Tell us what you’re<br/><em>hoping to find.</em></h2><p class="form-intro">Keep it simple. Your profile stays on this device and helps explain why a team might fit.</p><form id="profileForm"><label>Your name <span>optional</span><input name="name" maxlength="70" placeholder="e.g. Aanya Sharma" value="${esc(profile.name)}"></label><label>What are you looking for? <span>optional</span><input name="role" maxlength="100" placeholder="e.g. Product engineering internship" value="${esc(profile.role)}"></label><label>Skills you want to use <span>comma separated</span><input name="skills" maxlength="150" placeholder="e.g. React, Python, product analytics" value="${esc(profile.skills)}"></label><label>What are you curious about? <span>comma separated</span><input name="interests" maxlength="150" placeholder="e.g. AI, climate, consumer products" value="${esc(profile.interests)}"></label><label>A detail you’d like to share <span>optional</span><textarea name="note" maxlength="240" rows="3" placeholder="A project, question, or point of view you could bring to a conversation">${esc(profile.note)}</textarea></label><div class="form-actions"><button type="button" class="secondary-button" id="clearProfile">Clear profile</button><button class="primary-button" type="submit">Save my context <span>→</span></button></div></form>`, 'profile-modal');
    $('#profileForm').addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.currentTarget);profile=Object.fromEntries(['name','role','skills','interests','note'].map(k=>[k,String(d.get(k)||'').trim()]));write(KEYS.profile,profile);closeModal();render();toast('Your profile is saved on this device.');});
    $('#clearProfile').addEventListener('click',()=>{profile={name:'',role:'',skills:'',interests:'',note:''};write(KEYS.profile,profile);closeModal();render();toast('Profile cleared.');});
  }
  function makeDraft(c) {
    const first=c.founders[0].split(' ')[0], name=profile.name||'Your name';
    const context=profile.note.trim();
    const specifics=c.signals[0].toLowerCase();
    return {id:c.id,company:c.name,founder:c.founders[0],to:'',subject:`A question about ${c.name}`,body:`Hi ${first},\n\nI’m ${name}${profile.role?`, and I’m exploring ${profile.role.toLowerCase()}`:''}. I came across ${c.name} while looking into teams working on ${specifics}. ${context?`I’ve been thinking about ${context.charAt(0).toLowerCase()+context.slice(1)}. `:''}I’d love to learn what problems your team is focused on and where someone with my background could be useful.\n\nWould you be open to a short conversation? No worries if now isn’t a good time.\n\nBest,\n${name}`};
  }
  function openDraft(id) {
    const c=companyById(id); if(!c)return; const prev=drafts.find(d=>d.id===id), d=prev||makeDraft(c);
    modal(`<div class="form-eyebrow">YOUR FIRST NOTE · ${esc(c.name.toUpperCase())}</div><h2 id="modalTitle">Make it sound<br/><em>like you.</em></h2><p class="form-intro">A starting point built from a public company signal and your profile. Verify the contact and edit before you send it yourself.</p><div class="draft-caution"><span>!</span><p>Contact address is intentionally blank. Foundry has not found or verified an email for this person.</p></div><label>To <span>add only after verification</span><input id="draftTo" type="email" placeholder="name@company.com" value="${esc(d.to)}"></label><label>Subject<input id="draftSubject" maxlength="140" value="${esc(d.subject)}"></label><label>Message<textarea id="draftBody" rows="9" maxlength="1600">${esc(d.body)}</textarea></label><div class="draft-source"><span>✳</span> Company context: <a target="_blank" rel="noopener noreferrer" href="${esc(c.source)}">${esc(c.name)} public page ↗</a></div><div class="form-actions"><button class="secondary-button" id="copyDraft">Copy note</button><button class="primary-button" id="saveDraft">Save draft <span>→</span></button></div>`, 'draft-modal');
    $('#saveDraft').addEventListener('click',()=>{const item={id,company:c.name,founder:c.founders[0],to:$('#draftTo').value.trim(),subject:$('#draftSubject').value.trim(),body:$('#draftBody').value.trim(),updated:new Date().toISOString(),source:c.source};drafts=[item,...drafts.filter(x=>x.id!==id)];write(KEYS.drafts,drafts);closeModal();render();toast('Draft saved. Nothing was sent.');});
    $('#copyDraft').addEventListener('click',async()=>{const txt=`Subject: ${$('#draftSubject').value}\n\n${$('#draftBody').value}`;try{await navigator.clipboard.writeText(txt);toast('Draft copied to clipboard.');}catch{toast('Clipboard unavailable. Select and copy the text.');}});
  }
  function renderDrafts() {
    $('#draftsMeta').textContent=`${drafts.length} ${drafts.length===1?'draft':'drafts'}`;
    $('#draftsEmpty').classList.toggle('hidden',drafts.length>0);
    $('#draftsList').innerHTML=drafts.map(d=>`<article class="draft-row"><div class="draft-row-mark">✉</div><div class="draft-row-body"><b>${esc(d.company)}</b><span>To ${esc(d.founder)} · ${d.to?esc(d.to):'address not added'}</span><p>${esc(d.subject)}</p></div><button data-edit-draft="${esc(d.id)}">Open ↗</button></article>`).join('');
    $$('[data-edit-draft]').forEach(b=>b.addEventListener('click',()=>openDraft(b.dataset.editDraft)));
  }
  function toast(message) { const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2500); }
  $('#editProfile').addEventListener('click',openProfile);$('#editProfileTop').addEventListener('click',openProfile);$('#bannerEdit').addEventListener('click',openProfile);
  $('#searchInput').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();render();$('#searchInput').focus();});
  $('#filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;filter=b.dataset.filter;$$('.filter').forEach(x=>x.classList.toggle('active',x===b));render();});
  $('#sortButton').addEventListener('click',()=>{sortHigh=!sortHigh;$('#sortButton').innerHTML=sortHigh?'Best match <span>⌄</span>':'Lowest match <span>⌃</span>';render();});
  $('#clearSearch').addEventListener('click',()=>{query='';filter='All';$('#searchInput').value='';$$('.filter').forEach(x=>x.classList.toggle('active',x.dataset.filter==='All'));render();});
  $$('.nav-item').forEach(b=>b.addEventListener('click',()=>goto(b.dataset.view)));
  $$('[data-goto]').forEach(b=>b.addEventListener('click',()=>goto(b.dataset.goto)));
  $('#modalClose').addEventListener('click',closeModal);$('#modalOverlay').addEventListener('click',e=>{if(e.target.id==='modalOverlay')closeModal();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();goto('discover');$('#searchInput').focus();}});
  $('#helpButton').addEventListener('click',()=>modal(`<div class="form-eyebrow">A NOTE ABOUT FOUNDRY</div><h2 id="modalTitle">Good outreach<br/><em>begins with care.</em></h2><p class="form-intro">Foundry is a small, curated company discovery and drafting prototype. It helps you find teams that may fit the work you want to do, understand the public evidence, and write a first note you can edit.</p><div class="about-points"><p><span>01</span> Matches are explainable signals, not a prediction of hiring outcomes.</p><p><span>02</span> Company context links to its source so you can check it yourself.</p><p><span>03</span> No email lookup, verification, or sending happens in this demo.</p><p><span>04</span> Your profile, saved teams, and drafts stay in this browser.</p></div><button class="primary-button about-done" id="aboutDone">Got it <span>→</span></button>`,'about-modal'));
  $('#methodLink').addEventListener('click',()=>modal(`<div class="form-eyebrow">A TRANSPARENT STARTING POINT</div><h2 id="modalTitle">A fit score is<br/><em>a conversation starter.</em></h2><p class="form-intro">The demo compares the words in your interests, skills, and role preference with company sectors, stage, roles, and product signals. Exact overlaps raise the score; an empty profile shows the curated editorial order.</p><div class="about-points"><p><span>01</span> The card says which input influenced a match.</p><p><span>02</span> Scores are local heuristics, not model confidence or hiring probability.</p><p><span>03</span> A real product would add role freshness, source dates, user feedback, and confidence decay.</p></div>`,'about-modal'));
  render();
})();
