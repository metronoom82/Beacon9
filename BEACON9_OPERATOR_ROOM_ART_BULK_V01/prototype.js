(() => {
  const hardwareStates = {
    ibm: {
      label: 'MCR-IBM5170',
      hardwareLabel: 'IBM PC/AT 5170',
      computerName: 'IBM PC/AT 5170',
      computerViews: {
        threeQuarter: 'states/ibm5170/computer_unit_candidate.png',
        front: 'states/ibm5170/computer_unit_front_candidate.png?v=ibm-front-v3',
        serviceRear: 'states/ibm5170/computer_unit_inspection_candidate.png'
      },
      monitors: [
        { name: 'IBM 5151 monochrome CRT · Hercules graphics adapter candidate', short: 'IBM 5151 · MONO CRT', prompt: 'P13 · ¾ VIEW', file: 'states/ibm5170/monitor_5151_candidate.png?v=ibm-5151-hercules-v1' }
      ],
      note: 'P13 is the angled ¾-view IBM 5151 monochrome CRT candidate. The main-scene monitor is a front-facing 2D proxy sized and placed to the v0.3 relative center-screen proposal; HGC / MONO content is a local mock. Hercules is the graphics adapter, not a separate monitor. Map alignment, model fidelity, fit and mount remain unverified.'
    },
    hp: {
      label: 'MCR-HPZ800',
      hardwareLabel: 'HP Z800 WORKSTATION',
      computerName: 'HP Z800 workstation',
      computerViews: {
        threeQuarter: 'states/hp_z800/computer_unit_candidate.png',
        front: 'states/hp_z800/computer_unit_front_candidate.png',
        serviceRear: 'states/hp_z800/computer_unit_inspection_candidate.png'
      },
      monitors: [
        { name: 'HP ZR22w · monitor candidate', short: 'ZR22w', prompt: 'P15 · ¾ VIEW', file: 'states/hp_z800/monitor_zr22w_candidate.png' },
        { name: 'HP LP2475w · alternate candidate', short: 'LP2475w alternate', prompt: 'P16 · ¾ VIEW', file: 'states/hp_z800/monitor_lp2475w_alternative.png' }
      ],
      note: 'The ZR22w is a candidate; the LP2475w stays an alternate. Model choice, dimensions and fit remain open.'
    },
    winbot: {
      label: 'MCR-WINBOT',
      hardwareLabel: 'WINBOT · STANDARD DISPLAY',
      computerName: 'WINBOT spherical enclosure',
      computerViews: {
        threeQuarter: 'states/winbot/computer_unit_candidate.png',
        front: 'states/winbot/computer_unit_front_candidate.png',
        serviceRear: 'states/winbot/computer_unit_inspection_candidate.png'
      },
      monitors: [
        { name: 'AW3423DW · display candidate', short: 'AW3423DW', prompt: 'P18 · ¾ VIEW', file: 'states/winbot/monitor_aw3423dw_candidate.png' }
      ],
      note: 'The spherical unit and display are illustrative candidates; enclosure fidelity and fit are not verified.'
    },
    aw3225: {
      label: 'MCR-WINBOT-AW3225QF',
      hardwareLabel: 'WINBOT · OPTIONAL AW3225QF',
      computerName: 'WINBOT spherical enclosure',
      computerViews: {
        threeQuarter: 'states/winbot/computer_unit_candidate.png',
        front: 'states/winbot/computer_unit_front_candidate.png',
        serviceRear: 'states/winbot/computer_unit_inspection_candidate.png'
      },
      monitors: [
        {
          name: 'AW3225QF · optional display candidate', short: 'AW3225QF optional',
          prompt: 'P19 · ¾ VIEW', file: 'states/winbot_aw3225qf/monitor_aw3225qf_optional_candidate.png',
          frontPrompt: 'FRONT VIEW', frontFile: 'states/winbot_aw3225qf/monitor_aw3225qf_front_candidate.png'
        }
      ],
      note: 'Optional AW3225QF state. A straight-on front-view art candidate now accompanies the original P19 three-quarter view; exact model fidelity, logo treatment, placement, mounting and fit remain unverified.'
    }
  };

  const modes = {
    overview: {
      code: 'PRIMARY / OVERVIEW', faceLabel: 'Primary connection', targetDevice: 'Primary monitor · state-specific',
      screenTitle: 'ROOM OVERVIEW', screenEyebrow: 'LOCAL DEMO', title: 'Primary connection',
      summary: 'Local mock values only. No live station telemetry is connected.', screenSummary: 'No live telemetry.',
      rows: [['CONNECTION', 'LOCAL MOCK'], ['FIXED FACES', '3 DISTINCT']]
    },
    comms: {
      code: 'FIXED FACE / COMMS', faceLabel: 'Comms / receipt', targetDevice: 'Separate fixed display · comms/receipt',
      screenTitle: 'COMMS / RECEIPT', screenEyebrow: 'LOCAL DEMO', title: 'Communications / receipt',
      summary: 'Preview state: waiting for a game or network connection.', screenSummary: 'No live relay data.',
      rows: [['RELAY', 'OFFLINE DEMO'], ['INBOX', 'NO LIVE DATA']]
    },
    route: {
      code: 'FIXED FACE / ROUTE', faceLabel: 'Route / trade-off', targetDevice: 'Separate fixed display · route/trade-off',
      screenTitle: 'ROUTE / TRADE-OFF', screenEyebrow: 'VISUAL PLACEHOLDER', title: 'Route / trade-off',
      summary: 'A visual placeholder for route information; no route or navigation logic runs here.', screenSummary: 'No nav logic.',
      rows: [['TRACK', 'DEMO ONLY'], ['LOCK', 'NOT CONNECTED']]
    },
    support: {
      code: 'FIXED FACE / LIFE SUPPORT', faceLabel: 'Life-support', targetDevice: 'Separate fixed display · life-support',
      screenTitle: 'LIFE-SUPPORT', screenEyebrow: 'MOCK STATUS', title: 'Life-support status',
      summary: 'Mock status panel. Values are illustrative, not system readings.', screenSummary: 'Mock values only.',
      rows: [['LOOP', 'SIMULATED'], ['SENSORS', 'NO LIVE DATA']]
    }
  };
  const modeFocus = { overview: 'primary', comms: 'comms', route: null, support: null };

  const computerViewModes = {
    threeQuarter: {
      title: '¾ VIEW',
      tag: '¾ VIEW',
      label: '¾ VIEW · CANDIDATE',
      alt: 'three-quarter candidate view',
      note: 'Inspection-only ¾-view candidate. The main scene stays front-facing; model dimensions, fidelity and mounting are unverified.'
    },
    front: {
      title: 'FRONT VIEW',
      tag: 'FRONT VIEW',
      label: 'FRONT VIEW · CANDIDATE',
      alt: 'straight-on front-view candidate',
      note: 'This straight-on front candidate is the in-room view. Any state-specific display crop is provisional; source art is unchanged. Front-panel details, exact model fidelity and fit remain unverified.'
    },
    serviceRear: {
      title: 'SERVICE / REAR VIEW',
      tag: 'SERVICE / REAR',
      label: 'SERVICE / REAR · CANDIDATE',
      alt: 'service-side or rear candidate view',
      note: 'Inspection-only service/rear candidate. The main scene stays front-facing; connector details, camera and same-object fidelity remain unverified. No repair interaction is implied.'
    }
  };

  const sceneEvents = {
    traffic: {
      icon: '↗', kicker: 'SIMULATED EVENT / EXTERNAL', title: 'DOCKING TRAFFIC', detail: 'Distant shuttle crossing outside the glazing.', log: 'Traffic pass simulated · shuttle outside the window.'
    },
    comms: {
      icon: '⌁', kicker: 'SIMULATED EVENT / LOCAL', title: 'INCOMING COMMS PING', detail: 'Local receiver and display pulse. No network data.', log: 'Comms ping simulated · local visual cue only.'
    },
    power: {
      icon: 'ϟ', kicker: 'SIMULATED EVENT / LOCAL', title: 'POWER DIP', detail: 'Brief display flicker; no power control or hardware changes.', log: 'Power dip simulated · brief visual flicker only.'
    }
  };

  const state = {
    hardware: 'ibm',
    computerView: 'front',
    monitorIndex: 0,
    mode: 'overview',
    power: true,
    ship: false,
    lamp: true,
    focused: 'primary',
    event: null
  };
  let powerFlashTimer = null;

  const byId = (id) => document.getElementById(id);
  const scene = byId('sceneStage');
  const sceneTitle = byId('scene-title');
  const stateTabs = [...document.querySelectorAll('button[data-state]')];
  const modeButtons = [...document.querySelectorAll('[data-mode]')];
  const monitorSelect = byId('monitorSelect');
  const computerAnchor = byId('computerAnchor');
  const computerImage = byId('computerImage');
  const computerViewImage = byId('computerViewImage');
  const computerViewLabel = byId('computerViewLabel');
  const computerViewNote = byId('computerViewNote');
  const sceneComputerViewLabel = byId('sceneComputerViewLabel');
  const computerViewButtons = [...document.querySelectorAll('[data-computer-view]')];
  const frontMonitor = byId('frontMonitor');
  const frontMonitorChinLabel = byId('frontMonitorChinLabel');
  const primaryMonitorHotspotText = byId('primaryMonitorHotspotText');
  const monitorCandidateView = byId('monitorCandidateView');
  const computerInspectionDialog = byId('computerInspectionDialog');
  const computerInspectionImage = byId('computerInspectionImage');
  const computerInspectionTitle = byId('computerInspectionTitle');
  const computerInspectionViewLabel = byId('computerInspectionViewLabel');
  const computerInspectionNote = byId('computerInspectionNote');
  const monitorThumbnail = byId('monitorThumbnail');
  const terminalReadout = byId('terminalReadout');
  const eventList = byId('eventList');
  const eventButtons = [...document.querySelectorAll('[data-event]')];
  const sceneEventToast = byId('sceneEventToast');
  const timeFmt = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });

  function appendEvent(message) {
    const item = document.createElement('li');
    const time = document.createElement('time');
    const text = document.createElement('span');
    time.textContent = timeFmt.format(new Date());
    text.textContent = message;
    item.append(time, text);
    eventList.prepend(item);
    while (eventList.children.length > 5) eventList.lastElementChild.remove();
  }

  function renderReadout() {
    const mode = modes[state.mode];
    const primaryFace = modes.overview;
    const off = !state.power;
    terminalReadout.classList.toggle('is-off', off);
    const rows = mode.rows.map(([key, value]) => `<div class="terminal-row"><span>${key}</span><b>${off ? 'POWER OFF' : value}</b></div>`).join('');
    terminalReadout.innerHTML = `
      <div class="terminal-topline"><span>${mode.code}</span><span>${off ? 'DISPLAY DARK' : 'LOCAL FACE PREVIEW'}</span></div>
      <div class="terminal-target"><span>THIS FACE MAPS TO</span><b>${mode.targetDevice}</b></div>
      <h4 class="terminal-title">${off ? 'Console powered down' : mode.title}</h4>
      <p class="terminal-summary">${off ? 'Toggle console power to resume the visual demo.' : mode.summary}</p>
      <div class="terminal-rows">${rows}</div>`;
    byId('sceneModeLabel').textContent = off ? 'PRIMARY / POWER OFF' : 'PRIMARY / OVERVIEW · MOCK';
    // The in-scene computer monitor always shows the primary-connection face.
    // Other fixed-device faces are selected and previewed in the mapping panel only.
    byId('frontScreenCode').textContent = state.hardware === 'ibm' ? 'HGC / MONO' : 'PRIMARY / MOCK';
    byId('frontScreenEyebrow').textContent = off ? 'DISPLAY OFFLINE' : primaryFace.screenEyebrow;
    byId('frontScreenTitle').textContent = off ? 'POWER OFF' : primaryFace.screenTitle;
    byId('frontScreenSummary').textContent = off
      ? 'Toggle console power to resume.'
      : state.hardware === 'ibm' ? 'MOCK / NO SIGNAL' : primaryFace.screenSummary;
    byId('frontScreenFooter').textContent = off
      ? 'POWER OFF / MOCK'
      : state.hardware === 'ibm' ? 'HGC / MONO · MOCK DATA' : 'PRIMARY LINK · MOCK DATA';
  }

  function renderComputerView() {
    const cfg = hardwareStates[state.hardware];
    const view = computerViewModes[state.computerView];
    const frontView = computerViewModes.front;
    const sceneSource = cfg.computerViews.front;
    const inspectionSource = cfg.computerViews[state.computerView];
    const sceneAlt = `${cfg.computerName} ${frontView.alt}`;
    const inspectionAlt = `${cfg.computerName} ${view.alt}`;

    // Keep the in-room device on its front view; alternate art is inspector-only.
    computerAnchor.dataset.view = 'front';
    computerImage.src = sceneSource;
    computerImage.alt = sceneAlt;
    computerViewImage.src = inspectionSource;
    computerViewImage.alt = inspectionAlt;
    computerViewLabel.textContent = view.label;
    computerViewNote.textContent = view.note;
    sceneComputerViewLabel.textContent = frontView.tag;
    computerInspectionImage.src = inspectionSource;
    computerInspectionImage.alt = inspectionAlt;
    computerInspectionTitle.textContent = `${cfg.computerName} · ${view.title}`;
    computerInspectionViewLabel.textContent = view.label;
    computerInspectionNote.textContent = `${view.note} The in-room anchor remains provisional; this view is not measured physical placement.`;
    computerViewButtons.forEach((button) => {
      const active = button.dataset.computerView === state.computerView;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function setComputerView(view, log = true) {
    if (!computerViewModes[view] || !hardwareStates[state.hardware].computerViews[view]) return;
    state.computerView = view;
    renderComputerView();
    if (log) appendEvent(`${hardwareStates[state.hardware].computerName} ${computerViewModes[view].label.toLowerCase()} opened in separate inspection · candidate art only`);
  }

  function renderHardware() {
    const cfg = hardwareStates[state.hardware];
    const monitor = cfg.monitors[state.monitorIndex];
    scene.dataset.state = state.hardware;
    sceneTitle.innerHTML = `${cfg.label} <span class="view-separator">/</span> Command deck`;
    byId('sceneHardwareLabel').textContent = cfg.hardwareLabel;
    byId('computerName').textContent = cfg.computerName;
    byId('hardwareNote').textContent = cfg.note;
    renderComputerView();
    const thumbnailView = monitor.frontFile ? (monitor.frontPrompt || 'FRONT VIEW') : (monitor.prompt || '¾ VIEW');
    monitorThumbnail.src = monitor.frontFile || monitor.file;
    monitorThumbnail.alt = `${monitor.name}, ${thumbnailView.toLowerCase()} candidate art thumbnail`;
    monitorCandidateView.textContent = `ART CANDIDATE · ${thumbnailView}`;
    byId('monitorCandidateName').textContent = monitor.short;
    frontMonitorChinLabel.textContent = state.hardware === 'ibm' ? 'IBM 5151' : `${monitor.short} · DISPLAY`;
    frontMonitor.setAttribute('aria-label', state.hardware === 'ibm'
      ? 'Front-facing 2D proxy for an IBM 5151 monochrome CRT; Hercules HGC screen content is simulated.'
      : `Front-facing simulated display for ${monitor.name}`);
    byId('sceneModeLabel').textContent = modes[state.mode].code;
    monitorSelect.replaceChildren(...cfg.monitors.map((item, index) => {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = item.name;
      return option;
    }));
    monitorSelect.value = String(state.monitorIndex);
    byId('primaryMonitorHotspot').setAttribute('aria-label', state.hardware === 'ibm'
      ? 'Open front-view IBM 5151 monochrome CRT proxy with simulated Hercules HGC output'
      : `Open ${monitor.name}`);
    primaryMonitorHotspotText.textContent = state.hardware === 'ibm'
      ? 'IBM 5151 CRT · HGC OUTPUT (MOCK)'
      : `PRIMARY DISPLAY · ${monitor.short}`;
    stateTabs.forEach((button) => {
      const active = button.dataset.state === state.hardware;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderReadout();
  }

  function setMode(mode, focused = modeFocus[mode] || 'primary', log = true) {
    if (!modes[mode]) return;
    state.mode = mode;
    state.focused = focused;
    modeButtons.forEach((button) => {
      const active = button.dataset.mode === mode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    scene.classList.remove('focus-computer', 'focus-primary', 'focus-comms');
    scene.dataset.activeFace = mode;
    if (['computer', 'primary', 'comms'].includes(focused)) scene.classList.add(`focus-${focused}`);
    renderReadout();
    if (log) appendEvent(`${modes[mode].faceLabel} UI face selected for ${modes[mode].targetDevice} · local preview only`);
  }

  function setToggle(button, on, label) {
    button.classList.toggle('is-on', on);
    button.setAttribute('aria-pressed', String(on));
    if (label) button.setAttribute('aria-label', label);
  }

  function renderToggles() {
    scene.classList.toggle('power-off', !state.power);
    scene.classList.toggle('event-on', state.ship);
    scene.classList.toggle('lamp-off', !state.lamp);
    setToggle(byId('powerToggle'), state.power, state.power ? 'Turn simulated console power off' : 'Turn simulated console power on');
    setToggle(byId('shipToggle'), state.ship, state.ship ? 'Turn simulated window event off' : 'Turn simulated window event on');
    setToggle(byId('lampToggle'), state.lamp, state.lamp ? 'Turn simulated task light off' : 'Turn simulated task light on');
    renderReadout();
  }

  function renderSceneEvent() {
    const activeEvent = state.event;
    const details = activeEvent ? sceneEvents[activeEvent] : null;
    sceneEventToast.classList.toggle('is-visible', Boolean(details));
    sceneEventToast.setAttribute('aria-hidden', String(!details));
    byId('dismissEvent').tabIndex = details ? 0 : -1;
    scene.classList.toggle('event-comms', activeEvent === 'comms');
    scene.classList.toggle('event-power', activeEvent === 'power');
    if (details) {
      sceneEventToast.setAttribute('data-event-type', activeEvent);
      byId('eventToastIcon').textContent = details.icon;
      byId('eventToastKicker').textContent = details.kicker;
      byId('eventToastTitle').textContent = details.title;
      byId('eventToastDetail').textContent = details.detail;
    } else {
      sceneEventToast.removeAttribute('data-event-type');
    }
    eventButtons.forEach((button) => {
      const active = button.dataset.event === activeEvent;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function activateSceneEvent(type, log = true) {
    if (!sceneEvents[type]) return;
    if (powerFlashTimer) {
      clearTimeout(powerFlashTimer);
      powerFlashTimer = null;
    }
    scene.classList.remove('power-flicker');
    if (type === 'power' && state.event === 'power') {
      scene.classList.remove('event-power');
      void scene.offsetWidth;
    }
    if (type === 'traffic') state.ship = true;
    state.event = type;
    renderToggles();
    renderSceneEvent();
    if (type === 'power') {
      void scene.offsetWidth;
      scene.classList.add('power-flicker');
      powerFlashTimer = setTimeout(() => {
        scene.classList.remove('power-flicker');
        powerFlashTimer = null;
      }, 1450);
    }
    if (log) appendEvent(sceneEvents[type].log);
  }

  function dismissSceneEvent(log = true) {
    if (!state.event) return;
    const previous = state.event;
    state.event = null;
    if (previous === 'traffic') state.ship = false;
    if (powerFlashTimer) {
      clearTimeout(powerFlashTimer);
      powerFlashTimer = null;
    }
    scene.classList.remove('power-flicker');
    renderToggles();
    renderSceneEvent();
    if (log) appendEvent('Simulated scene event dismissed.');
  }

  stateTabs.forEach((button) => button.addEventListener('click', () => {
    const next = button.dataset.state;
    if (next === state.hardware) return;
    state.hardware = next;
    state.monitorIndex = 0;
    renderHardware();
    appendEvent(`Room state changed to ${hardwareStates[next].label} · candidate set`);
  }));

  monitorSelect.addEventListener('change', () => {
    state.monitorIndex = Number(monitorSelect.value) || 0;
    renderHardware();
    appendEvent(`Monitor candidate selected: ${hardwareStates[state.hardware].monitors[state.monitorIndex].short}`);
  });

  modeButtons.forEach((button) => button.addEventListener('click', () => setMode(button.dataset.mode)));
  computerViewButtons.forEach((button) => button.addEventListener('click', () => setComputerView(button.dataset.computerView)));
  byId('computerHotspot').addEventListener('click', () => {
    setMode('overview', 'computer', false);
    setComputerView('front', false);
    computerInspectionDialog.showModal();
    byId('closeComputerInspection').focus();
    appendEvent('Computer front-view inspection opened · candidate art only');
  });
  byId('closeComputerInspection').addEventListener('click', () => computerInspectionDialog.close());
  computerInspectionDialog.addEventListener('click', (event) => {
    if (event.target === computerInspectionDialog) computerInspectionDialog.close();
  });
  byId('primaryMonitorHotspot').addEventListener('click', () => setMode('overview', 'primary'));
  byId('commsHotspot').addEventListener('click', () => setMode('comms', 'comms'));
  eventButtons.forEach((button) => button.addEventListener('click', () => {
    const type = button.dataset.event;
    if (type === 'traffic' && state.event === 'traffic') dismissSceneEvent();
    else activateSceneEvent(type);
  }));
  byId('dismissEvent').addEventListener('click', () => dismissSceneEvent());

  byId('powerToggle').addEventListener('click', () => {
    state.power = !state.power;
    renderToggles();
    appendEvent(`Console power ${state.power ? 'on' : 'off'} · visual-only toggle`);
  });
  byId('shipToggle').addEventListener('click', () => {
    const enabled = !state.ship;
    if (enabled) activateSceneEvent('traffic', false);
    else if (state.event === 'traffic') dismissSceneEvent(false);
    else {
      state.ship = false;
      renderToggles();
    }
    appendEvent(`Window event ${enabled ? 'enabled' : 'disabled'} · shuttle sprite simulation`);
  });
  byId('lampToggle').addEventListener('click', () => {
    state.lamp = !state.lamp;
    renderToggles();
    appendEvent(`Task light ${state.lamp ? 'on' : 'off'} · visual-only toggle`);
  });

  byId('resetButton').addEventListener('click', () => {
    state.hardware = 'ibm';
    state.computerView = 'front';
    state.monitorIndex = 0;
    state.mode = 'overview';
    state.power = true;
    state.ship = false;
    state.lamp = true;
    state.focused = 'primary';
    state.event = null;
    if (powerFlashTimer) {
      clearTimeout(powerFlashTimer);
      powerFlashTimer = null;
    }
    scene.classList.remove('power-flicker');
    renderHardware();
    renderToggles();
    renderSceneEvent();
    setMode('overview', 'primary', false);
    eventList.replaceChildren();
    appendEvent('Simulation reset. No game connection.');
  });

  renderHardware();
  renderToggles();
  renderSceneEvent();
  scene.classList.add('focus-primary');
})();
