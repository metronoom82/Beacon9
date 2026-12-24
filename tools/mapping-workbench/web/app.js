/* MeasureFirst Mapping Workbench — dependency-free browser editor. */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const clone = value => value == null ? value : JSON.parse(JSON.stringify(value));
  const finite = value => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
  const point = value => Array.isArray(value) && value.length === 2 && value.every(finite);
  const layerColors = {walk:'#69a9ff',collision:'#ff8066',visible:'#e7c36b',occlusion:'#55d6c2',interaction:'#d98cff',device:'#8ea7ff',camera:'#ffbd66',animation:'#ff7eb6',reference:'#9aa8b2'};
  const layerNames = {walk:'Loopvlak',collision:'Collision',visible:'Zichtbaar vlak',occlusion:'Occlusie',interaction:'Interactie',device:'Apparaat',camera:'Close-up / camera',animation:'Animatie',reference:'Referentie'};
  const checklistHelp = {
    function:'Controleer de functie, vaste grenzen en alle relevante objecten aan de hand van bron of walkthrough.',
    walk:'Meet het echte beloopbare vlak, spawns en doorgangen; import is geen meting.',
    collision:'Controleer collider-vorm en de echte spelersradius, inclusief smalle passages.',
    interaction:'Leg hotspots, veilige approach, interactiebereik en bestaande actie vast.',
    player:'Bevestig voetanker, radius, spawn, schaal en depth-bereik.',
    occlusion:'Controleer zicht, depth-order en occlusie in de werkelijke scene.',
    composition:'Beoordeel compositie en leesbaarheid met het doelbeeld; rasterchecks zijn geen artreview.',
    devices:'Inventariseer onderdelen en koppel gedeelde acties/toestanden met bewijs.',
    closeups:'Meet bestaande close-upcamera’s en klikzones, of motiveer expliciet N/A.',
    animations:'Behoud animatieankers OPEN totdat trigger, timing en runtime-koppeling aantoonbaar zijn; of motiveer N/A.'
  };
  const state = {
    projects: [], projectId: 'demo', doc: null, revision: 0, sourceHash: null, baseSourceHash: null,
    sourceChanged: false, readOnlySource: false, sceneId: null, selection: {type:'scene', id:'scene'},
    undoStack: [], redoStack: [], localSnapshot: null, spacePan: false, hover: null,
    activeLayer: 'walk', tool: 'select', points: [], rectStart: null, drag: null,
    zoom: 1, panX: 0, panY: 0, fitScale: 1, transform: {x:0,y:0,scale:1,w:0,h:0,dpr:1},
    dirty: false, saving: false, saveAgain: false, conflicted: false, version: 0,
    timer: null, toastTimer: null, es: null, clientId: null, presence: [],
    token: localStorage.getItem('measurefirst-editor-token') || '',
    editor: localStorage.getItem('measurefirst-editor-name') || '',
    authRequired: false, serverReadOnly: false, backgroundImage: null, backgroundUrl: '',
    history: [], view: {background:false, reference:false, grid:true, player:true},
    showAllLayers: true, suppressSave: false, presenceTimer: 0, lastPresence: null,
    search: '', report: null, lastError: null
  };

  const canvas = $('#canvas');
  const ctx = canvas.getContext('2d', {alpha:false});
  const wrap = $('#canvas-wrap');

  function setStatus(text, isError = false) {
    const node = $('#status');
    node.textContent = text;
    node.style.color = isError ? 'var(--red)' : '';
  }

  function toast(text, isError = false) {
    const node = $('#toast');
    node.textContent = text;
    node.classList.toggle('error', isError);
    node.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => node.classList.remove('show'), 4400);
  }

  async function api(path, options = {}) {
    const headers = new Headers(options.headers || {});
    if (options.body != null) headers.set('Content-Type', 'application/json');
    if (state.token) headers.set('X-Workbench-Token', state.token);
    const response = await fetch(path, {...options, headers, cache:'no-store'});
    const contentType = response.headers.get('Content-Type') || '';
    let data = null;
    if (contentType.includes('application/json')) {
      try { data = await response.json(); } catch (_) { data = null; }
    } else if (response.ok) {
      data = await response.text();
    }
    if (!response.ok) {
      const error = new Error(data?.error || `${response.status} ${response.statusText}`);
      error.status = response.status;
      error.data = data || {};
      throw error;
    }
    return data;
  }

  function canWrite() {
    return !state.sourceChanged && !state.serverReadOnly && (!state.authRequired || Boolean(state.token));
  }

  function updateAuthUi() {
    const status = $('#auth-state');
    status.textContent = state.serverReadOnly ? 'alleen lezen' : (canWrite() ? 'editor' : 'kijker');
    status.classList.toggle('writer', canWrite());
    $('#token-btn').textContent = state.token ? 'Token wissen' : 'Editor-token';
    $('#token-btn').title = state.authRequired
      ? (state.token ? 'Editor-token wissen' : 'Plak de editor-token van de server')
      : 'Optionele editor-token';
    const writable = canWrite();
    $$('.tool-nav button').forEach(button => { button.disabled = !writable; });
    ['new-device','new-camera','new-animation'].forEach(id => { const node = $('#'+id); if (node) node.disabled = !writable; });
    $('#measure-btn').disabled = !writable || state.dirty || state.saving || state.conflicted;
    $('#validate-btn').disabled = !writable || state.dirty || state.saving || state.conflicted;
    $('#approve-btn').disabled = !writable || state.dirty || state.saving || state.conflicted;
    $('#generate-btn').disabled = true;
    if (!writable && state.doc) {
      $('#source-status').textContent = state.serverReadOnly ? 'server alleen-lezen' : 'editor-token nodig om op te slaan';
    }
    renderLayers();
    renderInspector();
  }

  async function loadBoot() {
    try {
      const health = await api('/api/health');
      state.authRequired = Boolean(health.authRequired);
      state.serverReadOnly = Boolean(health.readOnly);
      const result = await api('/api/projects');
      state.projects = result.projects || [];
      const select = $('#project');
      select.innerHTML = state.projects.map(item => `<option value="${esc(item.id)}">${esc(item.name || item.id)}</option>`).join('');
      if (!state.projects.some(item => item.id === state.projectId)) state.projectId = state.projects[0]?.id || 'demo';
      select.value = state.projectId;
      updateAuthUi();
      await loadProject(state.projectId);
    } catch (error) {
      $('#canvas-empty').textContent = 'Server niet beschikbaar: ' + error.message;
      setStatus('Server niet beschikbaar', true);
      toast(error.message, true);
    }
  }

  async function loadProject(projectId, quiet = false) {
    if (!projectId) return;
    closeEvents();
    state.projectId = projectId;
    state.doc = null;
    state.revision = 0;
    state.dirty = false;
    state.saving = false;
    state.conflicted = false;
    state.version = 0;
    state.undoStack = []; state.redoStack = []; state.localSnapshot = null;
    state.selection = {type:'scene',id:'scene'};
    state.points = [];
    state.panX = 0; state.panY = 0; state.zoom = 1;
    state.report = null;
    $('#canvas-empty').textContent = 'Project laden…';
    $('#canvas-empty').style.display = 'grid';
    try {
      const result = await api('/api/project?id=' + encodeURIComponent(projectId));
      state.doc = result.document;
      state.localSnapshot = clone(result.document); state.undoStack = []; state.redoStack = [];
      state.revision = result.revision;
      state.sourceHash = result.sourceHash;
      state.baseSourceHash = result.baseSourceHash;
      state.sourceChanged = Boolean(result.sourceChanged);
      state.readOnlySource = Boolean(result.readOnlySource);
      state.presence = result.presence || [];
      state.sceneId = state.doc.scenes?.[0]?.id || null;
      state.selection = {type:'scene',id:'scene'};
      state.dirty = false;
      state.conflicted = false;
      state.points = [];
      state.backgroundImage = null;
      state.backgroundUrl = '';
      $('#project').value = projectId;
      $('#canvas-empty').style.display = 'none';
      if (state.sourceChanged) toast('Read-only bron gewijzigd. Concept opslaan is geblokkeerd; exporteer en voeg bewust samen.', true);
      renderAll();
      await loadHistory();
      openEvents();
      if (!quiet) setStatus(`Geladen · revisie ${state.revision}`);
    } catch (error) {
      $('#canvas-empty').textContent = error.message;
      $('#canvas-empty').style.display = 'grid';
      setStatus('Project laden mislukt', true);
      toast(error.message, true);
    }
  }

  function closeEvents() {
    if (state.es) state.es.close();
    state.es = null; state.clientId = null;
    $('#live-dot').classList.remove('online');
    $('#live-label').textContent = 'offline';
    $('#avatars').replaceChildren();
  }

  function openEvents() {
    if (!state.projectId || !window.EventSource) return;
    const name = state.editor || 'Kijker';
    const hue = [...name].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 360, 0);
    const palette = ['#8ea7ff','#5bd6d0','#efbd67','#b39af5','#68d5a2','#f07f8f'];
    const color = palette[hue % palette.length];
    const query = new URLSearchParams({id:state.projectId,name,color});
    state.es = new EventSource('/api/events?' + query.toString());
    state.es.addEventListener('ready', event => {
      try { state.clientId = JSON.parse(event.data).clientId; } catch (_) { state.clientId = null; }
      $('#live-dot').classList.add('online');
      $('#live-label').textContent = 'live';
      sendPresence({sceneId:state.sceneId});
    });
    state.es.addEventListener('presence', event => {
      try {
        const value = JSON.parse(event.data);
        state.presence = value.clients || [];
        renderPresence();
        draw();
      } catch (_) { /* malformed presence is ignored */ }
    });
    state.es.addEventListener('document', event => {
      try { receiveRemoteDocument(JSON.parse(event.data)); } catch (_) { /* ignore malformed event */ }
    });
    state.es.onerror = () => {
      $('#live-dot').classList.remove('online');
      $('#live-label').textContent = 'opnieuw verbinden…';
    };
  }

  function receiveRemoteDocument(event) {
    if (event.project !== state.projectId || Number(event.revision) <= state.revision) return;
    if (state.saving && event.editor === currentEditor()) return;
    if (state.dirty || state.saving) {
      state.conflicted = true;
      renderGate();
      setStatus(`Revisieconflict · server r${event.revision}, lokaal niet opgeslagen`, true);
      toast('Een andere editor heeft een nieuwe revisie opgeslagen. Je lokale wijzigingen zijn behouden; geen stille merge. Exporteer ze en herlaad bewust.', true);
      updateAuthUi();
      return;
    }
    state.doc = event.document;
    state.localSnapshot=clone(event.document);state.undoStack=[];state.redoStack=[];
    state.revision = Number(event.revision);
    state.selection = {type:'scene',id:'scene'};
    state.report = null;
    renderAll();
    loadHistory();
    setStatus(`Live bijgewerkt naar revisie ${state.revision}`);
  }

  function renderPresence() {
    const root = $('#avatars');
    root.innerHTML = state.presence.map(client => {
      const initials = (client.name || 'K').trim().split(/\s+/).slice(0,2).map(part => part[0] || '').join('').toUpperCase();
      const color = /^#[\da-f]{3,8}$/i.test(client.color || '') ? client.color : '#8ea7ff';
      return `<span title="${esc(client.name || 'Kijker')}" style="background:${esc(color)}">${esc(initials || '?')}</span>`;
    }).join('');
    $('#live-label').textContent = `${state.presence.length} live`;
  }

  function sendPresence(selection) {
    if (!state.clientId || !state.projectId) return;
    const now = performance.now();
    if (now - state.presenceTimer < 110 && JSON.stringify(selection) === JSON.stringify(state.lastPresence)) return;
    state.presenceTimer = now;
    state.lastPresence = selection;
    fetch('/api/presence', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({id:state.projectId,clientId:state.clientId,selection})
    }).catch(() => {});
  }

  function currentScene() {
    return state.doc?.scenes?.find(scene => scene.id === state.sceneId) || state.doc?.scenes?.[0] || null;
  }

  function allEntities(scene = currentScene()) {
    if (!scene) return [];
    const out = [];
    for (const item of scene.elements || []) out.push({type:'element',id:item.id,item});
    for (const item of scene.devices || []) {
      out.push({type:'device',id:item.id,item});
      for (const part of item.parts || []) out.push({type:'part',id:part.id,item:part,ownerId:item.id});
    }
    for (const item of scene.cameras || []) out.push({type:'camera',id:item.id,item});
    for (const item of scene.animations || []) out.push({type:'animation',id:item.id,item});
    for (const item of scene.routes || []) out.push({type:'route',id:item.id,item});
    return out;
  }

  function findEntity(selection = state.selection) {
    if (!selection || !currentScene()) return null;
    const scene = currentScene();
    if (selection.type === 'scene') return {type:'scene',id:'scene',item:scene};
    if (selection.type === 'player') return {type:'player',id:'player',item:scene.player,scene};
    if (selection.type === 'part') {
      const owner = scene.devices.find(device => device.id === selection.ownerId);
      const item = owner?.parts?.find(part => part.id === selection.id);
      return item ? {type:'part',id:item.id,item,owner} : null;
    }
    return allEntities(scene).find(entity => entity.type === selection.type && entity.id === selection.id) || null;
  }

  function itemLabel(entity) {
    if (!entity) return 'Onbekend object';
    const item = entity.item;
    if (entity.type === 'scene') return item.name || item.id;
    if (entity.type === 'player') return 'Speler / voetanker';
    return item.name || item.id || entity.id;
  }

  function renderAll() {
    if (!state.doc) return;
    renderSceneTabs();
    renderSceneHeader();
    renderLayers();
    renderObjects();
    renderInspector();
    renderMeasurements();
    renderHistory();
    renderGate();
    $('#undo').disabled=!state.undoStack.length;
    $('#redo').disabled=!state.redoStack.length;
    renderPresence();
    loadBackground();
    resizeCanvas();
    updateAuthUi();
    $('#canvas-empty').style.display = 'none';
  }

  function renderSceneTabs() {
    const root = $('#scene-tabs');
    root.innerHTML = state.doc.scenes.map(scene => `<button class="${scene.id === state.sceneId ? 'active' : ''}" data-scene="${esc(scene.id)}" title="${esc(scene.name || scene.id)}">${esc(scene.id)}</button>`).join('');
  }

  function renderSceneHeader() {
    const scene = currentScene();
    if (!scene) return;
    $('#scene-name').textContent = scene.name || scene.id;
    const background = scene.background || {};
    const source = scene.source || {};
    $('#scene-subtitle').textContent = `${scene.canvas?.width || '?'} × ${scene.canvas?.height || '?'} px · ${state.doc.game || 'project'}${source.file ? ' · read-only ' + source.file : ''}`;
    $('#revision').textContent = `r${state.revision}${state.dirty ? ' · gewijzigd' : ''}`;
    $('#source-status').textContent = state.sourceChanged ? 'BRON GEWIJZIGD · OPSLAAN GEBLOKKEERD' : (background.file ? `bron ${background.hashMatches ? 'hash OK' : 'hash controleren'} · ${background.file}` : (state.readOnlySource ? 'read-only bron' : 'lokale MeasureFirst-data'));
    $('#object-count').textContent = String(allEntities(scene).length);
    const contentHash=state.doc.gate?.contentHash || '';
    $('#hash').textContent = state.dirty ? 'niet opgeslagen' : (contentHash ? contentHash.slice(0,12)+'…' : '—');
    $('#hash').title = state.dirty ? 'Hash wordt pas server-side berekend na opslaan.' : (contentHash || 'Geen contenthash');
  }

  function renderLayers() {
    const root = $('#layers');
    const scene = currentScene();
    if (!root || !scene) return;
    const counts = Object.fromEntries((scene.layers || []).map(layer => [layer.id,0]));
    for (const element of scene.elements || []) counts[element.layer] = (counts[element.layer] || 0) + 1;
    for (const entity of allEntities(scene)) if (entity.type !== 'element' && entity.type !== 'part') {
      const layer = entity.type === 'device' ? 'device' : entity.type === 'camera' ? 'camera' : entity.type === 'animation' ? 'animation' : 'interaction';
      counts[layer] = (counts[layer] || 0) + 1;
    }
    root.innerHTML = (scene.layers || []).map(layer => {
      const rawColor = String(layer.color || '');
      const color = /^#[0-9a-f]{3,8}$/i.test(rawColor) ? rawColor : (layerColors[layer.id] || '#8ea7ff');
      return `<div class="layer ${state.activeLayer === layer.id ? 'active' : ''}" data-layer-row="${esc(layer.id)}"><input type="checkbox" data-layer-visible="${esc(layer.id)}" aria-label="${esc(layer.name)} zichtbaar" ${layer.visible !== false ? 'checked' : ''}><button class="layer-select" data-layer-select="${esc(layer.id)}"><i style="--layer:${color}"></i><span>${esc(layer.name || layerNames[layer.id] || layer.id)}</span></button><small>${counts[layer.id] || 0}</small></div>`;
    }).join('');
  }

  function renderObjects() {
    const scene = currentScene();
    if (!scene) return;
    const root = $('#objects');
    const query = ($('#object-search').value || '').toLowerCase().trim();
    const rows = allEntities(scene).filter(entity => {
      const haystack = [entity.id, itemLabel(entity), entity.type, entity.item.layer, entity.item.kind, entity.item.status].join(' ').toLowerCase();
      return !query || haystack.includes(query);
    });
    root.innerHTML = rows.map(entity => {
      const item = entity.item;
      const selected = state.selection?.type === entity.type && state.selection?.id === entity.id && (entity.type !== 'part' || state.selection?.ownerId === entity.ownerId);
      const layer = entity.type === 'element' ? item.layer : entity.type === 'part' ? 'device' : entity.type === 'device' ? 'device' : entity.type === 'camera' ? 'camera' : entity.type === 'animation' ? 'animation' : 'interaction';
      const status = item.verification || item.mappingStatus || item.status || '';
      const tag = entity.type === 'element' ? (item.metadata?.referenceOnly ? 'REF' : (item.layer || 'geom')) : entity.type === 'part' ? 'deel' : entity.type;
      return `<button class="object-item ${selected ? 'active' : ''}" data-entity-type="${esc(entity.type)}" data-entity-id="${esc(entity.id)}" data-owner-id="${esc(entity.ownerId || '')}" style="--item:${esc(layerColors[layer] || '#8ea7ff')}" title="${esc(item.sourcePath || '')}"><i></i><span>${esc(itemLabel(entity))}</span><small>${esc(status || tag)}</small></button>`;
    }).join('') || '<div class="inspect-empty">Geen overeenkomende objecten.</div>';
    $('#object-count').textContent = String(allEntities(scene).length);
  }

  function field(label, path, value, options = {}) {
    const disabled = options.disabled || !canWrite() ? 'disabled' : '';
    const hint = options.hint ? `<small class="field-hint">${esc(options.hint)}</small>` : '';
    const cls = options.className || 'field';
    if (options.kind === 'select') {
      return `<label class="${cls}"><span>${esc(label)}</span><select data-bind="${esc(path)}" ${disabled}>${(options.options || []).map(option => {
        const item = typeof option === 'string' ? {value:option,label:option} : option;
        return `<option value="${esc(item.value)}" ${String(value ?? '') === String(item.value) ? 'selected' : ''}>${esc(item.label)}</option>`;
      }).join('')}</select>${hint}</label>`;
    }
    if (options.kind === 'textarea' || options.kind === 'json' || options.kind === 'lines') {
      const text = options.kind === 'json' ? JSON.stringify(value ?? options.fallback ?? [], null, 2) : options.kind === 'lines' ? (Array.isArray(value) ? value.join('\n') : String(value ?? '')) : String(value ?? '');
      return `<label class="${cls}"><span>${esc(label)}</span><textarea data-bind="${esc(path)}" data-value-kind="${options.kind}" ${disabled} spellcheck="false" ${options.rows ? `rows="${options.rows}"` : ''}>${esc(text)}</textarea>${hint}</label>`;
    }
    if (options.kind === 'checkbox') {
      return `<label class="field check-field"><input type="checkbox" data-bind="${esc(path)}" ${value ? 'checked' : ''} ${disabled}><span>${esc(label)}</span>${hint}</label>`;
    }
    const type = options.type || (options.kind === 'number' ? 'number' : 'text');
    const step = options.step != null ? `step="${esc(options.step)}"` : (type === 'number' ? 'step="any"' : '');
    const min = options.min != null ? `min="${esc(options.min)}"` : '';
    const max = options.max != null ? `max="${esc(options.max)}"` : '';
    const valueText = value == null ? '' : (typeof value === 'object' ? JSON.stringify(value) : String(value));
    return `<label class="${cls}"><span>${esc(label)}</span><input data-bind="${esc(path)}" type="${type}" value="${esc(valueText)}" ${step} ${min} ${max} ${disabled}>${hint}</label>`;
  }

  function pointFields(label, key, value) {
    const x = point(value) ? value[0] : '';
    const y = point(value) ? value[1] : '';
    const disabled = canWrite() ? '' : 'disabled';
    return `<div class="point-field"><span>${esc(label)}</span><div class="field-row"><label><small>X</small><input data-point="${esc(key)}" data-index="0" type="number" step="any" value="${esc(x)}" ${disabled}></label><label><small>Y</small><input data-point="${esc(key)}" data-index="1" type="number" step="any" value="${esc(y)}" ${disabled}></label></div></div>`;
  }

  function geometryEditor(geometry, prefix = 'geometry') {
    if (!geometry || typeof geometry !== 'object') return '<p class="inspect-empty">Geen geometrie.</p>';
    let out = `<div class="section-label">GEOMETRIE · ${esc((geometry.kind || '?').toUpperCase())}</div>`;
    out += field('Type', `${prefix}.kind`, geometry.kind, {kind:'select', options:['point','rect','polygon','segment']});
    if (geometry.kind === 'point') {
      out += `<div class="field-row">${field('X',`${prefix}.x`,geometry.x,{kind:'number'})}${field('Y',`${prefix}.y`,geometry.y,{kind:'number'})}</div>`;
    } else if (geometry.kind === 'rect') {
      out += `<div class="field-row">${field('X',`${prefix}.x`,geometry.x,{kind:'number'})}${field('Y',`${prefix}.y`,geometry.y,{kind:'number'})}</div>`;
      out += `<div class="field-row">${field('Breedte',`${prefix}.width`,geometry.width,{kind:'number',min:0.01})}${field('Hoogte',`${prefix}.height`,geometry.height,{kind:'number',min:0.01})}</div>`;
    } else {
      out += field('Hoekpunten [x,y]',`${prefix}.points`,geometry.points,{kind:'json',rows:5,fallback:[]});
      out += '<p class="check-help">Sleep hoekpunten op het canvas of bewerk de JSON-lijst. Een polygoon moet minstens drie punten hebben.</p>';
    }
    return out;
  }

  function sceneInspector(scene) {
    let out = `<div class="inspect-title"><i style="background:var(--cyan)"></i><div><h2>${esc(scene.name || scene.id)}</h2><small>SCÈNE · ${esc(scene.id)}</small></div></div>`;
    out += '<p class="check-help">Bron-scène, raw JSON en sidecars zijn read-only. Wijzigingen hieronder zijn MeasureFirst-voorstellen en invaliden eerdere reviewstappen.</p>';
    out += '<div class="section-label">SPELER & CANVAS</div>';
    out += `<div class="field-row">${field('Radius (px)','player.radius',scene.player?.radius,{kind:'number',min:0.01})}${field('Canvasbreedte','canvas.width',scene.canvas?.width,{kind:'number',min:1})}</div>`;
    out += `<div class="field-row">${field('Scale near','player.scaleNear',scene.player?.scaleNear,{kind:'number',min:0.01})}${field('Scale far','player.scaleFar',scene.player?.scaleFar,{kind:'number',min:0.01})}</div>`;
    out += pointFields('Spawn / voetanker','player.spawn',scene.player?.spawn);
    out += pointFields('Probe / gemeten standplek','player.probe',scene.player?.probe);
    out += field('Depth Y [min,max]','player.depthY',scene.player?.depthY,{kind:'json',rows:2,fallback:[]});
    out += field('Scènenotities','notes',scene.notes,{kind:'textarea',rows:3});
    if (scene.source) {
      out += '<div class="section-label">BRONPROVENANCE · ALLEEN-LEZEN</div>';
      out += `<div class="geometry-readout">${esc(scene.source.file || 'source')}\n${esc(scene.source.sha256 || '')}\ncombined ${esc(scene.source.combinedSha256 || '')}\n${(scene.source.sidecars || []).map(x => esc(x.file)+' · '+esc(x.sha256)).join('\n')}</div>`;
    }
    return out;
  }

  function elementInspector(item) {
    let out = `<div class="inspect-title"><i style="background:${esc(layerColors[item.layer] || '#8ea7ff')}"></i><div><h2>${esc(item.name || item.id)}</h2><small>GEOMETRIE · ${esc(item.id)}</small></div></div>`;
    if (item.sourcePath) out += `<div class="source-tag">${item.metadata?.referenceOnly ? 'REFERENCE-ONLY · ' : 'BRONPATH · '}${esc(item.sourcePath)}</div>`;
    out += field('Naam','name',item.name);
    out += `<div class="field-row">${field('Laag','layer',item.layer,{kind:'select',options:Object.keys(layerNames).map(id=>({value:id,label:layerNames[id]}))})}${field('Verificatie','verification',item.verification,{kind:'select',options:[{value:'open',label:'OPEN'},{value:'imported',label:'imported / niet gemeten'},{value:'measured',label:'measured · bewijs vereist'},{value:'not_applicable',label:'N/A · toelichting vereist'}]})}</div>`;
    out += `<div class="field-row">${field('Verplicht','required',item.required,{kind:'checkbox'})}${field('Zichtbaar','visible',item.visible,{kind:'checkbox'})}</div>`;
    out += geometryEditor(item.geometry);
    if (item.layer === 'interaction' || Object.keys(item.interaction || {}).length) {
      out += '<div class="section-label">INTERACTIE / VEILIGE APPROACH</div>';
      out += field('Action ID','interaction.actionId',item.interaction?.actionId || '');
      out += pointFields('Approach (spelercentrum)','interaction.approach',item.interaction?.approach);
      out += field('Bereik (px)','interaction.reach',item.interaction?.reach,{kind:'number',min:0.01});
    }
    out += field('Meetbewijs','evidence',item.evidence,{kind:'textarea',rows:3});
    out += field('Notities / N/A-motivering','notes',item.notes,{kind:'textarea',rows:3});
    out += `<div class="geometry-readout">bronPath: ${esc(item.sourcePath || 'nieuw voorstel')}\n${esc(item.metadata?.referenceOnly ? 'Sidecar is alleen referentie; niet actief in walk/collision-validatie.' : 'Source raw blijft ongewijzigd; geometry is een conceptmapping.')}</div>`;
    out += '<button class="small-btn danger" data-action="delete-selected">Verwijder voorstel</button>';
    return out;
  }

  function deviceInspector(item) {
    const scene = currentScene();
    const elements = scene.elements || [];
    let out = `<div class="inspect-title"><i style="background:var(--blue)"></i><div><h2>${esc(item.name || item.id)}</h2><small>APPARAAT · ${esc(item.kind || 'other')} · ${esc(item.id)}</small></div></div>`;
    out += `<p class="check-help">Apparaatmapping is OPEN totdat onderdeleninventaris, bewijs, gedeelde state en veilige interactie expliciet zijn gecontroleerd.</p>`;
    out += field('Naam','name',item.name);
    out += `<div class="field-row">${field('Type','kind',item.kind,{kind:'select',options:['terminal','cooler','patch','rack','rack_install','rack_repair','other']})}${field('Status','mappingStatus',item.mappingStatus,{kind:'select',options:[{value:'open',label:'OPEN'},{value:'done',label:'gemapt · bewijs vereist'},{value:'not_applicable',label:'N/A · toelichting vereist'}]})}</div>`;
    out += field('Gekoppeld element','elementId',item.elementId || '',{kind:'select',options:[{value:'',label:'— nog niet gekoppeld —'},...elements.map(e=>({value:e.id,label:e.name || e.id}))]});
    out += `<div class="field-row">${field('Inventarisstatus','inventoryStatus',item.inventoryStatus,{kind:'select',options:[{value:'open',label:'OPEN'},{value:'complete',label:'compleet · bewijs vereist'},{value:'not_applicable',label:'N/A · toelichting vereist'}]})}${field('Action ID','actionId',item.actionId || '')}</div>`;
    out += field('Gedeelde stateBinding','stateBinding',item.stateBinding || '');
    out += pointFields('Veilige approach','approach',item.approach);
    out += field('Reach (px)','reach',item.reach,{kind:'number',min:0.01});
    out += field('Mappingbewijs','evidence',item.evidence,{kind:'textarea',rows:3});
    out += field('Inventarisevidence','inventoryEvidence',item.inventoryEvidence,{kind:'textarea',rows:3});
    out += field('Open vragen (één per regel)','openQuestions',item.openQuestions,{kind:'lines',rows:4,hint:'Laat OPEN-vragen staan totdat je ze met bronbewijs hebt beantwoord.'});
    out += field('Notities','notes',item.notes,{kind:'textarea',rows:3});
    out += '<div class="section-label">ONDERDELEN</div>';
    out += `<p class="check-help">${(item.parts || []).length} onderdeel(en). Nieuwe onderdelen starten OPEN en krijgen geen verzonnen actie/state.</p>`;
    out += '<button class="small-btn" data-action="add-part">＋ Onderdeel toevoegen</button>';
    for (const part of item.parts || []) {
      out += `<button class="small-btn" data-action="select-part" data-id="${esc(part.id)}">${esc(part.name || part.id)} · ${esc(part.verification || 'open')}</button>`;
    }
    return out;
  }

  function partInspector(entity) {
    const item = entity.item;
    let out = `<div class="inspect-title"><i style="background:var(--blue)"></i><div><h2>${esc(item.name || item.id)}</h2><small>APPARAATONDERDEEL · ${esc(entity.owner?.name || entity.owner?.id || '')}</small></div></div>`;
    out += field('Naam','name',item.name);
    out += `<div class="field-row">${field('Type','type',item.type,{kind:'select',options:['screen','lcd','button','knob','meter','lamp','port','label','vent','other']})}${field('Verificatie','verification',item.verification,{kind:'select',options:[{value:'open',label:'OPEN'},{value:'imported',label:'imported / niet gemeten'},{value:'measured',label:'measured · bewijs vereist'},{value:'not_applicable',label:'N/A · toelichting vereist'}]})}</div>`;
    out += geometryEditor(item.geometry,'geometry');
    out += field('Action ID','actionId',item.actionId || '');
    out += field('State binding','stateBinding',item.stateBinding || '');
    out += field('Meetbewijs','evidence',item.evidence,{kind:'textarea',rows:3});
    out += field('Notities','notes',item.notes,{kind:'textarea',rows:3});
    if (item.sourcePath) out += `<div class="source-tag">BRONPATH · ${esc(item.sourcePath)}</div>`;
    out += '<button class="small-btn danger" data-action="delete-part">Verwijder onderdeel</button>';
    return out;
  }

  function cameraInspector(item) {
    const scene = currentScene();
    const devices = scene.devices || [];
    const parts = devices.flatMap(device => (device.parts || []).map(part => ({...part, ownerName:device.name || device.id})));
    let out = `<div class="inspect-title"><i style="background:var(--amber)"></i><div><h2>${esc(item.name || item.id)}</h2><small>CAMERA-ANKER · ${esc(item.status || 'OPEN')}</small></div></div>`;
    out += '<p class="open-warning">OPEN mapping. Een camera-anker is geen gemeten camera, implementatie, art- of runtime-goedkeuring.</p>';
    out += field('Naam','name',item.name);
    out += field('Apparaat','deviceId',item.deviceId,{kind:'select',options:[{value:'',label:'— kiezen —'},...devices.map(device=>({value:device.id,label:device.name || device.id}))]});
    out += field('Status','status',item.status,{kind:'select',options:[{value:'open',label:'OPEN'},{value:'done',label:'done · expliciet bewijs vereist'},{value:'not_applicable',label:'N/A · toelichting vereist'}]});
    out += pointFields('Camera position','position',item.position);
    out += pointFields('Camera target','target',item.target);
    out += `<div class="field-row">${field('Zoom','zoom',item.zoom,{kind:'number',min:0.01})}${field('Presentatie','presentation',item.presentation,{kind:'select',options:['fullscreen-first-person','inspection','orbit']})}</div>`;
    out += field('Viewport [w,h]','viewport',item.viewport,{kind:'json',rows:2,fallback:[720,540]});
    out += field('Object key','objectKey',item.objectKey || '');
    out += field('State binding','stateBinding',item.stateBinding || '');
    out += field('Onderdeel-ID’s [JSON]','partIds',item.partIds,{kind:'json',rows:3,fallback:[]});
    out += field('Klikzones [JSON]','clickZones',item.clickZones,{kind:'json',rows:4,fallback:[]});
    out += field('Meetbewijs','evidence',item.evidence,{kind:'textarea',rows:3});
    out += field('Notities / beperkingen','notes',item.notes,{kind:'textarea',rows:3});
    return out;
  }

  function animationInspector(item) {
    const scene = currentScene();
    const targetItems = item.targetType === 'device' ? (scene.devices || []).map(x=>({id:x.id,name:x.name||x.id})) : item.targetType === 'part' ? (scene.devices || []).flatMap(d=>(d.parts||[]).map(p=>({id:p.id,name:(d.name||d.id)+' / '+(p.name||p.id)}))) : (scene.elements || []).map(x=>({id:x.id,name:x.name||x.id}));
    let out = `<div class="inspect-title"><i style="background:var(--purple)"></i><div><h2>${esc(item.name || item.id)}</h2><small>ANIMATIE-ANKER · ${esc(item.status || 'OPEN')}</small></div></div>`;
    out += '<p class="open-warning">Bestaande brondata blijft OPEN. Geen animatie is hier geïmplementeerd of runtime-gekoppeld.</p>';
    out += field('Naam','name',item.name);
    out += `<div class="field-row">${field('Type','kind',item.kind,{kind:'select',options:['flicker','smoke','movement','screen','door','other']})}${field('Status','status',item.status,{kind:'select',options:[{value:'open',label:'OPEN'},{value:'reserved',label:'reserved · mapping, niet geïmplementeerd'},{value:'implemented',label:'implemented · bewijs vereist'},{value:'not_applicable',label:'N/A · toelichting vereist'}]})}</div>`;
    out += `<div class="field-row">${field('Doeltype','targetType',item.targetType,{kind:'select',options:['element','device','part']})}${field('Doel-ID','targetId',item.targetId,{kind:'select',options:targetItems.map(x=>({value:x.id,label:x.name}))})}</div>`;
    out += geometryEditor(item.anchor,'anchor');
    out += `<div class="field-row">${field('Trigger','trigger',item.trigger || '')}${field('State binding','stateBinding',item.stateBinding || '')}</div>`;
    out += `<div class="field-row">${field('Duur (s)','timing.duration',item.timing?.duration,{kind:'number',min:0.01})}${field('Loop','timing.loop',item.timing?.loop,{kind:'checkbox'})}</div>`;
    out += field('Meetbewijs / bron','evidence',item.evidence,{kind:'textarea',rows:3});
    out += field('Notities','notes',item.notes,{kind:'textarea',rows:3});
    if (item.sourcePath) out += `<div class="source-tag">BRONPATH · ${esc(item.sourcePath)}</div>`;
    return out;
  }

  function routeInspector(item) {
    let out = `<div class="inspect-title"><i style="background:var(--amber)"></i><div><h2>${esc(item.name || item.id)}</h2><small>ROUTE-SAMPLE · ${esc(item.status || 'OPEN')}</small></div></div>`;
    out += '<p class="open-warning">Route-sampling is geen bewijs van volledige bereikbaarheid of runtime-deurgedrag.</p>';
    out += field('Naam','name',item.name);
    out += field('Status','status',item.status,{kind:'select',options:[{value:'open',label:'OPEN'},{value:'done',label:'done · bewijs vereist'},{value:'not_applicable',label:'N/A · toelichting vereist'}]});
    out += field('Punten [[x,y],…]','points',item.points,{kind:'json',rows:6,fallback:[]});
    out += field('Sampleafstand (px)','sampleSpacing',item.sampleSpacing,{kind:'number',min:0.5,max:20});
    out += field('Vereist','required',item.required,{kind:'checkbox'});
    out += field('Meetbewijs','evidence',item.evidence,{kind:'textarea',rows:3});
    out += field('Beperkingen / notities','notes',item.notes,{kind:'textarea',rows:3});
    out += '<button class="small-btn danger" data-action="delete-selected">Verwijder route</button>';
    return out;
  }

  function renderInspector() {
    const root = $('#tab-inspect');
    const scene = currentScene();
    if (!root || !scene) return;
    const entity = findEntity();
    if (!entity || entity.type === 'scene') root.innerHTML = sceneInspector(scene);
    else if (entity.type === 'player') root.innerHTML = sceneInspector(scene);
    else if (entity.type === 'element') root.innerHTML = elementInspector(entity.item);
    else if (entity.type === 'device') root.innerHTML = deviceInspector(entity.item);
    else if (entity.type === 'part') root.innerHTML = partInspector(entity);
    else if (entity.type === 'camera') root.innerHTML = cameraInspector(entity.item);
    else if (entity.type === 'animation') root.innerHTML = animationInspector(entity.item);
    else if (entity.type === 'route') root.innerHTML = routeInspector(entity.item);
    else root.innerHTML = '<div class="inspect-empty">Selecteer een object, laag of speler.</div>';
  }

  function renderMeasurements() {
    const scene = currentScene();
    if (!scene) return;
    const root = $('#checklist');
    root.innerHTML = (scene.checklist || []).map(item => {
      const status = item.status || 'open';
      const klass = status === 'done' ? 'done' : status === 'not_applicable' ? 'na' : '';
      const disabled = canWrite() ? '' : 'disabled';
      return `<section class="check-item"><div class="check-head ${klass}"><i></i><strong>${esc(item.label || item.id)}</strong><span class="check-state">${esc(status === 'done' ? 'GEREGISTREERD' : status === 'not_applicable' ? 'N/A' : 'OPEN')}</span></div><div class="check-body"><p class="check-help">${esc(checklistHelp[item.id] || 'Leg de meting en bron vast.')}</p><label>Status<select data-checklist="${esc(item.id)}" data-field="status" ${disabled}><option value="open" ${status==='open'?'selected':''}>OPEN</option><option value="done" ${status==='done'?'selected':''}>gedaan · bewijs vereist</option><option value="not_applicable" ${status==='not_applicable'?'selected':''}>N/A · motivering vereist</option></select></label><label>Bewijs / bron<input data-checklist="${esc(item.id)}" data-field="evidence" value="${esc(item.evidence || '')}" ${disabled}></label><label>Notitie / N/A-motivering<textarea data-checklist="${esc(item.id)}" data-field="notes" ${disabled}>${esc(item.notes || '')}</textarea></label></div></section>`;
    }).join('');
    const devices = scene.devices || [];
    $('#device-measure').innerHTML = `<div class="device-measure"><h3>Apparaten & onderdelen</h3><p>${devices.length ? 'Selecteer een apparaat om onderdelen, inventaris, approach, bewijs en statebinding te bewerken.' : 'Geen geïmporteerd apparaat. Voeg alleen een OPEN voorstel toe als dat nodig is.'}</p>${devices.map(device=>`<button class="small-btn" data-select-device="${esc(device.id)}">${esc(device.name||device.id)} · ${esc(device.mappingStatus||'open')} · ${(device.parts||[]).length} delen</button>`).join('')}</div>`;
    let openCount = 0;
    for (const item of scene.checklist || []) if (item.status !== 'done' && item.status !== 'not_applicable') openCount++;
    for (const element of scene.elements || []) if (element.required && !['measured','not_applicable'].includes(element.verification)) openCount++;
    for (const device of devices) if (!['done','not_applicable'].includes(device.mappingStatus)) openCount++;
    for (const camera of scene.cameras || []) if (!['done','not_applicable'].includes(camera.status)) openCount++;
    for (const animation of scene.animations || []) if (!['reserved','implemented','not_applicable'].includes(animation.status)) openCount++;
    for (const route of scene.routes || []) if (!['done','not_applicable'].includes(route.status)) openCount++;
    $('#open-count').textContent = String(openCount);
    $('#measure-summary').textContent = state.dirty ? 'concept gewijzigd' : (state.doc.measurement?.status === 'registered' ? 'geregistreerd' : `${openCount} open`);
  }

  function renderGate() {
    if (!state.doc) return;
    const gate = state.doc.gate || {};
    const measurement = gate.measurement || {};
    const validation = gate.validation || {};
    const approval = gate.approval || {};
    const pending = state.dirty || state.saving || state.conflicted;
    const measured = !pending && measurement.status === 'complete';
    const validated = !pending && validation.status === 'passed';
    const approved = !pending && approval.status === 'approved';
    const steps = [
      ['gate-measure', measured, !measured, pending ? 'niet opgeslagen' : (measurement.status === 'complete' ? `door ${measurement.by || 'meter'}` : 'open meetpunten')],
      ['gate-validate', validated, measured && !validated, pending ? 'na opslaan opnieuw' : (validation.status === 'passed' ? 'hash actueel' : 'nog niet')],
      ['gate-approve', approved, validated && !approved, pending ? 'na opslaan opnieuw' : (approval.status === 'approved' ? `door ${approval.by || 'reviewer'}` : 'nog niet')],
      ['gate-generate', false, false, 'apart / uit']
    ];
    for (const [id, passed, active, summary] of steps) {
      const node = $('#'+id);
      node.classList.toggle('passed', passed);
      node.classList.toggle('active', active);
      node.classList.toggle('failed', state.conflicted && id === 'gate-measure');
      const small = node.querySelector('small');
      if (small) small.textContent = summary;
    }
    const box = $('#validation-box');
    box.classList.toggle('passed', validated);
    box.classList.toggle('failed', Boolean(state.report && !state.report.passed));
    let title = 'Nog niet gevalideerd';
    let detail = 'Meet eerst expliciet en sla alle meetpunten op.';
    if (state.conflicted) { title = 'Revisieconflict'; detail = 'Lokale wijziging behouden; kies bewust herladen of exporteren.'; }
    else if (pending) { title = state.saving ? 'Opslaan…' : 'Concept niet opgeslagen'; detail = 'Meting, validatie en goedkeuring gelden niet voor onopgeslagen wijzigingen.'; }
    else if (state.report) { title = state.report.passed ? 'Statische validatie geslaagd' : 'Statische validatie geblokkeerd'; detail = `${(state.report.errors || []).length} fout(en), ${(state.report.warnings || []).length} waarschuwing(en). Geen gameplay/art-approval.`; }
    else if (validated) { title = 'Hash gevalideerd'; detail = 'Nog geen expliciete revisiegoedkeuring.'; }
    else if (measured) { title = 'Meting geregistreerd'; detail = 'Valideer nu exact deze opgeslagen hash.'; }
    box.querySelector('strong').textContent = title;
    box.querySelector('p').textContent = detail;
    $('#validate-summary').textContent = pending ? 'na opslaan' : (validated ? 'hash actueel' : 'nog niet');
    $('#approve-summary').textContent = pending ? 'na opslaan' : (approved ? `door ${approval.by || 'reviewer'}` : 'nog niet');
    $('#revision').textContent = `r${state.revision}${pending ? ' · gewijzigd' : ''}`;
    $('#hash').textContent = pending ? 'niet opgeslagen' : (gate.contentHash ? gate.contentHash.slice(0,12)+'…' : '—');
    $('#hash').title = pending ? 'Hash wordt pas na server-side opslaan berekend.' : (gate.contentHash || 'Geen contenthash');
    $('#measure-btn').disabled = !canWrite() || pending;
    $('#validate-btn').disabled = !canWrite() || pending || !measured;
    $('#approve-btn').disabled = !canWrite() || pending || !validated;
    $('#generate-btn').disabled = true;
  }

  async function loadHistory() {
    try {
      const result = await api('/api/history?id=' + encodeURIComponent(state.projectId));
      state.history = result.items || [];
      renderHistory();
    } catch (_) { state.history = []; renderHistory(); }
  }

  function renderHistory() {
    const root = $('#history');
    if (!root) return;
    const current = state.doc ? `<div class="history-item"><b>Huidige revisie r${state.revision}${state.dirty?' · lokaal gewijzigd':''}</b><p>${esc(state.doc.updatedAt || 'nu')} · ${esc(state.doc.lastEditor || 'lokaal concept')}</p><code>${esc(state.doc.gate?.contentHash || 'hash pas na opslaan')}</code></div>` : '';
    const entries = state.history.map(item => `<div class="history-item"><b>Revisie r${esc(item.revision)} · ${esc(item.lastEditor || 'onbekend')}</b><p>${esc(item.updatedAt || '')}</p><code>${esc(item.contentHash || '')}</code></div>`).join('');
    root.innerHTML = current + (entries || '<p class="inspect-empty">Eerdere opgeslagen revisies verschijnen hier na een wijziging.</p>');
  }

  function loadBackground() {
    const scene = currentScene();
    const sourceUrl = String(scene?.background?.url || '');
    if (!sourceUrl || sourceUrl === state.backgroundUrl) return;
    state.backgroundUrl = sourceUrl;
    let parsed;
    try { parsed = new URL(sourceUrl, window.location.href); } catch (_) { state.backgroundImage = null; return; }
    // Only the workbench's same-origin, path-checked asset route is rendered.
    // Imported JSON cannot trigger arbitrary external browser requests.
    if (parsed.origin !== window.location.origin || parsed.pathname !== '/api/asset') { state.backgroundImage = null; return; }
    state.backgroundImage = new Image();
    state.backgroundImage.onload = draw;
    state.backgroundImage.onerror = () => { state.backgroundImage = null; draw(); };
    state.backgroundImage.src = parsed.pathname + parsed.search;
  }

  function getViewTransform() {
    const scene = currentScene();
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const worldW = Number(scene?.canvas?.width) || 720;
    const worldH = Number(scene?.canvas?.height) || 540;
    const fit = Math.min(width / worldW, height / worldH);
    const scale = fit * state.zoom;
    const x = (width - worldW * scale) / 2 + state.panX;
    const y = (height - worldH * scale) / 2 + state.panY;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    state.fitScale = fit;
    state.transform = {x,y,scale,w:width,h:height,dpr,worldW,worldH};
    return state.transform;
  }

  function resizeCanvas() {
    if (!canvas || !currentScene()) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    draw();
  }

  function toWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const t = getViewTransform();
    return [(clientX - rect.left - t.x) / t.scale, (clientY - rect.top - t.y) / t.scale];
  }

  function toScreen(world) {
    const t = state.transform;
    return [t.x + world[0] * t.scale, t.y + world[1] * t.scale];
  }

  function colorAlpha(color, alpha) {
    const hex = String(color || '#8ea7ff').replace('#','');
    if (/^[0-9a-f]{3}$/i.test(hex)) return `rgba(${parseInt(hex[0]+hex[0],16)},${parseInt(hex[1]+hex[1],16)},${parseInt(hex[2]+hex[2],16)},${alpha})`;
    if (/^[0-9a-f]{6}$/i.test(hex)) return `rgba(${parseInt(hex.slice(0,2),16)},${parseInt(hex.slice(2,4),16)},${parseInt(hex.slice(4,6),16)},${alpha})`;
    return `rgba(142,167,255,${alpha})`;
  }

  function geometryPath(context, geometry) {
    if (!geometry || typeof geometry !== 'object') return false;
    context.beginPath();
    if (geometry.kind === 'point' && finite(geometry.x) && finite(geometry.y)) {
      context.arc(Number(geometry.x),Number(geometry.y),4 / state.transform.scale,0,Math.PI*2);
      return true;
    }
    if (geometry.kind === 'rect' && [geometry.x,geometry.y,geometry.width,geometry.height].every(finite)) {
      context.rect(Number(geometry.x),Number(geometry.y),Number(geometry.width),Number(geometry.height));
      return true;
    }
    if ((geometry.kind === 'polygon' || geometry.kind === 'segment') && Array.isArray(geometry.points) && geometry.points.length) {
      const points = geometry.points.filter(point);
      if (!points.length) return false;
      context.moveTo(points[0][0],points[0][1]);
      points.slice(1).forEach(p=>context.lineTo(p[0],p[1]));
      if (geometry.kind === 'polygon' && points.length >= 3) context.closePath();
      return true;
    }
    return false;
  }

  function geometryCenter(geometry) {
    if (!geometry) return [0,0];
    if (geometry.kind === 'point') return [Number(geometry.x)||0,Number(geometry.y)||0];
    const pts = geometry.kind === 'rect' ? [[geometry.x,geometry.y],[geometry.x+geometry.width,geometry.y+geometry.height]] : geometry.points;
    if (!Array.isArray(pts) || !pts.length) return [0,0];
    const valid = pts.filter(point);
    if (!valid.length) return [0,0];
    return [valid.reduce((s,p)=>s+p[0],0)/valid.length,valid.reduce((s,p)=>s+p[1],0)/valid.length];
  }

  function selected(entity) {
    return state.selection?.type === entity.type && state.selection?.id === entity.id && (entity.type !== 'part' || state.selection?.ownerId === entity.ownerId);
  }
  function hovered(entity) {
    return state.hover?.type === entity.type && state.hover?.id === entity.id && (entity.type !== 'part' || state.hover?.ownerId === entity.ownerId);
  }

  function drawGrid(scene, t) {
    if (!state.view.grid) return;
    const step = 20;
    ctx.save();
    ctx.strokeStyle = '#243142'; ctx.lineWidth = 0.7 / t.scale;
    ctx.beginPath();
    for (let x=0; x<=t.worldW; x+=step) { ctx.moveTo(x,0); ctx.lineTo(x,t.worldH); }
    for (let y=0; y<=t.worldH; y+=step) { ctx.moveTo(0,y); ctx.lineTo(t.worldW,y); }
    ctx.stroke();
    ctx.strokeStyle = '#31435a'; ctx.lineWidth = 1.1 / t.scale;
    ctx.beginPath();
    for (let x=0; x<=t.worldW; x+=100) { ctx.moveTo(x,0); ctx.lineTo(x,t.worldH); }
    for (let y=0; y<=t.worldH; y+=100) { ctx.moveTo(0,y); ctx.lineTo(t.worldW,y); }
    ctx.stroke();
    ctx.restore();
  }

  function drawLabel(text, x, y, color = '#dce5f0') {
    const t = state.transform;
    const sx = t.x + x * t.scale;
    const sy = t.y + y * t.scale;
    ctx.save();
    ctx.setTransform(t.dpr,0,0,t.dpr,0,0);
    ctx.font = '10px ui-monospace,monospace';
    const width = ctx.measureText(text).width + 8;
    ctx.fillStyle = '#08101cdd'; ctx.fillRect(sx+4,sy-16,width,15);
    ctx.fillStyle = color; ctx.fillText(text,sx+8,sy-5);
    ctx.restore();
    ctx.setTransform(t.dpr,0,0,t.dpr,0,0);
    ctx.translate(t.x,t.y); ctx.scale(t.scale,t.scale);
  }

  function drawElement(element) {
    const layer = currentScene().layers.find(item=>item.id===element.layer);
    const sidecar = Boolean(element.metadata?.referenceOnly);
    if (layer?.visible === false || (element.visible === false && !sidecar) || (sidecar && !state.view.reference)) return;
    const color = layer?.color || layerColors[element.layer] || '#8ea7ff';
    const isSelected = selected({type:'element',id:element.id});
    const imported = element.verification === 'imported';
    ctx.save();
    ctx.globalAlpha = sidecar ? 0.42 : imported ? 0.77 : 0.92;
    ctx.strokeStyle = isSelected ? '#ffffff' : color;
    ctx.fillStyle = colorAlpha(color, isSelected ? 0.30 : (element.layer === 'reference' ? 0.04 : 0.15));
    ctx.lineWidth = (isSelected ? 2.7 : 1.7) / state.transform.scale;
    if (imported || sidecar || element.verification === 'open') ctx.setLineDash([5/state.transform.scale,3/state.transform.scale]);
    const ok = geometryPath(ctx,element.geometry);
    if (ok) {
      if (element.geometry.kind !== 'segment' && element.geometry.kind !== 'point') ctx.fill();
      ctx.stroke();
      const center = geometryCenter(element.geometry);
      if(isSelected||hovered({type:'element',id:element.id})) drawLabel(`${element.name || element.id}${imported ? ' · REF' : element.verification === 'measured' ? ' · MEASURED' : ' · OPEN'}`,center[0],center[1],color);
      if (isSelected) drawHandles(element.geometry);
    }
    if (element.interaction?.approach && point(element.interaction.approach)) {
      const [x,y] = element.interaction.approach;
      ctx.setLineDash([]); ctx.strokeStyle='#d98cff'; ctx.fillStyle='#d98cff'; ctx.lineWidth=2/state.transform.scale;
      ctx.beginPath();ctx.arc(x,y,5/state.transform.scale,0,Math.PI*2);ctx.stroke();
      if (finite(element.interaction.reach)) { ctx.globalAlpha=.2;ctx.beginPath();ctx.arc(x,y,Number(element.interaction.reach),0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1; }
    }
    ctx.restore();
  }

  function drawHandles(geometry) {
    const t = state.transform;
    const points = geometry?.kind === 'point' ? [[geometry.x,geometry.y]] : geometry?.kind === 'rect'
      ? [[geometry.x,geometry.y],[geometry.x+geometry.width,geometry.y],[geometry.x+geometry.width,geometry.y+geometry.height],[geometry.x,geometry.y+geometry.height]]
      : geometry?.points || [];
    ctx.save();ctx.setLineDash([]);ctx.fillStyle='#ffffff';ctx.strokeStyle='#132238';ctx.lineWidth=1/t.scale;
    points.filter(point).forEach(p=>{ctx.beginPath();ctx.arc(p[0],p[1],4/t.scale,0,Math.PI*2);ctx.fill();ctx.stroke();});ctx.restore();
  }

  function drawPlayer(scene) {
    if (!state.view.player) return;
    const radius = Number(scene.player?.radius) || 9;
    const spawn = scene.player?.spawn;
    const probe = scene.player?.probe;
    if (point(spawn)) {
      ctx.save();ctx.fillStyle='#5bd6d022';ctx.strokeStyle='#5bd6d0';ctx.lineWidth=2/state.transform.scale;
      ctx.beginPath();ctx.arc(spawn[0],spawn[1],radius,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(spawn[0]-radius*1.7,spawn[1]);ctx.lineTo(spawn[0]+radius*1.7,spawn[1]);ctx.moveTo(spawn[0],spawn[1]-radius*1.7);ctx.lineTo(spawn[0],spawn[1]+radius*1.7);ctx.stroke();
      drawLabel('SPAWN · radius '+radius,spawn[0],spawn[1],'#5bd6d0');ctx.restore();
    }
    if (point(probe) && (!point(spawn) || probe[0]!==spawn[0] || probe[1]!==spawn[1])) {
      ctx.save();ctx.strokeStyle='#efbd67';ctx.fillStyle='#efbd6722';ctx.lineWidth=1.8/state.transform.scale;ctx.setLineDash([4/state.transform.scale,3/state.transform.scale]);
      ctx.beginPath();ctx.arc(probe[0],probe[1],radius,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.setLineDash([]);
      ctx.beginPath();ctx.moveTo(probe[0]-radius,probe[1]);ctx.lineTo(probe[0]+radius,probe[1]);ctx.moveTo(probe[0],probe[1]-radius);ctx.lineTo(probe[0],probe[1]+radius);ctx.stroke();
      drawLabel('PROBE · OPEN',probe[0],probe[1],'#efbd67');ctx.restore();
    }
  }

  function drawEntities(scene) {
    for (const element of scene.elements || []) drawElement(element);
    for (const device of scene.devices || []) {
      const linked = scene.elements.find(e=>e.id===device.elementId);
      const geometry = linked?.geometry;
      const color = layerColors.device;
      const isSelected = selected({type:'device',id:device.id});
      if (geometry) {
        ctx.save();ctx.strokeStyle=isSelected?'#ffffff':color;ctx.fillStyle=colorAlpha(color,.08);ctx.lineWidth=(isSelected?2.5:1.4)/state.transform.scale;ctx.setLineDash([3/state.transform.scale,3/state.transform.scale]);
        if (geometryPath(ctx,geometry)) {ctx.stroke();}
        ctx.restore();
        const c=geometryCenter(geometry);if(isSelected||hovered({type:'device',id:device.id}))drawLabel(`${device.name||device.id} · ${device.mappingStatus||'OPEN'}`,c[0],c[1]-7,color);
      }
      for (const part of device.parts || []) {
        const chosen = selected({type:'part',id:part.id,ownerId:device.id});
        ctx.save();ctx.strokeStyle=chosen?'#ffffff':'#8ea7ff';ctx.fillStyle='#8ea7ff33';ctx.lineWidth=(chosen?2.4:1.5)/state.transform.scale;
        if (part.verification==='imported'||part.verification==='open') ctx.setLineDash([3/state.transform.scale,2/state.transform.scale]);
        if (geometryPath(ctx,part.geometry)) { if (!['point','segment'].includes(part.geometry.kind)) ctx.fill();ctx.stroke(); if(chosen)drawHandles(part.geometry); }
        const center=geometryCenter(part.geometry);if(chosen||hovered({type:'part',id:part.id,ownerId:device.id}))drawLabel(`${part.name||part.id} · ${part.verification||'OPEN'}`,center[0],center[1],'#8ea7ff');ctx.restore();
      }
      if (point(device.approach)) {
        const [x,y]=device.approach;
        ctx.save();ctx.strokeStyle=color;ctx.lineWidth=2/state.transform.scale;ctx.beginPath();ctx.arc(x,y,6/state.transform.scale,0,Math.PI*2);ctx.stroke();
        if(finite(device.reach)){ctx.globalAlpha=.16;ctx.beginPath();ctx.arc(x,y,Number(device.reach),0,Math.PI*2);ctx.stroke();}
        drawLabel(`${device.name||device.id} · approach OPEN`,x,y,color);ctx.restore();
      }
    }
    for (const camera of scene.cameras || []) {
      if (!point(camera.position)||!point(camera.target)) continue;
      const color=layerColors.camera; const chosen=selected({type:'camera',id:camera.id});
      ctx.save();ctx.strokeStyle=chosen?'#ffffff':color;ctx.fillStyle=colorAlpha(color,.15);ctx.lineWidth=(chosen?2.5:1.7)/state.transform.scale;ctx.setLineDash([5/state.transform.scale,3/state.transform.scale]);
      ctx.beginPath();ctx.moveTo(...camera.position);ctx.lineTo(...camera.target);ctx.stroke();ctx.setLineDash([]);
      for(const [i,p] of [camera.position,camera.target].entries()){ctx.beginPath();ctx.arc(p[0],p[1],5/state.transform.scale,0,Math.PI*2);ctx.fill();ctx.stroke();}
      if(chosen||hovered({type:'camera',id:camera.id}))drawLabel(`${camera.name||camera.id} · CAMERA OPEN`,camera.position[0],camera.position[1],color);ctx.restore();
    }
    for (const animation of scene.animations || []) {
      const anchor=animation.anchor; if (!anchor) continue;
      const color=layerColors.animation;const chosen=selected({type:'animation',id:animation.id});
      ctx.save();ctx.strokeStyle=chosen?'#ffffff':color;ctx.fillStyle=colorAlpha(color,.22);ctx.lineWidth=(chosen?2.6:1.7)/state.transform.scale;
      if(anchor.kind==='point'&&finite(anchor.x)&&finite(anchor.y)){
        const size=7/state.transform.scale;ctx.beginPath();ctx.moveTo(anchor.x,anchor.y-size);ctx.lineTo(anchor.x+size,anchor.y);ctx.lineTo(anchor.x,anchor.y+size);ctx.lineTo(anchor.x-size,anchor.y);ctx.closePath();ctx.fill();ctx.stroke();
        if(chosen||hovered({type:'animation',id:animation.id}))drawLabel(`${animation.name||animation.id} · OPEN`,anchor.x,anchor.y,color);
      } else if(geometryPath(ctx,anchor)){ctx.setLineDash([3/state.transform.scale,2/state.transform.scale]);ctx.stroke();}
      ctx.restore();
    }
    for (const route of scene.routes || []) {
      if (!Array.isArray(route.points)||route.points.length<2) continue;
      const color=route.status==='done'?'#68d5a2':'#efbd67';const chosen=selected({type:'route',id:route.id});
      ctx.save();ctx.strokeStyle=color;ctx.globalAlpha=.17;ctx.lineWidth=Math.max(1,2*(Number(scene.player?.radius)||9));ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(...route.points[0]);route.points.slice(1).filter(point).forEach(p=>ctx.lineTo(...p));ctx.stroke();
      ctx.globalAlpha=1;ctx.lineWidth=(chosen?3:2)/state.transform.scale;ctx.setLineDash([6/state.transform.scale,3/state.transform.scale]);ctx.beginPath();ctx.moveTo(...route.points[0]);route.points.slice(1).filter(point).forEach(p=>ctx.lineTo(...p));ctx.stroke();ctx.setLineDash([]);
      if(chosen)drawHandles({kind:'segment',points:route.points});if(chosen||hovered({type:'route',id:route.id}))drawLabel(`${route.name||route.id} · route ${route.status||'OPEN'}`,route.points[0][0],route.points[0][1],color);ctx.restore();
    }
  }

  function drawRemote() {
    const t=state.transform;
    for(const client of state.presence||[]) {
      if(client.id===state.clientId || !client.selection || client.selection.sceneId!==state.sceneId || !point(client.selection.cursor)) continue;
      const [x,y]=client.selection.cursor;
      ctx.save();ctx.strokeStyle=client.color||'#8ea7ff';ctx.fillStyle=client.color||'#8ea7ff';ctx.lineWidth=2/t.scale;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+8/t.scale,y+17/t.scale);ctx.lineTo(x+4/t.scale,y+15/t.scale);ctx.lineTo(x+1/t.scale,y+20/t.scale);ctx.lineTo(x-2/t.scale,y+18/t.scale);ctx.lineTo(x+1/t.scale,y+14/t.scale);ctx.closePath();ctx.fill();
      drawLabel(client.name||'Kijker',x+7/t.scale,y+15/t.scale,client.color||'#8ea7ff');ctx.restore();
    }
  }

  function drawDraft() {
    const scene=currentScene();if(!scene)return;
    const color=layerColors[state.activeLayer]||layerColors.walk;
    if(state.tool==='rect'&&state.rectStart&&state.drag?.current){
      const [x1,y1]=state.rectStart,[x2,y2]=state.drag.current;ctx.save();ctx.strokeStyle=color;ctx.fillStyle=colorAlpha(color,.2);ctx.setLineDash([4/state.transform.scale,3/state.transform.scale]);ctx.lineWidth=2/state.transform.scale;ctx.beginPath();ctx.rect(Math.min(x1,x2),Math.min(y1,y2),Math.abs(x2-x1),Math.abs(y2-y1));ctx.fill();ctx.stroke();ctx.restore();
    }
    if(state.points.length){
      ctx.save();ctx.strokeStyle=state.tool==='route'?'#efbd67':color;ctx.fillStyle=state.tool==='route'?'#efbd67':color;ctx.lineWidth=2/state.transform.scale;ctx.setLineDash([5/state.transform.scale,3/state.transform.scale]);ctx.beginPath();ctx.moveTo(...state.points[0]);state.points.slice(1).forEach(p=>ctx.lineTo(...p));if(state.drag?.current)ctx.lineTo(...state.drag.current);ctx.stroke();ctx.setLineDash([]);state.points.forEach(p=>{ctx.beginPath();ctx.arc(p[0],p[1],3/state.transform.scale,0,Math.PI*2);ctx.fill();});ctx.restore();
    }
  }

  function draw() {
    if(!canvas||!ctx||!currentScene())return;
    const t=getViewTransform();
    ctx.setTransform(t.dpr,0,0,t.dpr,0,0);
    ctx.fillStyle='#090d13';ctx.fillRect(0,0,t.w,t.h);
    ctx.save();ctx.translate(t.x,t.y);ctx.scale(t.scale,t.scale);
    const scene=currentScene();
    if(state.view.background&&scene.background?.enabled&&state.backgroundImage?.complete&&state.backgroundImage.naturalWidth){
      ctx.globalAlpha=.76;ctx.drawImage(state.backgroundImage,0,0,t.worldW,t.worldH);ctx.globalAlpha=1;
    }
    if(state.view.grid)drawGrid(scene,t);
    ctx.strokeStyle='#536275';ctx.lineWidth=1/t.scale;ctx.strokeRect(0,0,t.worldW,t.worldH);
    drawPlayer(scene);
    drawEntities(scene);
    drawDraft();
    drawRemote();
    ctx.restore();
  }

  function geometryDistance(p, geometry) {
    if(!geometry)return Infinity;
    if(geometry.kind==='point')return Math.hypot(p[0]-geometry.x,p[1]-geometry.y);
    if(geometry.kind==='rect'){
      const x=Number(geometry.x),y=Number(geometry.y),w=Number(geometry.width),h=Number(geometry.height);
      if(p[0]>=x&&p[0]<=x+w&&p[1]>=y&&p[1]<=y+h)return 0;
      const dx=Math.max(x-p[0],0,p[0]-(x+w)),dy=Math.max(y-p[1],0,p[1]-(y+h));return Math.hypot(dx,dy);
    }
    const points=geometry.points||[];
    if(geometry.kind==='polygon'&&pointInPolygon(p,points))return 0;
    let best=Infinity;
    for(let i=0;i<points.length-1;i++)best=Math.min(best,segmentDistance(p,points[i],points[i+1]));
    if(geometry.kind==='polygon'&&points.length>2)best=Math.min(best,segmentDistance(p,points.at(-1),points[0]));
    return best;
  }
  function segmentDistance(p,a,b){if(!point(a)||!point(b))return Infinity;const dx=b[0]-a[0],dy=b[1]-a[1],den=dx*dx+dy*dy;const t=den?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/den)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);}
  function pointInPolygon(p,points){let inside=false;if(!Array.isArray(points)||points.length<3)return false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j];if(!point(a)||!point(b))continue;const intersect=((a[1]>p[1])!==(b[1]>p[1]))&&(p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]);if(intersect)inside=!inside;}return inside;}

  function hitTest(world) {
    const scene=currentScene();if(!scene)return null;
    const threshold=7/state.transform.scale;
    const entities=allEntities(scene);
    for(let i=entities.length-1;i>=0;i--){
      const e=entities[i],item=e.item;
      if(e.type==='element'){
        const layer=scene.layers.find(x=>x.id===item.layer);
        const sidecar=Boolean(item.metadata?.referenceOnly);
        if((item.visible===false&&!sidecar)||layer?.visible===false||(sidecar&&!state.view.reference))continue;
        if(geometryDistance(world,item.geometry)<=threshold)return {type:'element',id:e.id};
      } else if(e.type==='part'){
        if(geometryDistance(world,item.geometry)<=threshold)return {type:'part',id:e.id,ownerId:e.ownerId};
      } else if(e.type==='camera'){
        if(point(item.position)&&Math.hypot(world[0]-item.position[0],world[1]-item.position[1])<=threshold*2)return {type:'camera',id:e.id};
        if(point(item.target)&&Math.hypot(world[0]-item.target[0],world[1]-item.target[1])<=threshold*2)return {type:'camera',id:e.id};
      } else if(e.type==='animation'){
        if(item.anchor&&geometryDistance(world,item.anchor)<=threshold*2)return {type:'animation',id:e.id};
      } else if(e.type==='route'){
        if(item.points?.some(p=>point(p)&&Math.hypot(world[0]-p[0],world[1]-p[1])<=threshold*2)||item.points?.slice(0,-1).some((p,i)=>segmentDistance(world,p,item.points[i+1])<=threshold))return {type:'route',id:e.id};
      } else if(e.type==='device'){
        const linked=scene.elements.find(x=>x.id===item.elementId);
        if((point(item.approach)&&Math.hypot(world[0]-item.approach[0],world[1]-item.approach[1])<=threshold*2)||(linked&&geometryDistance(world,linked.geometry)<=threshold))return {type:'device',id:e.id};
      }
    }
    const player=scene.player||{};
    if(point(player.probe)&&Math.hypot(world[0]-player.probe[0],world[1]-player.probe[1])<=threshold*1.5)return {type:'player',id:'player',handle:'probe'};
    if(point(player.spawn)&&Math.hypot(world[0]-player.spawn[0],world[1]-player.spawn[1])<=threshold*1.5)return {type:'player',id:'player',handle:'spawn'};
    return null;
  }

  function selectionHandle(world, selection) {
    const entity=findEntity(selection);if(!entity)return null;
    const item=entity.item;const threshold=10/state.transform.scale;
    let geometry=null,points=[];
    if(entity.type==='element'||entity.type==='part')geometry=item.geometry;
    else if(entity.type==='animation')geometry=item.anchor;
    else if(entity.type==='route'){
      points=item.points||[];
      const i=points.findIndex(p=>point(p)&&Math.hypot(world[0]-p[0],world[1]-p[1])<=threshold);
      if(i>=0)return {kind:'route-point',index:i};
      return null;
    } else if(entity.type==='camera'){
      for(const [key,p] of [['position',item.position],['target',item.target]])if(point(p)&&Math.hypot(world[0]-p[0],world[1]-p[1])<=threshold)return {kind:'field-point',key};
      return null;
    } else if(entity.type==='device'){
      if(point(item.approach)&&Math.hypot(world[0]-item.approach[0],world[1]-item.approach[1])<=threshold)return {kind:'field-point',key:'approach'};
      return null;
    } else if(entity.type==='player'){
      for(const [key,p] of [['spawn',item.spawn],['probe',item.probe]])if(point(p)&&Math.hypot(world[0]-p[0],world[1]-p[1])<=threshold)return {kind:'player-point',key};
      return null;
    } else return null;
    if(!geometry)return null;
    if(geometry.kind==='point')points=[[geometry.x,geometry.y]];
    else if(geometry.kind==='rect')points=[[geometry.x,geometry.y],[geometry.x+geometry.width,geometry.y],[geometry.x+geometry.width,geometry.y+geometry.height],[geometry.x,geometry.y+geometry.height]];
    else points=geometry.points||[];
    const i=points.findIndex(p=>point(p)&&Math.hypot(world[0]-p[0],world[1]-p[1])<=threshold);
    return i>=0 ? {kind:'geometry-vertex',index:i} : null;
  }

  function resolvePath(object, path) {
    return path.split('.').reduce((value,key)=>value == null ? undefined : value[key],object);
  }
  function setPath(object, path, value) {
    const parts=path.split('.');let target=object;
    for(let i=0;i<parts.length-1;i++){
      const key=parts[i];
      if(target[key]==null)target[key]=/^\d+$/.test(parts[i+1])?[]:{};
      target=target[key];
    }
    target[parts.at(-1)]=value;
  }

  function updateSelectionField(path, raw, kind) {
    const entity=findEntity();if(!entity)return;
    if(entity.type==='player'&&path.startsWith('player.'))path=path.slice('player.'.length);
    let value=raw;
    if(kind==='checkbox')value=Boolean(raw);
    else if(kind==='number')value=raw===''?null:Number(raw);
    else if(kind==='json'){
      try{value=JSON.parse(raw);}catch(error){toast('Ongeldige JSON: '+error.message,true);return false;}
    } else if(kind==='lines') value=raw.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    if(path.endsWith('.kind') && ['geometry','anchor'].includes(path.split('.').at(-2))) {
      const parentPath=path.slice(0,path.lastIndexOf('.'));
      const oldGeometry=resolvePath(entity.item,parentPath)||{};
      setPath(entity.item,parentPath,convertGeometry(oldGeometry,value));
    } else setPath(entity.item,path,value);
    if(entity.type==='animation'&&path==='targetType') {
      const scene=currentScene();
      const options=value==='device'?scene.devices:value==='part'?scene.devices.flatMap(device=>device.parts||[]):scene.elements;
      entity.item.targetId=options[0]?.id||'';
    }
    if(entity.type==='scene'&&path.startsWith('player.'))state.selection={type:'scene',id:'scene'};
    return true;
  }

  function markDirty(message='Lokale conceptwijziging') {
    if(state.suppressSave)return;
    if(!canWrite()){toast(state.serverReadOnly?'Server is alleen-lezen.':'Plak eerst een editor-token om te schrijven.',true);return;}
    if(state.localSnapshot && state.doc) { state.undoStack.push(clone(state.localSnapshot)); if(state.undoStack.length>60)state.undoStack.shift(); state.redoStack=[]; }
    state.version++;
    state.dirty=true;
    state.localSnapshot=clone(state.doc);
    state.report=null;
    if(state.doc) delete state.doc.gate;
    renderSceneHeader();renderObjects();renderLayers();renderInspector();renderMeasurements();renderHistory();renderGate();draw();
    $('#undo').disabled=!state.undoStack.length;$('#redo').disabled=!state.redoStack.length;
    setStatus(message+' · wordt opgeslagen…');
    clearTimeout(state.timer);
    state.timer=setTimeout(flushSave,650);
  }

  async function flushSave() {
    clearTimeout(state.timer);state.timer=null;
    if(!state.dirty||state.saving||!state.doc||!canWrite()||state.conflicted)return;
    const sentVersion=state.version;
    const submitted=clone(state.doc);
    state.saving=true;
    renderGate();
    setStatus(`Opslaan r${state.revision}…`);
    try {
      const result=await api('/api/draft',{method:'POST',body:JSON.stringify({id:state.projectId,baseRevision:state.revision,document:submitted,editor:currentEditor()})});
      state.revision=result.revision;
      state.sourceHash=result.sourceHash;
      if(state.version===sentVersion){
        state.doc=result.document;
        state.localSnapshot=clone(result.document);
        state.dirty=false;
        state.report=null;
        setStatus(`Opgeslagen · revisie ${state.revision}`);
      } else {
        state.dirty=true;
        state.saveAgain=true;
      }
      state.saving=false;
      renderAll();
      await loadHistory();
      if(state.saveAgain){state.saveAgain=false;setTimeout(flushSave,30);}
    } catch(error) {
      state.saving=false;
      if(error.status===409){state.conflicted=true;setStatus('Revisieconflict · niet automatisch samengevoegd',true);toast(error.message+' Exporteer je lokale JSON, herlaad de serverrevisie en voeg bewust samen.',true);}
      else if(error.status===403){state.authRequired=true;state.serverReadOnly=error.data?.code==='READ_ONLY';toast(error.message,true);}
      else toast(error.message,true);
      updateAuthUi();renderGate();renderSceneHeader();
    }
  }

  async function saveNow() {
    if(!state.dirty)return true;
    await flushSave();
    return !state.dirty&&!state.conflicted;
  }

  function currentEditor() { return (state.editor || '').trim().slice(0,80) || 'Kijker'; }

  async function registerMeasure() {
    if(!state.doc||!canWrite())return;
    if(!$('#measure-confirm').checked){toast('Bevestig eerst dat je de revisie werkelijk hebt bekeken.',true);return;}
    const name=$('#measurer-name').value.trim();
    if(!name){toast('Naam van de meter is verplicht.',true);return;}
    const ok=await saveNow();if(!ok)return;
    try{
      setStatus('Meting controleren…');
      const result=await api('/api/measure',{method:'POST',body:JSON.stringify({id:state.projectId,baseRevision:state.revision,by:name,note:$('#measure-note').value,editor:currentEditor()})});
      state.doc=result.document;state.revision=result.revision;state.report=null;state.dirty=false;
      $('#measure-dialog').close();$('#measure-confirm').checked=false;
      renderAll();await loadHistory();
      setStatus('Expliciete meting geregistreerd · valideer daarna deze hash');
      toast('Meting geregistreerd op de opgeslagen revisie. Dit is geen art- of gameplaygoedkeuring.');
    }catch(error){
      const blockedReport=error.data?.report||null;state.report=null;renderGate();
      toast(error.message+(blockedReport?.measurementIssues?.length?' · open punten: '+blockedReport.measurementIssues.slice(0,3).join('; '):''),true);
      setStatus('Meting geblokkeerd',true);
    }
  }

  async function runValidation() {
    if(!state.doc||!canWrite())return;
    const ok=await saveNow();if(!ok)return;
    try{
      setStatus('Server-side validatie…');
      const result=await api('/api/validate',{method:'POST',body:JSON.stringify({id:state.projectId,baseRevision:state.revision,editor:currentEditor()})});
      state.doc=result.document;state.revision=result.revision;state.report=result.report||null;
      renderAll();await loadHistory();
      if(state.report?.passed){setStatus('Statische validatie geslaagd · geen gameplay/art-approval');toast('Validatie is hash-gebonden. Dit bewijst geen runtime, artkwaliteit of playtest.');}
      else{setStatus('Validatie geblokkeerd',true);toast((state.report?.errors||[]).slice(0,2).join(' · ')||'Validatie is niet geslaagd.',true);}
    }catch(error){state.report=error.data?.report||null;renderGate();toast(error.message,true);setStatus('Validatie geblokkeerd',true);}
  }

  async function registerApproval() {
    if(!state.doc||!canWrite())return;
    if(!$('#approve-confirm').checked){toast('Bevestig dat je de huidige revisie en beperkingen hebt gecontroleerd.',true);return;}
    const name=$('#approver-name').value.trim(),note=$('#approve-note').value.trim();
    if(!name||!note){toast('Naam en motivering zijn verplicht.',true);return;}
    const ok=await saveNow();if(!ok)return;
    try{
      const result=await api('/api/approve',{method:'POST',body:JSON.stringify({id:state.projectId,baseRevision:state.revision,decision:'approved',by:name,note})});
      state.doc=result.document;state.revision=result.revision;state.dirty=false;$('#approve-dialog').close();$('#approve-confirm').checked=false;
      renderAll();await loadHistory();setStatus('Expliciete revisiegoedkeuring geregistreerd · generatie blijft uit');toast('Goedgekeurd voor een latere, afzonderlijke artscope. Er is niets gegenereerd of toegepast.');
    }catch(error){toast(error.message,true);setStatus('Goedkeuring geblokkeerd',true);}
  }

  function newId(prefix, arrays) {
    const used=new Set();
    for(const array of arrays)for(const item of array||[])if(item?.id)used.add(item.id);
    let n=1;while(used.has(`${prefix}-${n}`))n++;return `${prefix}-${n}`;
  }

  function addElement(kind, geometry) {
    const scene=currentScene();if(!scene)return;
    const id=newId('proposal',[scene.elements,scene.devices,scene.cameras,scene.animations,scene.routes]);
    const name=`${layerNames[state.activeLayer]||state.activeLayer} · ${id}`;
    const element={id,name,layer:state.activeLayer,geometry:clone(geometry),verification:'open',evidence:'',notes:'Nieuw MeasureFirst-voorstel; nog niet gemeten.',required:['walk','collision','occlusion','interaction','device'].includes(state.activeLayer),visible:true,locked:false,sourcePath:null,metadata:{createdBy:'measurefirst-workbench'},interaction:{}};
    scene.elements.push(element);state.selection={type:'element',id};state.tool='select';state.points=[];state.rectStart=null;syncToolButtons();markDirty('Geometrievoorstel toegevoegd');
  }

  function finishPolygon() {
    if(state.tool!=='polygon'||state.points.length<3){if(state.points.length)toast('Een polygoon vereist minimaal drie hoekpunten.',true);return;}
    const points=state.points.map(p=>[...p]);
    addElement('polygon',{kind:'polygon',points});
  }

  function finishRoute() {
    if(state.tool!=='route'||state.points.length<2){if(state.points.length)toast('Een route vereist minimaal twee punten.',true);return;}
    const scene=currentScene();
    const id=newId('route',[scene.elements,scene.devices,scene.cameras,scene.animations,scene.routes]);
    scene.routes.push({id,name:`Route ${id}`,points:state.points.map(p=>[...p]),required:true,status:'open',evidence:'',notes:'OPEN routevoorstel; samplecontrole is geen volledige bereikbaarheidstest.',method:'circle-sweep-sample',stateBinding:'',sampleSpacing:Math.max(1,(Number(scene.player?.radius)||9)/2)});
    state.selection={type:'route',id};state.points=[];state.tool='select';syncToolButtons();markDirty('OPEN routevoorstel toegevoegd');
  }

  function createDevice() {
    const scene=currentScene();if(!scene)return;
    const selectedEntity=findEntity();
    const linked=selectedEntity?.type==='element'?selectedEntity.item.id:'';
    const id=newId('device',[scene.elements,scene.devices,scene.cameras,scene.animations,scene.routes]);
    const device={id,elementId:linked,objectKey:'',name:`Nieuw apparaat ${scene.devices.length+1}`,kind:'other',required:true,mappingStatus:'open',inventoryStatus:'open',inventoryEvidence:'',actionId:'',stateBinding:'',approach:null,reach:null,evidence:'',notes:'OPEN voorstel; inventaris en gedeelde toestand nog vast te leggen.',openQuestions:['Welke bestaande objectactie en state horen hierbij?','Welke onderdelen zijn zichtbaar en interactief?'],parts:[]};
    scene.devices.push(device);state.selection={type:'device',id};markDirty('OPEN apparaatvoorstel toegevoegd');
  }

  function createCamera() {
    const scene=currentScene();if(!scene)return;
    if(!scene.devices?.length){toast('Maak of selecteer eerst een apparaat om aan de camera te koppelen.',true);return;}
    const id=newId('camera',[scene.elements,scene.devices,scene.cameras,scene.animations,scene.routes]);
    const center=[(Number(scene.canvas?.width)||720)/2,(Number(scene.canvas?.height)||540)/2];
    const device=scene.devices[0];
    const camera={id,name:`Camera ${scene.cameras.length+1} · OPEN`,deviceId:device.id,objectKey:device.objectKey||'',stateBinding:device.stateBinding||'',partIds:[],position:[center[0],center[1]+40],target:center,zoom:2,viewport:[Number(scene.canvas?.width)||720,Number(scene.canvas?.height)||540],presentation:'fullscreen-first-person',clickZones:[],required:true,status:'open',evidence:'',notes:'OPEN camera-anker; niet gemeten of geïmplementeerd.'};
    scene.cameras.push(camera);state.selection={type:'camera',id};markDirty('OPEN camera-anker toegevoegd');
  }

  function targetGeometry(type,id,scene) {
    if(type==='element')return scene.elements.find(x=>x.id===id)?.geometry;
    if(type==='device') {const device=scene.devices.find(x=>x.id===id);return scene.elements.find(x=>x.id===device?.elementId)?.geometry;}
    if(type==='part') {for(const device of scene.devices) {const part=device.parts?.find(x=>x.id===id);if(part)return part.geometry;}}
    return null;
  }

  function createAnimation() {
    const scene=currentScene();if(!scene)return;
    let type='element',id='';
    if(state.selection?.type==='element'){id=state.selection.id;}
    else if(state.selection?.type==='device'){type='device';id=state.selection.id;}
    else if(state.selection?.type==='part'){type='part';id=state.selection.id;}
    if(!id&&scene.elements?.length)id=scene.elements[0].id;
    if(!id&&!scene.devices?.length){toast('Selecteer eerst een element/apparaat/onderdeel als animatiedoel.',true);return;}
    if(!id&&scene.devices?.length){type='device';id=scene.devices[0].id;}
    const geometry=targetGeometry(type,id,scene);const center=geometryCenter(geometry||{kind:'point',x:360,y:270});
    const aid=newId('animation',[scene.elements,scene.devices,scene.cameras,scene.animations,scene.routes]);
    scene.animations.push({id:aid,name:`Animatie ${scene.animations.length+1} · OPEN`,kind:'other',targetType:type,targetId:id,anchor:{kind:'point',x:center[0],y:center[1]},layer:'animation',trigger:'',stateBinding:'',timing:{duration:1,loop:true},required:true,status:'open',evidence:'',notes:'OPEN anchor; trigger, timing en runtime-koppeling niet geïmplementeerd.'});
    state.selection={type:'animation',id:aid};markDirty('OPEN animatie-anker toegevoegd');
  }

  function addPart() {
    const entity=findEntity();if(!entity||entity.type!=='device')return;
    const device=entity.item;
    const name=prompt('Naam van het onderdeel','Nieuw onderdeel');if(!name)return;
    const typeInput=(prompt('Type: screen, lcd, button, knob, meter, lamp, port, label, vent, other','button')||'button').trim();
    const types=['screen','lcd','button','knob','meter','lamp','port','label','vent','other'];
    const type=types.includes(typeInput)?typeInput:'other';
    const scene=currentScene();const linked=scene.elements.find(x=>x.id===device.elementId);
    const at=geometryCenter(linked?.geometry||{kind:'point',x:(scene.canvas.width||720)/2,y:(scene.canvas.height||540)/2});
    const id=newId('part',[(scene.devices||[]).flatMap(item=>item.parts||[])]);
    const part={id,name:name.trim(),type,geometry:{kind:'point',x:at[0],y:at[1]},actionId:'',stateBinding:'',required:true,verification:'open',evidence:'',notes:'OPEN onderdeelvoorstel; positie, actie en state nog meten.',sourcePath:null};
    device.parts=device.parts||[];device.parts.push(part);state.selection={type:'part',id,ownerId:device.id};markDirty('OPEN apparaatonderdeel toegevoegd');
  }

  function deleteSelected() {
    const entity=findEntity();if(!entity)return;
    if(!confirm(`Verwijder ${itemLabel(entity)} uit dit MeasureFirst-concept? Bronbestanden worden niet gewijzigd.`))return;
    const scene=currentScene();
    if(entity.type==='element'){
      if(entity.item.sourcePath){toast('Bronafgeleide geometrie kan niet worden verwijderd; verberg haar of voeg een los voorstel toe.',true);return;}
      scene.elements=scene.elements.filter(x=>x.id!==entity.id);
    } else if(entity.type==='route')scene.routes=scene.routes.filter(x=>x.id!==entity.id);
    else if(entity.type==='part'){
      const owner=scene.devices.find(x=>x.id===entity.ownerId);owner.parts=owner.parts.filter(x=>x.id!==entity.id);
      for(const camera of scene.cameras)camera.partIds=(camera.partIds||[]).filter(id=>id!==entity.id);
      for(const animation of scene.animations)if(animation.targetType==='part'&&animation.targetId===entity.id){animation.status='open';animation.targetId='';}
    } else if(entity.type==='device'){
      scene.devices=scene.devices.filter(x=>x.id!==entity.id);
      scene.cameras=scene.cameras.filter(x=>x.deviceId!==entity.id);
      for(const animation of scene.animations)if(animation.targetType==='device'&&animation.targetId===entity.id){animation.status='open';animation.targetId='';}
    } else if(entity.type==='camera')scene.cameras=scene.cameras.filter(x=>x.id!==entity.id);
    else if(entity.type==='animation')scene.animations=scene.animations.filter(x=>x.id!==entity.id);
    state.selection={type:'scene',id:'scene'};markDirty('Conceptobject verwijderd');
  }

  function applyDrag(world) {
    if(!state.drag||!state.doc)return;
    state.drag.current=world;
    if(state.tool==='rect'&&state.drag.kind==='draw-rect'){draw();return;}
    const entity=findEntity(state.drag.selection);if(!entity)return;
    const start=state.drag.startWorld,dx=world[0]-start[0],dy=world[1]-start[1];
    if(Math.hypot(dx,dy)<0.25/state.transform.scale)return draw();
    state.drag.didMove=true;
    const item=entity.item,handle=state.drag.handle;
    if(handle?.kind==='player-point'){
      item[handle.key]=[world[0],world[1]];
    } else if(handle?.kind==='field-point'){
      item[handle.key]=[world[0],world[1]];
    } else if(handle?.kind==='route-point'){
      item.points[handle.index]=[world[0],world[1]];
    } else {
      const geometry=entity.type==='element'||entity.type==='part'?item.geometry:entity.type==='animation'?item.anchor:null;
      if(!geometry)return;
      if(handle?.kind==='geometry-vertex'){
        if(geometry.kind==='point'){geometry.x=world[0];geometry.y=world[1];}
        else if(geometry.kind==='rect'){
          const corners=[[geometry.x,geometry.y],[geometry.x+geometry.width,geometry.y],[geometry.x+geometry.width,geometry.y+geometry.height],[geometry.x,geometry.y+geometry.height]];
          const opposite=corners[(handle.index+2)%4];
          geometry.x=Math.min(opposite[0],world[0]);geometry.y=Math.min(opposite[1],world[1]);geometry.width=Math.abs(world[0]-opposite[0]);geometry.height=Math.abs(world[1]-opposite[1]);
        } else if(geometry.points?.[handle.index])geometry.points[handle.index]=[world[0],world[1]];
      } else if(handle?.kind==='move-geometry'){
        if(geometry.kind==='point'){geometry.x+=dx;geometry.y+=dy;}
        else if(geometry.kind==='rect'){geometry.x+=dx;geometry.y+=dy;}
        else if(geometry.points)geometry.points=geometry.points.map(p=>point(p)?[p[0]+dx,p[1]+dy]:p);
        state.drag.startWorld=world;
      }
    }
    draw();
  }

  function onPointerDown(event) {
    if(!state.doc)return;
    const world=snapPoint(toWorld(event.clientX,event.clientY));
    if(event.button===1||state.tool==='pan'||state.spacePan||event.shiftKey){
      state.drag={kind:'pan',startScreen:[event.clientX,event.clientY],pan:[state.panX,state.panY]};canvas.setPointerCapture(event.pointerId);event.preventDefault();return;
    }
    if(event.button!==0)return;
    canvas.setPointerCapture(event.pointerId);
    if(state.tool==='select'){
      const found=hitTest(world);
      if(!found){state.selection={type:'scene',id:'scene'};renderInspector();renderObjects();draw();sendPresence({sceneId:state.sceneId,selection:state.selection});return;}
      state.selection=found;
      const handle=selectionHandle(world,found);
      const canDrag=found.type==='element'? !findEntity(found)?.item.locked : true;
      state.drag=canDrag?{kind:'entity',selection:clone(found),startWorld:world,handle:handle||{kind:'move-geometry'}}:null;
      renderInspector();renderObjects();draw();
      sendPresence({sceneId:state.sceneId,entityId:found.id,type:found.type});
      return;
    }
    if(state.tool==='point'){
      addElement('point',{kind:'point',x:world[0],y:world[1]});return;
    }
    if(state.tool==='rect'){
      state.rectStart=world;state.drag={kind:'draw-rect',startWorld:world,current:world};draw();return;
    }
    if(state.tool==='polygon'||state.tool==='route'){
      if(event.detail>=2&&state.points.length&&Math.hypot(world[0]-state.points.at(-1)[0],world[1]-state.points.at(-1)[1])<9/state.transform.scale)return;
      state.points.push(world);state.drag={kind:'draft-point',current:world};draw();return;
    }
    if(state.tool==='segment'){
      if(!state.points.length){state.points=[world];state.drag={kind:'segment-preview',current:world};draw();}
      else{const a=state.points[0];if(Math.hypot(world[0]-a[0],world[1]-a[1])<0.1){toast('Segmenteindpunten moeten verschillen.',true);return;}addElement('segment',{kind:'segment',points:[a,world]});}
    }
  }

  function onPointerMove(event) {
    if(!state.doc)return;
    const world=snapPoint(toWorld(event.clientX,event.clientY));
    $('#cursor-position').textContent=`${world[0].toFixed(1)}, ${world[1].toFixed(1)} px`;
    if(state.drag?.kind==='pan'){
      state.panX=state.drag.pan[0]+event.clientX-state.drag.startScreen[0];state.panY=state.drag.pan[1]+event.clientY-state.drag.startScreen[1];draw();return;
    }
    if(state.drag?.kind==='entity'){applyDrag(world);return;}
    if(state.drag?.kind==='draw-rect'||state.drag?.kind==='draft-point'||state.drag?.kind==='segment-preview'){
      state.drag.current=world;draw();
    } else if(!state.drag) {
      const next=state.tool==='select'?hitTest(world):null;
      if(JSON.stringify(next)!==JSON.stringify(state.hover)){state.hover=next;draw();}
      canvas.style.cursor=state.tool==='select'&&next?'pointer':'crosshair';
    }
    if(Math.random()<0.08)sendPresence({sceneId:state.sceneId,cursor:world});
  }

  function onPointerUp(event) {
    if(!state.drag)return;
    if(state.drag.kind==='draw-rect'){
      const a=state.rectStart,b=state.drag.current||toWorld(event.clientX,event.clientY);
      state.rectStart=null;state.drag=null;
      const x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),width=Math.abs(b[0]-a[0]),height=Math.abs(b[1]-a[1]);
      if(width<1/state.transform.scale||height<1/state.transform.scale){draw();return;}
      addElement('rect',{kind:'rect',x,y,width,height});return;
    }
    const changed=state.drag.kind==='entity'&&state.drag.didMove;
    state.drag=null;
    if(changed)markDirty('Canvasgeometrie aangepast');else draw();
  }

  function cancelTool() {
    state.points=[];state.rectStart=null;state.drag=null;draw();
  }

  function setTool(tool) {
    if(!canWrite()){toast(state.serverReadOnly?'Server is alleen-lezen.':'Editor-token nodig voor bewerken.',true);return;}
    state.tool=tool;state.points=[];state.rectStart=null;state.drag=null;
    syncToolButtons();draw();
    const hints={select:'Selecteer en sleep geometrie; hoekpunten zijn afzonderlijk verplaatsbaar.',polygon:`Teken een OPEN ${layerNames[state.activeLayer]||state.activeLayer}-polygoon; Enter/dubbelklik sluit.`,rect:`Teken een OPEN rechthoek op laag ${layerNames[state.activeLayer]||state.activeLayer}.`,point:`Klik om een OPEN meetpunt toe te voegen op laag ${layerNames[state.activeLayer]||state.activeLayer}.`,segment:`Klik twee keer voor een OPEN segment op laag ${layerNames[state.activeLayer]||state.activeLayer}.`,route:'Klik om een routevoorstel te tekenen; Enter/dubbelklik sluit. Dit is geen bereikbaarheidscertificaat.',pan:'Sleep om de canvasweergave te verschuiven.'};
    $('#canvas-hint').textContent=hints[tool]||'';
  }

  function syncToolButtons(){
    $$('.tool-nav button').forEach(button=>button.classList.toggle('active',button.dataset.tool===state.tool));
  }

  function zoomAt(nextZoom,screenX,screenY){
    const old=state.transform.scale||1;const t=state.transform;
    const sx=screenX??t.w/2,sy=screenY??t.h/2;
    const worldX=(sx-t.x)/old,worldY=(sy-t.y)/old;
    state.zoom=Math.max(.2,Math.min(5,nextZoom));
    const scale=t.fitScale*state.zoom;
    const worldW=t.worldW,worldH=t.worldH;
    const baseX=(t.w-worldW*scale)/2,baseY=(t.h-worldH*scale)/2;
    state.panX=sx-(baseX+worldX*scale);state.panY=sy-(baseY+worldY*scale);draw();
    $('#zoom-label').textContent=`${Math.round(state.zoom*100)}%`;
  }

  function undoLocal() {
    if(!state.undoStack.length){toast('Geen lokale stap om ongedaan te maken.');return;}
    if(!state.doc)return;
    state.redoStack.push(clone(state.doc));state.doc=state.undoStack.pop();delete state.doc.gate;
    state.localSnapshot=clone(state.doc);state.version++;state.dirty=true;state.report=null;
    renderAll();setStatus('Lokale wijziging ongedaan gemaakt · wordt als nieuwe revisie opgeslagen');clearTimeout(state.timer);state.timer=setTimeout(flushSave,50);
  }
  function redoLocal() {
    if(!state.redoStack.length){toast('Geen lokale stap om opnieuw uit te voeren.');return;}
    if(!state.doc)return;
    state.undoStack.push(clone(state.doc));state.doc=state.redoStack.pop();delete state.doc.gate;
    state.localSnapshot=clone(state.doc);state.version++;state.dirty=true;state.report=null;
    renderAll();setStatus('Lokale wijziging opnieuw uitgevoerd · wordt opgeslagen');clearTimeout(state.timer);state.timer=setTimeout(flushSave,50);
  }

  function bindEvents() {
    $('#project').addEventListener('change',event=>{
      const next=event.target.value;
      if((state.dirty||state.conflicted||state.saving)&&!confirm('Er zijn lokale wijzigingen. Project wisselen kan ze verliezen; eerst Export gebruiken?')){event.target.value=state.projectId;return;}
      loadProject(next);
    });
    $('#scene-tabs').addEventListener('click',event=>{
      const button=event.target.closest('[data-scene]');if(!button)return;
      state.sceneId=button.dataset.scene;state.selection={type:'scene',id:'scene'};state.panX=0;state.panY=0;state.zoom=1;state.backgroundImage=null;state.backgroundUrl='';renderAll();sendPresence({sceneId:state.sceneId});
    });
    $('#layers').addEventListener('click',event=>{
      const button=event.target.closest('[data-layer-select]');if(!button)return;
      state.activeLayer=button.dataset.layerSelect;renderLayers();
      $('#canvas-hint').textContent=`Actieve tekenlaag: ${layerNames[state.activeLayer]||state.activeLayer}. Nieuwe geometrie is OPEN tot bewijs is toegevoegd.`;
    });
    $('#layers').addEventListener('change',event=>{
      const input=event.target.closest('[data-layer-visible]');if(!input)return;
      const layer=currentScene().layers.find(item=>item.id===input.dataset.layerVisible);if(layer){layer.visible=input.checked;markDirty('Laagzichtbaarheid gewijzigd');}draw();
    });
    $('#objects').addEventListener('click',event=>{
      const button=event.target.closest('[data-entity-type]');if(!button)return;
      state.selection={type:button.dataset.entityType,id:button.dataset.entityId,ownerId:button.dataset.ownerId||undefined};renderObjects();renderInspector();draw();sendPresence({sceneId:state.sceneId,entityId:state.selection.id,type:state.selection.type});
    });
    $('#object-search').addEventListener('input',renderObjects);
    $('#new-device').addEventListener('click',createDevice);
    $('#new-camera').addEventListener('click',createCamera);
    $('#new-animation').addEventListener('click',createAnimation);
    $('#tab-inspect').addEventListener('change',event=>{
      const target=event.target;
      if(target.matches('[data-bind]')){
        const kind=target.dataset.valueKind==='json'?'json':target.dataset.valueKind==='lines'?'lines':target.type==='checkbox'?'checkbox':target.type==='number'?'number':'text';
        const ok=updateSelectionField(target.dataset.bind,target.type==='checkbox'?target.checked:target.value,kind);if(ok)markDirty('Inspectie bijgewerkt');
      } else if(target.matches('[data-point]')){
      const entity=findEntity();if(!entity)return;
      let key=target.dataset.point;
      if(entity.type==='player'&&key.startsWith('player.'))key=key.slice('player.'.length);
      const first=target.closest('.point-field');const values=[...first.querySelectorAll('[data-point]')].map(input=>input.value.trim()===''?null:Number(input.value));
      if(values.every(v=>v==null)){entity.item[key]=null;}else if(values.every(v=>v!=null&&Number.isFinite(v))){entity.item[key]=values;}else{toast('Vul zowel X als Y in voor een punt.',true);return;}
      markDirty('Punt bijgewerkt');
      }
    });
    $('#tab-inspect').addEventListener('click',event=>{
      const button=event.target.closest('[data-action]');if(!button)return;
      if(button.dataset.action==='delete-selected')deleteSelected();
      if(button.dataset.action==='add-part')addPart();
      if(button.dataset.action==='delete-part')deleteSelected();
      if(button.dataset.action==='select-part'){
        const entity=findEntity();if(entity?.type==='device'){state.selection={type:'part',id:button.dataset.id,ownerId:entity.id};renderObjects();renderInspector();draw();}
      }
    });
    $('#tab-measure').addEventListener('change',event=>{
      const target=event.target;if(!target.matches('[data-checklist]'))return;
      const item=currentScene().checklist.find(x=>x.id===target.dataset.checklist);if(!item)return;
      item[target.dataset.field]=target.value;markDirty('Meetpunt bijgewerkt');
    });
    $('#tab-measure').addEventListener('click',event=>{
      const button=event.target.closest('[data-select-device]');if(!button)return;
      state.selection={type:'device',id:button.dataset.selectDevice};
      $$('#right-tabs button').forEach(item=>item.classList.toggle('active',item.dataset.tab==='inspect'));
      $$('.tab-content').forEach(item=>item.classList.toggle('active',item.id==='tab-inspect'));
      renderObjects();renderInspector();draw();
    });
    $('#right-tabs').addEventListener('click',event=>{
      const button=event.target.closest('[data-tab]');if(!button)return;
      $$('#right-tabs button').forEach(item=>item.classList.toggle('active',item===button));
      $$('.tab-content').forEach(item=>item.classList.toggle('active',item.id===`tab-${button.dataset.tab}`));
    });
    $$('.tool-nav button').forEach(button=>button.addEventListener('click',()=>setTool(button.dataset.tool)));
    canvas.addEventListener('pointerdown',onPointerDown);
    canvas.addEventListener('pointermove',onPointerMove);
    canvas.addEventListener('pointerup',onPointerUp);
    canvas.addEventListener('pointercancel',onPointerUp);
    canvas.addEventListener('pointerleave',()=>{if(!state.drag&&state.hover){state.hover=null;draw();}});
    canvas.addEventListener('dblclick',event=>{event.preventDefault();if(state.tool==='polygon')finishPolygon();else if(state.tool==='route')finishRoute();});
    canvas.addEventListener('wheel',event=>{event.preventDefault();const rect=canvas.getBoundingClientRect();zoomAt(state.zoom*(event.deltaY<0?1.12:.89),event.clientX-rect.left,event.clientY-rect.top);},{passive:false});
    canvas.addEventListener('contextmenu',event=>{event.preventDefault();if(state.tool==='polygon')finishPolygon();else if(state.tool==='route')finishRoute();else cancelTool();});
    $('#zoom-in').addEventListener('click',()=>zoomAt(state.zoom*1.2));
    $('#zoom-out').addEventListener('click',()=>zoomAt(state.zoom/1.2));
    $('#zoom-fit').addEventListener('click',()=>{state.zoom=1;state.panX=0;state.panY=0;$('#zoom-label').textContent='100%';draw();});
    $('#snap').addEventListener('change',()=>{});
    $('#background-toggle').addEventListener('change',event=>{state.view.background=event.target.checked;localStorage.setItem('measurefirst-view-background',String(state.view.background));draw();});
    $('#reference-toggle').addEventListener('change',event=>{state.view.reference=event.target.checked;localStorage.setItem('measurefirst-view-reference',String(state.view.reference));draw();});
    $('#grid-toggle').addEventListener('change',event=>{state.view.grid=event.target.checked;localStorage.setItem('measurefirst-view-grid',String(state.view.grid));draw();});
    $('#player-toggle').addEventListener('change',event=>{state.view.player=event.target.checked;localStorage.setItem('measurefirst-view-player',String(state.view.player));draw();});
    $('#toggle-all').addEventListener('click',()=>{
      const scene=currentScene();state.showAllLayers=!scene.layers.every(item=>item.visible!==false);scene.layers.forEach(item=>item.visible=state.showAllLayers);renderLayers();markDirty('Laagzichtbaarheid gewijzigd');draw();
    });
    $('#undo').addEventListener('click',undoLocal);
    $('#redo').addEventListener('click',redoLocal);
    $('#json-btn').addEventListener('click',()=>{$('#json-editor').value=JSON.stringify(state.doc,null,2);$('#json-dialog').showModal();});
    $('#json-save').addEventListener('click',()=>{
      try{
        const value=JSON.parse($('#json-editor').value);
        if(value.id!==state.doc.id||value.format!=='measurefirst.project')throw new Error('Project-id of format gewijzigd.');
        if(!Array.isArray(value.scenes)||value.scenes.length!==state.doc.scenes.length)throw new Error('Scènes toevoegen/verwijderen is niet toegestaan.');
        state.doc=value;state.selection={type:'scene',id:'scene'};state.dirty=true;state.version++;delete state.doc.gate;$('#json-dialog').close();renderAll();setTimeout(flushSave,10);
      }catch(error){toast('JSON niet geladen: '+error.message,true);}
    });
    $('#export-btn').addEventListener('click',async()=>{
      try{
        let blob;
        if(state.dirty||state.conflicted) blob=new Blob([JSON.stringify(state.doc,null,2)+'\n'],{type:'application/json'});
        else {const response=await fetch('/api/export?id='+encodeURIComponent(state.projectId),{cache:'no-store'});if(!response.ok)throw new Error(`Export mislukt (${response.status})`);blob=await response.blob();}
        const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=`${state.projectId}.measurefirst.json`;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
      }catch(error){toast(error.message,true);}
    });
    $('#help-btn').addEventListener('click',()=>$('#help-dialog').showModal());
    $('#name-btn').addEventListener('click',()=>{
      const name=prompt('Weergavenaam voor live aanwezigheid',state.editor||'Kijker');if(name===null)return;
      state.editor=name.trim().slice(0,80);localStorage.setItem('measurefirst-editor-name',state.editor);$('#name-btn').textContent=state.editor||'Jij';closeEvents();openEvents();
    });
    $('#token-btn').addEventListener('click',()=>{
      if(state.token){if(!confirm('Editor-token lokaal wissen?'))return;state.token='';localStorage.removeItem('measurefirst-editor-token');}
      else{const token=prompt('Plak de editor-token die de server bij het starten heeft aangemaakt.');if(token===null)return;state.token=token.trim();if(state.token)localStorage.setItem('measurefirst-editor-token',state.token);}
      updateAuthUi();toast(canWrite()?'Editor-token ingesteld in deze browser.':'Geen token ingesteld; kijkmodus blijft actief.');
    });
    $('#measure-btn').addEventListener('click',()=>{
      if(!canWrite())return;
      $('#measurer-name').value=state.editor||'';$('#measure-note').value='';$('#measure-confirm').checked=false;$('#measure-dialog').showModal();
    });
    $('#measure-confirm-btn').addEventListener('click',registerMeasure);
    $('#validate-btn').addEventListener('click',runValidation);
    $('#approve-btn').addEventListener('click',()=>{
      if(!canWrite())return;
      $('#approver-name').value=state.editor||'';$('#approve-note').value='';$('#approve-confirm').checked=false;$('#approve-dialog').showModal();
    });
    $('#approve-confirm-btn').addEventListener('click',registerApproval);
    $$('[data-close]').forEach(button=>button.addEventListener('click',()=>$('#'+button.dataset.close).close()));
    $('#tab-history').addEventListener('click',()=>loadHistory());
    window.addEventListener('resize',resizeCanvas);
    if(window.ResizeObserver)new ResizeObserver(resizeCanvas).observe(wrap);
    window.addEventListener('keydown',event=>{
      if(event.target.matches('input,textarea,select')||event.target.isContentEditable||event.target.closest('dialog[open]'))return;
      if(event.key==='Escape'){if($('#json-dialog').open||$('#help-dialog').open||$('#measure-dialog').open||$('#approve-dialog').open)return;cancelTool();return;}
      if(event.key==='Enter'&&!$('#json-dialog').open){if(state.tool==='polygon')finishPolygon();else if(state.tool==='route')finishRoute();return;}
      if(event.key==='Delete'||event.key==='Backspace'){deleteSelected();return;}
      const keys={v:'select',p:'polygon',r:'rect',m:'point',l:'segment',t:'route',h:'pan'};
      if(keys[event.key.toLowerCase()]){event.preventDefault();setTool(keys[event.key.toLowerCase()]);}
      if(event.code==='Space'&&state.tool!=='pan'){event.preventDefault();state.spacePan=true;canvas.style.cursor='grab';}
    });
    window.addEventListener('keyup',event=>{if(event.code==='Space'){state.spacePan=false;canvas.style.cursor='';}});
  }

  function snapPoint(world) {
    const checkbox=$('#snap');if(!checkbox?.checked)return world;
    const step=Math.max(0.5,Number($('#snap-size')?.textContent?.match(/[\d.]+/)?.[0])||4);
    return world.map(value=>Math.round(value/step)*step);
  }

  function convertGeometry(oldGeometry,kind) {
    const center=geometryCenter(oldGeometry);
    if(kind==='point')return {kind:'point',x:center[0],y:center[1]};
    if(kind==='rect'){const box=oldGeometry?.kind==='rect'?oldGeometry:null;return {kind:'rect',x:box?.x??center[0]-10,y:box?.y??center[1]-10,width:box?.width??20,height:box?.height??20};}
    if(kind==='segment')return {kind:'segment',points:oldGeometry?.points?.length>=2?oldGeometry.points.slice(0,2):[[center[0]-10,center[1]],[center[0]+10,center[1]]]};
    const points=oldGeometry?.points?.length>=3?oldGeometry.points:[[center[0]-10,center[1]-10],[center[0]+10,center[1]-10],[center[0],center[1]+10]];
    return {kind:'polygon',points};
  }

  function restoreViews() {
    for(const key of ['background','reference','grid','player']){
      const saved=localStorage.getItem('measurefirst-view-'+key);
      if(saved!==null)state.view[key]=saved==='true';
      const id={background:'background-toggle',reference:'reference-toggle',grid:'grid-toggle',player:'player-toggle'}[key];
      $('#'+id).checked=state.view[key];
    }
    if(state.editor)$('#name-btn').textContent=state.editor;
  }

  // Intercept field changes only after the user has an editable revision. A
  // malformed number/JSON remains visible and is not sent to the server.
  document.addEventListener('input',event=>{
    if(event.target.matches('#json-editor'))return;
    if(event.target.closest('#tab-inspect')&&event.target.matches('[data-bind]')){
      if(event.target.type==='checkbox')return;
      if(event.target.type==='number'&&event.target.value!==''&&!finite(event.target.value))return;
    }
  });

  bindEvents();
  restoreViews();
  loadBoot();
})();
