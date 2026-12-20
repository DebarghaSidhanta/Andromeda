
(function () {
  'use strict';

  const {
    toJulianDate,
    getBodyPosition,
    equatorialToHorizontal,
    getLocalMidnightMs,
    formatLocalParts,
    getNightTwilightInfo,
    getPlanetsForDate,
    findApproxConstellation,
    compassDirection
  } = window.AstroEngine;

  const { CITIES, searchLocalCities, searchOnlineCities, formatCityTitle } = window.CityDB;
  const { STARS, STAR_MAP, CONSTELLATIONS, ASTERISMS, DEEP_SKY, getActiveOrUpcomingShower, getSpaceEventSpotlights, getConstellationCenter } = window.SkyCatalog;
  const { validateCoordinates, getBortleInfo, computeViewingScore, fetchSeeingConditions } = window.WeatherModule;
  const { createAltitudeCurveSVG } = window.AltitudeChart;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const NIGHT_VISION_STORAGE_KEY = 'nsw_night_vision';
  const THEME_MODE_STORAGE_KEY = 'nsw_theme_mode';

  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Application State
  const state = {
    city: CITIES[0],
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    day: new Date().getDate(),
    liveMode: true,
    skyTimeMs: Date.now(),
    isPlaying: false,
    playTimer: null,
    exploreCategory: null,
    skyTab: 'constellations',
    expandedPlanets: new Set(),
    skyMap: null,
    lightMode: false,
    nightVision: false,
    weather: null,
    nightInfo: null,
    spotlights: [],
    spotlightIndex: 0,
    cmdResults: [],
    cmdSelectedIndex: 0
  };

  // DOM Elements
  const el = {
    countryBadge: document.getElementById('countryBadge'),
    pageTitle: document.getElementById('pageTitle'),
    openCmdPaletteBtn: document.getElementById('openCmdPaletteBtn'),
    themeModeBtn: document.getElementById('themeModeBtn'),
    themeModeLabel: document.getElementById('themeModeLabel'),
    topNightVisionBtn: document.getElementById('topNightVisionBtn'),
    citySearchInput: document.getElementById('citySearchInput'),
    cityDropdown: document.getElementById('cityDropdown'),
    geoLocateBtn: document.getElementById('geoLocateBtn'),
    moonSvgWrap: document.getElementById('moonSvgWrap'),
    moonPct: document.getElementById('moonPct'),
    moonPhaseName: document.getElementById('moonPhaseName'),
    moonAgeVal: document.getElementById('moonAgeVal'),
    moonIllumShortVal: document.getElementById('moonIllumShortVal'),
    nightTimeVal: document.getElementById('nightTimeVal'),
    sunsetVal: document.getElementById('sunsetVal'),
    twilightEndVal: document.getElementById('twilightEndVal'),
    twilightStartVal: document.getElementById('twilightStartVal'),
    sunriseVal: document.getElementById('sunriseVal'),
    toggleTwilightDetails: document.getElementById('toggleTwilightDetails'),
    extraTwilightBox: document.getElementById('extraTwilightBox'),
    locationMeta: document.getElementById('locationMeta'),
    bannerIcon: document.getElementById('bannerIcon'),
    bannerEyebrow: document.getElementById('bannerEyebrow'),
    bannerPager: document.getElementById('bannerPager'),
    bannerPrevBtn: document.getElementById('bannerPrevBtn'),
    bannerNextBtn: document.getElementById('bannerNextBtn'),
    bannerPagerCount: document.getElementById('bannerPagerCount'),
    bannerTitle: document.getElementById('bannerTitle'),
    bannerText: document.getElementById('bannerText'),
    bannerFocusBtn: document.getElementById('bannerFocusBtn'),
    scoreRing: document.getElementById('scoreRing'),
    viewingScoreVal: document.getElementById('viewingScoreVal'),
    viewingScoreBadge: document.getElementById('viewingScoreBadge'),
    bortleBadge: document.getElementById('bortleBadge'),
    cloudCoverVal: document.getElementById('cloudCoverVal'),
    cloudLayersVal: document.getElementById('cloudLayersVal'),
    humidityVal: document.getElementById('humidityVal'),
    dewPointVal: document.getElementById('dewPointVal'),
    tempVal: document.getElementById('tempVal'),
    windSpeedVal: document.getElementById('windSpeedVal'),
    topTargetsSub: document.getElementById('topTargetsSub'),
    topTargetsList: document.getElementById('topTargetsList'),
    skyMapShell: document.getElementById('skyMapShell'),
    skyExploreSidebar: document.getElementById('skyExploreSidebar'),
    collapseSidebarBtn: document.getElementById('collapseSidebarBtn'),
    expandSidebarBtn: document.getElementById('expandSidebarBtn'),
    railExploreBtn: document.getElementById('railExploreBtn'),
    railLayersBtn: document.getElementById('railLayersBtn'),
    railNightBtn: document.getElementById('railNightBtn'),
    layersPopover: document.getElementById('layersPopover'),
    skyObjectSearch: document.getElementById('skyObjectSearch'),
    exploreContent: document.getElementById('exploreContent'),
    nightSkyCanvas: document.getElementById('nightSkyCanvas'),
    objectInspector: document.getElementById('objectInspector'),
    fullscreenBtn: document.getElementById('fullscreenBtn'),
    compassResetBtn: document.getElementById('compassResetBtn'),
    compassNeedleSvg: document.getElementById('compassNeedleSvg'),
    compassBtnDir: document.getElementById('compassBtnDir'),
    compassPopover: document.getElementById('compassPopover'),
    compassPopoverHeading: document.getElementById('compassPopoverHeading'),
    compassPopoverNeedle: document.getElementById('compassPopoverNeedle'),
    compassAzSlider: document.getElementById('compassAzSlider'),
    compassAzReadout: document.getElementById('compassAzReadout'),
    compassLiveSensorBtn: document.getElementById('compassLiveSensorBtn'),
    compassSnapNorthBtn: document.getElementById('compassSnapNorthBtn'),
    compassHud: document.getElementById('compassHud'),
    zoomInBtn: document.getElementById('zoomInBtn'),
    zoomOutBtn: document.getElementById('zoomOutBtn'),
    timeSlider: document.getElementById('timeSlider'),
    timeScrubberBar: document.getElementById('timeScrubberBar'),
    closeTimeBarBtn: document.getElementById('closeTimeBarBtn'),
    showTimeBarBtn: document.getElementById('showTimeBarBtn'),
    liveTimeBtn: document.getElementById('liveTimeBtn'),
    stepBackBtn: document.getElementById('stepBackBtn'),
    playPauseBtn: document.getElementById('playPauseBtn'),
    stepFwdBtn: document.getElementById('stepFwdBtn'),
    scrubberDateText: document.getElementById('scrubberDateText'),
    scrubberTimeText: document.getElementById('scrubberTimeText'),
    compactTimeText: document.getElementById('compactTimeText'),
    optGyroCompass: document.getElementById('optGyroCompass'),
    mobExploreBtn: document.getElementById('mobExploreBtn'),
    mobCompassBtn: document.getElementById('mobCompassBtn'),
    mobLayersBtn: document.getElementById('mobLayersBtn'),
    mobNightBtn: document.getElementById('mobNightBtn'),
    mobFullscreenBtn: document.getElementById('mobFullscreenBtn'),
    tonightsSkyTitle: document.getElementById('tonightsSkyTitle'),
    tonightsSkyList: document.getElementById('tonightsSkyList'),
    planetsVisibleTitle: document.getElementById('planetsVisibleTitle'),
    daySelect: document.getElementById('daySelect'),
    monthSelect: document.getElementById('monthSelect'),
    yearSelect: document.getElementById('yearSelect'),
    datePickerForm: document.getElementById('datePickerForm'),
    todayDateBtn: document.getElementById('todayDateBtn'),
    planetTableBanner: document.getElementById('planetTableBanner'),
    planetTableBody: document.getElementById('planetTableBody'),
    starsSectionTitle: document.getElementById('starsSectionTitle'),
    starsDropdownBox: document.getElementById('starsDropdownBox'),
    starsDropdownToggle: document.getElementById('starsDropdownToggle'),
    starsDropdownBody: document.getElementById('starsDropdownBody'),
    skyDirectoryGrid: document.getElementById('skyDirectoryGrid'),
    commandPaletteOverlay: document.getElementById('commandPaletteOverlay'),
    cmdInput: document.getElementById('cmdInput'),
    cmdCloseBtn: document.getElementById('cmdCloseBtn'),
    cmdResultsList: document.getElementById('cmdResultsList')
  };

  /* ---------------- Safe DOM & SVG Builders (Zero innerHTML) ---------------- */

  function domEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    return node;
  }

  function addStop(grad, offset, color, opacity = 1) {
    const stop = svgEl('stop', { offset, 'stop-color': color });
    if (opacity !== 1) stop.setAttribute('stop-opacity', String(opacity));
    grad.appendChild(stop);
  }

  function buildMoonSVG(moon) {
    const r = 42;
    const cx = 48;
    const cy = 48;
    const illum = moon.illumination;
    const rx = Math.abs((illum - 0.5) * 2) * r;
    const waxing = moon.waxing;

    let pathD = '';
    if (illum >= 0.99) {
      pathD = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
    } else if (illum > 0.01) {
      const sweepTerminator = illum > 0.5 ? 1 : 0;
      const sweepOuter = waxing ? 1 : 0;
      pathD = `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${sweepOuter} ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${sweepTerminator} ${cx} ${cy - r} Z`;
    }

    const svg = svgEl('svg', { viewBox: '0 0 96 96', width: '96', height: '96', role: 'img', 'aria-label': moon.phaseName });
    const defs = svgEl('defs');

    const clip = svgEl('clipPath', { id: 'moonClip' });
    clip.appendChild(svgEl('circle', { cx, cy, r }));
    defs.appendChild(clip);

    // 3D lunar surface gradient
    const litGrad = svgEl('radialGradient', { id: 'moonLitGrad', cx: '38%', cy: '34%', r: '68%' });
    addStop(litGrad, '0%', '#ffffff');
    addStop(litGrad, '48%', '#e2e8f0');
    addStop(litGrad, '85%', '#94a3b8');
    addStop(litGrad, '100%', '#64748b');
    defs.appendChild(litGrad);

    const darkGrad = svgEl('radialGradient', { id: 'moonDarkGrad', cx: '50%', cy: '50%', r: '55%' });
    addStop(darkGrad, '0%', '#334155');
    addStop(darkGrad, '100%', '#0f172a');
    defs.appendChild(darkGrad);

    // Limb shading overlay for realistic spherical depth
    const limbGrad = svgEl('radialGradient', { id: 'moonLimbShade', cx: '45%', cy: '42%', r: '55%' });
    addStop(limbGrad, '65%', '#000000', 0);
    addStop(limbGrad, '100%', '#020617', 0.42);
    defs.appendChild(limbGrad);

    svg.appendChild(defs);

    // Subtle atmospheric outer glow
    svg.appendChild(svgEl('circle', { cx, cy, r: r + 4, fill: 'rgba(168,85,247,0.14)' }));
    // Unlit lunar hemisphere
    svg.appendChild(svgEl('circle', { cx, cy, r, fill: 'url(#moonDarkGrad)' }));

    // Lit lunar hemisphere
    if (pathD) {
      svg.appendChild(svgEl('path', { d: pathD, fill: 'url(#moonLitGrad)', 'clip-path': 'url(#moonClip)' }));
    }

    // Realistic lunar maria & craters visible across both hemispheres
    const maria = svgEl('g', { 'clip-path': 'url(#moonClip)', opacity: '0.26', fill: '#475569' });
    const patches = [
      [34, 30, 11], [52, 24, 9], [64, 42, 12], [58, 56, 8],
      [42, 52, 8], [30, 62, 10], [50, 70, 7], [68, 28, 6],
      [25, 44, 6]
    ];
    for (const [mx, my, mr] of patches) {
      maria.appendChild(svgEl('circle', { cx: mx, cy: my, r: mr }));
    }
    svg.appendChild(maria);

    // Bright impact crater highlights (Tycho/Copernicus style)
    const brightCraters = svgEl('g', { 'clip-path': 'url(#moonClip)', opacity: '0.35', fill: '#f8fafc' });
    for (const [hx, hy, hr] of [[48, 72, 2.2], [35, 45, 2.4], [61, 35, 1.8]]) {
      brightCraters.appendChild(svgEl('circle', { cx: hx, cy: hy, r: hr }));
    }
    svg.appendChild(brightCraters);

    svg.appendChild(svgEl('circle', { cx, cy, r, fill: 'url(#moonLimbShade)' }));
    svg.appendChild(svgEl('circle', { cx, cy, r, fill: 'none', stroke: 'rgba(148,163,184,0.35)', 'stroke-width': '1' }));
    return svg;
  }

  function buildPlanetSVG(name) {
    if (name === 'Saturn') {
      const svg = svgEl('svg', { width: '44', height: '36', viewBox: '0 0 48 36' });
      const defs = svgEl('defs');
      const cp = svgEl('clipPath', { id: 'saturnBodyClip' });
      cp.appendChild(svgEl('circle', { cx: 24, cy: 18, r: 9.8 }));
      defs.appendChild(cp);

      const sGrad = svgEl('radialGradient', { id: 'saturnBodyGrad', cx: '34%', cy: '30%', r: '72%' });
      addStop(sGrad, '0%', '#fef3c7');
      addStop(sGrad, '45%', '#e5c16c');
      addStop(sGrad, '85%', '#a17a36');
      addStop(sGrad, '100%', '#5c4218');
      defs.appendChild(sGrad);
      svg.appendChild(defs);

      // Back half of ring
      svg.appendChild(svgEl('ellipse', {
        cx: 24, cy: 18, rx: 19.5, ry: 5.8, transform: 'rotate(-16 24 18)',
        fill: 'none', stroke: '#a68f63', 'stroke-width': '3.6', opacity: '0.85'
      }));
      svg.appendChild(svgEl('ellipse', {
        cx: 24, cy: 18, rx: 15.2, ry: 4.3, transform: 'rotate(-16 24 18)',
        fill: 'none', stroke: '#d6c196', 'stroke-width': '2', opacity: '0.85'
      }));

      // 3D sphere + subtle bands
      svg.appendChild(svgEl('circle', { cx: 24, cy: 18, r: 9.8, fill: 'url(#saturnBodyGrad)' }));
      const sBands = svgEl('g', { 'clip-path': 'url(#saturnBodyClip)', opacity: '0.35' });
      sBands.appendChild(svgEl('rect', { x: 12, y: 12, width: 24, height: 2.2, fill: '#b78d48' }));
      sBands.appendChild(svgEl('rect', { x: 12, y: 17, width: 24, height: 2.5, fill: '#8a652d' }));
      svg.appendChild(sBands);

      // Front half of ring overlapping planet equator
      svg.appendChild(svgEl('path', {
        d: 'M 5.3 23.4 A 19.5 5.8 -16 0 0 42.7 12.6',
        fill: 'none', stroke: '#e8d7b2', 'stroke-width': '3.4', 'stroke-linecap': 'round'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M 9.4 22.2 A 15.2 4.3 -16 0 0 38.6 13.8',
        fill: 'none', stroke: '#cbb487', 'stroke-width': '1.6', 'stroke-linecap': 'round'
      }));
      return svg;
    }

    const svg = svgEl('svg', { width: '36', height: '36', viewBox: '0 0 36 36' });
    const defs = svgEl('defs');
    const idKey = name.toLowerCase();
    const cp = svgEl('clipPath', { id: `clip-${idKey}` });
    const rad = name === 'Uranus' ? 10.5 : 13;
    cp.appendChild(svgEl('circle', { cx: 18, cy: 18, r: rad }));
    defs.appendChild(cp);

    const sphereGrad = svgEl('radialGradient', { id: `grad-${idKey}`, cx: '34%', cy: '30%', r: '72%' });

    if (name === 'Mercury') {
      addStop(sphereGrad, '0%', '#e7d5c0');
      addStop(sphereGrad, '45%', '#a68769');
      addStop(sphereGrad, '85%', '#5e4938');
      addStop(sphereGrad, '100%', '#2d2219');
      defs.appendChild(sphereGrad);
      svg.appendChild(defs);
      svg.appendChild(svgEl('circle', { cx: 18, cy: 18, r: rad, fill: `url(#grad-${idKey})` }));
      const craters = svgEl('g', { 'clip-path': `url(#clip-${idKey})`, opacity: '0.42' });
      craters.appendChild(svgEl('circle', { cx: 13, cy: 14, r: 2.8, fill: '#6b5340' }));
      craters.appendChild(svgEl('circle', { cx: 22, cy: 21, r: 3.2, fill: '#523e2e' }));
      craters.appendChild(svgEl('circle', { cx: 23, cy: 12, r: 1.8, fill: '#7c624d' }));
      craters.appendChild(svgEl('circle', { cx: 14, cy: 23, r: 1.6, fill: '#473628' }));
      svg.appendChild(craters);
    } else if (name === 'Venus') {
      addStop(sphereGrad, '0%', '#fffbeb');
      addStop(sphereGrad, '48%', '#f5deb3');
      addStop(sphereGrad, '85%', '#c79e59');
      addStop(sphereGrad, '100%', '#6e5225');
      defs.appendChild(sphereGrad);
      svg.appendChild(defs);
      svg.appendChild(svgEl('circle', { cx: 18, cy: 18, r: rad, fill: `url(#grad-${idKey})` }));
      const clouds = svgEl('g', { 'clip-path': `url(#clip-${idKey})`, opacity: '0.42' });
      clouds.appendChild(svgEl('path', { d: 'M5,13 Q18,9 31,14', stroke: '#d6b072', 'stroke-width': '2.4', fill: 'none' }));
      clouds.appendChild(svgEl('path', { d: 'M5,21 Q18,24 31,19', stroke: '#b88c49', 'stroke-width': '2.2', fill: 'none' }));
      svg.appendChild(clouds);
    } else if (name === 'Mars') {
      addStop(sphereGrad, '0%', '#fdba74');
      addStop(sphereGrad, '40%', '#dc582a');
      addStop(sphereGrad, '82%', '#8c2814');
      addStop(sphereGrad, '100%', '#3d0e06');
      defs.appendChild(sphereGrad);
      svg.appendChild(defs);
      svg.appendChild(svgEl('circle', { cx: 18, cy: 18, r: rad, fill: `url(#grad-${idKey})` }));
      const feat = svgEl('g', { 'clip-path': `url(#clip-${idKey})` });
      feat.appendChild(svgEl('path', { d: 'M10,12 Q18,16 24,12 Q27,20 19,24 Q13,20 10,12 Z', fill: '#6b1d0e', opacity: '0.52' }));
      feat.appendChild(svgEl('ellipse', { cx: 18, cy: 6.8, rx: 4.5, ry: 1.6, fill: '#fff7ed', opacity: '0.88' }));
      svg.appendChild(feat);
    } else if (name === 'Jupiter') {
      addStop(sphereGrad, '0%', '#fef3c7');
      addStop(sphereGrad, '50%', '#d9b589');
      addStop(sphereGrad, '85%', '#8c6239');
      addStop(sphereGrad, '100%', '#3b2410');
      defs.appendChild(sphereGrad);
      svg.appendChild(defs);
      svg.appendChild(svgEl('circle', { cx: 18, cy: 18, r: rad, fill: `url(#grad-${idKey})` }));
      const g = svgEl('g', { 'clip-path': `url(#clip-${idKey})` });
      g.appendChild(svgEl('rect', { x: 3, y: 8.5, width: 30, height: 2.6, fill: '#b37e4c', opacity: '0.78' }));
      g.appendChild(svgEl('rect', { x: 3, y: 13.5, width: 30, height: 3.3, fill: '#824c28', opacity: '0.82' }));
      g.appendChild(svgEl('rect', { x: 3, y: 18.8, width: 30, height: 2.4, fill: '#b88352', opacity: '0.75' }));
      g.appendChild(svgEl('rect', { x: 3, y: 23.5, width: 30, height: 2.8, fill: '#754626', opacity: '0.8' }));
      g.appendChild(svgEl('ellipse', { cx: 22.5, cy: 20.5, rx: 3.3, ry: 2.1, fill: '#d94e34' }));
      svg.appendChild(g);
    } else if (name === 'Uranus') {
      addStop(sphereGrad, '0%', '#ecfeff');
      addStop(sphereGrad, '48%', '#67e8f9');
      addStop(sphereGrad, '85%', '#0e7490');
      addStop(sphereGrad, '100%', '#083344');
      defs.appendChild(sphereGrad);
      svg.appendChild(defs);
      // Faint tilted vertical ring
      svg.appendChild(svgEl('ellipse', { cx: 18, cy: 18, rx: 3.2, ry: 15.5, fill: 'none', stroke: '#bae6fd', 'stroke-width': '1.2', opacity: '0.65' }));
      svg.appendChild(svgEl('circle', { cx: 18, cy: 18, r: rad, fill: `url(#grad-${idKey})` }));
    } else if (name === 'Neptune') {
      addStop(sphereGrad, '0%', '#93c5fd');
      addStop(sphereGrad, '46%', '#3b82f6');
      addStop(sphereGrad, '85%', '#1d4ed8');
      addStop(sphereGrad, '100%', '#0f172a');
      defs.appendChild(sphereGrad);
      svg.appendChild(defs);
      svg.appendChild(svgEl('circle', { cx: 18, cy: 18, r: rad, fill: `url(#grad-${idKey})` }));
      const g = svgEl('g', { 'clip-path': `url(#clip-${idKey})` });
      g.appendChild(svgEl('rect', { x: 3, y: 12, width: 30, height: 2.4, fill: '#60a5fa', opacity: '0.45' }));
      g.appendChild(svgEl('rect', { x: 3, y: 19, width: 30, height: 2.2, fill: '#1e3a8a', opacity: '0.55' }));
      g.appendChild(svgEl('ellipse', { cx: 21, cy: 16, rx: 2.6, ry: 1.7, fill: '#172554', opacity: '0.75' }));
      svg.appendChild(g);
    }

    // Subtle specular rim highlight
    svg.appendChild(svgEl('circle', { cx: 18, cy: 18, r: rad, fill: 'none', stroke: 'rgba(255,255,255,0.14)', 'stroke-width': '0.8' }));
    return svg;
  }

  /* ---------------- Theme Mode (Dark / White) & Night Vision Persistence ---------------- */

  function applyThemeMode(isLight, persist = true) {
    state.lightMode = Boolean(isLight);
    document.documentElement.classList.toggle('white-mode', state.lightMode);
    if (el.themeModeBtn) {
      el.themeModeBtn.setAttribute('aria-pressed', String(state.lightMode));
    }
    if (el.themeModeLabel) {
      el.themeModeLabel.textContent = state.lightMode ? 'Dark Mode' : 'Light Mode';
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_MODE_STORAGE_KEY, state.lightMode ? 'light' : 'dark');
      } catch (_) {}
    }
  }

  function loadThemeModePreference() {
    try {
      return localStorage.getItem(THEME_MODE_STORAGE_KEY) === 'light';
    } catch (_) {
      return false;
    }
  }

  function applyNightVision(enabled, persist = true) {
    state.nightVision = Boolean(enabled);
    document.documentElement.classList.toggle('night-vision', state.nightVision);
    if (el.topNightVisionBtn) {
      el.topNightVisionBtn.classList.toggle('active', state.nightVision);
      el.topNightVisionBtn.setAttribute('aria-pressed', String(state.nightVision));
    }
    if (el.railNightBtn) el.railNightBtn.classList.toggle('active', state.nightVision);
    if (el.mobNightBtn) el.mobNightBtn.classList.toggle('active', state.nightVision);
    if (state.skyMap) {
      state.skyMap.nightVision = state.nightVision;
      state.skyMap.render();
    }
    if (persist) {
      try {
        localStorage.setItem(NIGHT_VISION_STORAGE_KEY, state.nightVision ? '1' : '0');
      } catch (_) {}
    }
  }

  function loadNightVisionPreference() {
    try {
      return localStorage.getItem(NIGHT_VISION_STORAGE_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  /* ---------------- Date & Time Helpers ---------------- */

  function populateDateSelectors() {
    el.daySelect.replaceChildren();
    for (let d = 1; d <= 31; d++) {
      const opt = domEl('option', '', String(d));
      opt.value = String(d);
      el.daySelect.appendChild(opt);
    }

    el.monthSelect.replaceChildren();
    MONTHS.forEach((name, idx) => {
      const opt = domEl('option', '', name);
      opt.value = String(idx + 1);
      el.monthSelect.appendChild(opt);
    });

    el.yearSelect.replaceChildren();
    const baseYear = new Date().getFullYear();
    for (let y = baseYear - 25; y <= baseYear + 25; y++) {
      const opt = domEl('option', '', String(y));
      opt.value = String(y);
      el.yearSelect.appendChild(opt);
    }

    syncDateSelectors();
  }

  function syncDateSelectors() {
    const maxDays = new Date(state.year, state.month, 0).getDate();
    if (state.day > maxDays) state.day = maxDays;
    el.daySelect.value = String(state.day);
    el.monthSelect.value = String(state.month);
    el.yearSelect.value = String(state.year);
  }

  function resolveSafeTimeZone(tz) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
      return tz;
    } catch (_) {
      return 'UTC';
    }
  }

  function stopPlayback(skipRender = false) {
    const wasPlaying = state.isPlaying || Boolean(state.playTimer);
    state.isPlaying = false;
    if (el.playPauseBtn) el.playPauseBtn.textContent = '▶';
    if (state.playTimer) {
      clearInterval(state.playTimer);
      state.playTimer = null;
    }
    if (wasPlaying && !skipRender) {
      renderTopTargets();
      renderExploreSidebar();
      renderSkyDirectory();
    }
  }

  function setCityToLocalToday(city) {
    const valid = validateCoordinates(city.lat, city.lon);
    if (!valid) return;

    stopPlayback(true);
    const safeTz = resolveSafeTimeZone(city.tz || 'UTC');
    state.city = { ...city, lat: valid.lat, lon: valid.lon, tz: safeTz };
    const d = new Date();
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: safeTz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(d).split('-');

    state.year = parseInt(parts[0], 10);
    state.month = parseInt(parts[1], 10);
    state.day = parseInt(parts[2], 10);
    state.liveMode = true;
    state.skyTimeMs = Date.now();
    syncDateSelectors();
    if (state.skyMap) state.skyMap.setLocation(state.city.lat, state.city.lon, state.city.tz);
    renderAll();
    refreshWeather();
  }

  function formatDuration(minutes) {
    if (minutes === null || isNaN(minutes)) return 'Continuous / Polar';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hrs} hours, ${mins} minutes`;
  }

  function formatDateTimeCell(ms, tz) {
    if (!ms) return 'Does not occur';
    const p = formatLocalParts(ms, tz);
    return `${p.day} ${p.month}, ${p.hm}`;
  }

  function getNightRangeLabel() {
    const startMs = getLocalMidnightMs(state.year, state.month, state.day, state.city.tz) + 12 * 3600000;
    const endMs = startMs + 24 * 3600000;
    const p1 = formatLocalParts(startMs, state.city.tz);
    const p2 = formatLocalParts(endMs, state.city.tz);
    return `${p1.day} ${p1.month} – ${p2.day} ${p2.month} ${p2.year}`;
  }

  /* ---------------- Weather & Viewing Score Strip ---------------- */

  async function refreshWeather() {
    const targetCity = state.city;
    const weather = await fetchSeeingConditions(targetCity.lat, targetCity.lon);
    if (state.city !== targetCity) return; // stale request
    state.weather = weather;
    renderWeatherStrip();
  }

  function renderWeatherStrip() {
    const moonPct = state.nightInfo ? state.nightInfo.moon.illuminationPct : 0;
    const bortle = getBortleInfo(state.city.name);
    el.bortleBadge.textContent = `Bortle ${bortle.bortle} · ${bortle.label}`;

    const scoreObj = computeViewingScore(state.weather, moonPct);
    el.viewingScoreVal.textContent = scoreObj.score;
    el.viewingScoreBadge.textContent = scoreObj.status;

    el.scoreRing.className = `score-ring tone-${scoreObj.tone}`;
    el.viewingScoreBadge.className = `score-badge tone-${scoreObj.tone}`;

    if (state.weather && state.weather.ok) {
      const w = state.weather;
      el.cloudCoverVal.textContent = `${w.cloudCover}%`;
      const low = w.cloudLow !== null ? `${w.cloudLow}%` : '—';
      const mid = w.cloudMid !== null ? `${w.cloudMid}%` : '—';
      const high = w.cloudHigh !== null ? `${w.cloudHigh}%` : '—';
      el.cloudLayersVal.textContent = `L ${low} · M ${mid} · H ${high}`;
      el.humidityVal.textContent = `${w.humidity}%`;
      el.dewPointVal.textContent = w.dewPoint !== null ? `${w.dewPoint}°C` : '—';
      el.tempVal.textContent = w.temp !== null ? `Temp ${w.temp}°C` : 'Temp —';
      el.windSpeedVal.textContent = w.windSpeed !== null ? `${w.windSpeed} km/h` : '—';
    } else {
      el.cloudCoverVal.textContent = '—';
      el.cloudLayersVal.textContent = 'Offline fallback';
      el.humidityVal.textContent = '—';
      el.dewPointVal.textContent = '—';
      el.tempVal.textContent = 'Local ephemeris active';
      el.windSpeedVal.textContent = '—';
    }
  }

  /* ---------------- Top 3 Targets Right Now ---------------- */

  function renderTopTargets() {
    const jd = toJulianDate(state.skyTimeMs);
    const { lat, lon } = state.city;
    const moon = state.nightInfo ? state.nightInfo.moon : getBodyPosition('Moon', jd);
    const moonGlarePenalty = (moon.illuminationPct || 0) / 100;

    const candidates = [];

    for (const name of ['Jupiter', 'Venus', 'Mars', 'Saturn', 'Mercury']) {
      const pos = getBodyPosition(name, jd);
      const hor = equatorialToHorizontal(pos.ra, pos.dec, jd, lat, lon);
      if (hor.alt > 25) {
        const brightnessScore = (3.5 - pos.mag) * 14;
        const altScore = Math.min(hor.alt, 75) * 0.45;
        candidates.push({
          name,
          kind: 'Planet',
          alt: hor.alt,
          az: hor.az,
          mag: pos.mag,
          ra: pos.ra,
          dec: pos.dec,
          constellation: findApproxConstellation(pos.ra, pos.dec),
          score: brightnessScore + altScore + 25,
          obj: { kind: 'Planet', ...pos }
        });
      }
    }

    for (const s of STARS) {
      const st = STAR_MAP[s[0]];
      if (st.mag > 1.5) continue;
      const hor = equatorialToHorizontal(st.ra, st.dec, jd, lat, lon);
      if (hor.alt > 25) {
        const brightnessScore = (2.2 - st.mag) * 12;
        const altScore = Math.min(hor.alt, 75) * 0.4;
        candidates.push({
          name: st.name,
          kind: 'Star',
          alt: hor.alt,
          az: hor.az,
          mag: st.mag,
          ra: st.ra,
          dec: st.dec,
          constellation: st.constellation,
          score: brightnessScore + altScore,
          obj: { kind: 'Star', ...st }
        });
      }
    }

    for (const dso of DEEP_SKY) {
      // Skip faint DSOs when Moon is very bright unless Pleiades/Orion/Andromeda
      if (moonGlarePenalty > 0.7 && dso.mag > 4.2) continue;
      const hor = equatorialToHorizontal(dso.ra, dso.dec, jd, lat, lon);
      if (hor.alt > 25) {
        const brightnessScore = (5.5 - dso.mag) * 8 * (1 - moonGlarePenalty * 0.45);
        const altScore = Math.min(hor.alt, 75) * 0.35;
        candidates.push({
          name: dso.name,
          kind: dso.type,
          alt: hor.alt,
          az: hor.az,
          mag: dso.mag,
          ra: dso.ra,
          dec: dso.dec,
          constellation: dso.constellation,
          score: brightnessScore + altScore,
          obj: { kind: dso.type, ...dso }
        });
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    const top3 = candidates.slice(0, 3);

    el.topTargetsSub.textContent = `Alt > 25° · Moon ${moon.illuminationPct.toFixed(0)}% illuminated`;
    el.topTargetsList.replaceChildren();

    if (!top3.length) {
      const empty = domEl('div', 'target-chip-card');
      empty.appendChild(domEl('div', 'target-chip-meta', 'No bright targets above 25° right now. Scrub time to night hours.'));
      el.topTargetsList.appendChild(empty);
      return;
    }

    top3.forEach(item => {
      const card = domEl('div', 'target-chip-card');
      const info = domEl('div');
      info.appendChild(domEl('div', 'target-chip-title', item.name));
      info.appendChild(
        domEl('div', 'target-chip-meta', `${item.kind} · ${Math.round(item.alt)}° ${compassDirection(item.az)} · mag ${item.mag}`)
      );

      const btn = domEl('button', 'target-center-btn', 'Center on Sky Map');
      btn.type = 'button';
      btn.addEventListener('click', () => {
        state.skyMap.focusOnRaDec(item.ra, item.dec, item.obj, true);
        document.getElementById('skyMapSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });

      card.appendChild(info);
      card.appendChild(btn);
      el.topTargetsList.appendChild(card);
    });
  }

  /* ---------------- Main Render Functions ---------------- */

  function renderHeaderAndOverview() {
    const city = state.city;
    el.countryBadge.textContent = city.cc || 'GL';
    const titleCity = formatCityTitle(city);
    el.pageTitle.textContent = `Observing Sky for ${titleCity}`;
    el.tonightsSkyTitle.textContent = `Tonight's Planets in ${city.name} (${getNightRangeLabel()})`;
    el.planetsVisibleTitle.textContent = `Planetary Visibility Almanac — ${city.name}`;
    el.starsSectionTitle.textContent = `Stars & Constellations Visible Tonight in ${city.name}`;

    const night = getNightTwilightInfo(state.year, state.month, state.day, city.lat, city.lon, city.tz);
    state.nightInfo = night;

    el.moonSvgWrap.replaceChildren(buildMoonSVG(night.moon));
    el.moonPct.textContent = `${night.moon.illuminationPct.toFixed(1)}% Illuminated`;
    el.moonPhaseName.textContent = night.moon.phaseName;
    const moonAgeDays = ((night.moon.phaseAngle || 0) / 360) * 29.53059;
    el.moonAgeVal.textContent = `Age: ${moonAgeDays.toFixed(1)} days`;
    el.moonIllumShortVal.textContent = `Illumination: ${Math.round(night.moon.illuminationPct)}%`;

    el.nightTimeVal.textContent = formatDuration(night.nightDurationMin);
    el.sunsetVal.textContent = formatDateTimeCell(night.sunsetMs, city.tz);
    el.twilightEndVal.textContent = formatDateTimeCell(night.nauticalEndMs, city.tz);
    el.twilightStartVal.textContent = formatDateTimeCell(night.nauticalStartMs, city.tz);
    el.sunriseVal.textContent = formatDateTimeCell(night.sunriseMs, city.tz);

    const extraItems = [
      ['Civil Dusk:', formatDateTimeCell(night.civilEndMs, city.tz)],
      ['Civil Dawn:', formatDateTimeCell(night.civilStartMs, city.tz)],
      ['Astro Dusk:', formatDateTimeCell(night.astroEndMs, city.tz)],
      ['Astro Dawn:', formatDateTimeCell(night.astroStartMs, city.tz)]
    ];
    el.extraTwilightBox.replaceChildren();
    extraItems.forEach(([label, val]) => {
      const row = domEl('div');
      row.appendChild(domEl('strong', '', `${label} `));
      row.appendChild(document.createTextNode(val));
      el.extraTwilightBox.appendChild(row);
    });

    const latStr = `${Math.abs(city.lat).toFixed(2)}° ${city.lat >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(city.lon).toFixed(2)}° ${city.lon >= 0 ? 'E' : 'W'}`;
    el.locationMeta.textContent = `${latStr}, ${lonStr} · ${city.tz}`;

    renderWeatherStrip();
  }

  function buildSpotlightIconSVG(category) {
    const svg = svgEl('svg', { width: 48, height: 48, viewBox: '0 0 48 48' });
    svg.appendChild(svgEl('circle', {
      cx: 24, cy: 24, r: 21,
      fill: '#0b1020', stroke: '#475569', 'stroke-width': 1.4
    }));

    if (category === 'parade') {
      // Curved ecliptic arc with aligned planets
      svg.appendChild(svgEl('path', {
        d: 'M 9 33 Q 24 14 39 20',
        fill: 'none', stroke: '#818cf8', 'stroke-width': 1.2, 'stroke-dasharray': '3 3', opacity: 0.7
      }));
      svg.appendChild(svgEl('circle', { cx: 13, cy: 28, r: 2.4, fill: '#fbbf24' }));
      svg.appendChild(svgEl('circle', { cx: 21, cy: 21, r: 3.4, fill: '#fef3c7' }));
      svg.appendChild(svgEl('circle', { cx: 30, cy: 18, r: 3.8, fill: '#e2c295' }));
      svg.appendChild(svgEl('circle', { cx: 37, cy: 20, r: 2.2, fill: '#f87171' }));
      return svg;
    }

    if (category === 'planet') {
      svg.appendChild(svgEl('circle', { cx: 24, cy: 24, r: 7.5, fill: '#e8d08b' }));
      svg.appendChild(svgEl('ellipse', {
        cx: 24, cy: 24, rx: 15, ry: 4.5,
        fill: 'none', stroke: '#fde68a', 'stroke-width': 1.8,
        transform: 'rotate(-20 24 24)'
      }));
      return svg;
    }

    if (category === 'moon') {
      svg.appendChild(svgEl('circle', { cx: 14, cy: 15, r: 1, fill: '#ffffff', opacity: 0.8 }));
      svg.appendChild(svgEl('circle', { cx: 35, cy: 32, r: 1, fill: '#fde68a', opacity: 0.75 }));
      svg.appendChild(svgEl('circle', { cx: 24, cy: 24, r: 10, fill: '#e2e8f0' }));
      svg.appendChild(svgEl('circle', { cx: 21, cy: 21, r: 2.2, fill: '#94a3b8', opacity: 0.45 }));
      svg.appendChild(svgEl('circle', { cx: 27, cy: 27, r: 3, fill: '#94a3b8', opacity: 0.35 }));
      return svg;
    }

    if (category === 'solar') {
      svg.appendChild(svgEl('circle', { cx: 24, cy: 24, r: 12, fill: '#fbbf24', opacity: 0.25 }));
      svg.appendChild(svgEl('circle', { cx: 24, cy: 24, r: 7.5, fill: '#fde047' }));
      return svg;
    }

    if (category === 'dso') {
      svg.appendChild(svgEl('ellipse', {
        cx: 24, cy: 24, rx: 13, ry: 5.5,
        fill: '#a855f7', opacity: 0.35, transform: 'rotate(-28 24 24)'
      }));
      svg.appendChild(svgEl('ellipse', {
        cx: 24, cy: 24, rx: 8, ry: 3.2,
        fill: '#38bdf8', opacity: 0.55, transform: 'rotate(-28 24 24)'
      }));
      svg.appendChild(svgEl('circle', { cx: 24, cy: 24, r: 2.2, fill: '#ffffff' }));
      return svg;
    }

    // Default: meteor
    svg.appendChild(svgEl('circle', { cx: 14, cy: 14, r: 1, fill: '#ffffff', opacity: 0.8 }));
    svg.appendChild(svgEl('circle', { cx: 35, cy: 31, r: 1.1, fill: '#fde68a', opacity: 0.85 }));
    svg.appendChild(svgEl('line', {
      x1: 16, y1: 32, x2: 34, y2: 14,
      stroke: '#fbbf24', 'stroke-width': 3.4, 'stroke-linecap': 'round'
    }));
    svg.appendChild(svgEl('circle', { cx: 16, cy: 32, r: 2.8, fill: '#fef3c7' }));
    return svg;
  }

  function renderSpotlightBanner() {
    const list = state.spotlights || [];
    if (!list.length) return;
    if (state.spotlightIndex >= list.length || state.spotlightIndex < 0) {
      state.spotlightIndex = 0;
    }
    const evt = list[state.spotlightIndex];
    if (el.bannerIcon) {
      el.bannerIcon.replaceChildren(buildSpotlightIconSVG(evt.category));
    }
    if (el.bannerEyebrow) {
      el.bannerEyebrow.textContent = evt.eyebrow || 'Sky Event Spotlight';
    }
    el.bannerTitle.textContent = evt.title;
    el.bannerText.textContent = evt.summary;
    el.bannerFocusBtn.textContent = evt.buttonText || 'Locate Target';
    if (el.bannerPager && el.bannerPagerCount) {
      el.bannerPager.classList.toggle('hidden', list.length <= 1);
      el.bannerPagerCount.textContent = `${state.spotlightIndex + 1} / ${list.length}`;
    }
  }

  function getVisClass(comment) {
    if (comment === 'Perfect visibility') return 'vis-perfect';
    if (comment === 'Great visibility') return 'vis-great';
    if (comment === 'Average visibility') return 'vis-average';
    if (comment === 'Not visible') return 'vis-none';
    return 'vis-difficult';
  }

  function focusPlanet(name) {
    const jd = toJulianDate(state.skyTimeMs);
    const pos = getBodyPosition(name, jd);
    state.skyMap.focusOnRaDec(pos.ra, pos.dec, { kind: 'Planet', ...pos }, true);
    document.getElementById('skyMapSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function makeDetailItem(label, value) {
    const wrap = domEl('div', 'detail-item');
    wrap.appendChild(domEl('strong', '', label));
    wrap.appendChild(document.createTextNode(value));
    return wrap;
  }

  function renderPlanetsSections() {
    const city = state.city;
    const planets = getPlanetsForDate(state.year, state.month, state.day, city.lat, city.lon, city.tz);
    const night = state.nightInfo || getNightTwilightInfo(state.year, state.month, state.day, city.lat, city.lon, city.tz);

    state.spotlights = getSpaceEventSpotlights({
      year: state.year,
      month: state.month,
      day: state.day,
      lat: city.lat,
      lon: city.lon,
      tz: city.tz,
      nightInfo: night,
      planets,
      AstroEngine: window.AstroEngine
    });
    state.spotlightIndex = 0;
    renderSpotlightBanner();

    const noonMs = getLocalMidnightMs(state.year, state.month, state.day, city.tz) + 12 * 3600000;
    const dParts = formatLocalParts(noonMs, city.tz);
    el.planetTableBanner.textContent = `Rise, Meridian & Set schedule for ${dParts.weekday}, ${dParts.day} ${dParts.month} ${dParts.year}`;

    // Almanac Table (safe DOM creation)
    el.planetTableBody.replaceChildren();
    planets.forEach(p => {
      const tr = domEl('tr');
      const tdName = domEl('td');
      const nameBtn = domEl('button', 'planet-link-cell');
      nameBtn.type = 'button';
      nameBtn.appendChild(domEl('span', `planet-dot planet-dot-${p.name.toLowerCase()}`));
      nameBtn.appendChild(document.createTextNode(p.name));
      nameBtn.addEventListener('click', () => focusPlanet(p.name));
      tdName.appendChild(nameBtn);

      const tdVis = domEl('td');
      tdVis.appendChild(domEl('span', `vis-pill ${getVisClass(p.comment)}`, p.comment));

      tr.appendChild(tdName);
      tr.appendChild(domEl('td', '', p.riseText));
      tr.appendChild(domEl('td', '', p.meridianText));
      tr.appendChild(domEl('td', '', p.setText));
      tr.appendChild(tdVis);
      el.planetTableBody.appendChild(tr);
    });

    // Tonight's Planets Cards (with Altitude / Transit SVG Curve when expanded)
    el.tonightsSkyList.replaceChildren();
    planets.forEach(p => {
      const isExpanded = state.expandedPlanets.has(p.name);
      const arrow = p.tonightEventType === 'set' ? '↓ Set' : '↑ Rise';
      const constellation = findApproxConstellation(p.pos.ra, p.pos.dec);
      const jdNow = toJulianDate(state.skyTimeMs);
      const horNow = equatorialToHorizontal(p.pos.ra, p.pos.dec, jdNow, city.lat, city.lon);

      const card = domEl('div', `planet-card${isExpanded ? ' expanded' : ''}`);
      const main = domEl('div', 'planet-card-main');
      main.addEventListener('click', () => {
        if (state.expandedPlanets.has(p.name)) state.expandedPlanets.delete(p.name);
        else state.expandedPlanets.add(p.name);
        renderPlanetsSections();
      });

      const top = domEl('div', 'planet-card-top');
      const idGroup = domEl('div', 'planet-id-group');
      const iconWrap = domEl('div', 'planet-icon-wrap');
      iconWrap.appendChild(buildPlanetSVG(p.name));

      const nameBlock = domEl('div');
      nameBlock.appendChild(domEl('div', 'planet-card-name', p.name));
      nameBlock.appendChild(domEl('div', 'planet-card-const', `in ${constellation} · mag ${p.pos.mag}`));
      idGroup.appendChild(iconWrap);
      idGroup.appendChild(nameBlock);

      const chip = domEl('div', 'planet-event-chip');
      chip.appendChild(domEl('div', 'ev-date', p.tonightEventDate));
      chip.appendChild(domEl('div', 'ev-time', `${arrow} ${p.tonightEventTime}`));

      top.appendChild(idGroup);
      top.appendChild(chip);

      const footer = domEl('div', 'planet-card-footer');
      footer.appendChild(domEl('span', `vis-pill ${getVisClass(p.comment)}`, p.comment));
      footer.appendChild(domEl('span', 'expand-hint', isExpanded ? 'Hide telemetry ▲' : 'View telemetry ▼'));

      main.appendChild(top);
      main.appendChild(domEl('div', 'planet-card-tip', p.tip));
      main.appendChild(footer);
      card.appendChild(main);

      if (isExpanded) {
        const panel = domEl('div', 'tonight-details-panel');
        panel.appendChild(makeDetailItem('Dark Sky Window', `${p.darkHours} hrs tonight`));
        panel.appendChild(makeDetailItem('Solar Elongation', `${p.pos.elongationDeg}° from Sun`));
        panel.appendChild(makeDetailItem('Current Alt / Az', `${horNow.alt.toFixed(1)}° / ${horNow.az.toFixed(0)}° (${compassDirection(horNow.az)})`));
        panel.appendChild(makeDetailItem('Earth Distance', `${p.pos.dist.toFixed(2)} AU`));

        const chartWrap = domEl('div', 'alt-curve-wrap');
        chartWrap.appendChild(domEl('div', 'alt-curve-title', 'Altitude & Transit Curve (Sunset → Sunrise · Shaded >30° Optimum)'));
        chartWrap.appendChild(createAltitudeCurveSVG({
          bodyName: p.name,
          sunsetMs: night.sunsetMs,
          sunriseMs: night.sunriseMs,
          currentMs: state.skyTimeMs,
          lat: city.lat,
          lon: city.lon,
          timeZone: city.tz,
          astroEngine: window.AstroEngine
        }));
        panel.appendChild(chartWrap);

        const locBtn = domEl('button', 'locate-sky-btn', `Locate ${p.name} on Sky Map`);
        locBtn.type = 'button';
        locBtn.addEventListener('click', ev => {
          ev.stopPropagation();
          focusPlanet(p.name);
        });
        panel.appendChild(locBtn);
        card.appendChild(panel);
      }

      el.tonightsSkyList.appendChild(card);
    });
  }

  /* ---------------- Explore Sidebar (Safe DOM) ---------------- */

  function createAltPill(ra, dec, jd, lat, lon) {
    const hor = equatorialToHorizontal(ra, dec, jd, lat, lon);
    const up = hor.alt > 0;
    return domEl('span', `alt-pill ${up ? 'up' : 'down'}`, `${hor.alt.toFixed(0)}° ${compassDirection(hor.az)}`);
  }

  function createExploreItem(item, jd, lat, lon) {
    const btn = domEl('button', 'explore-item');
    btn.type = 'button';
    const textWrap = domEl('div');
    textWrap.appendChild(domEl('div', '', item.label));
    textWrap.appendChild(domEl('div', 'explore-item-sub', item.sub));
    btn.appendChild(textWrap);
    btn.appendChild(createAltPill(item.ra, item.dec, jd, lat, lon));
    btn.addEventListener('click', () => {
      state.skyMap.focusOnRaDec(item.ra, item.dec, item.obj, true);
    });
    return btn;
  }

  function renderExploreSidebar() {
    const q = (el.skyObjectSearch.value || '').trim().toLowerCase();
    const jd = toJulianDate(state.skyTimeMs);
    const { lat, lon } = state.city;

    el.exploreContent.replaceChildren();

    if (q) {
      const results = [];
      for (const name of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']) {
        if (name.toLowerCase().includes(q)) {
          const pos = getBodyPosition(name, jd);
          results.push({ label: name, sub: name === 'Sun' || name === 'Moon' ? name : 'Planet', ra: pos.ra, dec: pos.dec, obj: { kind: name === 'Sun' || name === 'Moon' ? name : 'Planet', ...pos } });
        }
      }
      for (const con of CONSTELLATIONS) {
        if (con.name.toLowerCase().includes(q) || con.abbr.toLowerCase().includes(q)) {
          const c = getConstellationCenter(con);
          results.push({ label: con.name, sub: 'Constellation', ra: c.ra, dec: c.dec, obj: { kind: 'Constellation', ...con, ...c } });
        }
      }
      for (const s of STARS) {
        if (s[1].toLowerCase().includes(q) || s[6].toLowerCase().includes(q)) {
          const st = STAR_MAP[s[0]];
          results.push({ label: st.name, sub: `Star in ${st.constellation} (mag ${st.mag})`, ra: st.ra, dec: st.dec, obj: { kind: 'Star', ...st } });
        }
      }
      for (const dso of DEEP_SKY) {
        if (dso.name.toLowerCase().includes(q) || dso.constellation.toLowerCase().includes(q)) {
          results.push({ label: dso.name, sub: `${dso.type} · ${dso.constellation}`, ra: dso.ra, dec: dso.dec, obj: { kind: dso.type, ...dso } });
        }
      }

      if (!results.length) {
        el.exploreContent.appendChild(domEl('div', 'explore-empty-msg', `No celestial objects match "${q}".`));
      } else {
        results.slice(0, 28).forEach(r => el.exploreContent.appendChild(createExploreItem(r, jd, lat, lon)));
      }
      return;
    }

    if (!state.exploreCategory) {
      const cats = [
        ['solar', '🪐 Sun, Moon, Planets'],
        ['stars', '☆ Stars'],
        ['constellations', '✧ Constellations'],
        ['asterisms', '✨ Asterisms'],
        ['dso', '☄ Deep Sky & Clusters']
      ];
      cats.forEach(([catKey, label]) => {
        const btn = domEl('button', 'explore-cat-btn', label);
        btn.type = 'button';
        btn.addEventListener('click', () => {
          state.exploreCategory = catKey;
          renderExploreSidebar();
        });
        el.exploreContent.appendChild(btn);
      });
      return;
    }

    let items = [];
    if (state.exploreCategory === 'solar') {
      items = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'].map(name => {
        const pos = getBodyPosition(name, jd);
        return { label: name, sub: `mag ${pos.mag}`, ra: pos.ra, dec: pos.dec, obj: { kind: name === 'Sun' || name === 'Moon' ? name : 'Planet', ...pos } };
      });
    } else if (state.exploreCategory === 'stars') {
      items = STARS.slice(0, 35).map(s => {
        const st = STAR_MAP[s[0]];
        return { label: st.name, sub: `${st.constellation} · mag ${st.mag}`, ra: st.ra, dec: st.dec, obj: { kind: 'Star', ...st } };
      });
    } else if (state.exploreCategory === 'constellations') {
      items = CONSTELLATIONS.map(con => {
        const c = getConstellationCenter(con);
        return { label: con.name, sub: con.season, ra: c.ra, dec: c.dec, obj: { kind: 'Constellation', ...con, ...c } };
      });
    } else if (state.exploreCategory === 'asterisms') {
      items = ASTERISMS.map(ast => {
        const firstStar = STAR_MAP[ast.stars[0]];
        return { label: ast.name, sub: ast.constellation, ra: firstStar.ra, dec: firstStar.dec, obj: { kind: 'Asterism', ...ast, ra: firstStar.ra, dec: firstStar.dec } };
      });
    } else if (state.exploreCategory === 'dso') {
      items = DEEP_SKY.map(dso => ({
        label: dso.name, sub: `${dso.type} · mag ${dso.mag}`, ra: dso.ra, dec: dso.dec, obj: { kind: dso.type, ...dso }
      }));
    }

    const backBtn = domEl('button', 'explore-back-btn', '‹ Back');
    backBtn.type = 'button';
    backBtn.addEventListener('click', () => {
      state.exploreCategory = null;
      renderExploreSidebar();
    });
    el.exploreContent.appendChild(backBtn);
    items.forEach(item => el.exploreContent.appendChild(createExploreItem(item, jd, lat, lon)));
  }

  function renderSkyDirectory() {
    const jd = toJulianDate(state.skyTimeMs);
    const { lat, lon } = state.city;
    let cards = [];

    if (state.skyTab === 'constellations') {
      cards = CONSTELLATIONS.map(con => {
        const c = getConstellationCenter(con);
        const hor = equatorialToHorizontal(c.ra, c.dec, jd, lat, lon);
        return {
          title: con.name,
          sub: `${con.abbr} · Best in ${con.season}`,
          alt: hor.alt,
          az: hor.az,
          ra: c.ra,
          dec: c.dec,
          extra: `${con.lines.length} main star links`,
          obj: { kind: 'Constellation', ...con, ...c }
        };
      }).sort((a, b) => b.alt - a.alt);
    } else if (state.skyTab === 'stars') {
      cards = STARS.slice(0, 32).map(s => {
        const st = STAR_MAP[s[0]];
        const hor = equatorialToHorizontal(st.ra, st.dec, jd, lat, lon);
        return {
          title: st.name,
          sub: `Constellation: ${st.constellation}`,
          alt: hor.alt,
          az: hor.az,
          ra: st.ra,
          dec: st.dec,
          extra: `Magnitude ${st.mag}`,
          obj: { kind: 'Star', ...st }
        };
      }).sort((a, b) => b.alt - a.alt);
    } else {
      const aCards = ASTERISMS.map(ast => {
        const st = STAR_MAP[ast.stars[0]];
        const hor = equatorialToHorizontal(st.ra, st.dec, jd, lat, lon);
        return {
          title: ast.name,
          sub: `Asterism · ${ast.constellation}`,
          alt: hor.alt,
          az: hor.az,
          ra: st.ra,
          dec: st.dec,
          extra: `${ast.stars.length} key stars`,
          obj: { kind: 'Asterism', ...ast, ra: st.ra, dec: st.dec }
        };
      });
      const dCards = DEEP_SKY.map(dso => {
        const hor = equatorialToHorizontal(dso.ra, dso.dec, jd, lat, lon);
        return {
          title: dso.name,
          sub: `${dso.type} · ${dso.constellation}`,
          alt: hor.alt,
          az: hor.az,
          ra: dso.ra,
          dec: dso.dec,
          extra: `Magnitude ${dso.mag}`,
          obj: { kind: dso.type, ...dso }
        };
      });
      cards = [...aCards, ...dCards].sort((a, b) => b.alt - a.alt);
    }

    el.skyDirectoryGrid.replaceChildren();
    cards.forEach(c => {
      let badgeCls = 'badge-down';
      let badgeTxt = 'Below horizon';
      if (c.alt >= 15) {
        badgeCls = 'badge-up';
        badgeTxt = `Visible · ${c.alt.toFixed(0)}° ${compassDirection(c.az)}`;
      } else if (c.alt > 0) {
        badgeCls = 'badge-low';
        badgeTxt = `Low · ${c.alt.toFixed(0)}° ${compassDirection(c.az)}`;
      }

      const card = domEl('div', 'sky-card');
      const top = domEl('div', 'sky-card-top');
      const titleGroup = domEl('div');
      titleGroup.appendChild(domEl('div', 'sky-card-title', c.title));
      titleGroup.appendChild(domEl('div', 'sky-card-meta', c.sub));

      top.appendChild(titleGroup);
      top.appendChild(domEl('span', `badge-status ${badgeCls}`, badgeTxt));
      card.appendChild(top);
      card.appendChild(domEl('div', 'sky-card-meta', `${c.extra} · Click to view on Sky Map`));
      card.addEventListener('click', () => {
        state.skyMap.focusOnRaDec(c.ra, c.dec, c.obj, true);
        document.getElementById('skyMapSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      el.skyDirectoryGrid.appendChild(card);
    });
  }

  function renderObjectInspector(obj) {
    if (!obj) {
      el.objectInspector.classList.add('hidden');
      return;
    }
    el.objectInspector.classList.remove('hidden');
    el.objectInspector.replaceChildren();

    const head = domEl('div', 'inspector-head');
    const titleWrap = domEl('div');
    titleWrap.appendChild(domEl('div', 'inspector-title', obj.name));
    titleWrap.appendChild(domEl('div', 'inspector-kind', obj.kind || 'Celestial Object'));

    const closeBtn = domEl('button', 'inspector-close', '×');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => {
      state.skyMap.selectedObject = null;
      state.skyMap.render();
      el.objectInspector.classList.add('hidden');
    });

    head.appendChild(titleWrap);
    head.appendChild(closeBtn);
    el.objectInspector.appendChild(head);

    const grid = domEl('div', 'inspector-grid');
    const rows = [
      ['Altitude:', `${obj.alt}° (${obj.alt > 0 ? 'Above horizon' : 'Below horizon'})`],
      ['Azimuth:', `${obj.az}° (${obj.direction})`],
      ['RA / Dec:', `${obj.raFormatted} / ${obj.decFormatted}`],
      ['Constellation:', obj.constellation]
    ];
    if (obj.mag !== undefined) rows.push(['Magnitude:', String(obj.mag)]);
    if (obj.elongationDeg !== undefined) rows.push(['Elongation:', `${obj.elongationDeg}° from Sun`]);
    if (obj.illuminationPct !== undefined) rows.push(['Illumination:', `${obj.illuminationPct}% (${obj.phaseName})`]);
    if (obj.zhr) rows.push(['Peak Rate:', String(obj.zhr)]);

    rows.forEach(([k, v]) => {
      grid.appendChild(domEl('span', '', k));
      grid.appendChild(domEl('span', '', v));
    });
    el.objectInspector.appendChild(grid);
  }

  /* ---------------- Quick-Jump Command Palette (Ctrl+K or /) ---------------- */

  function openCommandPalette() {
    el.commandPaletteOverlay.classList.remove('hidden');
    el.cmdInput.value = '';
    state.cmdSelectedIndex = 0;
    renderCommandResults();
    el.cmdInput.focus();
  }

  function closeCommandPalette() {
    el.commandPaletteOverlay.classList.add('hidden');
  }

  function buildCommandItems(query) {
    const q = (query || '').trim().toLowerCase();
    const jd = toJulianDate(state.skyTimeMs);
    const items = [];

    for (const name of ['Jupiter', 'Venus', 'Mars', 'Saturn', 'Mercury', 'Uranus', 'Neptune', 'Moon', 'Sun']) {
      if (!q || name.toLowerCase().includes(q)) {
        const pos = getBodyPosition(name, jd);
        items.push({
          title: name,
          sub: `Magnitude ${pos.mag}`,
          kind: name === 'Sun' || name === 'Moon' ? name : 'Planet',
          action: () => {
            state.skyMap.focusOnRaDec(pos.ra, pos.dec, { kind: name === 'Sun' || name === 'Moon' ? name : 'Planet', ...pos }, true);
            document.getElementById('skyMapSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      }
    }

    for (const con of CONSTELLATIONS) {
      if (!q || con.name.toLowerCase().includes(q) || con.abbr.toLowerCase().includes(q)) {
        const c = getConstellationCenter(con);
        items.push({
          title: con.name,
          sub: `Constellation · ${con.season}`,
          kind: 'Constellation',
          action: () => {
            state.skyMap.focusOnRaDec(c.ra, c.dec, { kind: 'Constellation', ...con, ...c }, true);
            document.getElementById('skyMapSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      }
    }

    for (const s of STARS) {
      if (q && (s[1].toLowerCase().includes(q) || s[6].toLowerCase().includes(q))) {
        const st = STAR_MAP[s[0]];
        items.push({
          title: st.name,
          sub: `Star in ${st.constellation} · mag ${st.mag}`,
          kind: 'Star',
          action: () => {
            state.skyMap.focusOnRaDec(st.ra, st.dec, { kind: 'Star', ...st }, true);
            document.getElementById('skyMapSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      }
    }

    for (const dso of DEEP_SKY) {
      if (!q || dso.name.toLowerCase().includes(q) || dso.constellation.toLowerCase().includes(q)) {
        items.push({
          title: dso.name,
          sub: `${dso.type} in ${dso.constellation}`,
          kind: 'Deep Sky',
          action: () => {
            state.skyMap.focusOnRaDec(dso.ra, dso.dec, { kind: dso.type, ...dso }, true);
            document.getElementById('skyMapSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      }
    }

    for (const c of CITIES) {
      if (q && (c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q))) {
        items.push({
          title: `${c.name}, ${c.country}`,
          sub: `Switch observing location (${c.tz})`,
          kind: 'City',
          action: () => setCityToLocalToday(c)
        });
      }
    }

    return items.slice(0, 14);
  }

  function renderCommandResults() {
    state.cmdResults = buildCommandItems(el.cmdInput.value);
    if (state.cmdSelectedIndex >= state.cmdResults.length) {
      state.cmdSelectedIndex = Math.max(0, state.cmdResults.length - 1);
    }

    el.cmdResultsList.replaceChildren();
    if (!state.cmdResults.length) {
      el.cmdResultsList.appendChild(domEl('div', 'explore-empty-msg', 'No matching planets, stars, constellations, or cities.'));
      return;
    }

    state.cmdResults.forEach((item, idx) => {
      const btn = domEl('button', `cmd-item${idx === state.cmdSelectedIndex ? ' selected' : ''}`);
      btn.type = 'button';

      const left = domEl('div');
      left.appendChild(domEl('div', '', item.title));
      left.appendChild(domEl('div', 'cmd-item-sub', item.sub));

      btn.appendChild(left);
      btn.appendChild(domEl('span', 'cmd-item-kind', item.kind));
      btn.addEventListener('click', () => {
        closeCommandPalette();
        item.action();
      });
      el.cmdResultsList.appendChild(btn);
    });
  }

  /* ---------------- Scrubber & Time Sync ---------------- */

  function updateScrubberDisplay() {
    const p = formatLocalParts(state.skyTimeMs, state.city.tz);
    const sec = String(new Date(state.skyTimeMs).getSeconds()).padStart(2, '0');
    el.scrubberDateText.textContent = `${p.day}/${p.monthNum}/${p.year}`;
    el.scrubberTimeText.textContent = `${p.hm}:${sec}`;
    el.compactTimeText.textContent = p.hm;
    el.liveTimeBtn.classList.toggle('active', state.liveMode);

    const baseNoon = getLocalMidnightMs(state.year, state.month, state.day, state.city.tz) + 12 * 3600000;
    const diffMin = Math.round((state.skyTimeMs - baseNoon) / 60000);
    el.timeSlider.value = Math.max(0, Math.min(1440, diffMin));
  }

  let compassStatusNote = '';
  let compassNoteTimer = null;

  function showCompassNote(msg) {
    compassStatusNote = msg;
    clearTimeout(compassNoteTimer);
    if (state.skyMap) {
      updateCompassUI({ az: state.skyMap.viewAz, alt: state.skyMap.viewAlt, fov: state.skyMap.fovDeg });
    }
    compassNoteTimer = setTimeout(() => {
      compassStatusNote = '';
      if (state.skyMap) {
        updateCompassUI({ az: state.skyMap.viewAz, alt: state.skyMap.viewAlt, fov: state.skyMap.fovDeg });
      }
    }, 2600);
  }

  function angularDistanceDeg(a, b) {
    return Math.abs(((a - b + 540) % 360) - 180);
  }

  function updateCompassUI(view) {
    if (!view) return;
    const normAz = ((view.az % 360) + 360) % 360;
    const dir = compassDirection(normAz);
    const azIntNum = Math.round(normAz) % 360;
    const azInt = String(azIntNum).padStart(3, '0');
    const needleTransform = `rotate(${(-normAz).toFixed(1)}deg)`;
    const dialTransform = `rotate(${normAz.toFixed(1)}deg)`;
    const gyroActive = el.compassResetBtn && el.compassResetBtn.classList.contains('gyro-active');

    if (el.compassNeedleSvg) {
      el.compassNeedleSvg.style.transform = needleTransform;
    }
    if (el.compassPopoverNeedle) {
      el.compassPopoverNeedle.style.transform = dialTransform;
    }
    if (el.compassBtnDir) {
      el.compassBtnDir.textContent = dir;
    }
    if (el.compassResetBtn) {
      el.compassResetBtn.title = `Facing ${dir} (${azInt}°) · Click for Sky Compass · Double-click to face North`;
    }
    if (el.compassPopoverHeading) {
      el.compassPopoverHeading.textContent = `${dir} ${azInt}° · Alt ${Math.round(view.alt)}°`;
    }
    if (el.compassAzReadout) {
      el.compassAzReadout.textContent = `${azInt}°`;
    }
    if (el.compassAzSlider && document.activeElement !== el.compassAzSlider) {
      el.compassAzSlider.value = String(azIntNum);
    }

    document.querySelectorAll('.compass-pills button[data-az]').forEach(btn => {
      const targetAz = parseFloat(btn.dataset.az);
      btn.classList.toggle('active', angularDistanceDeg(normAz, targetAz) <= 22.5);
    });
    document.querySelectorAll('#compassRoseDial .rose-dir[data-az]').forEach(btn => {
      const targetAz = parseFloat(btn.dataset.az);
      btn.classList.toggle('active', angularDistanceDeg(normAz, targetAz) <= 22.5);
    });

    if (el.compassHud) {
      if (compassStatusNote) {
        el.compassHud.textContent = compassStatusNote;
        return;
      }
      const prefix = gyroActive ? 'LIVE · ' : '';
      el.compassHud.textContent = `${prefix}${dir} ${azInt}° · Alt ${Math.round(view.alt)}°`;
    }
  }

  function setSkyTime(ms, isLive = false, skipHeavyUI = false) {
    state.skyTimeMs = ms;
    state.liveMode = isLive;
    updateScrubberDisplay();
    if (state.skyMap) state.skyMap.setTime(ms);
    if (!skipHeavyUI) {
      renderTopTargets();
      renderExploreSidebar();
      renderSkyDirectory();
    }
  }

  function renderAll() {
    renderHeaderAndOverview();
    renderTopTargets();
    renderPlanetsSections();
    updateScrubberDisplay();
    if (state.skyMap) state.skyMap.setTime(state.skyTimeMs);
    renderExploreSidebar();
    renderSkyDirectory();
  }

  /* ---------------- Event Bindings ---------------- */

  function bindEvents() {
    // City Search Autocomplete (XSS-safe DOM creation)
    let onlineTimer = null;
    el.citySearchInput.addEventListener('input', () => {
      const q = el.citySearchInput.value;
      const local = searchLocalCities(q);
      renderCityDropdown(local);

      clearTimeout(onlineTimer);
      if (q.trim().length >= 3) {
        onlineTimer = setTimeout(async () => {
          const remote = await searchOnlineCities(q);
          if (remote.length && el.citySearchInput.value === q && document.activeElement === el.citySearchInput) {
            const seen = new Set(local.map(c => c.name.toLowerCase() + c.country.toLowerCase()));
            const merged = [...local];
            for (const r of remote) {
              const key = r.name.toLowerCase() + r.country.toLowerCase();
              if (!seen.has(key)) merged.push(r);
            }
            renderCityDropdown(merged.slice(0, 8));
          }
        }, 320);
      }
    });

    el.citySearchInput.addEventListener('focus', () => {
      renderCityDropdown(searchLocalCities(el.citySearchInput.value));
    });

    document.addEventListener('click', e => {
      if (!e.target.closest('.city-search-wrap')) {
        el.cityDropdown.classList.add('hidden');
      }
      if (!el.layersPopover.classList.contains('hidden') &&
          !e.target.closest('#layersPopover') &&
          !e.target.closest('#railLayersBtn') &&
          !e.target.closest('#mobLayersBtn')) {
        el.layersPopover.classList.add('hidden');
        el.railLayersBtn.classList.remove('active');
        el.mobLayersBtn.classList.remove('active');
      }
    });

    function renderCityDropdown(list) {
      el.cityDropdown.replaceChildren();
      if (!list.length) {
        el.cityDropdown.classList.add('hidden');
        return;
      }

      list.forEach(chosen => {
        const option = domEl('div', 'city-option');
        const info = domEl('div');
        info.appendChild(domEl('div', 'city-option-main', `${chosen.name}${chosen.region ? ', ' + chosen.region : ''}`));
        info.appendChild(domEl('div', 'city-option-sub', `${chosen.country} · ${chosen.tz}`));
        option.appendChild(info);
        option.appendChild(domEl('span', 'city-option-sub', chosen.cc));
        option.addEventListener('click', () => {
          el.citySearchInput.value = '';
          el.cityDropdown.classList.add('hidden');
          setCityToLocalToday(chosen);
        });
        el.cityDropdown.appendChild(option);
      });
      el.cityDropdown.classList.remove('hidden');
    }

    // Browser Geolocation with Coordinate Validation
    el.geoLocateBtn.addEventListener('click', () => {
      if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser.');
        return;
      }
      el.geoLocateBtn.disabled = true;
      navigator.geolocation.getCurrentPosition(
        pos => {
          el.geoLocateBtn.disabled = false;
          const valid = validateCoordinates(pos.coords.latitude, pos.coords.longitude);
          if (!valid) return;
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
          setCityToLocalToday({
            name: 'Your Location',
            region: '',
            country: `${valid.lat.toFixed(2)}°, ${valid.lon.toFixed(2)}°`,
            lat: valid.lat,
            lon: valid.lon,
            tz,
            cc: 'GPS'
          });
        },
        () => {
          el.geoLocateBtn.disabled = false;
          alert('Unable to access your location. Please search for your city instead.');
        }
      );
    });

    // Toggle Civil/Astro Twilight details
    el.toggleTwilightDetails.addEventListener('click', () => {
      const hidden = el.extraTwilightBox.classList.toggle('hidden');
      el.toggleTwilightDetails.textContent = hidden ? 'Show Civil & Astronomical' : 'Hide extra twilight';
    });

    // Date Picker Update & Tonight
    el.datePickerForm.addEventListener('submit', e => {
      e.preventDefault();
      stopPlayback(true);
      state.year = parseInt(el.yearSelect.value, 10);
      state.month = parseInt(el.monthSelect.value, 10);
      state.day = parseInt(el.daySelect.value, 10);
      const maxD = new Date(state.year, state.month, 0).getDate();
      if (state.day > maxD) {
        state.day = maxD;
        el.daySelect.value = String(state.day);
      }
      const midnight = getLocalMidnightMs(state.year, state.month, state.day, state.city.tz);
      setSkyTime(midnight + 22.5 * 3600000, false);
      renderHeaderAndOverview();
      renderPlanetsSections();
    });

    el.todayDateBtn.addEventListener('click', () => {
      setCityToLocalToday(state.city);
    });

    if (el.bannerPrevBtn) {
      el.bannerPrevBtn.addEventListener('click', () => {
        if (!state.spotlights.length) return;
        state.spotlightIndex = (state.spotlightIndex - 1 + state.spotlights.length) % state.spotlights.length;
        renderSpotlightBanner();
      });
    }

    if (el.bannerNextBtn) {
      el.bannerNextBtn.addEventListener('click', () => {
        if (!state.spotlights.length) return;
        state.spotlightIndex = (state.spotlightIndex + 1) % state.spotlights.length;
        renderSpotlightBanner();
      });
    }

    el.bannerFocusBtn.addEventListener('click', () => {
      const evt = state.spotlights && state.spotlights[state.spotlightIndex];
      const tgt = evt && evt.target;
      if (tgt && state.skyMap) {
        state.skyMap.focusOnRaDec(tgt.ra, tgt.dec, tgt, true);
        document.getElementById('skyMapSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    // Explore Sidebar & Sky Map UI Controls
    el.collapseSidebarBtn.addEventListener('click', () => {
      el.skyExploreSidebar.classList.add('hidden');
      el.expandSidebarBtn.classList.remove('hidden');
      state.skyMap.resize();
    });

    el.expandSidebarBtn.addEventListener('click', () => {
      el.skyExploreSidebar.classList.remove('hidden');
      el.expandSidebarBtn.classList.add('hidden');
      state.skyMap.resize();
    });

    function toggleExplorePanel() {
      el.skyExploreSidebar.classList.toggle('hidden');
      const isOpen = !el.skyExploreSidebar.classList.contains('hidden');
      el.expandSidebarBtn.classList.toggle('hidden', isOpen);
      el.railExploreBtn.classList.toggle('active', isOpen);
      el.mobExploreBtn.classList.toggle('active', isOpen);
      state.skyMap.resize();
    }

    function toggleLayersPanel() {
      el.layersPopover.classList.toggle('hidden');
      const isOpen = !el.layersPopover.classList.contains('hidden');
      el.railLayersBtn.classList.toggle('active', isOpen);
      el.mobLayersBtn.classList.toggle('active', isOpen);
      if (isOpen && el.compassPopover && !el.compassPopover.classList.contains('hidden')) {
        el.compassPopover.classList.add('hidden');
        el.compassResetBtn.setAttribute('aria-expanded', 'false');
      }
    }

    function toggleNightVision() {
      applyNightVision(!state.nightVision, true);
    }

    function toggleFullscreen() {
      if (!document.fullscreenElement) {
        el.skyMapShell.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    }

    // Live Mobile DeviceOrientation Compass
    let gyroEnabled = false;
    let hasAbsoluteSensor = false;
    let sensorProbeTimer = null;
    let smoothAz = null;
    let smoothAlt = null;

    function smoothAngle(prev, next, factor) {
      if (prev === null) return next;
      const diff = ((next - prev + 540) % 360) - 180;
      return (prev + diff * factor + 360) % 360;
    }

    function computeSkyFromDeviceOrientation(ev) {
      const screenAngle = (window.screen && window.screen.orientation && typeof window.screen.orientation.angle === 'number')
        ? window.screen.orientation.angle
        : (typeof window.orientation === 'number' ? window.orientation : 0);

      if (typeof ev.webkitCompassHeading === 'number' && !isNaN(ev.webkitCompassHeading)) {
        const heading = (ev.webkitCompassHeading + screenAngle + 360) % 360;
        const beta = typeof ev.beta === 'number' ? ev.beta : 90;
        const alt = Math.max(-10, Math.min(85, beta - 90));
        return { az: heading, alt };
      }

      if (typeof ev.alpha !== 'number' || typeof ev.beta !== 'number' || typeof ev.gamma !== 'number') {
        return null;
      }

      const deg = Math.PI / 180;
      const a = ev.alpha * deg;
      const b = ev.beta * deg;
      const g = ev.gamma * deg;

      const cosA = Math.cos(a), sinA = Math.sin(a);
      const cosB = Math.cos(b), sinB = Math.sin(b);
      const cosG = Math.cos(g), sinG = Math.sin(g);

      const east = -cosA * sinG - sinA * sinB * cosG;
      const north = -sinA * sinG + cosA * sinB * cosG;
      const up = -cosB * cosG;

      const az = (Math.atan2(east, north) * 180 / Math.PI + screenAngle + 360) % 360;
      let alt = Math.asin(Math.max(-1, Math.min(1, up))) * 180 / Math.PI;
      alt = Math.max(-10, Math.min(85, alt));
      return { az, alt };
    }

    function onDeviceOrientation(ev) {
      if (!gyroEnabled || !state.skyMap) return;
      const isAbs = ev.type === 'deviceorientationabsolute' || ev.absolute === true || typeof ev.webkitCompassHeading === 'number';
      if (hasAbsoluteSensor && !isAbs) return;
      if (isAbs && !hasAbsoluteSensor) {
        hasAbsoluteSensor = true;
        window.removeEventListener('deviceorientation', onDeviceOrientation);
      }

      const dir = computeSkyFromDeviceOrientation(ev);
      if (!dir) return;

      clearTimeout(sensorProbeTimer);
      smoothAz = smoothAngle(smoothAz, dir.az, 0.25);
      smoothAlt = smoothAlt === null ? dir.alt : smoothAlt + (dir.alt - smoothAlt) * 0.25;
      state.skyMap.setView(smoothAz, smoothAlt);
    }

    async function setGyroCompass(enable) {
      clearTimeout(sensorProbeTimer);
      if (!enable) {
        gyroEnabled = false;
        hasAbsoluteSensor = false;
        smoothAz = null;
        smoothAlt = null;
        window.removeEventListener('deviceorientationabsolute', onDeviceOrientation);
        window.removeEventListener('deviceorientation', onDeviceOrientation);
        el.optGyroCompass.checked = false;
        el.compassResetBtn.classList.remove('gyro-active');
        el.mobCompassBtn.classList.remove('active');
        if (el.compassLiveSensorBtn) {
          el.compassLiveSensorBtn.classList.remove('active');
          el.compassLiveSensorBtn.textContent = 'Live Sensor';
        }
        updateCompassUI({ az: state.skyMap.viewAz, alt: state.skyMap.viewAlt, fov: state.skyMap.fovDeg });
        return;
      }

      if (typeof DeviceOrientationEvent === 'undefined') {
        setGyroCompass(false);
        showCompassNote('No compass sensor — use Compass Dial');
        return;
      }

      try {
        if (typeof DeviceOrientationEvent.requestPermission === 'function') {
          const perm = await DeviceOrientationEvent.requestPermission();
          if (perm !== 'granted') {
            setGyroCompass(false);
            showCompassNote('Compass permission denied');
            return;
          }
        }
      } catch (_) {
        setGyroCompass(false);
        showCompassNote('Compass requires HTTPS on mobile');
        return;
      }

      gyroEnabled = true;
      hasAbsoluteSensor = false;
      smoothAz = null;
      smoothAlt = null;
      el.optGyroCompass.checked = true;
      el.compassResetBtn.classList.add('gyro-active');
      el.mobCompassBtn.classList.add('active');
      if (el.compassLiveSensorBtn) {
        el.compassLiveSensorBtn.classList.add('active');
        el.compassLiveSensorBtn.textContent = 'Live Sensor On';
      }
      updateCompassUI({ az: state.skyMap.viewAz, alt: state.skyMap.viewAlt, fov: state.skyMap.fovDeg });

      window.addEventListener('deviceorientationabsolute', onDeviceOrientation);
      window.addEventListener('deviceorientation', onDeviceOrientation);

      sensorProbeTimer = setTimeout(() => {
        if (gyroEnabled && smoothAz === null) {
          setGyroCompass(false);
          showCompassNote('No compass sensor — use Compass Dial');
        }
      }, 900);
    }

    el.nightSkyCanvas.addEventListener('pointerdown', () => {
      if (gyroEnabled) setGyroCompass(false);
    });

    el.railExploreBtn.addEventListener('click', toggleExplorePanel);
    el.mobExploreBtn.addEventListener('click', toggleExplorePanel);

    el.railLayersBtn.addEventListener('click', toggleLayersPanel);
    el.mobLayersBtn.addEventListener('click', toggleLayersPanel);

    el.topNightVisionBtn.addEventListener('click', toggleNightVision);
    el.railNightBtn.addEventListener('click', toggleNightVision);
    el.mobNightBtn.addEventListener('click', toggleNightVision);

    el.themeModeBtn.addEventListener('click', () => {
      if (state.nightVision) {
        applyNightVision(false, true);
      }
      applyThemeMode(!state.lightMode, true);
    });

    el.optGyroCompass.addEventListener('change', e => setGyroCompass(e.target.checked));
    el.mobCompassBtn.addEventListener('click', () => setGyroCompass(!gyroEnabled));

    document.getElementById('optConstellations').addEventListener('change', e => { state.skyMap.showConstellations = e.target.checked; state.skyMap.render(); });
    document.getElementById('optLabels').addEventListener('change', e => { state.skyMap.showLabels = e.target.checked; state.skyMap.render(); });
    document.getElementById('optAsterisms').addEventListener('change', e => { state.skyMap.showAsterisms = e.target.checked; state.skyMap.render(); });
    document.getElementById('optEcliptic').addEventListener('change', e => { state.skyMap.showEcliptic = e.target.checked; state.skyMap.render(); });
    document.getElementById('optEquator').addEventListener('change', e => { state.skyMap.showEquator = e.target.checked; state.skyMap.render(); });
    document.getElementById('optMeridian').addEventListener('change', e => { state.skyMap.showMeridian = e.target.checked; state.skyMap.render(); });
    document.getElementById('optGrid').addEventListener('change', e => { state.skyMap.showGrid = e.target.checked; state.skyMap.render(); });

    el.skyObjectSearch.addEventListener('input', () => renderExploreSidebar());

    el.fullscreenBtn.addEventListener('click', toggleFullscreen);
    el.mobFullscreenBtn.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', () => {
      setTimeout(() => state.skyMap && state.skyMap.resize(), 80);
    });

    function toggleCompassPopover(forceState) {
      if (!el.compassPopover || !el.compassResetBtn) return;
      const shouldOpen = typeof forceState === 'boolean'
        ? forceState
        : el.compassPopover.classList.contains('hidden');
      el.compassPopover.classList.toggle('hidden', !shouldOpen);
      el.compassResetBtn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
      if (shouldOpen && !el.layersPopover.classList.contains('hidden')) {
        el.layersPopover.classList.add('hidden');
        el.railLayersBtn.classList.remove('active');
        el.mobLayersBtn.classList.remove('active');
      }
    }

    el.compassResetBtn.addEventListener('click', () => {
      toggleCompassPopover();
    });

    el.compassResetBtn.addEventListener('dblclick', () => {
      if (gyroEnabled) setGyroCompass(false);
      toggleCompassPopover(false);
      state.skyMap.animateToView(0, 26, 86);
    });

    document.querySelectorAll('#compassRoseDial .rose-dir[data-az]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (gyroEnabled) setGyroCompass(false);
        state.skyMap.animateToView(parseFloat(btn.dataset.az), state.skyMap.viewAlt);
      });
    });

    if (el.compassAzSlider) {
      el.compassAzSlider.addEventListener('input', e => {
        if (gyroEnabled) setGyroCompass(false);
        state.skyMap.setView(parseFloat(e.target.value), state.skyMap.viewAlt);
      });
    }

    if (el.compassLiveSensorBtn) {
      el.compassLiveSensorBtn.addEventListener('click', () => {
        setGyroCompass(!gyroEnabled);
      });
    }

    if (el.compassSnapNorthBtn) {
      el.compassSnapNorthBtn.addEventListener('click', () => {
        if (gyroEnabled) setGyroCompass(false);
        state.skyMap.animateToView(0, 26, 86);
      });
    }

    document.addEventListener('click', e => {
      if (el.compassPopover && !el.compassPopover.classList.contains('hidden')) {
        if (!el.compassPopover.contains(e.target) && !el.compassResetBtn.contains(e.target)) {
          toggleCompassPopover(false);
        }
      }
    });

    el.closeTimeBarBtn.addEventListener('click', () => {
      el.timeScrubberBar.classList.add('hidden');
      el.showTimeBarBtn.classList.remove('hidden');
    });
    el.showTimeBarBtn.addEventListener('click', () => {
      el.timeScrubberBar.classList.remove('hidden');
      el.showTimeBarBtn.classList.add('hidden');
    });

    el.zoomInBtn.addEventListener('click', () => state.skyMap.setView(state.skyMap.viewAz, state.skyMap.viewAlt, state.skyMap.fovDeg * 0.8));
    el.zoomOutBtn.addEventListener('click', () => state.skyMap.setView(state.skyMap.viewAz, state.skyMap.viewAlt, state.skyMap.fovDeg * 1.25));

    document.querySelectorAll('.compass-pills button').forEach(btn => {
      btn.addEventListener('click', () => state.skyMap.animateToView(parseFloat(btn.dataset.az), 26));
    });

    // Time Scrubber Controls
    el.timeSlider.addEventListener('input', () => {
      stopPlayback();
      const baseNoon = getLocalMidnightMs(state.year, state.month, state.day, state.city.tz) + 12 * 3600000;
      const targetMs = baseNoon + parseInt(el.timeSlider.value, 10) * 60000;
      setSkyTime(targetMs, false);
    });

    el.liveTimeBtn.addEventListener('click', () => {
      stopPlayback();
      setCityToLocalToday(state.city);
    });

    el.stepBackBtn.addEventListener('click', () => {
      stopPlayback();
      setSkyTime(state.skyTimeMs - 30 * 60000, false);
    });

    el.stepFwdBtn.addEventListener('click', () => {
      stopPlayback();
      setSkyTime(state.skyTimeMs + 30 * 60000, false);
    });

    let playTickCount = 0;
    el.playPauseBtn.addEventListener('click', () => {
      if (state.isPlaying) {
        stopPlayback();
      } else {
        state.isPlaying = true;
        playTickCount = 0;
        el.playPauseBtn.textContent = '⏸';
        state.playTimer = setInterval(() => {
          playTickCount++;
          setSkyTime(state.skyTimeMs + 10 * 60000, false, playTickCount % 6 !== 0);
        }, 120);
      }
    });

    // Command Palette (Ctrl+K / /)
    el.openCmdPaletteBtn.addEventListener('click', openCommandPalette);
    el.cmdCloseBtn.addEventListener('click', closeCommandPalette);
    el.commandPaletteOverlay.addEventListener('click', e => {
      if (e.target === el.commandPaletteOverlay) closeCommandPalette();
    });
    el.cmdInput.addEventListener('input', () => {
      state.cmdSelectedIndex = 0;
      renderCommandResults();
    });
    el.cmdInput.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (state.cmdResults.length) {
          state.cmdSelectedIndex = (state.cmdSelectedIndex + 1) % state.cmdResults.length;
          renderCommandResults();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (state.cmdResults.length) {
          state.cmdSelectedIndex = (state.cmdSelectedIndex - 1 + state.cmdResults.length) % state.cmdResults.length;
          renderCommandResults();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const chosen = state.cmdResults[state.cmdSelectedIndex];
        if (chosen) {
          closeCommandPalette();
          chosen.action();
        }
      } else if (e.key === 'Escape') {
        closeCommandPalette();
      }
    });

    document.addEventListener('keydown', e => {
      const tag = document.activeElement && document.activeElement.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (el.commandPaletteOverlay.classList.contains('hidden')) openCommandPalette();
        else closeCommandPalette();
      } else if (e.key === '/' && !inInput) {
        e.preventDefault();
        openCommandPalette();
      } else if (e.key === 'Escape') {
        if (!el.commandPaletteOverlay.classList.contains('hidden')) closeCommandPalette();
        if (!el.layersPopover.classList.contains('hidden')) {
          el.layersPopover.classList.add('hidden');
          el.railLayersBtn.classList.remove('active');
          el.mobLayersBtn.classList.remove('active');
        }
        if (el.compassPopover && !el.compassPopover.classList.contains('hidden')) {
          el.compassPopover.classList.add('hidden');
          el.compassResetBtn.setAttribute('aria-expanded', 'false');
        }
        el.cityDropdown.classList.add('hidden');
      }
    });

    // Sub-Nav Active Pill State
    document.querySelectorAll('.sub-nav-link').forEach(link => {
      link.addEventListener('click', () => {
        document.querySelectorAll('.sub-nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        if (link.getAttribute('href') === '#starsConstellationsSection') {
          setStarsDropdownOpen(true);
        }
      });
    });

    function setStarsDropdownOpen(open) {
      if (!el.starsDropdownBox || !el.starsDropdownToggle || !el.starsDropdownBody) return;
      el.starsDropdownBox.classList.toggle('is-open', open);
      el.starsDropdownBody.classList.toggle('hidden', !open);
      el.starsDropdownToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    if (el.starsDropdownToggle) {
      el.starsDropdownToggle.addEventListener('click', () => {
        const isOpen = el.starsDropdownToggle.getAttribute('aria-expanded') === 'true';
        setStarsDropdownOpen(!isOpen);
      });
    }

    // Directory Tabs
    document.querySelectorAll('.tab-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.tab-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        state.skyTab = pill.dataset.skyTab;
        renderSkyDirectory();
      });
    });

    window.addEventListener('resize', () => {
      if (state.skyMap) state.skyMap.resize();
    });

    // Live clock tick every 1s for smooth seconds display; redraw sky every 30s
    let liveSecCounter = 0;
    setInterval(() => {
      if (state.liveMode && !state.isPlaying) {
        state.skyTimeMs = Date.now();
        updateScrubberDisplay();
        liveSecCounter++;
        if (liveSecCounter % 30 === 0) {
          if (state.skyMap) state.skyMap.setTime(state.skyTimeMs);
          renderTopTargets();
          renderExploreSidebar();
          renderSkyDirectory();
        }
      }
    }, 1000);
  }

  /* ---------------- Bootstrap ---------------- */

  function init() {
    populateDateSelectors();

    if (window.innerWidth <= 680) {
      el.skyExploreSidebar.classList.add('hidden');
      el.railExploreBtn.classList.remove('active');
    }

    state.skyMap = new window.NightSkyMap(el.nightSkyCanvas, {
      lat: state.city.lat,
      lon: state.city.lon,
      timeZone: state.city.tz,
      timeMs: state.skyTimeMs,
      onSelectObject: renderObjectInspector,
      onViewChange: updateCompassUI
    });

    applyThemeMode(loadThemeModePreference(), false);
    applyNightVision(loadNightVisionPreference(), false);
    setCityToLocalToday(state.city);
    bindEvents();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
