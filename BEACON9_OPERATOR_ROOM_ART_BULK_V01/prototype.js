(() => {
  const hardwareStates = {
    ibm: {
      label: 'MCR-IBM5170',
      hardwareLabel: 'IBM PC/AT 5170',
      computerName: 'IBM PC/AT 5170',
      computer: 'states/ibm5170/computer_unit_candidate.png',
      computerAlt: 'IBM PC/AT 5170 computer unit candidate',
      monitors: [
        { name: 'IBM 5151 · monochrome CRT candidate', short: 'IBM 5151', file: 'states/ibm5170/monitor_5151_candidate.png' }
      ],
      note: 'Candidate art only. Exact case details, monitor dimensions and fit are not verified.'
    },
    hp: {
      label: 'MCR-HPZ800',
      hardwareLabel: 'HP Z800 WORKSTATION',
      computerName: 'HP Z800 workstation',
      computer: 'states/hp_z800/computer_unit_candidate.png',
      computerAlt: 'HP Z800 tower candidate',
      monitors: [
        { name: 'HP ZR22w · monitor candidate', short: 'ZR22w', file: 'states/hp_z800/monitor_zr22w_candidate.png' },
        { name: 'HP LP2475w · alternate candidate', short: 'LP2475w alternate', file: 'states/hp_z800/monitor_lp2475w_alternative.png' }
      ],
      note: 'The ZR22w is a candidate; the LP2475w stays an alternate. Model choice, dimensions and fit remain open.'
    },
    winbot: {
      label: 'MCR-WINBOT',
      hardwareLabel: 'WINBOT · STANDARD DISPLAY',
      computerName: 'WINBOT spherical enclosure',
      computer: 'states/winbot/computer_unit_candidate.png',
      computerAlt: 'WINBOT spherical computer enclosure candidate',
      monitors: [
        { name: 'AW3423DW · display candidate', short: 'AW3423DW', file: 'states/winbot/monitor_aw3423dw_candidate.png' }
      ],
      note: 'The spherical unit and display are illustrative candidates; enclosure fidelity and fit are not verified.'
    },
    aw3225: {
      label: 'MCR-WINBOT-AW3225QF',
      hardwareLabel: 'WINBOT · OPTIONAL AW3225QF',
      computerName: 'WINBOT spherical enclosure',
      computer: 'states/winbot/computer_unit_candidate.png',
      computerAlt: 'WINBOT spherical computer enclosure candidate',
      monitors: [
        { name: 'AW3225QF · optional display candidate', short: 'AW3225QF optional', file: 'states/winbot_aw3225qf/monitor_aw3225qf_optional_candidate.png' }
      ],
      note: 'Optional monitor state only. Placement, mount, logo treatment and fit remain unapproved.'
    }
  };

  const modes = {
    overview: {
      code: 'ROOM BUS / 01', screenTitle: 'ROOM OVERVIEW', screenEyebrow: 'LOCAL DEMO', title: 'Room overview', summary: 'Local mock values only. No live station telemetry is connected.', screenSummary: 'No live telemetry.', rows: [['ROOM BUS', 'SIMULATED'], ['DEVICES', '3 CANDIDATES']]
    },
    comms: {
      code: 'DISPLAY / COMMS', screenTitle: 'COMMS', screenEyebrow: 'LOCAL DEMO', title: 'Communications', summary: 'Preview state: waiting for a game or network connection.', screenSummary: 'No live relay data.', rows: [['RELAY', 'OFFLINE DEMO'], ['INBOX', 'NO LIVE DATA']]
    },
    route: {
      code: 'DISPLAY / ROUTE', screenTitle: 'ROUTE CONSOLE', screenEyebrow: 'VISUAL PLACEHOLDER', title: 'Route console', summary: 'A visual placeholder for route information; no route or navigation logic runs here.', screenSummary: 'No nav logic.', rows: [['TRACK', 'DEMO ONLY'], ['LOCK', 'NOT CONNECTED']]
    },
    support: {
      code: 'DISPLAY / HABITAT', screenTitle: 'HABITAT SYSTEMS', screenEyebrow: 'MOCK STATUS', title: 'Habitat systems', summary: 'Mock status panel. Values are illustrative, not system readings.', screenSummary: 'Mock values only.', rows: [['LOOP', 'SIMULATED'], ['SENSORS', 'NO LIVE DATA']]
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
  const computerImage = byId('computerImage');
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
    const off = !state.power;
    terminalReadout.classList.toggle('is-off', off);
    const rows = mode.rows.map(([key, value]) => `<div class="terminal-row"><span>${key}</span><b>${off ? 'POWER OFF' : value}</b></div>`).join('');
    terminalReadout.innerHTML = `
      <div class="terminal-topline"><span>${mode.code}</span><span>${off ? 'DISPLAY DARK' : 'LOCAL SIM'}</span></div>
      <h4 class="terminal-title">${off ? 'Console powered down' : mode.title}</h4>
      <p class="terminal-summary">${off ? 'Toggle console power to resume the visual demo.' : mode.summary}</p>
      <div class="terminal-rows">${rows}</div>`;
    byId('sceneModeLabel').textContent = off ? 'CONSOLE / POWER OFF' : mode.code;
    byId('frontScreenCode').textContent = mode.code;
    byId('frontScreenEyebrow').textContent = off ? 'DISPLAY OFFLINE' : mode.screenEyebrow;
    byId('frontScreenTitle').textContent = off ? 'POWER OFF' : mode.screenTitle;
    byId('frontScreenSummary').textContent = off ? 'Toggle console power to resume.' : mode.screenSummary;
    byId('frontScreenFooter').textContent = off ? 'POWER OFF / MOCK' : 'CANDIDATE / MOCK DATA';
  }

  function renderHardware() {
    const cfg = hardwareStates[state.hardware];
    const monitor = cfg.monitors[state.monitorIndex];
    scene.dataset.state = state.hardware;
    sceneTitle.innerHTML = `${cfg.label} <span class="view-separator">/</span> Command deck`;
    byId('sceneHardwareLabel').textContent = cfg.hardwareLabel;
    byId('computerName').textContent = cfg.computerName;
    byId('hardwareNote').textContent = cfg.note;
    computerImage.src = cfg.computer;
    computerImage.alt = cfg.computerAlt;
    monitorThumbnail.src = monitor.file;
    monitorThumbnail.alt = `${monitor.name}, candidate art thumbnail`;
    byId('monitorCandidateName').textContent = monitor.short;
    byId('sceneModeLabel').textContent = modes[state.mode].code;
    monitorSelect.replaceChildren(...cfg.monitors.map((item, index) => {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = item.name;
      return option;
    }));
    monitorSelect.value = String(state.monitorIndex);
    byId('primaryMonitorHotspot').setAttribute('aria-label', `Open simulated ${monitor.short} display`);
    stateTabs.forEach((button) => {
      const active = button.dataset.state === state.hardware;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderReadout();
  }

  function setMode(mode, focused = 'primary', log = true) {
    if (!modes[mode]) return;
    state.mode = mode;
    state.focused = focused;
    modeButtons.forEach((button) => {
      const active = button.dataset.mode === mode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    scene.classList.remove('focus-computer', 'focus-primary', 'focus-comms');
    scene.classList.add(`focus-${focused}`);
    renderReadout();
    if (log) appendEvent(`${modes[mode].title} display selected · local simulation`);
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
  byId('computerHotspot').addEventListener('click', () => setMode('overview', 'computer'));
  byId('primaryMonitorHotspot').addEventListener('click', () => setMode('route', 'primary'));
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
