/* ============================================================================
 * Phoenix Code v1.1 — Adaptive Panel Controller & Adobe Illustrator CEP Bridge
 * ============================================================================ */
(function () {
  'use strict';

  var catalog = [];
  var currentSym = null;
  var currentIR = null;
  var currentSvg = '';
  var activeCategory = 'popular';
  var activeQrTemplate = 'url';
  var qrFieldValues = {};
  var HISTORY_KEY = 'phoenixcode_history_v1';

  var state = {
    qrDotStyle: 'square',
    qrEyeStyle: 'square',
    qrLogo: 'none',
    qrCustomShapes: [],
    textMode: 'outlines',
    colorMode: 'k100',
    batchMode: 'sequence',
    logoMode: 'fire',
    density: 'auto', // auto | compact | comfort
    lang: 'fr',      // fr | en
    activeTab: 'generator',
    inIllustrator: false,
    csInterface: null
  };

  var I18N = {
    fr: {
      subtitle: 'Barcode & QR Studio • 111 Types',
      tabGen: '▌ Générateur',
      tabBatch: '▦ Lot / Série',
      tabLogo: '✦ Logo Phénix',
      presetsTitle: 'Préréglages Pro & GS1',
      applyBtn: 'Appliquer',
      clearHist: 'Effacer historique',
      symTitle: 'Type de code',
      dataTitle: 'Données à encoder',
      exampleBtn: '↻ Charger un exemple',
      accQr: '✦ Style QR Vectoriel & Logo',
      accDims: '📐 Dimensions, Échelle, BWR & Cadre',
      accTypo: 'Aa Texte Lisible & Vectorisation',
      accColors: '🎨 Couleurs Pro Print & Prépresse',
      insertBtn: '✦ Insérer en Vectoriel dans Illustrator',
      teleColor: 'Colorimétrie',
      telePrepress: 'Prépresse',
      telePoints: 'Format (pt)',
      qrModules: 'Forme des modules',
      qrEyes: 'Style des repères (Yeux)',
      qrCenterLogo: 'Logo central vectoriel',
      qrEc: 'Correction d’erreur',
      qrQz: 'Marge calme (modules)',
      qrEyeAccent: 'Couleur d’accent distincte pour les repères'
    },
    en: {
      subtitle: 'Vector Barcode & QR Studio • 111 Types',
      tabGen: '▌ Generator',
      tabBatch: '▦ Batch / Series',
      tabLogo: '✦ Phoenix Logo',
      presetsTitle: 'Pro & GS1 Presets',
      applyBtn: 'Apply',
      clearHist: 'Clear history',
      symTitle: 'Barcode Type',
      dataTitle: 'Data to Encode',
      exampleBtn: '↻ Load Example',
      accQr: '✦ Vector QR Designer & Logo',
      accDims: '📐 Dimensions, Scale, BWR & Frame',
      accTypo: 'Aa Human-Readable Text & Outlines',
      accColors: '🎨 Pro Print Colors & Prepress',
      insertBtn: '✦ Insert Native Vector in Illustrator',
      teleColor: 'Color Space',
      telePrepress: 'Prepress',
      telePoints: 'Size (pt)',
      qrModules: 'Module Shape',
      qrEyes: 'Finder Eye Style',
      qrCenterLogo: 'Center Vector Logo',
      qrEc: 'Error Correction',
      qrQz: 'Quiet Zone (modules)',
      qrEyeAccent: 'Custom Accent Color for Finder Eyes',
      savePresetBtn: '+ Save',
      aboutDevRole: 'Designed & Developed by',
      diagHost: 'Environment',
      diagViewport: 'Active Window',
      diagEngine: 'Engine',
      aboutShortcuts: 'Keyboard Shortcuts',
      scInsert: 'Insert vector in Illustrator',
      scSvg: 'Export vector SVG file',
      scCopy: 'Copy SVG markup to clipboard',
      scSearch: 'Search across 111 symbologies'
    }
  };
  I18N.fr.savePresetBtn = '+ Enregistrer';
  I18N.fr.aboutDevRole = 'Conçu & Développé par';
  I18N.fr.diagHost = 'Environnement';
  I18N.fr.diagViewport = 'Fenêtre active';
  I18N.fr.diagEngine = 'Moteur';
  I18N.fr.aboutShortcuts = 'Raccourcis Clavier';
  I18N.fr.scInsert = 'Insérer en vectoriel dans Illustrator';
  I18N.fr.scSvg = 'Exporter le fichier SVG vectoriel';
  I18N.fr.scCopy = 'Copier le code SVG dans le presse-papiers';
  I18N.fr.scSearch = 'Rechercher parmi les 111 symbologies';

  var CUSTOM_PRESETS_KEY = 'phoenixcode_custom_presets_v1';
  var PREFS_KEY = 'phoenixcode_prefs_v1';
  var hostInfoCache = null;

  var $ = function (id) { return document.getElementById(id); };

  function openExternalUrl(url) {
    if (state.inIllustrator && state.csInterface && typeof state.csInterface.openURLInDefaultBrowser === 'function') {
      state.csInterface.openURLInDefaultBrowser(url);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        lang: state.lang,
        density: state.density,
        light: document.body.classList.contains('theme-light')
      }));
    } catch (e) {}
  }

  function loadPrefs() {
    try {
      var raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return;
      var p = JSON.parse(raw);
      if (p.lang === 'fr' || p.lang === 'en') state.lang = p.lang;
      if (p.density === 'auto' || p.density === 'compact' || p.density === 'comfort') {
        state.density = p.density;
        document.body.classList.remove('density-compact', 'density-comfort');
        if (state.density !== 'auto') document.body.classList.add('density-' + state.density);
      }
      if (!state.inIllustrator && typeof p.light === 'boolean') {
        document.body.classList.toggle('theme-light', p.light);
        updateThemeToggleIcon();
      }
    } catch (e) {}
  }

  // --- Toast ---
  var toastTimer = null;
  function showToast(msg, isErr) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.toggle('error', !!isErr);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 3400);
  }

  // --- Adaptive Layout Manager (Seamless Dock Relocation on Wide vs Narrow Screens) ---
  function syncAdaptiveLayout() {
    var wide = window.innerWidth >= 760;
    var dock = $('generatorDock');
    var anchor = $('wideDockAnchor');
    var shell = $('appShell');
    var studioFooter = shell.querySelector('.studio-footer');

    if (wide) {
      if (dock.parentNode !== anchor) {
        anchor.appendChild(dock);
        dock.classList.add('dock-wide-inline');
      }
      dock.classList.remove('hidden');
    } else {
      if (dock.parentNode !== shell) {
        if (studioFooter) shell.insertBefore(dock, studioFooter);
        else shell.appendChild(dock);
        dock.classList.remove('dock-wide-inline');
      }
      dock.classList.toggle('hidden', state.activeTab !== 'generator');
    }
    updateAboutDiagnostics();
  }

  function updateAboutDiagnostics() {
    var vp = $('diagViewportVal');
    if (vp) vp.textContent = window.innerWidth + ' × ' + window.innerHeight + ' px';
    var hv = $('diagHostVal');
    if (hv) {
      if (state.inIllustrator) {
        hv.textContent = hostInfoCache && hostInfoCache.appVersion ? ('Illustrator ' + hostInfoCache.appVersion.split('.')[0]) : 'Adobe Illustrator';
      } else {
        hv.textContent = state.lang === 'en' ? 'Standalone Preview' : 'Aperçu Autonome';
      }
    }
    var ev = $('diagEngineVal');
    if (ev && window.bwipjs) {
      var ver = String(bwipjs.BWIPJS_VERSION || '4.11').split(' ')[0];
      ev.textContent = 'BWIPP v' + ver;
    }
  }

  function openAboutModal() {
    updateAboutDiagnostics();
    $('aboutModalBackdrop').classList.add('open');
  }

  function closeAboutModal() {
    $('aboutModalBackdrop').classList.remove('open');
  }

  // --- Language Switcher ---
  function applyLanguage() {
    var dict = I18N[state.lang] || I18N.fr;
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var k = nodes[i].getAttribute('data-i18n');
      if (dict[k]) nodes[i].textContent = dict[k];
    }
    $('btnLangToggle').textContent = state.lang.toUpperCase();
    updateAboutDiagnostics();
  }

  // --- Adobe CEP / Illustrator Connection & Theme Sync ---
  function initCEP() {
    var isCEP = typeof window.__adobe_cep__ !== 'undefined' && typeof CSInterface === 'function';
    if (!isCEP) {
      $('hostStatusLabel').textContent = 'Aperçu';
      return;
    }
    try {
      var cs = new CSInterface();
      state.csInterface = cs;
      state.inIllustrator = true;
      $('hostPill').classList.add('connected');
      $('hostStatusLabel').textContent = 'Illustrator';

      var syncSkin = function () {
        try {
          var env = cs.getHostEnvironment();
          var bg = env && env.appSkinInfo && env.appSkinInfo.panelBackgroundColor && env.appSkinInfo.panelBackgroundColor.color;
          if (bg) {
            var lum = 0.299 * bg.red + 0.587 * bg.green + 0.114 * bg.blue;
            document.body.classList.toggle('theme-light', lum > 128);
            updateThemeToggleIcon();
          }
        } catch (e) {}
      };
      syncSkin();
      cs.addEventListener(CSInterface.THEME_COLOR_CHANGED_EVENT, syncSkin);

      cs.evalScript('PhoenixCodeHost.getHostInfo()', function (res) {
        try {
          var info = JSON.parse(res);
          if (info && info.ok) {
            hostInfoCache = info;
            if (info.hasDocument) {
              $('hostStatusLabel').textContent = 'AI • ' + info.colorSpace;
            }
            updateAboutDiagnostics();
          }
        } catch (e) {}
      });
    } catch (e) {
      state.inIllustrator = false;
    }
  }

  function updateThemeToggleIcon() {
    $('btnThemeToggle').textContent = document.body.classList.contains('theme-light') ? '☾' : '☀';
  }

  function callHost(fnName, payloadObj, callback) {
    if (!state.inIllustrator || !state.csInterface) {
      callback({ ok: false, notConnected: true });
      return;
    }
    var jsonStr = JSON.stringify(payloadObj);
    var script = 'PhoenixCodeHost.' + fnName + '(' + JSON.stringify(jsonStr) + ')';
    state.csInterface.evalScript(script, function (res) {
      if (!res || res === 'EvalScript error.') {
        callback({ ok: false, error: 'Erreur d’exécution ExtendScript dans Adobe Illustrator.' });
        return;
      }
      try {
        callback(JSON.parse(res));
      } catch (e) {
        callback({ ok: false, error: 'Réponse Illustrator inattendue : ' + res });
      }
    });
  }

  // --- Segmented Helper ---
  function bindSegGroup(groupId, onChange) {
    var group = $(groupId);
    if (!group) return;
    group.addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      var btns = group.querySelectorAll('.seg-btn');
      for (var i = 0; i < btns.length; i++) btns[i].classList.remove('active');
      btn.classList.add('active');
      onChange(btn.getAttribute('data-val'));
    });
  }

  function setSegActive(groupId, val) {
    var group = $(groupId);
    if (!group) return;
    var btns = group.querySelectorAll('.seg-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-val') === val);
    }
  }

  // --- History Persistence ---
  function loadHistory() {
    try {
      var raw = localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistoryEntry(bcid, symName, text) {
    try {
      var list = loadHistory().filter(function (x) {
        return !(x.bcid === bcid && x.text === text);
      });
      list.unshift({ bcid: bcid, symName: symName, text: text });
      if (list.length > 15) list = list.slice(0, 15);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
      renderHistory();
    } catch (e) {}
  }

  function renderHistory() {
    var list = loadHistory();
    var strip = $('historyStrip');
    var clearBtn = $('btnClearHistory');
    strip.innerHTML = '';
    strip.classList.toggle('hidden', !list.length);
    clearBtn.classList.toggle('hidden', !list.length);
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'history-chip';
      chip.textContent = it.bcid.toUpperCase() + ': ' + it.text.replace(/\s+/g, ' ').slice(0, 20);
      chip.title = it.symName + ' — ' + it.text;
      chip.setAttribute('data-idx', String(i));
      strip.appendChild(chip);
    }
  }

  // --- Packaging, GS1 & Custom User Presets ---
  function loadCustomPresets() {
    try {
      var raw = localStorage.getItem(CUSTOM_PRESETS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCustomPresets(list) {
    try {
      localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function renderPresets() {
    var sel = $('presetSelect');
    var prev = sel.value;
    sel.innerHTML = '';

    var custom = loadCustomPresets();
    if (custom.length) {
      var grpCustom = document.createElement('optgroup');
      grpCustom.label = '★ Mes Préréglages';
      for (var c = 0; c < custom.length; c++) {
        var optC = document.createElement('option');
        optC.value = custom[c].id;
        optC.textContent = '★ ' + custom[c].label;
        grpCustom.appendChild(optC);
      }
      sel.appendChild(grpCustom);
    }

    var grpPro = document.createElement('optgroup');
    grpPro.label = 'Normes GS1 & Packaging';
    var presets = PhoenixSymbologies.PACKAGING_PRESETS || [];
    for (var i = 0; i < presets.length; i++) {
      var p = presets[i];
      var opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      grpPro.appendChild(opt);
    }
    sel.appendChild(grpPro);

    if (prev && sel.querySelector('option[value="' + prev.replace(/"/g, '') + '"]')) {
      sel.value = prev;
    }
    updateDeletePresetButton();
  }

  function updateDeletePresetButton() {
    var v = $('presetSelect').value || '';
    $('btnDeleteCustomPreset').classList.toggle('hidden', v.indexOf('custom_') !== 0);
  }

  function saveCurrentAsCustomPreset(name) {
    var clean = String(name || '').trim();
    if (!clean) {
      showToast('Veuillez saisir un nom pour votre préréglage.', true);
      return;
    }
    var list = loadCustomPresets();
    var id = 'custom_' + Date.now();
    list.unshift({
      id: id,
      label: clean,
      bcid: currentSym ? currentSym.bcid : 'qrcode',
      width: parseFloat($('optWidth').value) || 35,
      unit: $('optUnit').value || 'mm',
      barHeight: parseFloat($('optBarHeight').value) || 22,
      includeText: $('optIncludeText').checked,
      guardwhitespace: $('optGuardWhitespace').checked,
      inkspread: parseFloat($('optInkspread').value) || 0,
      textMode: state.textMode,
      colorMode: state.colorMode,
      hex: $('colHex').value || '#000000',
      overprint: $('optOverprint').checked,
      showBorder: $('optShowBorder').checked,
      borderWidth: parseFloat($('optBorderWidth').value) || 2,
      qrDotStyle: state.qrDotStyle,
      qrEyeStyle: state.qrEyeStyle,
      qrLogo: state.qrLogo,
      useEyeColor: $('qrUseEyeColor').checked,
      eyeColor: $('qrEyeColorHex').value || '#F24405',
      eclevel: $('qrEcLevel').value || 'H',
      quietZone: parseInt($('qrQuietZone').value, 10)
    });
    if (list.length > 25) list = list.slice(0, 25);
    saveCustomPresets(list);
    renderPresets();
    $('presetSelect').value = id;
    updateDeletePresetButton();
    $('customPresetName').value = '';
    $('savePresetBar').classList.add('hidden');
    showToast('★ Préréglage sauvegardé : ' + clean);
  }

  function applyPresetById(id) {
    var all = loadCustomPresets().concat(PhoenixSymbologies.PACKAGING_PRESETS || []);
    var p = null;
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id) { p = all[i]; break; }
    }
    if (!p) return;

    selectSymbology(p.bcid, true);
    if (p.width !== undefined) $('optWidth').value = p.width;
    if (p.unit) $('optUnit').value = p.unit;
    if (p.barHeight !== undefined) $('optBarHeight').value = p.barHeight;
    $('optMag').value = 100;
    if (p.includeText !== undefined) $('optIncludeText').checked = !!p.includeText;
    if (p.guardwhitespace !== undefined) $('optGuardWhitespace').checked = !!p.guardwhitespace;
    if (p.inkspread !== undefined) $('optInkspread').value = p.inkspread;
    if (p.textMode) { state.textMode = p.textMode; setSegActive('textModeGroup', p.textMode); }
    if (p.colorMode) {
      state.colorMode = p.colorMode;
      setSegActive('colorModeGroup', p.colorMode);
      updateColorControlsVisibility();
      if (p.hex) { $('colPicker').value = p.hex; $('colHex').value = p.hex; }
    }
    if (p.overprint !== undefined) $('optOverprint').checked = !!p.overprint;
    if (p.showBorder !== undefined) {
      $('optShowBorder').checked = !!p.showBorder;
      $('borderControls').classList.toggle('hidden', !p.showBorder);
      if (p.borderWidth) $('optBorderWidth').value = p.borderWidth;
    }
    if (p.qrDotStyle) { state.qrDotStyle = p.qrDotStyle; setSegActive('qrDotStyleGroup', p.qrDotStyle); }
    if (p.qrEyeStyle) { state.qrEyeStyle = p.qrEyeStyle; setSegActive('qrEyeStyleGroup', p.qrEyeStyle); }
    if (p.qrLogo) { state.qrLogo = p.qrLogo; setSegActive('qrLogoGroup', p.qrLogo); }
    if (p.useEyeColor !== undefined) {
      $('qrUseEyeColor').checked = !!p.useEyeColor;
      $('qrEyeColorRow').classList.toggle('hidden', !p.useEyeColor);
      if (p.eyeColor) {
        $('qrEyeColorPicker').value = p.eyeColor;
        $('qrEyeColorHex').value = p.eyeColor;
      }
    }
    if (p.eclevel) $('qrEcLevel').value = p.eclevel;
    if (p.quietZone !== undefined) $('qrQuietZone').value = p.quietZone;

    updateDeletePresetButton();
    regeneratePreview();
    showToast('Préréglage appliqué : ' + p.label);
  }

  // --- Catalog UI ---
  function renderCategories() {
    var row = $('catRow');
    row.innerHTML = '';
    var cats = PhoenixSymbologies.CATEGORIES;
    for (var i = 0; i < cats.length; i++) {
      var c = cats[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-chip' + (c.id === activeCategory ? ' active' : '');
      btn.textContent = c.icon + ' ' + c.label;
      btn.setAttribute('data-cat', c.id);
      row.appendChild(btn);
    }
    var allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'cat-chip' + (activeCategory === 'all' ? ' active' : '');
    allBtn.textContent = 'Tous (' + catalog.length + ')';
    allBtn.setAttribute('data-cat', 'all');
    row.appendChild(allBtn);
  }

  function renderFavorites() {
    var strip = $('favStrip');
    strip.innerHTML = '';
    var favs = catalog.filter(function (s) { return s.popular; });
    for (var i = 0; i < favs.length; i++) {
      var s = favs[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill-btn' + (currentSym && currentSym.bcid === s.bcid ? ' active' : '');
      btn.textContent = s.name.replace(/\s*\(.*?\)/, '');
      btn.setAttribute('data-bcid', s.bcid);
      strip.appendChild(btn);
    }
  }

  function populateSelect(filterText) {
    var sel = $('symSelect');
    var q = (filterText || '').trim().toLowerCase();
    var filtered = catalog.filter(function (s) {
      if (q) {
        return s.name.toLowerCase().indexOf(q) !== -1 ||
               s.bcid.toLowerCase().indexOf(q) !== -1 ||
               s.desc.toLowerCase().indexOf(q) !== -1;
      }
      if (activeCategory === 'popular') return s.popular;
      if (activeCategory === 'all') return true;
      return s.cat === activeCategory;
    });
    if (!filtered.length) filtered = catalog;

    sel.innerHTML = '';
    for (var i = 0; i < filtered.length; i++) {
      var s = filtered[i];
      var opt = document.createElement('option');
      opt.value = s.bcid;
      opt.textContent = s.name + ' [' + s.bcid + ']';
      sel.appendChild(opt);
    }

    if (currentSym && filtered.some(function (x) { return x.bcid === currentSym.bcid; })) {
      sel.value = currentSym.bcid;
    } else if (filtered.length) {
      selectSymbology(filtered[0].bcid, false);
    }
  }

  function selectSymbology(bcid, resetData) {
    var found = null;
    for (var i = 0; i < catalog.length; i++) {
      if (catalog[i].bcid === bcid) { found = catalog[i]; break; }
    }
    if (!found) return;
    currentSym = found;

    $('symDesc').textContent = found.desc;
    $('dataHint').textContent = found.hint || '';
    $('statSym').textContent = found.name.replace(/\s*\(.*?\)/, '');
    $('batchSymLabel').textContent = found.name;

    var pills = $('favStrip').querySelectorAll('.pill-btn');
    for (var p = 0; p < pills.length; p++) {
      pills[p].classList.toggle('active', pills[p].getAttribute('data-bcid') === bcid);
    }
    if ($('symSelect').value !== bcid) {
      var exists = false;
      for (var o = 0; o < $('symSelect').options.length; o++) {
        if ($('symSelect').options[o].value === bcid) { exists = true; break; }
      }
      if (!exists) {
        activeCategory = 'all';
        renderCategories();
        populateSelect('');
      }
      $('symSelect').value = bcid;
    }

    var isDesignerQR = !!found.supportsDesignerQR;
    $('qrBuilderWrap').classList.toggle('hidden', !isDesignerQR);
    $('rawDataWrap').classList.toggle('hidden', isDesignerQR);
    $('accQrStyle').classList.toggle('hidden', !isDesignerQR);
    $('accTypography').classList.toggle('hidden', found.is2D);
    $('rowBarHeight').classList.toggle('hidden', found.is2D);
    $('borderSection').classList.toggle('hidden', isDesignerQR);

    $('optWidth').value = found.defaultWidthMm;
    $('optBarHeight').value = found.defaultHeightMm;
    $('optIncludeText').checked = !!found.hasText;

    if (resetData !== false) {
      if (isDesignerQR) {
        renderQrTemplateFields();
      } else {
        $('barcodeData').value = found.example;
      }
    }
    regeneratePreview();
  }

  // --- Structured QR Builder ---
  function renderQrTemplateStrip() {
    var strip = $('qrTplStrip');
    strip.innerHTML = '';
    var tpls = PhoenixSymbologies.QR_TEMPLATES;
    for (var i = 0; i < tpls.length; i++) {
      var t = tpls[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-chip' + (t.id === activeQrTemplate ? ' active' : '');
      btn.textContent = t.label;
      btn.setAttribute('data-tpl', t.id);
      strip.appendChild(btn);
    }
  }

  function getActiveQrTpl() {
    var tpls = PhoenixSymbologies.QR_TEMPLATES;
    for (var i = 0; i < tpls.length; i++) {
      if (tpls[i].id === activeQrTemplate) return tpls[i];
    }
    return tpls[0];
  }

  function renderQrTemplateFields() {
    var tpl = getActiveQrTpl();
    var box = $('qrTplFields');
    box.innerHTML = '';
    if (!qrFieldValues[tpl.id]) {
      qrFieldValues[tpl.id] = {};
      for (var d = 0; d < tpl.fields.length; d++) {
        qrFieldValues[tpl.id][tpl.fields[d].id] = tpl.fields[d].value || '';
      }
    }
    var vals = qrFieldValues[tpl.id];

    for (var i = 0; i < tpl.fields.length; i++) {
      var f = tpl.fields[i];
      var wrap = document.createElement('div');
      var lbl = document.createElement('div');
      lbl.className = 'field-label';
      lbl.innerHTML = '<span>' + f.label + '</span>';
      wrap.appendChild(lbl);

      var ctrl;
      if (f.type === 'textarea') {
        ctrl = document.createElement('textarea');
        ctrl.rows = 2;
        ctrl.value = vals[f.id] || '';
      } else if (f.type === 'select') {
        ctrl = document.createElement('select');
        for (var o = 0; o < f.options.length; o++) {
          var opt = document.createElement('option');
          opt.value = f.options[o];
          opt.textContent = f.options[o];
          ctrl.appendChild(opt);
        }
        ctrl.value = vals[f.id] || f.options[0];
      } else {
        ctrl = document.createElement('input');
        ctrl.type = 'text';
        ctrl.placeholder = f.placeholder || '';
        ctrl.value = vals[f.id] || '';
      }
      ctrl.addEventListener('input', (function (fieldId) {
        return function (ev) {
          qrFieldValues[tpl.id][fieldId] = ev.target.value;
          regeneratePreview();
        };
      })(f.id));
      ctrl.addEventListener('change', (function (fieldId) {
        return function (ev) {
          qrFieldValues[tpl.id][fieldId] = ev.target.value;
          regeneratePreview();
        };
      })(f.id));
      wrap.appendChild(ctrl);
      box.appendChild(wrap);
    }
  }

  function getCurrentPayloadText() {
    if (currentSym && currentSym.supportsDesignerQR) {
      var tpl = getActiveQrTpl();
      return tpl.build(qrFieldValues[tpl.id] || {});
    }
    return $('barcodeData').value;
  }

  // --- Color Controls ---
  function updateColorControlsVisibility() {
    var v = state.colorMode;
    $('cmykControls').classList.toggle('hidden', v !== 'cmyk');
    $('rgbControls').classList.toggle('hidden', v !== 'rgb' && v !== 'spot');
    $('spotNameWrap').classList.toggle('hidden', v !== 'spot');
  }

  function getBarColorSpec() {
    if (state.colorMode === 'k100') return { mode: 'k100' };
    if (state.colorMode === 'registration') return { mode: 'registration' };
    if (state.colorMode === 'cmyk') {
      return {
        mode: 'cmyk',
        c: Number($('colC').value) || 0,
        m: Number($('colM').value) || 0,
        y: Number($('colY').value) || 0,
        k: Number($('colK').value) || 0
      };
    }
    if (state.colorMode === 'spot') {
      return {
        mode: 'spot',
        hex: $('colHex').value || '#000000',
        spotName: $('colSpotName').value || 'PANTONE Black C'
      };
    }
    return { mode: 'rgb', hex: $('colHex').value || '#000000' };
  }

  function buildCurrentConfig(overrideText) {
    var barColor = getBarColorSpec();
    var textColor = $('optSepTextColor').checked
      ? { mode: 'rgb', hex: $('optTextColorHex').value || '#000000' }
      : barColor;

    return {
      bcid: currentSym.bcid,
      symName: currentSym.name,
      is2D: currentSym.is2D,
      designerQR: !!currentSym.supportsDesignerQR,
      extraOpts: currentSym.extraOpts || null,
      text: overrideText !== undefined ? overrideText : getCurrentPayloadText(),
      widthValue: parseFloat($('optWidth').value) || currentSym.defaultWidthMm,
      unit: $('optUnit').value || 'mm',
      magnification: parseFloat($('optMag').value) || 100,
      barHeightMm: parseFloat($('optBarHeight').value) || currentSym.defaultHeightMm,
      rotate: $('optRotate').value || 'N',
      inkspread: parseFloat($('optInkspread').value) || 0,
      paddingPt: parseFloat($('optPadding').value) || 0,
      includeBackground: $('optIncludeBg').checked,
      bgColor: { mode: 'rgb', hex: $('optBgColorHex').value || '#FFFFFF' },
      showBorder: $('optShowBorder').checked,
      borderWidth: parseFloat($('optBorderWidth').value) || 2,
      borderPad: parseFloat($('optBorderPad').value) || 4,
      borderColor: { mode: 'rgb', hex: $('optBorderColor').value || '#000000' },
      includeText: $('optIncludeText').checked,
      textMode: state.textMode,
      textFont: $('optTextFont').value || 'OCR-B',
      textSizePt: parseFloat($('optTextSize').value) || 10,
      textAlign: $('optTextAlign').value || 'auto',
      textYAlign: $('optTextYAlign').value || 'below',
      textYOffset: parseFloat($('optTextYOffset').value) || 0,
      textGaps: parseFloat($('optTextGaps').value) || 0,
      altText: $('optAltText').value || '',
      includeCheck: $('optIncludeCheck').checked,
      guardwhitespace: $('optGuardWhitespace').checked,
      barColor: barColor,
      textColor: textColor,
      eyeColor: { mode: 'rgb', hex: $('qrEyeColorHex').value || '#F24405' },
      useEyeColor: $('qrUseEyeColor').checked,
      qrDotStyle: state.qrDotStyle,
      qrEyeStyle: state.qrEyeStyle,
      qrLogo: state.qrLogo,
      qrCustomShapes: state.qrCustomShapes || [],
      eclevel: $('qrEcLevel').value || 'M',
      quietZone: parseInt($('qrQuietZone').value, 10),
      placement: $('optPlacement').value || 'center',
      overprintFill: $('optOverprint').checked,
      createLayer: $('optCreateLayer').checked,
      mergeCompound: $('optMergeCompound').checked
    };
  }

  // --- WCAG / ISO Scannability Contrast Calculator ---
  function relativeLum(r, g, b) {
    function ch(v) {
      var s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    }
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
  }

  function updateContrastMeter(ir) {
    var pill = $('contrastPill');
    if (!pill || !ir) return;
    var fg = ir.barColor;
    var bg;
    if (ir.background && ir.background.enabled) {
      bg = ir.background.color;
    } else if ($('previewStage').classList.contains('dark-stage')) {
      bg = { r: 16, g: 16, b: 20 };
    } else {
      bg = { r: 255, g: 255, b: 255 };
    }
    var l1 = relativeLum(fg.r, fg.g, fg.b);
    var l2 = relativeLum(bg.r, bg.g, bg.b);
    var ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    var rStr = ratio.toFixed(1) + ':1';

    pill.classList.remove('good', 'warn', 'bad');
    if (ratio >= 7.0) {
      pill.classList.add('good');
      pill.textContent = (state.lang === 'en' ? '✓ Contrast ' : '✓ Contraste ') + rStr + ' • ISO';
    } else if (ratio >= 4.5) {
      pill.classList.add('warn');
      pill.textContent = (state.lang === 'en' ? '⚠ Contrast ' : '⚠ Contraste ') + rStr;
    } else {
      pill.classList.add('bad');
      pill.textContent = (state.lang === 'en' ? '✕ Low contrast ' : '✕ Contraste faible ') + rStr;
    }
  }

  // --- Live Vector Generation & Telemetry ---
  function regeneratePreview() {
    if (!currentSym) return;
    var holder = $('previewSvgHolder');
    try {
      var cfg = buildCurrentConfig();
      var ir = PhoenixVectorEngine.generateVectorBarcode(cfg);
      var svg = PhoenixVectorEngine.irToSVG(ir, { physicalSize: false });
      currentIR = ir;
      currentSvg = svg;

      holder.innerHTML = svg;
      $('statDims').textContent = ir.targetWidthMm + ' × ' + ir.targetHeightMm + ' mm';

      var pathCount =
        (ir.rects ? ir.rects.length : 0) +
        (ir.compoundPolys ? ir.compoundPolys.length : 0) +
        (ir.compoundEllipses ? ir.compoundEllipses.length : 0) +
        (ir.bezierGroups ? ir.bezierGroups.length : 0) +
        (ir.textOutlines ? ir.textOutlines.length : 0) +
        (ir.logoOverlay ? ir.logoOverlay.shapes.length : 0);
      $('statPaths').textContent = pathCount + ' tracés';

      var colSummary = state.colorMode === 'k100' ? 'CMJN K=100%' :
                       state.colorMode === 'cmyk' ? ('C' + ir.barColor.c + ' M' + ir.barColor.m + ' J' + ir.barColor.y + ' N' + ir.barColor.k) :
                       state.colorMode === 'spot' ? (ir.barColor.spotName || 'Spot') :
                       state.colorMode === 'registration' ? 'Repérage 400%' :
                       ('RVB ' + ir.barColor.hex);
      $('teleColorVal').textContent = colSummary;
      $('telePrepressVal').textContent = (ir.overprintFill ? 'Overprint ON' : 'Overprint OFF') + (cfg.inkspread > 0 ? (' • BWR ' + cfg.inkspread) : '');
      $('telePointsVal').textContent = ir.targetWidthPt + ' × ' + ir.targetHeightPt + ' pt';

      updateContrastMeter(ir);
      $('btnInsertIllustrator').disabled = false;
    } catch (err) {
      currentIR = null;
      currentSvg = '';
      var msg = (err && err.message) ? err.message.replace(/^bwipp\.[^:]+:\s*/i, '') : String(err);
      holder.innerHTML = '<div class="preview-error"><strong>Format invalide pour ' + currentSym.name + '</strong><br/>' + msg + '</div>';
      $('statPaths').textContent = 'Erreur';
      $('btnInsertIllustrator').disabled = true;
    }
    if (state.activeTab === 'batch') renderBatchVisualGrid();
    else updateBatchSummary();
  }

  // --- File Save & Export (SVG, EPS, High-DPI PNG) ---
  function saveTextFile(content, filename, mime) {
    if (state.inIllustrator) {
      callHost('saveVectorFile', { content: content, filename: filename }, function (res) {
        if (res && res.ok && !res.cancelled) {
          showToast('Fichier vectoriel enregistré : ' + filename);
        } else if (res && res.error) {
          showToast(res.error, true);
        }
      });
      return;
    }
    var blob = new Blob([content], { type: mime || 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
    showToast('Téléchargement : ' + filename);
  }

  function exportHighDpiPNG(ir) {
    var dpi = parseInt($('optPngDpi').value, 10) || 300;
    var pxW = Math.max(200, Math.min(4096, Math.round((ir.targetWidthMm / 25.4) * dpi)));
    var pxH = Math.max(100, Math.min(4096, Math.round((ir.targetHeightMm / 25.4) * dpi)));
    var svgStr = PhoenixVectorEngine.irToSVG(ir, { physicalSize: false })
      .replace('<svg ', '<svg width="' + pxW + '" height="' + pxH + '" ');
    var img = new Image();
    var blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    img.onload = function () {
      var canvas = document.createElement('canvas');
      canvas.width = pxW;
      canvas.height = pxH;
      var ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, pxW, pxH);
      URL.revokeObjectURL(url);
      canvas.toBlob(function (pngBlob) {
        if (!pngBlob) { showToast('Erreur génération PNG.', true); return; }
        var dlUrl = URL.createObjectURL(pngBlob);
        var a = document.createElement('a');
        a.href = dlUrl;
        a.download = 'phoenix-' + ir.bcid + '-' + dpi + 'dpi.png';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
          document.body.removeChild(a);
          URL.revokeObjectURL(dlUrl);
        }, 120);
        showToast('PNG ' + dpi + ' DPI (' + pxW + '×' + pxH + ' px) exporté !');
      }, 'image/png');
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      showToast('Erreur rendu PNG.', true);
    };
    img.src = url;
  }

  function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }, function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (e) {
      showToast('Copie impossible dans cet environnement.', true);
    }
    document.body.removeChild(ta);
  }

  // --- Batch Helpers + Visual Grid Preview ---
  function getBatchValues() {
    if (state.batchMode === 'list') {
      return $('batchListInput').value
        .split(/\r?\n/)
        .map(function (l) {
          // Support CSV lines by taking first column cleanly
          var firstCol = l.split(/[;,]/)[0] || '';
          return firstCol.replace(/^"|"$/g, '').trim();
        })
        .filter(Boolean)
        .slice(0, 100);
    }
    var prefix = $('batchPrefix').value || '';
    var suffix = $('batchSuffix').value || '';
    var start = parseInt($('batchStart').value, 10) || 1;
    var count = Math.max(1, Math.min(100, parseInt($('batchCount').value, 10) || 1));
    var step = Math.max(1, parseInt($('batchStep').value, 10) || 1);
    var pad = Math.max(0, Math.min(16, parseInt($('batchPad').value, 10) || 0));
    var out = [];
    for (var i = 0; i < count; i++) {
      var nStr = String(start + i * step);
      while (nStr.length < pad) nStr = '0' + nStr;
      out.push(prefix + nStr + suffix);
    }
    return out;
  }

  function updateBatchSummary() {
    var vals = getBatchValues();
    var cols = Math.max(1, parseInt($('batchCols').value, 10) || 3);
    var rows = Math.ceil(vals.length / cols);
    $('batchPreviewSummary').textContent =
      'Prêt à générer ' + vals.length + ' codes vectoriels (' + (currentSym ? currentSym.name : '') + ') en grille ' + cols + ' × ' + rows + '.';
  }

  function renderBatchVisualGrid() {
    updateBatchSummary();
    var grid = $('batchPreviewGrid');
    var vals = getBatchValues();
    var cols = Math.max(1, Math.min(6, parseInt($('batchCols').value, 10) || 3));
    grid.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))';
    grid.innerHTML = '';

    var previewSlice = vals.slice(0, 12);
    for (var i = 0; i < previewSlice.length; i++) {
      var cell = document.createElement('div');
      cell.className = 'batch-mini-cell';
      try {
        var ir = PhoenixVectorEngine.generateVectorBarcode(buildCurrentConfig(previewSlice[i]));
        var svg = PhoenixVectorEngine.irToSVG(ir, { physicalSize: false });
        cell.innerHTML = svg + '<div class="batch-mini-label">' + previewSlice[i].replace(/</g, '&lt;') + '</div>';
      } catch (e) {
        cell.innerHTML = '<div class="batch-mini-label" style="color:#b91c1c;">Invalide: ' + previewSlice[i].replace(/</g, '&lt;') + '</div>';
      }
      grid.appendChild(cell);
    }
    if (vals.length > 12) {
      var more = document.createElement('div');
      more.className = 'batch-mini-label';
      more.style.gridColumn = '1 / -1';
      more.textContent = '+ ' + (vals.length - 12) + ' autres codes inclus dans l’export / insertion Illustrator';
      grid.appendChild(more);
    }
  }

  function buildBatchSVG(items, cols, gapXMm, gapYMm) {
    var cellW = 0, cellH = 0;
    for (var i = 0; i < items.length; i++) {
      if (items[i].targetWidthMm > cellW) cellW = items[i].targetWidthMm;
      if (items[i].targetHeightMm > cellH) cellH = items[i].targetHeightMm;
    }
    var rows = Math.ceil(items.length / cols);
    var pad = 6;
    var totalW = pad * 2 + cols * cellW + (cols - 1) * gapXMm;
    var totalH = pad * 2 + rows * cellH + (rows - 1) * gapYMm;
    var lines = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + totalW.toFixed(2) + 'mm" height="' + totalH.toFixed(2) + 'mm" viewBox="0 0 ' + totalW.toFixed(2) + ' ' + totalH.toFixed(2) + '">'
    ];
    for (var idx = 0; idx < items.length; idx++) {
      var it = items[idx];
      var col = idx % cols;
      var row = Math.floor(idx / cols);
      var x = pad + col * (cellW + gapXMm) + (cellW - it.targetWidthMm) / 2;
      var y = pad + row * (cellH + gapYMm) + (cellH - it.targetHeightMm) / 2;
      var innerSvg = PhoenixVectorEngine.irToSVG(it, { physicalSize: false })
        .replace(/^<\?xml[^>]*>\s*/i, '')
        .replace(/<svg\s+xmlns="[^"]*"\s+viewBox="([^"]+)">/, '<svg x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + it.targetWidthMm + '" height="' + it.targetHeightMm + '" viewBox="$1">');
      lines.push(innerSvg);
    }
    lines.push('</svg>');
    return lines.join('\n');
  }

  // --- Logo Studio ---
  function getLogoPayload() {
    var colorMode = state.logoMode === 'white' ? 'custom' : state.logoMode;
    var customColor = null;
    if (state.logoMode === 'white') {
      customColor = { mode: 'rgb', r: 255, g: 255, b: 255, hex: '#FFFFFF' };
    } else if (state.logoMode === 'custom') {
      var rgb = PhoenixVectorEngine.hexToRgb($('logoCustomHex').value || '#FF6A00');
      customColor = { mode: 'rgb', r: rgb.r, g: rgb.g, b: rgb.b, hex: rgb.hex };
    }
    return PhoenixLogo.buildIllustratorVectorPayload({
      widthMm: parseFloat($('logoWidthMm').value) || 60,
      colorMode: colorMode,
      customColor: customColor,
      includeGuards: $('logoIncludeGuards').checked
    });
  }

  function renderLogoStudio() {
    var mode = state.logoMode === 'fire' ? 'color' : (state.logoMode === 'white' ? 'white' : 'mono');
    var color = state.logoMode === 'custom' ? ($('logoCustomHex').value || '#FF6A00') : '#000000';
    var svg = PhoenixLogo.buildSVG({
      mode: mode,
      color: color,
      size: 260,
      includeGuards: $('logoIncludeGuards').checked,
      idSuffix: 'studio'
    });
    var stage = $('logoStudioStage');
    stage.innerHTML = svg;
    stage.classList.toggle('light-bg', state.logoMode === 'black');
  }

  // --- Bind Events ---
  function bindEvents() {
    $('headerLogoSlot').innerHTML = PhoenixLogo.buildSVG({ mode: 'color', size: 28, includeGuards: false, idSuffix: 'hdr' });
    $('aboutLogoSlot').innerHTML = PhoenixLogo.buildSVG({ mode: 'color', size: 82, includeGuards: true, idSuffix: 'abt' });

    window.addEventListener('resize', syncAdaptiveLayout);

    // About Modal openers & closers
    $('btnOpenAbout').addEventListener('click', openAboutModal);
    $('brandLockupBtn').addEventListener('click', openAboutModal);
    $('btnFooterAbout').addEventListener('click', openAboutModal);
    $('btnCloseAbout').addEventListener('click', closeAboutModal);
    $('aboutModalBackdrop').addEventListener('click', function (e) {
      if (e.target === $('aboutModalBackdrop')) closeAboutModal();
    });
    $('btnOpenDevGithub').addEventListener('click', function () {
      openExternalUrl('https://github.com/Karonxcx');
    });
    $('btnOpenRepo').addEventListener('click', function () {
      openExternalUrl('https://github.com/Karonxcx/phoenix-code');
    });
    $('btnOpenReleases').addEventListener('click', function () {
      openExternalUrl('https://github.com/Karonxcx/phoenix-code/releases');
    });

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAboutModal();
        return;
      }
      var mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        if (state.activeTab === 'generator') $('btnInsertIllustrator').click();
        else if (state.activeTab === 'batch') $('btnInsertBatch').click();
        else if (state.activeTab === 'logo') $('btnInsertPhoenixLogo').click();
      } else if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (state.activeTab === 'generator') $('btnExportSvg').click();
        else if (state.activeTab === 'batch') $('btnExportBatchSvg').click();
        else if (state.activeTab === 'logo') $('btnDownloadLogoSvg').click();
      } else if (e.shiftKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        if (state.activeTab === 'generator') $('btnCopySvg').click();
        else if (state.activeTab === 'logo') $('btnCopyLogoSvg').click();
      } else if (e.key.toLowerCase() === 'k') {
        e.preventDefault();
        var s = $('symSearch');
        if (s) { s.focus(); s.select(); }
      }
    });

    $('btnThemeToggle').addEventListener('click', function () {
      document.body.classList.toggle('theme-light');
      updateThemeToggleIcon();
      savePrefs();
    });

    $('btnLangToggle').addEventListener('click', function () {
      state.lang = state.lang === 'fr' ? 'en' : 'fr';
      applyLanguage();
      if (currentIR) updateContrastMeter(currentIR);
      savePrefs();
    });

    $('btnDensityToggle').addEventListener('click', function () {
      var order = ['auto', 'compact', 'comfort'];
      state.density = order[(order.indexOf(state.density) + 1) % order.length];
      document.body.classList.remove('density-compact', 'density-comfort');
      if (state.density !== 'auto') document.body.classList.add('density-' + state.density);
      savePrefs();
      showToast('Affichage : ' + (state.density === 'auto' ? 'Automatique' : state.density === 'compact' ? 'Compact' : 'Confort'));
    });

    // Zoom slider & 1-click Reset Zoom
    function setPreviewZoom(z) {
      $('previewZoom').value = String(z);
      $('btnZoomReset').textContent = z + '%';
      $('previewSvgHolder').style.transform = 'scale(' + (z / 100) + ')';
    }
    $('previewZoom').addEventListener('input', function () {
      setPreviewZoom(Number(this.value) || 100);
    });
    $('btnZoomReset').addEventListener('click', function () {
      setPreviewZoom(100);
    });

    // Preview Quick Tools: Invert Colors & Reset All
    $('btnInvertColors').addEventListener('click', function () {
      var curBarHex = (state.colorMode === 'k100' || state.colorMode === 'registration') ? '#000000' :
                      (state.colorMode === 'cmyk' ? PhoenixVectorEngine.cmykToHex($('colC').value, $('colM').value, $('colY').value, $('colK').value) : ($('colHex').value || '#000000'));
      var curBgHex = $('optBgColorHex').value || '#FFFFFF';
      state.colorMode = 'rgb';
      setSegActive('colorModeGroup', 'rgb');
      updateColorControlsVisibility();
      $('colPicker').value = curBgHex;
      $('colHex').value = curBgHex.toUpperCase();
      $('optIncludeBg').checked = true;
      $('bgColorRow').classList.remove('hidden');
      $('optBgColor').value = curBarHex;
      $('optBgColorHex').value = curBarHex.toUpperCase();
      $('optOverprint').checked = false;
      regeneratePreview();
      showToast('⇄ Couleurs barres / fond inversées');
    });

    $('btnResetAll').addEventListener('click', function () {
      setPreviewZoom(100);
      $('optMag').value = 100;
      $('optRotate').value = 'N';
      $('optInkspread').value = 0;
      $('optPadding').value = 0;
      $('optIncludeBg').checked = false;
      $('bgColorRow').classList.add('hidden');
      $('optBgColor').value = '#FFFFFF';
      $('optBgColorHex').value = '#FFFFFF';
      $('optShowBorder').checked = false;
      $('borderControls').classList.add('hidden');
      $('optSepTextColor').checked = false;
      $('sepTextColorRow').classList.add('hidden');
      $('optAltText').value = '';
      $('optTextYAlign').value = 'below';
      $('optTextYOffset').value = 0;
      $('optTextGaps').value = 0;
      state.colorMode = 'k100';
      setSegActive('colorModeGroup', 'k100');
      updateColorControlsVisibility();
      $('optOverprint').checked = true;
      regeneratePreview();
      showToast('↺ Paramètres réinitialisés');
    });

    // Main Tabs
    var navTabs = document.querySelectorAll('.nav-tab');
    for (var i = 0; i < navTabs.length; i++) {
      navTabs[i].addEventListener('click', function () {
        var tabId = this.getAttribute('data-tab');
        state.activeTab = tabId;
        for (var j = 0; j < navTabs.length; j++) navTabs[j].classList.remove('active');
        this.classList.add('active');
        var panels = document.querySelectorAll('.tab-panel');
        for (var k = 0; k < panels.length; k++) {
          panels[k].classList.toggle('active', panels[k].id === 'tab-' + tabId);
        }
        syncAdaptiveLayout();
        if (tabId === 'batch') renderBatchVisualGrid();
        if (tabId === 'logo') renderLogoStudio();
      });
    }

    // Presets, Custom Presets & History
    $('btnApplyPreset').addEventListener('click', function () {
      applyPresetById($('presetSelect').value);
    });
    $('presetSelect').addEventListener('change', function () {
      applyPresetById(this.value);
    });
    $('btnToggleSavePreset').addEventListener('click', function () {
      var bar = $('savePresetBar');
      bar.classList.toggle('hidden');
      if (!bar.classList.contains('hidden')) $('customPresetName').focus();
    });
    $('btnConfirmSavePreset').addEventListener('click', function () {
      saveCurrentAsCustomPreset($('customPresetName').value);
    });
    $('customPresetName').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') saveCurrentAsCustomPreset(this.value);
    });
    $('btnDeleteCustomPreset').addEventListener('click', function () {
      var id = $('presetSelect').value;
      if (!id || id.indexOf('custom_') !== 0) return;
      var remaining = loadCustomPresets().filter(function (x) { return x.id !== id; });
      saveCustomPresets(remaining);
      renderPresets();
      showToast('Préréglage personnalisé supprimé.');
    });

    $('historyStrip').addEventListener('click', function (e) {
      var chip = e.target.closest('.history-chip');
      if (!chip) return;
      var list = loadHistory();
      var item = list[parseInt(chip.getAttribute('data-idx'), 10)];
      if (!item) return;
      selectSymbology(item.bcid, false);
      if (currentSym && currentSym.supportsDesignerQR) {
        activeQrTemplate = 'text';
        renderQrTemplateStrip();
        qrFieldValues.text = { text: item.text };
        renderQrTemplateFields();
      } else {
        $('barcodeData').value = item.text;
      }
      regeneratePreview();
    });

    $('btnClearHistory').addEventListener('click', function () {
      try { localStorage.removeItem(HISTORY_KEY); } catch (e) {}
      renderHistory();
    });

    // Preview background toggles (also updates live contrast calculation!)
    var stageBtns = document.querySelectorAll('.stage-dot-btn');
    for (var sb = 0; sb < stageBtns.length; sb++) {
      stageBtns[sb].addEventListener('click', function () {
        for (var x = 0; x < stageBtns.length; x++) stageBtns[x].classList.remove('active');
        this.classList.add('active');
        var st = $('previewStage');
        st.classList.remove('checker', 'dark-stage');
        var mode = this.getAttribute('data-stage');
        if (mode !== 'white') st.classList.add(mode);
        if (currentIR) updateContrastMeter(currentIR);
      });
    }

    // Favorites / Categories / Search / Select
    $('favStrip').addEventListener('click', function (e) {
      var btn = e.target.closest('.pill-btn');
      if (!btn) return;
      selectSymbology(btn.getAttribute('data-bcid'), true);
    });

    $('catRow').addEventListener('click', function (e) {
      var chip = e.target.closest('.cat-chip');
      if (!chip) return;
      activeCategory = chip.getAttribute('data-cat');
      $('symSearch').value = '';
      renderCategories();
      populateSelect('');
    });

    $('symSearch').addEventListener('input', function () { populateSelect(this.value); });
    $('symSelect').addEventListener('change', function () { selectSymbology(this.value, true); });

    $('qrTplStrip').addEventListener('click', function (e) {
      var chip = e.target.closest('.cat-chip');
      if (!chip) return;
      activeQrTemplate = chip.getAttribute('data-tpl');
      renderQrTemplateStrip();
      renderQrTemplateFields();
      regeneratePreview();
    });

    $('btnLoadExample').addEventListener('click', function () {
      if (!currentSym) return;
      if (currentSym.supportsDesignerQR) {
        delete qrFieldValues[activeQrTemplate];
        renderQrTemplateFields();
      } else {
        $('barcodeData').value = currentSym.example;
      }
      regeneratePreview();
    });

    // Segmented groups
    bindSegGroup('qrDotStyleGroup', function (v) { state.qrDotStyle = v; regeneratePreview(); });
    bindSegGroup('qrEyeStyleGroup', function (v) { state.qrEyeStyle = v; regeneratePreview(); });
    bindSegGroup('qrLogoGroup', function (v) {
      state.qrCustomShapes = [];
      $('qrCustomLogoFile').value = '';
      $('qrCustomLogoStatus').textContent = 'Aucun logo importé.';
      $('btnClearQrCustomLogo').classList.add('hidden');
      state.qrLogo = v;
      if (v !== 'none') $('qrEcLevel').value = 'H';
      regeneratePreview();
    });
    bindSegGroup('textModeGroup', function (v) { state.textMode = v; regeneratePreview(); });
    bindSegGroup('colorModeGroup', function (v) {
      state.colorMode = v;
      updateColorControlsVisibility();
      regeneratePreview();
    });
    bindSegGroup('batchModeGroup', function (v) {
      state.batchMode = v;
      $('batchSeqWrap').classList.toggle('hidden', v !== 'sequence');
      $('batchListWrap').classList.toggle('hidden', v !== 'list');
      renderBatchVisualGrid();
    });
    bindSegGroup('logoColorGroup', function (v) {
      state.logoMode = v;
      $('logoCustomColorRow').classList.toggle('hidden', v !== 'custom');
      renderLogoStudio();
    });

    // Color pickers & toggles
    $('colPicker').addEventListener('input', function () { $('colHex').value = this.value.toUpperCase(); regeneratePreview(); });
    $('colHex').addEventListener('input', function () { if (/^#[0-9a-fA-F]{6}$/.test(this.value)) $('colPicker').value = this.value; regeneratePreview(); });
    $('qrEyeColorPicker').addEventListener('input', function () { $('qrEyeColorHex').value = this.value.toUpperCase(); regeneratePreview(); });
    $('qrEyeColorHex').addEventListener('input', function () { if (/^#[0-9a-fA-F]{6}$/.test(this.value)) $('qrEyeColorPicker').value = this.value; regeneratePreview(); });
    $('qrCustomLogoFile').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0]; if (!file) return;
      if (!/\.svg$/i.test(file.name) && file.type !== 'image/svg+xml') { showToast('Sélectionnez un fichier SVG.', true); this.value=''; return; }
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var doc = new DOMParser().parseFromString(String(reader.result || ''), 'image/svg+xml');
          if (doc.getElementsByTagName('parsererror').length) throw new Error('SVG invalide.');
          var root=doc.documentElement, vb=(root.getAttribute('viewBox')||'0 0 100 100').trim().split(/[ ,]+/);
          var vx=parseFloat(vb[0])||0, vy=parseFloat(vb[1])||0, vw=parseFloat(vb[2])||100, vh=parseFloat(vb[3])||100;
          if (!(vw>0&&vh>0)) throw new Error('viewBox invalide.');
          var shapes=[], nodes=root.querySelectorAll('polygon,rect,circle,ellipse');
          function norm(x,y){return [Math.max(0,Math.min(100,(x-vx)/vw*100)),Math.max(0,Math.min(100,(y-vy)/vh*100))];}
          for(var i=0;i<nodes.length;i++){
            var n=nodes[i],tag=n.tagName.toLowerCase(),p=[];
            if(tag==='polygon'){var a=(n.getAttribute('points')||'').trim().split(/[ ,]+/);for(var j=0;j+1<a.length;j+=2)p.push(norm(parseFloat(a[j]),parseFloat(a[j+1])));}
            else if(tag==='rect'){var x=parseFloat(n.getAttribute('x'))||0,y=parseFloat(n.getAttribute('y'))||0,w=parseFloat(n.getAttribute('width'))||0,h=parseFloat(n.getAttribute('height'))||0;p=[norm(x,y),norm(x+w,y),norm(x+w,y+h),norm(x,y+h)];}
            else {var cx=parseFloat(n.getAttribute('cx'))||0,cy=parseFloat(n.getAttribute('cy'))||0,rx=parseFloat(n.getAttribute(tag==='circle'?'r':'rx'))||0,ry=tag==='circle'?rx:(parseFloat(n.getAttribute('ry'))||0);for(var k=0;k<24;k++){var ang=k*Math.PI*2/24;p.push(norm(cx+Math.cos(ang)*rx,cy+Math.sin(ang)*ry));}}
            if(p.length>=3)shapes.push(p);
          }
          if(!shapes.length)throw new Error('Le SVG doit contenir polygon, rect, circle ou ellipse. Convertissez les tracés complexes en formes simples.');
          state.qrCustomShapes=shapes;state.qrLogo='custom';
          $('qrCustomLogoStatus').textContent='Logo chargé : '+file.name+' ('+shapes.length+' formes).';
          $('btnClearQrCustomLogo').classList.remove('hidden');$('qrEcLevel').value='H';regeneratePreview();
        } catch(err){showToast('Logo SVG non pris en charge : '+err.message,true);}
      }; reader.readAsText(file);
    });
    $('btnClearQrCustomLogo').addEventListener('click',function(){state.qrCustomShapes=[];state.qrLogo='none';$('qrCustomLogoFile').value='';$('qrCustomLogoStatus').textContent='Aucun logo importé.';this.classList.add('hidden');$('qrEcLevel').value='M';regeneratePreview();});
    $('optBgColor').addEventListener('input', function () { $('optBgColorHex').value = this.value.toUpperCase(); regeneratePreview(); });
    $('optBgColorHex').addEventListener('input', function () { if (/^#[0-9a-fA-F]{6}$/.test(this.value)) $('optBgColor').value = this.value; regeneratePreview(); });
    $('optTextColorPicker').addEventListener('input', function () { $('optTextColorHex').value = this.value.toUpperCase(); regeneratePreview(); });
    $('optTextColorHex').addEventListener('input', function () { if (/^#[0-9a-fA-F]{6}$/.test(this.value)) $('optTextColorPicker').value = this.value; regeneratePreview(); });
    $('logoCustomPicker').addEventListener('input', function () { $('logoCustomHex').value = this.value.toUpperCase(); renderLogoStudio(); });
    $('logoCustomHex').addEventListener('input', function () { if (/^#[0-9a-fA-F]{6}$/.test(this.value)) $('logoCustomPicker').value = this.value; renderLogoStudio(); });

    $('qrUseEyeColor').addEventListener('change', function () { $('qrEyeColorRow').classList.toggle('hidden', !this.checked); regeneratePreview(); });
    $('optIncludeBg').addEventListener('change', function () { $('bgColorRow').classList.toggle('hidden', !this.checked); regeneratePreview(); });
    $('optShowBorder').addEventListener('change', function () { $('borderControls').classList.toggle('hidden', !this.checked); regeneratePreview(); });
    $('optSepTextColor').addEventListener('change', function () { $('sepTextColorRow').classList.toggle('hidden', !this.checked); regeneratePreview(); });

    var liveIds = [
      'barcodeData', 'qrEcLevel', 'qrQuietZone', 'optWidth', 'optUnit', 'optMag',
      'optRotate', 'optBarHeight', 'optInkspread', 'optPadding',
      'optBorderWidth', 'optBorderPad', 'optBorderColor',
      'optIncludeText', 'optTextFont', 'optTextSize', 'optTextAlign',
      'optTextYAlign', 'optTextYOffset', 'optTextGaps', 'optAltText',
      'optIncludeCheck', 'optGuardWhitespace', 'optOverprint',
      'colC', 'colM', 'colY', 'colK'
    ];
    for (var li = 0; li < liveIds.length; li++) {
      var el = $(liveIds[li]);
      if (!el) continue;
      el.addEventListener('input', regeneratePreview);
      el.addEventListener('change', regeneratePreview);
    }

    // Batch listeners + CSV import
    var batchIds = ['batchPrefix', 'batchSuffix', 'batchStart', 'batchCount', 'batchStep', 'batchPad', 'batchListInput', 'batchCols', 'batchGapX', 'batchGapY'];
    for (var bi = 0; bi < batchIds.length; bi++) {
      $(batchIds[bi]).addEventListener('input', renderBatchVisualGrid);
    }

    $('btnImportCsv').addEventListener('click', function () { $('csvFileInput').click(); });
    $('csvFileInput').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        $('batchListInput').value = String(reader.result || '').trim();
        renderBatchVisualGrid();
        showToast('Fichier importé : ' + file.name);
      };
      reader.readAsText(file);
    });

    $('logoIncludeGuards').addEventListener('change', renderLogoStudio);

    // --- PRIMARY ACTIONS ---
    $('btnInsertIllustrator').addEventListener('click', function () {
      if (!currentIR) return;
      saveHistoryEntry(currentIR.bcid, currentIR.symName, currentIR.text);
      if (!state.inIllustrator) {
        showToast('Ouvrez Phoenix Code dans Illustrator (Fenêtre > Extensions) ou exportez en SVG/EPS !');
        return;
      }
      callHost('insertBarcode', currentIR, function (res) {
        if (res && res.ok) {
          showToast('✦ Inséré en vectoriel : ' + res.name + ' (' + res.widthMm + ' × ' + res.heightMm + ' mm)');
        } else {
          showToast((res && res.error) || 'Erreur insertion Illustrator', true);
        }
      });
    });

    $('btnExportSvg').addEventListener('click', function () {
      if (!currentIR) return;
      saveHistoryEntry(currentIR.bcid, currentIR.symName, currentIR.text);
      saveTextFile(PhoenixVectorEngine.irToSVG(currentIR, { physicalSize: true }), 'phoenix-' + currentIR.bcid + '.svg', 'image/svg+xml;charset=utf-8');
    });

    $('btnExportEps').addEventListener('click', function () {
      if (!currentIR) return;
      saveHistoryEntry(currentIR.bcid, currentIR.symName, currentIR.text);
      saveTextFile(PhoenixVectorEngine.irToEPS(currentIR), 'phoenix-' + currentIR.bcid + '.eps', 'application/postscript;charset=utf-8');
    });

    $('btnExportPng').addEventListener('click', function () {
      if (!currentIR) return;
      saveHistoryEntry(currentIR.bcid, currentIR.symName, currentIR.text);
      exportHighDpiPNG(currentIR);
    });

    $('btnCopySvg').addEventListener('click', function () {
      if (!currentIR) return;
      saveHistoryEntry(currentIR.bcid, currentIR.symName, currentIR.text);
      copyToClipboard(PhoenixVectorEngine.irToSVG(currentIR, { physicalSize: true }), '📋 SVG vectoriel copié ! (Collez dans Illustrator)');
    });

    // Batch actions
    $('btnInsertBatch').addEventListener('click', function () {
      var vals = getBatchValues();
      if (!vals.length) { showToast('Aucune valeur à générer.', true); return; }
      var items = [];
      try {
        for (var i = 0; i < vals.length; i++) items.push(PhoenixVectorEngine.generateVectorBarcode(buildCurrentConfig(vals[i])));
      } catch (err) {
        showToast('Erreur lot : ' + err.message, true);
        return;
      }
      var cols = Math.max(1, parseInt($('batchCols').value, 10) || 3);
      var gapX = parseFloat($('batchGapX').value) || 8;
      var gapY = parseFloat($('batchGapY').value) || 8;
      if (!state.inIllustrator) {
        showToast('Aperçu navigateur : utilisez « Exporter la Planche SVG » ou ouvrez dans Illustrator !');
        return;
      }
      callHost('insertBatch', { items: items, cols: cols, gapXMm: gapX, gapYMm: gapY }, function (res) {
        if (res && res.ok) showToast('✦ ' + res.inserted + ' codes vectoriels générés sur la grille !');
        else showToast((res && res.error) || 'Erreur lot Illustrator', true);
      });
    });

    $('btnExportBatchSvg').addEventListener('click', function () {
      var vals = getBatchValues();
      if (!vals.length) { showToast('Aucune valeur à générer.', true); return; }
      var items = [];
      try {
        for (var i = 0; i < vals.length; i++) items.push(PhoenixVectorEngine.generateVectorBarcode(buildCurrentConfig(vals[i])));
      } catch (err) {
        showToast('Erreur lot : ' + err.message, true);
        return;
      }
      var cols = Math.max(1, parseInt($('batchCols').value, 10) || 3);
      var gapX = parseFloat($('batchGapX').value) || 8;
      var gapY = parseFloat($('batchGapY').value) || 8;
      saveTextFile(buildBatchSVG(items, cols, gapX, gapY), 'phoenix-lot-' + currentSym.bcid + '-' + items.length + '.svg', 'image/svg+xml;charset=utf-8');
    });

    // Logo actions
    $('btnInsertPhoenixLogo').addEventListener('click', function () {
      var payload = getLogoPayload();
      if (!state.inIllustrator) {
        showToast('Ouvrez Phoenix Code dans Illustrator pour insérer directement, ou téléchargez SVG/EPS !');
        return;
      }
      callHost('insertPhoenixLogo', payload, function (res) {
        if (res && res.ok) showToast('✦ Logo Phénix vectoriel inséré (' + res.shapes + ' tracés) !');
        else showToast((res && res.error) || 'Erreur insertion logo', true);
      });
    });

    $('btnDownloadLogoSvg').addEventListener('click', function () {
      var mode = state.logoMode === 'fire' ? 'color' : (state.logoMode === 'white' ? 'white' : 'mono');
      var color = state.logoMode === 'custom' ? ($('logoCustomHex').value || '#FF6A00') : '#000000';
      var svg = PhoenixLogo.buildSVG({ mode: mode, color: color, size: 512, includeGuards: $('logoIncludeGuards').checked, idSuffix: 'dl' });
      saveTextFile(svg, 'phoenix-code-logo-' + state.logoMode + '.svg', 'image/svg+xml;charset=utf-8');
    });

    $('btnDownloadLogoEps').addEventListener('click', function () {
      var eps = PhoenixVectorEngine.logoToEPS(getLogoPayload());
      saveTextFile(eps, 'phoenix-code-logo-' + state.logoMode + '.eps', 'application/postscript;charset=utf-8');
    });

    $('btnCopyLogoSvg').addEventListener('click', function () {
      var mode = state.logoMode === 'fire' ? 'color' : (state.logoMode === 'white' ? 'white' : 'mono');
      var color = state.logoMode === 'custom' ? ($('logoCustomHex').value || '#FF6A00') : '#000000';
      var svg = PhoenixLogo.buildSVG({ mode: mode, color: color, size: 512, includeGuards: $('logoIncludeGuards').checked, idSuffix: 'cp' });
      copyToClipboard(svg, '📋 Logo Phénix SVG vectoriel copié !');
    });
  }

  // --- Bootstrap ---
  function init() {
    catalog = PhoenixSymbologies.buildCatalog();
    $('symCountBadge').textContent = catalog.length + ' types';

    initCEP();
    loadPrefs();
    applyLanguage();
    renderPresets();
    renderHistory();
    renderCategories();
    renderFavorites();
    renderQrTemplateStrip();
    bindEvents();

    setSegActive('qrDotStyleGroup', 'square');
    setSegActive('qrEyeStyleGroup', 'square');
    setSegActive('qrLogoGroup', 'none');
    $('qrEcLevel').value = 'M';
    $('qrQuietZone').value = '4';
    $('qrUseEyeColor').checked = false;
    $('qrEyeColorRow').classList.add('hidden');

    populateSelect('');
    selectSymbology('qrcode', true);
    renderLogoStudio();
    syncAdaptiveLayout();

    if (window.location && window.location.search && window.location.search.indexOf('about=1') !== -1) {
      openAboutModal();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
