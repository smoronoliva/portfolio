(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {

    /* ── Clock ──────────────────────────────────────────── */
    function updateClock() {
      var el = document.getElementById('taskbar-clock');
      if (!el) return;
      var now = new Date();
      var h = String(now.getHours()).padStart(2, '0');
      var m = String(now.getMinutes()).padStart(2, '0');
      el.textContent = h + ':' + m;
    }
    updateClock();
    setTimeout(function () {
      updateClock();
      setInterval(updateClock, 60000);
    }, (60 - new Date().getSeconds()) * 1000);

    /* ── Phone mode ─────────────────────────────────────── */
    // Same query as the phone-mode @media block at the end of css/win95.css.
    var phoneQuery = window.matchMedia('(max-width: 819px), (max-height: 499px) and (pointer: coarse)');
    function isPhone() { return phoneQuery.matches; }

    /* ── Welcome dialog ─────────────────────────────────── */
    var dialog = document.getElementById('welcome-dialog');
    if (dialog) {
      if (!sessionStorage.getItem('welcome-seen')) {
        dialog.classList.remove('hidden');
      }
      function closeDialog() {
        dialog.classList.add('hidden');
        sessionStorage.setItem('welcome-seen', '1');
      }
      var okBtn    = document.getElementById('dialog-ok-btn');
      var closeBtn = document.getElementById('dialog-close-btn');
      if (okBtn)    okBtn.addEventListener('click', closeDialog);
      if (closeBtn) closeBtn.addEventListener('click', closeDialog);
      document.addEventListener('keydown', function (e) {
        if (dialog.classList.contains('hidden')) return;
        if (e.key === 'Enter' || e.key === 'Escape') closeDialog();
      });
    }

    /* ── Window Manager ─────────────────────────────────── */
    var container      = document.getElementById('desktop-windows');
    var taskbarWindows = document.getElementById('taskbar-windows');
    if (!container) return;

    var windows  = {};   // id → { el, minimized, onClose? }
    var highestZ = 100;

    var configs = {
      about: {
        title: '👤 About Me',
        icon: '👤', label: 'About Me',
        size: 'l'
      },
      projects: {
        title: '🏗️ Projects',
        icon: '🏗️', label: 'Projects',
        size: 'l'
      },
      experience: {
        title: '💼 Experience',
        icon: '💼', label: 'Experience',
        size: 'l'
      },
      contact: {
        title: '✉️ Contact',
        icon: '✉️', label: 'Contact',
        size: 's'
      },
      'photo-bocas-del-toro': { title: '🖼️ Bocas del Toro', icon: '🖼', label: 'Bocas del Toro', size: 'xl', photo: true, src: 'references/web/photos/bocas-del-toro.jpg', caption: 'They see me floating, they hating...' },
      'photo-morocco':        { title: '🖼️ Morocco',        icon: '🖼', label: 'Morocco',        size: 'xl', photo: true, src: 'references/web/photos/morocco.jpg',           caption: 'Enjoying the view from a Moroccan fortress.' },
      'photo-cusco':          { title: '🖼️ Machu Picchu',   icon: '🖼', label: 'Machu Picchu',   size: 'xl', photo: true, src: 'references/web/photos/machu-picchu.jpg',     caption: 'Couldn\'t leave Peru without visiting this magical place.' },
      'photo-costa-rica':     { title: '🖼️ Costa Rica',     icon: '🖼', label: 'Costa Rica',     size: 'xl', photo: true, src: 'references/web/photos/costa-rica.jpg',      caption: 'Biking through the coastline in Puerto Viejo.' },
      'photo-jungle-trek':    { title: '🖼️ Santa Marta',    icon: '🖼', label: 'Santa Marta',    size: 'xl', photo: true, src: 'references/web/photos/jungle-trek.jpg',     caption: 'Had a fever, but still, the best trek of my life.' },
      'photo-jiu-jitsu':      { title: '🖼️ Jiu Jitsu',      icon: '🖼', label: 'Jiu Jitsu',      size: 'xl', photo: true, src: 'references/web/photos/jiu-jitsu.jpg',       caption: 'Me and my longtime jiujitsu friends after receiving my purple belt.' },
      'photo-sporting-cristal': { title: '🖼️ Sporting Cristal', icon: '🖼', label: 'Sporting Cristal', size: 'xl', photo: true, src: 'references/web/photos/sporting-cristal.jpg', caption: 'First year working at the club and we won the league!' },
      pictures: {
        title: '🖼️ My Pictures',
        icon: '🖼️', label: 'My Pictures',
        size: 'xl',
        pictures: true
      },
      'decor-calculator': {
        title: '🧮 Calculator',
        icon: '🧮', label: 'Calculator',
        width: 224,
        calculator: true
      },
      'decor-paint': {
        title: 'Untitled - Paint',
        icon: '🎨', label: 'Paint',
        size: 'm',
        drawing: true,
        images: [
          { src: 'references/drawings/Angry Goober.png',   name: 'Angry Goober',   caption: 'Sometimes I draw random stuff.' },
          { src: 'references/drawings/Doodle Goku.png',    name: 'Doodle Goku',    caption: 'Sometimes I draw random stuff.' },
          { src: 'references/drawings/MF Doomed.png',      name: 'MF Doomed',      caption: 'Sometimes I draw random stuff.' },
          { src: 'references/drawings/Notorious K.I.D..png', name: 'Notorious K.I.D.', caption: 'Sometimes I draw random stuff.' },
          { src: 'references/drawings/Pixel Doom.png',     name: 'Pixel Doom',     caption: 'Sometimes I draw random stuff.' }
        ]
      },
      'decor-notepad': {
        title: '📝 Milestones.txt \u2014 Notepad',
        icon: '📝', label: 'Notepad',
        size: 'm',
        notepad: true,
        content: '20 Milestones for the Future\nAutobiography Project - English course\nDecember 2010\n\n1. Get married\n2. Visit Barcelona \u2705\n3. Attend the UEFA Champions League final\n4. Watch Peru play at a World Cup ✅\n5. Go to study cuisine at Paris\n6. Graduate as an administrator in the Universidad del Pacifico \u2705\n7. Have my own car \u2705\n8. Move out of the house of my mum to live by myself \u2705\n9. Have a dog\n10. Learn to play the drums\n11. Meet Ronaldinho\n12. Create my own song \u2705\n13. Be an actionist of Football Club Barcelona\n14. Paint my own graffiti\n15. Write my own book\n16. Have my own bar or restaurant\n17. Get a tattoo \u2705\n18. Watch my brother play his first professional football match \u274c (doesn\'t play anymore)\n19. Have kids\n20. Own a Ford Mustang with racing stripes\n\nUpdated March 2026'
      },
      'case-study-user-interviews': {
        title: '🔍 Building the foundation to understand Torre\'s users',
        icon: '🔍', label: 'User Interviews',
        size: 'xl',
        caseStudy: true
      },
      'decor-wmp': {
        title: '▶️ Windows Media Player',
        icon: '▶️', label: 'Media Player',
        size: 'm',
        mediaPlayer: true
      },
      'case-study-onboarding': {
        title: '🚀 New onboarding to increase retention',
        icon: '🚀', label: 'Onboarding',
        size: 'xl',
        caseStudy: true
      },
      'case-study-design-system': {
        title: '🧩 Coding a design system to empower building with AI',
        icon: '🧩', label: 'Design System',
        size: 'xl',
        caseStudy: true
      },
      'case-study-vendor-setup': {
        title: '🧭 Helping vendors reach a first sale through a new guided setup',
        icon: '🧭', label: 'Vendor Setup',
        size: 'xl',
        caseStudy: true
      }
    };

    /* Media Player icons (inline SVG, replaces the Material Icons web font) */
    var WMP_ICONS = {
      skip_previous: 'M6 6h2v12H6zm3.5 6l8.5 6V6z',
      play_arrow:    'M8 5v14l11-7z',
      pause:         'M6 19h4V5H6v14zm8-14v14h4V5h-4z',
      skip_next:     'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z',
      volume_up:     'M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z',
      volume_off:    'M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z'
    };
    function wmpIcon(name) {
      return '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="' + WMP_ICONS[name] + '"/></svg>';
    }

    /* Id of the topmost visible window, or null */
    function topWindowId() {
      var topZ = 0, topId = null;
      Object.keys(windows).forEach(function (id) {
        if (windows[id].minimized) return;
        var z = parseInt(windows[id].el.style.zIndex, 10) || 0;
        if (z > topZ) { topZ = z; topId = id; }
      });
      return topId;
    }

    /* Mark active title bar, dim all others */
    function refreshTitleBars() {
      var topId = topWindowId();
      Object.keys(windows).forEach(function (id) {
        var tb = windows[id].el.querySelector('.spa-title-bar');
        if (tb) tb.classList.toggle('inactive', id !== topId);
      });
    }

    /* Focus a window (bring to front) */
    function focusWindow(id) {
      if (!windows[id]) return;
      highestZ++;
      windows[id].el.style.zIndex = highestZ;
      refreshTitleBars();
      updateTaskbarActive();
    }

    /* Highlight the taskbar button of the topmost visible window */
    function updateTaskbarActive() {
      var topId = topWindowId();
      Object.keys(windows).forEach(function (id) {
        var btn = document.getElementById('tbtn-' + id);
        if (btn) btn.classList.toggle('active', id === topId && !windows[id].minimized);
      });
    }

    /* Open or restore/focus an existing window */
    function openWindow(id) {
      var cfg = configs[id];
      if (!cfg) return;

      if (windows[id]) {
        if (windows[id].minimized) restoreWindow(id);
        else focusWindow(id);
        return;
      }

      // Phone: one window at a time. A case study opened from Projects is a step
      // deeper (back returns to Projects); anything else replaces the current
      // window, so back returns to the home screen.
      if (isPhone() && !restoringFromHistory) {
        var openIds   = Object.keys(windows);
        var deeper    = !!cfg.caseStudy && openIds.length > 0;
        var depth     = (history.state && history.state.depth) || 0;
        if (!deeper && depth > 1) {        // e.g. Start menu while reading a case study:
          pendingOpen = id;                // rewind to the first entry, then open (see popstate)
          history.go(1 - depth);
          return;
        }
        openIds.forEach(closeWindow);
        if (deeper || depth === 0) history.pushState({ win: id, depth: depth + 1 }, '');
        else                       history.replaceState({ win: id, depth: depth }, '');
      }


      // Pull content from <template> or build inline for photos / case studies
      var bodyHTML;
      if (cfg.photo) {
        bodyHTML = '<div class="photo-viewer-full img-wrap"><img loading="lazy" src="' + cfg.src + '" alt="' + cfg.label + '" onload="this.parentNode.classList.add(\'loaded\')" onerror="this.parentNode.classList.add(\'loaded\')"><div class="xp-loader"><div class="xp-loader-bar"></div></div></div>' +
                   '<div class="photo-caption">' + cfg.caption + '</div>';
      } else if (cfg.drawing || cfg.pictures) {
        // Image viewer: Paint (drawings) and My Pictures (photos, phone only),
        // both with Prev/Next. Paint starts on a random drawing.
        var gallery      = cfg.drawing ? cfg.images : photoList();
        var galleryStart = cfg.drawing ? Math.floor(Math.random() * gallery.length) : 0;
        var drawing      = gallery[galleryStart];
        bodyHTML = '<div class="photo-viewer-full img-wrap"><img src="' + drawing.src + '" alt="' + drawing.name + '" onload="this.parentNode.classList.add(\'loaded\')" onerror="this.parentNode.classList.add(\'loaded\')"><div class="xp-loader"><div class="xp-loader-bar"></div></div></div>' +
                   '<div class="photo-caption">' + drawing.caption + '</div>' +
                   (cfg.drawing || isPhone() ?
                     '<div class="case-study-footer gallery-footer">' +
                       '<button class="btn cs-prev-btn">Prev</button>' +
                       '<div class="cs-nav-center"><div class="cs-dots"></div><span class="cs-counter"></span></div>' +
                       '<button class="btn cs-next-btn">Next</button>' +
                     '</div>' : '');
      } else if (cfg.caseStudy) {
        bodyHTML =
          '<div class="cs-slide-panel"></div>' +
          '<div class="case-study-footer">' +
            '<button class="btn cs-prev-btn" disabled>Prev</button>' +
            '<div class="cs-nav-center"><div class="cs-dots"></div><span class="cs-counter">1 / 5</span></div>' +
            '<button class="btn cs-next-btn">Next</button>' +
          '</div>';
      } else if (cfg.notepad) {
        bodyHTML = '<textarea class="notepad-area" spellcheck="false">' + cfg.content + '</textarea>';
      } else if (cfg.calculator) {
        bodyHTML =
          '<div class="calc-buttons">' +
            '<div class="calc-display calc-span5"><input class="calc-screen" type="text" readonly value="0"></div>' +
            '<button class="calc-btn calc-btn-action calc-span3" data-action="backspace">Backspace</button>' +
            '<button class="calc-btn calc-btn-action" data-action="ce">CE</button>' +
            '<button class="calc-btn calc-btn-action" data-action="c">C</button>' +
            '<button class="calc-btn calc-btn-num" data-val="7">7</button>' +
            '<button class="calc-btn calc-btn-num" data-val="8">8</button>' +
            '<button class="calc-btn calc-btn-num" data-val="9">9</button>' +
            '<button class="calc-btn calc-btn-op" data-op="/">&divide;</button>' +
            '<button class="calc-btn calc-btn-fn" data-action="sqrt">sqrt</button>' +
            '<button class="calc-btn calc-btn-num" data-val="4">4</button>' +
            '<button class="calc-btn calc-btn-num" data-val="5">5</button>' +
            '<button class="calc-btn calc-btn-num" data-val="6">6</button>' +
            '<button class="calc-btn calc-btn-op" data-op="*">&times;</button>' +
            '<button class="calc-btn calc-btn-fn" data-action="percent">%</button>' +
            '<button class="calc-btn calc-btn-num" data-val="1">1</button>' +
            '<button class="calc-btn calc-btn-num" data-val="2">2</button>' +
            '<button class="calc-btn calc-btn-num" data-val="3">3</button>' +
            '<button class="calc-btn calc-btn-op" data-op="-">&minus;</button>' +
            '<button class="calc-btn calc-btn-fn" data-action="reciprocal">1/x</button>' +
            '<button class="calc-btn calc-btn-num" data-val="0">0</button>' +
            '<button class="calc-btn calc-btn-fn" data-action="negate">+/-</button>' +
            '<button class="calc-btn calc-btn-num" data-val=".">.</button>' +
            '<button class="calc-btn calc-btn-op" data-op="+">+</button>' +
            '<button class="calc-btn calc-btn-eq" data-action="eq">=</button>' +
          '</div>';
      } else if (cfg.mediaPlayer) {
        bodyHTML =
          '<div class="wmp-body">' +
            '<div class="wmp-left">' +
              '<div class="wmp-canvas-wrap"><canvas class="wmp-canvas"></canvas></div>' +
              '<div class="wmp-now-playing">' +
                '<div class="wmp-now-title">Ready</div>' +
                '<div class="wmp-now-artist"></div>' +
              '</div>' +
            '</div>' +
            '<div class="wmp-playlist-panel">' +
              '<div class="wmp-playlist"></div>' +
            '</div>' +
          '</div>' +
          '<div class="wmp-controls">' +
            '<div class="wmp-btns">' +
              '<button class="wmp-btn wmp-btn-prev" title="Previous"><span class="material-icons">' + wmpIcon('skip_previous') + '</span></button>' +
              '<button class="wmp-btn wmp-btn-play" title="Play / Pause"><span class="material-icons wmp-play-icon">' + wmpIcon('play_arrow') + '</span></button>' +
              '<button class="wmp-btn wmp-btn-next" title="Next"><span class="material-icons">' + wmpIcon('skip_next') + '</span></button>' +
              '<button class="wmp-btn wmp-btn-vol" title="Unmute"><span class="material-icons">' + wmpIcon('volume_off') + '</span><span class="wmp-vol-label">Sound Off</span></button>' +
            '</div>' +
            '<div class="wmp-right">' +
              '<select class="wmp-viz-select">' +
                '<option value="bars">Equalizer bars</option>' +
                '<option value="blobs">Bouncing blobs</option>' +
                '<option value="wave">Waveform line</option>' +
              '</select>' +
            '</div>' +
          '</div>';
      } else {
        var tpl = document.getElementById('tpl-' + id);
        bodyHTML = tpl ? tpl.innerHTML : '<p>Content not found.</p>';
      }

      // Build window DOM
      var win = document.createElement('div');
      win.className = cfg.photo || cfg.drawing || cfg.pictures ? 'win95-window spa-window photo-window' :
                      cfg.caseStudy            ? 'win95-window spa-window case-study-spa-window' :
                      cfg.notepad              ? 'win95-window spa-window notepad-window' :
                      cfg.calculator           ? 'win95-window spa-window calculator-window' :
                      cfg.mediaPlayer          ? 'win95-window spa-window media-player-window' :
                                                 'win95-window spa-window';
      win.id        = 'win-' + id;
      if (cfg.size) win.classList.add('win-' + cfg.size);   // window sizes: see --win-* in css/win95.css
      if (cfg.width) win.style.width = cfg.width + 'px';  // only the Calculator

      var winTitle = cfg.drawing ? '🎨 ' + drawing.name + ' - Paint' : cfg.pictures ? '🖼️ ' + drawing.name : cfg.title;
      var titleBarHTML =
        '<div class="title-bar spa-title-bar">' +
          '<span class="title-bar-text">' + winTitle + '</span>' +
          '<div class="title-bar-controls">' +
            '<button class="title-bar-btn spa-btn-minimize" title="Minimize"><img src="references/window-icons/Minimize.png" alt="Minimize"></button>' +
            '<button class="title-bar-btn spa-btn-maximize" title="Maximize"><img src="references/window-icons/Maximize.png" alt="Maximize"></button>' + // decorative: no action, windows have fixed sizes
            '<button class="title-bar-btn spa-btn-close"    title="Close"><img src="references/window-icons/Close.png" alt="Close"></button>' +
          '</div>' +
        '</div>';

      var menuBarHTML =
        '<div class="menu-bar">' +
          '<span class="menu-bar-item">Edit</span>' +
          '<span class="menu-bar-item">View</span>' +
          '<span class="menu-bar-item">Help</span>' +
        '</div>';

      if (cfg.photo || cfg.drawing || cfg.pictures) {
        win.innerHTML = titleBarHTML + menuBarHTML + '<div class="window-body">' + bodyHTML + '</div>';
      } else if (cfg.calculator) {
        win.innerHTML = titleBarHTML + menuBarHTML + '<div class="window-body">' + bodyHTML + '</div>';
      } else if (cfg.notepad || cfg.mediaPlayer) {
        win.innerHTML = titleBarHTML + menuBarHTML + '<div class="window-body">' + bodyHTML + '</div>';
      } else {
        win.innerHTML = titleBarHTML + menuBarHTML +
          '<div class="window-body">' + bodyHTML + '</div>' +
          '<div class="status-bar"><span class="status-bar-field">Last updated 17/12/2026</span></div>';
      }

      // Cascade only relative to windows currently on screen, so a window
      // opened on an empty desktop is always exactly centred.
      var visibleCount = Object.keys(windows).filter(function (k) { return !windows[k].minimized; }).length;

      container.appendChild(win);
      windows[id] = { el: win, minimized: false };
      centerWindow(win, (visibleCount % 8) * 24);


      addTaskbarBtn(id, cfg);
      setupWindowEvents(id);
      initWindowContent(id, win);
      if (cfg.caseStudy) addSwipe(win, '.cs-slide-panel');
      if (win.querySelector('.gallery-footer')) initGallery(id, win, gallery, galleryStart, cfg);
      focusWindow(id);

      win.querySelectorAll('.img-wrap img').forEach(function (img) {
        if (img.complete && img.naturalWidth > 0) img.parentNode.classList.add('loaded');
      });
    }

    /* Centre a window in the desktop area (above the taskbar) using its real
       rendered size, plus an optional cascade offset. Stays fully on screen. */
    function centerWindow(win, offset) {
      var deskW = container.clientWidth;
      var deskH = container.clientHeight;
      var left  = Math.round((deskW - win.offsetWidth)  / 2) + offset;
      var top   = Math.round((deskH - win.offsetHeight) / 2) + offset;
      win.style.left = Math.max(0, Math.min(left, deskW - win.offsetWidth))  + 'px';
      win.style.top  = Math.max(0, Math.min(top,  deskH - win.offsetHeight)) + 'px';
    }

    /* Lightbox: click a case-study image to see it big. Desktop: an XP window
       over the page. Phone: full screen, with a history entry so back closes it. */
    var lightbox      = document.getElementById('lightbox');
    var lightboxImg   = document.getElementById('lightbox-img');
    var lightboxTitle = document.getElementById('lightbox-title');
    function lightboxOpen() { return !lightbox.classList.contains('hidden'); }

    function openLightbox(img) {
      var panel = img.closest('.cs-slide-panel');
      var title = panel && panel.querySelector('.slide-title');
      // A 2x file (data-full) if the image has one. Never show it bigger than its
      // pixels allow on this screen, so images without a 2x file stay sharp.
      lightboxImg.style.removeProperty('--lb-cap');
      lightboxImg.onload = function () {
        var cap = lightboxImg.naturalWidth / (window.devicePixelRatio || 1);
        lightboxImg.style.setProperty('--lb-cap', Math.round(cap) + 'px');
      };
      lightboxImg.src = img.getAttribute('data-full') || img.getAttribute('src');
      lightboxImg.alt = img.alt || '';
      lightboxTitle.textContent = title ? title.textContent : 'Image';
      lightbox.classList.remove('hidden');
      if (isPhone() && history.state) {
        history.pushState({ win: history.state.win, depth: history.state.depth, lightbox: true }, '');
      }
    }
    function hideLightbox() { lightbox.classList.add('hidden'); lightboxImg.removeAttribute('src'); }
    function closeLightbox() {
      if (history.state && history.state.lightbox) history.back();   // popstate hides it
      else hideLightbox();
    }

    document.addEventListener('click', function (e) {
      var img = e.target.closest && e.target.closest('.cs-slide-panel img');
      if (img) openLightbox(img);
    });
    document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();   // click outside the window
    });

    /* Phone back gesture. Each history entry's state is { win, depth }: the window
       on screen for that entry (no state = home screen), so back/forward just
       show that entry's window. */
    var pendingOpen = null;            // window to open once a history rewind lands
    var restoringFromHistory = false;  // openWindow called by popstate: don't add history
    window.addEventListener('popstate', function (e) {
      if (lightboxOpen()) hideLightbox();
      var target = e.state && e.state.win;
      if (pendingOpen) {
        // Rewound for a new window: this entry now shows it instead
        target = pendingOpen;
        pendingOpen = null;
        history.replaceState({ win: target, depth: (e.state && e.state.depth) || 1 }, '');
      }
      Object.keys(windows).forEach(function (k) { if (k !== target) closeWindow(k); });
      if (target && !windows[target]) {
        restoringFromHistory = true;
        openWindow(target);
        restoringFromHistory = false;
      }
    });

    /* Switching mode while windows are open (a tablet rotating across 820px):
       keep only the front window. On desktop, centre it. On phones, give it a
       history entry so back and X work. */
    phoneQuery.addEventListener('change', function () {
      var top = topWindowId();
      Object.keys(windows).forEach(function (k) { if (k !== top) closeWindow(k); });
      if (!top) return;
      if (!isPhone()) { centerWindow(windows[top].el, 0); return; }
      // Reuse a leftover phone entry (so back still lands on home), else add one
      if (history.state) history.replaceState({ win: top, depth: 1 }, '');
      else               history.pushState({ win: top, depth: 1 }, '');
    });

    /* Close from the window's X: on phone go back through history, so the X and
       the back gesture always do the same thing */
    function requestClose(id) {
      if (isPhone() && history.state && history.state.win === id) {
        history.back();   // popstate closes it (and reopens Projects after a case study)
        return;
      }
      closeWindow(id);
    }

    /* Swipe left/right (case-study slides, Paint, My Pictures) → next/previous */
    function addSwipe(win, selector) {
      var panel = win.querySelector(selector);
      var startX = 0, startY = 0;
      panel.addEventListener('touchstart', function (e) {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      }, { passive: true });
      panel.addEventListener('touchend', function (e) {
        var dx = e.changedTouches[0].clientX - startX;
        var dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        var btn = win.querySelector(dx < 0 ? '.cs-next-btn' : '.cs-prev-btn');
        if (btn && !btn.disabled) btn.click();
      });
    }

    /* Case-study slideshow: dots, Prev/Next and arrow keys.
       Arrow keys only move the topmost window, and the key listener is removed when the window closes. */
    function initSlideshow(id, win, slides) {
      var slidePanel = win.querySelector('.cs-slide-panel');
      var dotsEl     = win.querySelector('.cs-dots');
      var counterEl  = win.querySelector('.cs-counter');
      var prevBtn    = win.querySelector('.cs-prev-btn');
      var nextBtn    = win.querySelector('.cs-next-btn');
      var current    = 0;

      function renderSlide(i) {
        current = i;
        slidePanel.innerHTML = slides[i];
        slidePanel.scrollTop = 0;
        wrapImagesWithLoader(slidePanel);
        counterEl.textContent = (i + 1) + ' / ' + slides.length;
        prevBtn.disabled = (i === 0);
        nextBtn.disabled = (i === slides.length - 1);
        dotsEl.querySelectorAll('.cs-dot').forEach(function (dot, idx) {
          dot.classList.toggle('active', idx === i);
        });
      }

      slides.forEach(function (_, i) {
        var dot = document.createElement('button');
        dot.className = 'cs-dot';
        dot.title = 'Slide ' + (i + 1);
        dot.addEventListener('click', function () { renderSlide(i); });
        dotsEl.appendChild(dot);
      });

      prevBtn.addEventListener('click', function () { if (current > 0) renderSlide(current - 1); });
      nextBtn.addEventListener('click', function () { if (current < slides.length - 1) renderSlide(current + 1); });

      function onKey(e) {
        if (topWindowId() !== id || lightboxOpen()) return;
        if (e.key === 'ArrowLeft'  && current > 0)                 renderSlide(current - 1);
        if (e.key === 'ArrowRight' && current < slides.length - 1) renderSlide(current + 1);
      }
      document.addEventListener('keydown', onKey);
      windows[id].onClose = function () { document.removeEventListener('keydown', onKey); };

      renderSlide(0);
    }

    /* Photos as gallery items, A–Z (My Pictures) */
    function photoList() {
      return Object.keys(configs)
        .filter(function (k) { return configs[k].photo; })
        .sort(function (a, b) { return configs[a].label.localeCompare(configs[b].label); })
        .map(function (k) { return { src: configs[k].src, name: configs[k].label, caption: configs[k].caption }; });
    }

    /* Prev/Next, dots and swipe for Paint and My Pictures (phone) */
    function initGallery(id, win, items, start, cfg) {
      var img       = win.querySelector('.photo-viewer-full img');
      var caption   = win.querySelector('.photo-caption');
      var title     = win.querySelector('.title-bar-text');
      var dotsEl    = win.querySelector('.cs-dots');
      var counterEl = win.querySelector('.cs-counter');
      var prevBtn   = win.querySelector('.cs-prev-btn');
      var nextBtn   = win.querySelector('.cs-next-btn');
      var current   = start;

      function show(i) {
        current = i;
        var item = items[i];
        if (img.getAttribute('src') !== item.src) {
          img.parentNode.classList.remove('loaded');   // loader bar until it arrives
          img.src = item.src;
        }
        img.alt = item.name;
        caption.textContent = item.caption;
        title.textContent = cfg.drawing ? '🎨 ' + item.name + ' - Paint' : '🖼️ ' + item.name;
        counterEl.textContent = (i + 1) + ' / ' + items.length;
        prevBtn.disabled = (i === 0);
        nextBtn.disabled = (i === items.length - 1);
        dotsEl.querySelectorAll('.cs-dot').forEach(function (dot, idx) { dot.classList.toggle('active', idx === i); });
      }

      items.forEach(function (_, i) {
        var dot = document.createElement('button');
        dot.className = 'cs-dot';
        dot.title = items[i].name;
        dot.addEventListener('click', function () { show(i); });
        dotsEl.appendChild(dot);
      });
      prevBtn.addEventListener('click', function () { if (current > 0) show(current - 1); });
      nextBtn.addEventListener('click', function () { if (current < items.length - 1) show(current + 1); });
      addSwipe(win, '.photo-viewer-full');

      // Arrow keys, like the case studies: only the front window, removed on close
      function onKey(e) {
        if (topWindowId() !== id || lightboxOpen()) return;
        if (e.key === 'ArrowLeft'  && current > 0)                show(current - 1);
        if (e.key === 'ArrowRight' && current < items.length - 1) show(current + 1);
      }
      document.addEventListener('keydown', onKey);
      windows[id].onClose = function () { document.removeEventListener('keydown', onKey); };

      show(start);
    }

    function closeWindow(id) {
      if (!windows[id]) return;
      if (windows[id].onClose) windows[id].onClose();   // e.g. Media Player stops its audio
      windows[id].el.remove();
      delete windows[id];
      removeTaskbarBtn(id);
      updateTaskbarActive();
      refreshTitleBars();
    }

    function minimizeWindow(id) {
      if (!windows[id]) return;
      windows[id].el.style.display = 'none';
      windows[id].minimized = true;
      updateTaskbarActive();
      refreshTitleBars();
    }

    function restoreWindow(id) {
      if (!windows[id]) return;
      windows[id].el.style.display = '';
      windows[id].minimized = false;
      focusWindow(id);
    }

    function setupWindowEvents(id) {
      var win = windows[id].el;

      // Clicking anywhere in the window brings it to front
      win.addEventListener('mousedown', function () {
        focusWindow(id);
      });

      // Control buttons
      win.querySelector('.spa-btn-close').addEventListener('click', function (e) {
        e.stopPropagation();
        requestClose(id);
      });
      win.querySelector('.spa-btn-minimize').addEventListener('click', function (e) {
        e.stopPropagation();
        minimizeWindow(id);
      });

      // Title bar drag
      var titleBar = win.querySelector('.spa-title-bar');
      titleBar.addEventListener('mousedown', function (e) {
        if (e.target.tagName === 'BUTTON') return;
        e.preventDefault();

        var startX    = e.clientX;
        var startY    = e.clientY;
        var startLeft = parseInt(win.style.left, 10) || 0;
        var startTop  = parseInt(win.style.top,  10) || 0;

        function onMove(e) {
          var newLeft = startLeft + (e.clientX - startX);
          var newTop  = startTop  + (e.clientY - startY);
          newLeft = Math.max(0, Math.min(newLeft, window.innerWidth  - win.offsetWidth));
          newTop  = Math.max(0, Math.min(newTop,  window.innerHeight - win.offsetHeight - 30));
          win.style.left = newLeft + 'px';
          win.style.top  = newTop  + 'px';
        }
        function onUp() {
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup',   onUp);
        }
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup',   onUp);
      });
    }

    /* Taskbar button management */
    function addTaskbarBtn(id, cfg) {
      var btn = document.createElement('button');
      btn.className   = 'taskbar-window-btn';
      btn.id          = 'tbtn-' + id;
      btn.textContent = cfg.icon + ' ' + cfg.label;
      btn.addEventListener('click', function () {
        if (!windows[id]) return;
        if (windows[id].minimized) {
          restoreWindow(id);
        } else {
          var myZ = parseInt(windows[id].el.style.zIndex, 10) || 0;
          if (myZ === highestZ) minimizeWindow(id);
          else focusWindow(id);
        }
      });
      taskbarWindows.appendChild(btn);
    }

    function removeTaskbarBtn(id) {
      var btn = document.getElementById('tbtn-' + id);
      if (btn) btn.remove();
    }

    function wrapImagesWithLoader(container) {
      container.querySelectorAll('img').forEach(function (img) {
        if (img.closest('.title-bar')) return;
        if (img.parentNode.classList.contains('img-wrap')) return;
        var wrap = document.createElement('div');
        wrap.className = 'img-wrap';
        if (img.style.height === '100%') wrap.style.height = '100%';
        img.parentNode.insertBefore(wrap, img);
        wrap.appendChild(img);
        var loader = document.createElement('div');
        loader.className = 'xp-loader';
        loader.innerHTML = '<div class="xp-loader-bar"></div>';
        wrap.appendChild(loader);
        if (img.complete && img.naturalWidth > 0) {
          wrap.classList.add('loaded');
        } else {
          img.addEventListener('load',  function () { wrap.classList.add('loaded'); });
          img.addEventListener('error', function () { wrap.classList.add('loaded'); });
        }
      });
    }

    /* ── Window content init ────────────────────────────── */
    function initWindowContent(id, win) {
      if (id === 'projects') {
        // Each "View Project" opens its case study: data-case-study="x" → window "case-study-x"
        win.querySelectorAll('[data-case-study]').forEach(function (btn) {
          btn.addEventListener('click', function (e) {
            e.preventDefault();
            openWindow('case-study-' + btn.getAttribute('data-case-study'));
          });
        });
      }

      var slideDeck = {
        'case-study-onboarding':      onboardingSlides,
        'case-study-user-interviews': csSlides,
        'case-study-vendor-setup':    vendorSetupSlides,
        'case-study-design-system':   designSystemSlides
      }[id];
      if (slideDeck) initSlideshow(id, win, slideDeck);

      if (id === 'decor-wmp') {
        var canvas      = win.querySelector('.wmp-canvas');
        var playBtn     = win.querySelector('.wmp-btn-play');
        var prevBtn     = win.querySelector('.wmp-btn-prev');
        var nextBtn     = win.querySelector('.wmp-btn-next');
        var volBtn      = win.querySelector('.wmp-btn-vol');
        var nowTitle    = win.querySelector('.wmp-now-title');
        var nowArtist   = win.querySelector('.wmp-now-artist');
        var vizSel      = win.querySelector('.wmp-viz-select');
        var ctx         = canvas.getContext('2d');
        var playing     = false;
        var raf         = null;
        var vizMode     = 'bars';
        var t           = 0;
        var playIcon;

        var volMuted = true;
        var playlistEl = win.querySelector('.wmp-playlist');
        var audio = new Audio();
        audio.preload = 'none';
        audio.muted = true;
        var currentTrack = 0;

        var playlist = [
          'Chiddy Bang - Opposite of Adults.mp3.mp3',
          'Fall Out Boy - Sugar, Were Goin Down [Album Version].mp3',
          'Flashing Lights - Kanye West.mp3',
          'Forever - Drake, Lil Wayne, Kanye West, Eminem.mp3',
          'LMFAO - Yes.mp3.mp3',
          "Lil' Wayne - A Milli.mp3",
          'Mac Miller - Kool Aid and Frozen Pizza.mp3',
          'Not Now - blink-182.mp3',
          'Numb : Encore (Official Audio) - Linkin Park & JAY-Z.mp3',
          'Panic At The Disco - I Write Sins Not Tragedies (Remastered).mp3',
          'R. Kelly Ft. Wisin Yandel - Burn It Up (HQ Audio).mp3',
          'Snoop Dogg Ft. Pharrell - Drop It Like Its Hot (Radio Edit).mp3',
          'Verme - Baby Ranks ft. Notch.mp3',
          'Zion - Zundada [The Perfect Melody].mp3'
        ];

        function trackName(f) {
          return f.replace(/\.mp3$/i, '').replace(/\.mp3$/i, '');
        }

        function loadTrack(i) {
          currentTrack = i;
          var name = trackName(playlist[i]);
          nowTitle.textContent  = name;
          nowArtist.textContent = '';
          var items = playlistEl.querySelectorAll('.wmp-playlist-item');
          items.forEach(function (el, idx) { el.classList.toggle('active', idx === i); });
          if (items[i]) items[i].scrollIntoView({ block: 'nearest' });
        }

        function startPlay() {
          if (!playIcon) playIcon = win.querySelector('.wmp-play-icon');
          audio.src = 'musica-porta/' + encodeURIComponent(playlist[currentTrack]);
          if (volMuted) {
            volMuted = false;
            audio.muted = false;
            volBtn.querySelector('.material-icons').innerHTML = wmpIcon('volume_up');
            volBtn.querySelector('.wmp-vol-label').textContent  = 'Sound On';
            volBtn.title = 'Mute';
          }
          var p = audio.play();
          if (p && p.catch) p.catch(function () { pausePlay(); });
          playing = true;
          playIcon.innerHTML = wmpIcon('pause');
          playBtn.title = 'Pause';
          if (raf) { cancelAnimationFrame(raf); raf = null; }
          syncCanvas(); tick();
        }

        function pausePlay() {
          if (!playIcon) playIcon = win.querySelector('.wmp-play-icon');
          audio.pause();
          playing = false;
          playIcon.innerHTML = wmpIcon('play_arrow');
          playBtn.title = 'Play';
          if (raf) { cancelAnimationFrame(raf); raf = null; }
        }

        audio.addEventListener('ended', function () {
          if (currentTrack < playlist.length - 1) {
            loadTrack(currentTrack + 1);
            startPlay();
          } else {
            pausePlay();
          }
        });

        // --- Bar state ---
        var BAR_N   = 40;
        var heights = new Float32Array(BAR_N);
        var targets = new Float32Array(BAR_N);

        // --- Blob state ---
        function makeBlobs(w, h) {
          return Array.from({ length: 7 }, function (_, i) {
            return {
              x: Math.random() * w, y: Math.random() * h,
              vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3,
              r: 25 + Math.random() * 35,
              hue: (i / 7) * 360,
              phase: Math.random() * Math.PI * 2
            };
          });
        }
        var blobs = [];

        function syncCanvas() {
          var wrap = win.querySelector('.wmp-canvas-wrap');
          canvas.width  = wrap.offsetWidth  || 480;
          canvas.height = wrap.offsetHeight || 240;
          blobs = makeBlobs(canvas.width, canvas.height);
        }
        syncCanvas();

        function clearCanvas() {
          ctx.fillStyle = '#000';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        clearCanvas();

        function drawBars() {
          var w = canvas.width, h = canvas.height;
          ctx.fillStyle = '#000';
          ctx.fillRect(0, 0, w, h);
          var barW = w / BAR_N;
          for (var i = 0; i < BAR_N; i++) {
            if (Math.random() < 0.041) targets[i] = (0.15 + Math.random() * 0.85) * h;
            heights[i] += (targets[i] - heights[i]) * 0.092;
            targets[i] *= 0.96;
            var bh = Math.max(2, heights[i]);
            var grad = ctx.createLinearGradient(0, h, 0, h - bh);
            grad.addColorStop(0,   '#00dd44');
            grad.addColorStop(0.6, '#00aaff');
            grad.addColorStop(1,   '#cc44ff');
            ctx.fillStyle = grad;
            ctx.fillRect(i * barW + 1, h - bh, barW - 2, bh);
          }
        }

        function drawBlobs() {
          var w = canvas.width, h = canvas.height;
          ctx.fillStyle = 'rgba(0,0,0,0.18)';
          ctx.fillRect(0, 0, w, h);
          blobs.forEach(function (b) {
            b.x += b.vx; b.y += b.vy;
            if (b.x < 0 || b.x > w) b.vx *= -1;
            if (b.y < 0 || b.y > h) b.vy *= -1;
            var r = b.r * (0.8 + 0.2 * Math.sin(t * 0.04 + b.phase));
            var grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
            grad.addColorStop(0,   'hsla(' + b.hue + ',100%,70%,0.9)');
            grad.addColorStop(0.5, 'hsla(' + b.hue + ',100%,50%,0.4)');
            grad.addColorStop(1,   'hsla(' + b.hue + ',100%,30%,0)');
            ctx.beginPath();
            ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();
            b.hue = (b.hue + 0.3) % 360;
          });
        }

        function drawWave() {
          var w = canvas.width, h = canvas.height;
          ctx.fillStyle = '#000';
          ctx.fillRect(0, 0, w, h);
          // filled area under the wave
          ctx.beginPath();
          ctx.moveTo(0, h);
          for (var x = 0; x <= w; x++) {
            var y = h / 2
              + Math.sin(x * 0.025 + t * 0.026)  * h * 0.22
              + Math.sin(x * 0.06  - t * 0.016)  * h * 0.08
              + Math.sin(x * 0.012 + t * 0.010)  * h * 0.12;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(w, h);
          ctx.closePath();
          var fillGrad = ctx.createLinearGradient(0, h / 2 - h * 0.3, 0, h);
          fillGrad.addColorStop(0, 'rgba(0,180,255,0.3)');
          fillGrad.addColorStop(1, 'rgba(0,60,160,0.04)');
          ctx.fillStyle = fillGrad;
          ctx.fill();
          // glowing line on top
          ctx.beginPath();
          ctx.strokeStyle = '#00eeff';
          ctx.lineWidth = 2;
          ctx.shadowColor = '#00eeff';
          ctx.shadowBlur = 10;
          for (var x = 0; x <= w; x++) {
            var y = h / 2
              + Math.sin(x * 0.025 + t * 0.026)  * h * 0.22
              + Math.sin(x * 0.06  - t * 0.016)  * h * 0.08
              + Math.sin(x * 0.012 + t * 0.010)  * h * 0.12;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        function tick() {
          if (!playing) return;
          t++;
          if      (vizMode === 'bars')  drawBars();
          else if (vizMode === 'blobs') drawBlobs();
          else if (vizMode === 'wave')  drawWave();
          raf = requestAnimationFrame(tick);
        }

        playBtn.addEventListener('click', function () {
          if (playing) pausePlay(); else startPlay();
        });

        prevBtn.addEventListener('click', function () {
          loadTrack(currentTrack > 0 ? currentTrack - 1 : playlist.length - 1);
          if (playing) startPlay();
        });

        nextBtn.addEventListener('click', function () {
          loadTrack(currentTrack < playlist.length - 1 ? currentTrack + 1 : 0);
          if (playing) startPlay();
        });

        volBtn.addEventListener('click', function () {
          volMuted = !volMuted;
          audio.muted = volMuted;
          volBtn.querySelector('.material-icons').innerHTML = wmpIcon(volMuted ? 'volume_off' : 'volume_up');
          volBtn.querySelector('.wmp-vol-label').textContent  = volMuted ? 'Sound Off' : 'Sound On';
          volBtn.title = volMuted ? 'Unmute' : 'Mute';
        });

        vizSel.addEventListener('change', function () {
          vizMode = vizSel.value;
          if (vizMode === 'blobs') blobs = makeBlobs(canvas.width, canvas.height);
          if (!playing) clearCanvas();
        });

        // Build playlist UI
        playlist.forEach(function (f, i) {
          var item = document.createElement('div');
          item.className = 'wmp-playlist-item';
          item.textContent = (i + 1) + '.  ' + trackName(f);
          item.addEventListener('click', function () {
            loadTrack(i);
            startPlay();
          });
          playlistEl.appendChild(item);
        });

        // Stop audio and animation however the window closes (X, Escape,
        // back gesture, or another window replacing it on phones)
        windows[id].onClose = function () {
          audio.pause();
          audio.src = '';
          if (raf) { cancelAnimationFrame(raf); raf = null; }
          playing = false;
        };

        // Load first track but don't auto-play
        loadTrack(0);
      }

      if (id === 'decor-calculator') {
        var screen          = win.querySelector('.calc-screen');
        var currentVal      = '0';
        var prevVal         = null;
        var operator        = null;
        var waitingForNext  = false;

        function updateDisplay(v) { screen.value = v; }

        function calculate(a, b, op) {
          var result;
          if (op === '+') result = a + b;
          if (op === '-') result = a - b;
          if (op === '*') result = a * b;
          if (op === '/') result = b !== 0 ? a / b : 'Error';
          if (typeof result === 'number') {
            result = parseFloat(result.toPrecision(12));
          }
          return String(result);
        }

        win.querySelectorAll('.calc-btn').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var val    = btn.dataset.val;
            var op     = btn.dataset.op;
            var action = btn.dataset.action;

            if (val !== undefined) {
              if (val === '.' && currentVal.includes('.') && !waitingForNext) return;
              if (waitingForNext) {
                currentVal = val === '.' ? '0.' : val;
                waitingForNext = false;
              } else {
                currentVal = currentVal === '0' && val !== '.' ? val : currentVal + val;
              }
              updateDisplay(currentVal);

            } else if (op) {
              if (operator && !waitingForNext) {
                currentVal = calculate(parseFloat(prevVal), parseFloat(currentVal), operator);
                if (currentVal === 'Error') { operator = null; prevVal = null; waitingForNext = false; updateDisplay('Error'); return; }
                updateDisplay(currentVal);
              }
              prevVal = currentVal;
              operator = op;
              waitingForNext = true;

            } else if (action === 'eq') {
              if (operator && !waitingForNext) {
                currentVal = calculate(parseFloat(prevVal), parseFloat(currentVal), operator);
                operator = null;
                prevVal  = null;
                waitingForNext = false;
                updateDisplay(currentVal);
              }

            } else if (action === 'sqrt') {
              var n = parseFloat(currentVal);
              currentVal = n < 0 ? 'Error' : String(parseFloat(Math.sqrt(n).toPrecision(12)));
              waitingForNext = false;
              updateDisplay(currentVal);

            } else if (action === 'percent') {
              var pct = prevVal !== null ? parseFloat(prevVal) * parseFloat(currentVal) / 100 : parseFloat(currentVal) / 100;
              currentVal = String(parseFloat(pct.toPrecision(12)));
              waitingForNext = false;
              updateDisplay(currentVal);

            } else if (action === 'reciprocal') {
              var rv = parseFloat(currentVal);
              currentVal = rv === 0 ? 'Error' : String(parseFloat((1 / rv).toPrecision(12)));
              waitingForNext = false;
              updateDisplay(currentVal);

            } else if (action === 'negate') {
              if (currentVal !== '0' && currentVal !== 'Error') {
                currentVal = currentVal.charAt(0) === '-' ? currentVal.slice(1) : '-' + currentVal;
                updateDisplay(currentVal);
              }

            } else if (action === 'c') {
              currentVal = '0'; prevVal = null; operator = null; waitingForNext = false;
              updateDisplay(currentVal);

            } else if (action === 'ce') {
              currentVal = '0';
              updateDisplay(currentVal);

            } else if (action === 'backspace') {
              if (!waitingForNext && currentVal !== 'Error') {
                currentVal = currentVal.length > 1 ? currentVal.slice(0, -1) : '0';
                updateDisplay(currentVal);
              }
            }
          });
        });
      }
    }

    /* ── Desktop icons ──────────────────────────────────── */
    // Layout is pure CSS (see .icon-group). Icons can't be dragged.
    var icons = document.querySelectorAll('.desktop-icon');

    // Balanced wrapping: when a group doesn't fit the screen height, split it
    // into columns of equal length (8 icons → 4 + 4) instead of 7 + 1.
    var iconArea   = document.querySelector('.desktop-icons');
    var iconGroups = document.querySelectorAll('.icon-group');
    function balanceIconGroups() {
      var rowH    = parseFloat(getComputedStyle(iconArea).getPropertyValue('--icon-row')) || 100;
      var areaH   = iconArea.clientHeight - parseFloat(getComputedStyle(iconArea).paddingTop) - parseFloat(getComputedStyle(iconArea).paddingBottom);
      var maxRows = Math.max(1, Math.floor(areaH / rowH));
      iconGroups.forEach(function (group) {
        var n    = group.children.length;
        var cols = Math.ceil(n / maxRows);
        group.style.gridTemplateRows = 'repeat(' + Math.ceil(n / cols) + ', ' + rowH + 'px)';
      });
    }
    balanceIconGroups();
    window.addEventListener('resize', balanceIconGroups);

    // Positions from the old drag-and-drop feature are no longer used
    try { localStorage.removeItem('desktop-icon-positions'); } catch (e) {}

    function openFromIcon(id) {
      if (id === 'decor-recycle') {
        showMessageBox('Recycle Bin', 'I think you got it wrong.', 'There is no trash in this portfolio.');
      } else if (id === 'decor-aoe') {
        showMessageBox('Age of Empires II', 'Have you finished your homework?', 'You can conquer the world after dinner.', 'references/web/icons/age-of-empires.png');
      } else if (id === 'decor-msn') {
        showMessageBox('MSN Messenger', 'Finish your homework first.', 'Your friends will still be online later.', 'references/web/icons/msn.png');
      } else if (id) {
        openWindow(id);
      }
    }

    icons.forEach(function (icon) {
      var id = icon.getAttribute('data-window');

      // Double-click → open window
      icon.addEventListener('dblclick', function () { openFromIcon(id); });

      // Single click → select
      icon.addEventListener('click', function () {
        icons.forEach(function (ic) { ic.classList.remove('selected'); });
        icon.classList.add('selected');
      });

      // Keyboard: Enter / Space opens
      icon.setAttribute('tabindex', '0');
      icon.setAttribute('role', 'button');
      icon.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openFromIcon(id);
        }
      });
    });

    // Click outside all icons → deselect
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.desktop-icon')) {
        icons.forEach(function (ic) { ic.classList.remove('selected'); });
      }
    });

    /* ── Start Menu ──────────────────────────────────────── */
    var startBtn  = document.querySelector('.taskbar-start-btn');
    var startMenu = document.getElementById('start-menu');

    function setStartMenu(open) {
      startMenu.hidden = !open;
      startBtn.classList.toggle('active', open);
      startBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    startBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setStartMenu(startMenu.hidden);
    });

    // Any click outside the menu closes it
    document.addEventListener('click', function (e) {
      if (!startMenu.hidden && !e.target.closest('#start-menu')) setStartMenu(false);
    });

    startMenu.querySelectorAll('.start-menu-item').forEach(function (item) {
      item.addEventListener('click', function () {
        setStartMenu(false);
        openFromIcon(item.getAttribute('data-window'));
      });
    });

    /* ── Message Box ─────────────────────────────────────── */
    var msgBox      = document.getElementById('msg-box');
    var msgBoxTitle = document.getElementById('msg-box-title');
    var msgBoxText  = document.getElementById('msg-box-text');

    var msgBoxIcon    = document.getElementById('msg-box-icon');
    var msgBoxHeading = document.getElementById('msg-box-heading');

    /* Message box: a bold line, a normal line, and an icon (🗑️ unless iconSrc is given) */
    function showMessageBox(title, heading, message, iconSrc) {
      msgBoxTitle.textContent   = title;
      msgBoxHeading.textContent = heading;
      msgBoxText.textContent    = message;
      if (iconSrc) msgBoxIcon.innerHTML = '<img src="' + iconSrc + '" alt="" width="36" height="36">';
      else         msgBoxIcon.textContent = '🗑️';
      msgBox.classList.remove('hidden');
    }

    function hideMsgBox() { msgBox.classList.add('hidden'); }

    document.getElementById('msg-box-close').addEventListener('click', hideMsgBox);
    document.getElementById('msg-box-ok').addEventListener('click', hideMsgBox);
    document.addEventListener('keydown', function (e) {
      if (!msgBox.classList.contains('hidden') && (e.key === 'Escape' || e.key === 'Enter')) hideMsgBox();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (lightboxOpen()) { closeLightbox(); return; }
      if (!startMenu.hidden) { setStartMenu(false); startBtn.focus(); return; }
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;
      if (!document.getElementById('welcome-dialog').classList.contains('hidden')) return;
      if (!document.getElementById('msg-box').classList.contains('hidden')) return;
      var topId = topWindowId();
      if (topId) closeWindow(topId);
    });



    var onboardingSlides = [
      // Slide 1 — Intro
      '<h2 class="slide-title">Executive summary</h2>' +
      '<div class="cs-split" style="display:flex;gap:8px;align-items:stretch">' +
        '<div style="flex:1;display:flex;flex-direction:column;gap:8px;min-width:0">' +
          '<div class="panel-sunken">' +
            '<h3>Overview</h3>' +
            '<p>Torre\'s platform was perceived as complex and overwhelming by new talent seekers, leading to a high dropout rate shortly after posting their first job.</p>' +
            '<p style="margin:0">To tackle this, I led the design of a self-guided product onboarding covering Torre\'s three core flows; resulting in a 7% retention increase and 14% improvement in positive user feedback.</p>' +
          '</div>' +
          '<div class="panel-sunken">' +
            '<h3>Role, tools &amp; stakeholders</h3>' +
            '<ul style="margin:0 0 0 18px;padding:0">' +
              '<li><strong>Company:</strong> Torre.ai</li>' +
              '<li><strong>Role:</strong> Product Designer</li>' +
              '<li><strong>Collaborators:</strong> Product Manager, Engineering, Operations, Data Analytics</li>' +
              '<li><strong>Tools:</strong> Figma, Metabase, Chrome DevTools</li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
        '<div style="flex:1;min-width:0;overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
          '<img src="references/web/cases/pic-1-case-2.jpg" style="width:100%;height:100%;object-fit:cover;display:block" loading="lazy">' +
        '</div>' +
      '</div>',

      // Slide 2 — Context & Problem
      '<h2 class="slide-title">Context &amp; problem</h2>' +
      '<div class="panel-sunken">' +
        '<p>At a weekly metrics review, two concerning patterns stood out regarding talent seeker engagement:</p>' +
        '<ol style="margin:0 0 8px 18px">' +
          '<li style="margin-bottom:4px"><strong>Activation time was too long.</strong> Many talent seekers weren\'t interacting with their job openings after posting them, meaning their openings weren\'t being distributed and candidates weren\'t being reviewed.</li>' +
          '<li><strong>Drop-off rate was too high.</strong> Many talent seekers weren\'t returning to post a second job after their first.</li>' +
        '</ol>' +
        '<p style="margin:0">Research confirmed the root cause. Talent seekers found the platform complex and overwhelming, and struggled to see how its features could make their recruiting process more efficient.</p>' +
      '</div>',

      // Slide 3 — Solution Overview
      '<h2 class="slide-title">Solution overview</h2>' +
      '<div class="panel-sunken">' +
        '<p><strong>We needed to progressively guide users through Torre\'s platform.</strong> It had to be scalable and automated, no manual walkthroughs or extra workload on the Account Management team.</p>' +
        '<p style="margin:0">After reviewing how other data-heavy platforms onboarded users, we aligned on a self-guided product tour covering the three most important flows for talent seekers: posting a job, reviewing a pipeline of candidates, and reviewing a candidate profile.</p>' +
      '</div>' +
      '<div style="margin-top:8px;overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
        '<img loading="lazy" src="references/web/cases/pic-3-case-2.jpg" style="width:100%;display:block">' +
      '</div>',

      // Slide 4 — Key Steps & Decisions
      '<h2 class="slide-title">Key steps &amp; challenges</h2>' +
      '<div class="panel-sunken">' +
        '<ol style="margin:0 0 0 18px">' +
          '<li style="margin-bottom:6px"><strong>Research:</strong> The team gathered insights from talent seekers across funnel stages, revealing that most didn\'t understand how Torre\'s features could help them recruit more efficiently. It was not a feature problem, it was a communication problem.</li>' +
          '<li style="margin-bottom:6px"><strong>Choosing the format:</strong> We considered implementing a knowledge base or a task completion list, but landed on a self-guided tour because it was progressive, faster to implement, easier to update, trackable by step, and harder to ignore than passive resources.</li>' +
          '<li style="margin-bottom:6px"><strong>Third-party vs. in-house (and a U-turn):</strong> The plan was to use a third-party provider (Chameleon). But branding constraints and a surprise POC from one of our engineers made us reconsider. We switched to building in-house, which made the implementation faster, fully aligned with our design system, and cost-free. The pivot cost us three days.</li>' +
          '<li><strong>Skipping usability testing intentionally:</strong> Given the tight deadline and the fact that the tour relied on well-established UX patterns, I argued a usability test wasn\'t necessary here. The PM and CEO agreed. Instead, I ran a thorough QA review in a feature-flag environment to validate transitions, hotspot positioning, and tour behavior across all flows.</li>' +
        '</ol>' +
      '</div>' +
      '<div style="margin-top:8px;overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
        '<video preload="metadata" src="references/project2/POC Video - Case 2.mp4" style="width:100%;display:block" controls controlsList="nodownload nofullscreen noremoteplayback"></video>' +
      '</div>',

      // Slide 5 — Impact & Learnings
      '<h2 class="slide-title">Impact &amp; learnings</h2>' +
      '<div class="metric-cards">' +
        '<div class="metric-card"><span class="metric-value">+7%</span><span class="metric-label">increase in talent seeker retention<br>(users returning to post a second job)</span></div>' +
        '<div class="metric-card"><span class="metric-value">+14%</span><span class="metric-label">increase in positive talent seeker experience feedback<br>(NPS surveys)</span></div>' +
        '<div class="metric-card"><span class="metric-value">37%</span><span class="metric-label">product tour completion rate<br>(kept as the main area for improvement)</span></div>' +
        '<div class="metric-card"><span class="metric-label"><strong>No clear impact on the activation time</strong>, as it remained too variable to attribute to this effort directly</span></div>' +
      '</div>' +
      '<div class="panel-sunken" style="margin-top:8px">' +
        '<h3>What we learned:</h3>' +
        '<ol style="margin:0 0 0 18px">' +
          '<li style="margin-bottom:5px"><strong>Keep the whole squad in the loop.</strong> The engineer who built the POC wasn\'t assigned to this initiative, but heard about it in an informal chat and came up with a solution.</li>' +
          '<li style="margin-bottom:5px"><strong>Sometimes \'Genius design\' is a valid call under constraints.</strong> However it\'s the exception, not the rule.</li>' +
          '<li><strong>When a metric stays inconclusive, raise a flag.</strong> It builds credibility rather than undermining it.</li>' +
        '</ol>' +
      '</div>' +
''
    ];

    var csSlides = [
      // Slide 1 — Intro (two-column layout)
      '<h2 class="slide-title">Executive summary</h2>' +
      '<div class="cs-split" style="display:flex;gap:8px;align-items:stretch">' +
        '<div style="flex:1;display:flex;flex-direction:column;gap:8px;min-width:0">' +
          '<div class="panel-sunken">' +
            '<h3>Overview</h3>' +
            '<p>Torre lacked a structured approach to user research, leading to inconsistent, hard-to-compare interviews. To address this, I co-developed \'MOVERS\', Torre\'s first structured UX research guidelines, and applied them in practice.</p>' +
            '<p style="margin:0">I gathered insights from 30 talent seekers, leading to 31 new product initiatives in our roadmap, 12 user personas created, and 10 testimonials approved for marketing use.</p>' +
          '</div>' +
          '<div class="panel-sunken">' +
            '<h3>Role, tools &amp; stakeholders</h3>' +
            '<ul style="margin:0 0 0 18px;padding:0">' +
              '<li><strong>Company:</strong> Torre.ai</li>' +
              '<li><strong>Role:</strong> UX Researcher</li>' +
              '<li><strong>Tools:</strong> Zoom, Notion, pen &amp; paper</li>' +
              '<li><strong>Stakeholders:</strong> Design team, Operations, Sales, Account Managers</li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
        '<div style="flex:1;min-width:0;overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
          '<img src="references/web/cases/pic-1-case-1.jpg" style="width:100%;height:100%;object-fit:cover;display:block" loading="lazy">' +
        '</div>' +
      '</div>',

      // Slide 2 — Context & problem
      '<h2 class="slide-title">Context &amp; problem</h2>' +
      '<div class="panel-sunken">' +
        '<p>At Torre, recurrent user interviews were central to product decisions, but <strong>the research process was broken</strong> in three ways:</p>' +
        '<ol style="margin:0 0 8px 18px">' +
          '<li style="margin-bottom:4px"><strong>Unstructured research:</strong> Insights were hard to compare across interviews or over time.</li>' +
          '<li style="margin-bottom:4px"><strong>Poor knowledge transfer:</strong> Without a shared framework, onboarding new team members was slow and inconsistent.</li>' +
          '<li><strong>Misaligned questions:</strong> Questions were segmented by user type but not adapted to each user\'s stage in the funnel, resulting in gaps in the insights collected.</li>' +
        '</ol>' +
        '<p style="margin:0">As a result, valuable insights were getting lost, and product decision-making was suffering for it.</p>' +
      '</div>' +
      '<div style="margin-top:8px;min-height:120px;overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
        '<img src="references/web/cases/pic-3-case-1.jpg" style="width:100%;height:100%;object-fit:cover;display:block" loading="lazy">' +
      '</div>',

      // Slide 3 — Solution overview
      '<h2 class="slide-title">Solution overview</h2>' +
      '<div class="panel-sunken">' +
        '<p><strong>Before going into value test interviews again, we needed to fix the process itself.</strong></p>' +
        '<p>Together with the Design team, we developed MOVERS <em>(Monthly Values and Exploratory Research Sessions)</em>, Torre\'s first standardized UX research guidelines, designed to run on a monthly basis.</p>' +
        '<p style="margin:0">Only then did we put them to the test, running structured interviews with talent seekers and job seekers across multiple segments.</p>' +
      '</div>' +
      '<div style="margin-top:8px;min-height:120px;overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
        '<img src="references/web/cases/pic-2-case-1.jpg" style="width:100%;height:100%;object-fit:cover;display:block" loading="lazy">' +
      '</div>',

      // Slide 4 — Key steps & decisions
      '<h2 class="slide-title">Key steps &amp; challenges</h2>' +
      '<div class="panel-sunken">' +
        '<ol style="margin:0 0 0 18px">' +
          '<li style="margin-bottom:5px"><strong>Research &amp; alignment:</strong> The team gathered value-testing best practices from books like The Mom Test and Inspired, NNG articles, and personal experience. Everyone contributed before aligning on what to include in our guidelines.</li>' +
          '<li style="margin-bottom:5px"><strong>Build MOVERS:</strong> The guidelines covered five phases: recruitment, pre-interview setup, running the interview, debriefing, and post-interview documentation. Key decisions included defining four value dimensions (functional, social, monetary, psychological) and creating standardized templates for documenting findings.</li>' +
          '<li style="margin-bottom:5px"><strong>Segment, then interview:</strong> Users were segmented by service type and funnel stage before outreach, ensuring that questions were tailored for insight collection.</li>' +
          '<li style="margin-bottom:5px"><strong>Recruiting:</strong> This was the hardest part. No incentives were offered to avoid bias, which meant a lot of cold outreach and some users ghosting us the day of the interview.</li>' +
          '<li style="margin-bottom:5px"><strong>Report by segment:</strong> Each user segment got a structured report including: value perception across the four dimensions, user personas, testimonials, and a prioritized list of product initiatives based on insights discovered.</li>' +
        '</ol>' +
      '</div>' +
      '<div style="margin-top:8px;min-height:120px;overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
        '<img src="references/web/cases/pic-4-case-1.jpg" style="width:100%;height:100%;object-fit:cover;display:block" loading="lazy">' +
      '</div>',

      // Slide 5 — Impact & Learnings
      '<h2 class="slide-title">Impact &amp; learnings</h2>' +
      '<div class="metric-cards">' +
      '<div class="metric-card"><span class="metric-value">31</span><span class="metric-label">insights-driven initiatives added to the product roadmap</span></div>' +
      '<div class="metric-card"><span class="metric-value">12</span><span class="metric-label">user personas created, enabling more accurate product and marketing decisions</span></div>' +
      '<div class="metric-card"><span class="metric-value">10</span><span class="metric-label">user testimonials collected for marketing use</span></div>' +
      '<div class="metric-card"><span class="metric-label"><strong>MOVERS</strong> became a core resource for the Design team, and is now also used as user interview training for Account Managers and Customer Service agents.</span></div>' +
      '</div>' +
      '<div class="panel-sunken" style="margin-top:8px">' +
        '<h3>What we learned:</h3>' +
        '<ol style="margin:0 0 0 18px">' +
          '<li style="margin-bottom:5px"><strong>Fixing the process before running the research paid off.</strong> Findings were comparable and usable, and other teams learned from the guidelines created.</li>' +
          '<li style="margin-bottom:5px"><strong>Recruiting without incentives is harder than it sounds.</strong> Building the pipeline early and leaning on referrals is the best way to constantly get interviews.</li>' +
          '<li style="margin-bottom:5px"><strong>Listening during interviews is key, notes can wait.</strong> Multi-tasking can lead to missing opportunities to discover insights.</li>' +
        '</ol>' +
      '</div>'
    ];

    var vendorSetupSlides = [
      // Slide 1 — Executive summary
      '<h2 class="slide-title">Executive summary</h2>' +
      '<div class="cs-split" style="display:flex;gap:8px;align-items:stretch">' +
      '<div style="flex:1;display:flex;flex-direction:column;gap:8px;min-width:0">' +
      '<div class="panel-sunken">' +
      '<h3>Overview</h3>' +
      '<p>Digistore24 vendors were getting lost before they ever made a sale. Over 90% of new sign-ups never saved a single product, and less than half of submitted products got approved.</p>' +
      '<p>I designed a new guided flow to tackle these issues. Vendors either let AI draft their product or they go through four simple steps. An AI compliance pre-check flags issues before they submit the product for approval.</p>' +
      '<p style="margin:0"><em>⚠️ Our goal: 10% more vendors get a product approved on their first try within 14 days. The A/B test started in December, and results are coming soon.</em></p>' +
      '</div>' +
      '<div class="panel-sunken">' +
      '<h3>Role, tools &amp; stakeholders</h3>' +
      '<ul style="margin:0 0 0 18px;padding:0">' +
      '<li><strong>Company:</strong> Digistore24</li>' +
      '<li><strong>Role:</strong> Senior Product Designer</li>' +
      '<li><strong>Stakeholders:</strong> Product Manager, Engineering, Product Analytics, Legal &amp; Compliance, Account Management</li>' +
      '<li><strong>Tools:</strong> Figma, FigJam, Lovable, Claude Code</li>' +
      '<li><strong>Live:</strong> <a href="https://lovable.dev/preview/xucdgxtTbEeQ8q7GRBJoc43RC9j9CmuR" target="_blank" rel="noopener" title="Opens in a new tab">Lovable prototype<svg class="ext-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/></svg></a></li>' +
      '</ul>' +
      '</div>' +
      '</div>' +
      '<div style="flex:1;min-width:0;align-self:flex-start;overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
      '<img width="1600" height="1260" src="references/web/cases/pic-1-case-4.jpg" data-full="references/web/cases/pic-1-case-4@2x.jpg" style="width:100%;display:block" loading="lazy">' +
      '</div>' +
      '</div>',

      // Slide 2 — Context & problem
      '<h2 class="slide-title">Context &amp; problem</h2>' +
      '<div class="panel-sunken">' +
      '<p><strong>Creating a product on our platform was very complex.</strong> So was getting it approved for selling. Our funnel numbers speak for themselves:</p>' +
      '<ul style="margin:0 0 8px 18px;padding:0">' +
      '<li style="margin-bottom:4px"><strong>92.6%</strong> of new vendors never saved a product.</li>' +
      '<li style="margin-bottom:4px"><strong>44.9%</strong> of submitted products got approved.</li>' +
      '<li><strong>About 8 days</strong> on average from sign-up to first sale, for the few who got there.</li>' +
      '</ul>' +
      '<p>There were three problems stacking on top of each other:</p>' +
      '<ul style="margin:0 0 8px 18px;padding:0">' +
      '<li style="margin-bottom:4px"><strong>Too many product types.</strong> The platform had collected 26 over the years. Many existed for tax or legal reasons, like Swiss tax-free seminars or reduced-VAT shipping, so they couldn\'t simply be deleted.</li>' +
      '<li style="margin-bottom:4px"><strong>Approval was a mystery.</strong> Vendors couldn\'t tell what product information was required to get approved for selling, so many went through several rounds of submitting and getting rejected.</li>' +
      '<li><strong>One flow for everyone.</strong> Most vendors only need the basics, but the legacy flow was complex, offered too many settings and treated them all like experts.</li>' +
      '</ul>' +
      '<p style="margin:0">Vendors described the experience as confusing and outdated, and most left the platform before their first sale.</p>' +
      '</div>',

      // Slide 3 — Solution overview
      '<h2 class="slide-title">Solution overview</h2>' +
      '<div class="panel-sunken">' +
      '<p><strong>Our proposal was simple: the platform should guide vendors through what a product needs to be created and approved, or even better, let AI do it for them.</strong> That should increase the product creation and approval rates, as well as reduce the work for our product approval team.</p>' +
      '<p>That idea became what we call the Smart Product Setup (not a "wizard": that word died for our stakeholders after a failed experiment some years ago).</p>' +
      '<ul style="margin:0 0 8px 18px;padding:0">' +
      '<li style="margin-bottom:4px"><strong>Two ways in:</strong> AI drafts the product from a sales page URL, a file or a typed description, or vendors go through four manual guided steps: product type, basic information, price and delivery.</li>' +
      '<li style="margin-bottom:4px"><strong>Clearer product types:</strong> the 13 types new vendors see, reordered by what they actually create, with plain names. For example, "Remote service provided electronically" became "Online service".</li>' +
      '<li style="margin-bottom:4px"><strong>An AI compliance pre-check:</strong> before vendors submit, AI checks the product against the approval rules for its type. Issues show up as cards with a suggested fix, split into warnings and hard blocks, so problems get fixed before a reviewer ever sees them.</li>' +
      '<li style="margin-bottom:4px"><strong>Ready to sell:</strong> at the end of the flow, vendors are guided through other tasks that need attention, so they can start selling as soon as their product is approved.</li>' +
      '<li><strong>An escape hatch (for now):</strong> experienced vendors can switch to the legacy flow at any time.</li>' +
      '</ul>' +
      '<p style="margin:0">The AI is framed as guided help, not magic. It drafts the product and checks it against the rules, but the vendor reviews and decides on every field.</p>' +
      '</div>' +
      '<div style="margin-top:8px;overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
      '<img width="1600" height="850" src="references/web/cases/pic-3-case-4.jpg" data-full="references/web/cases/pic-3-case-4@2x.jpg" style="width:100%;display:block" loading="lazy">' +
      '</div>',

      // Slide 4 — Key steps & challenges
      '<h2 class="slide-title">Key steps &amp; challenges</h2>' +
      '<div class="panel-sunken">' +
      '<ul style="margin:0 0 0 18px;padding:0">' +
      '<li style="margin-bottom:4px"><strong>Auditing product types with data.</strong> Using Claude Code, I analyzed our database to rank product types by how many new products vendors created with each one. That allowed me to propose a new order and clearer names.</li>' +
      '<li style="margin-bottom:4px"><strong>Defining delivery requirements for every product type.</strong> Each of the 13 product types needed different delivery information, and the old rules were inconsistent. I mapped them all in FigJam and connected them to the new product types and the approval rules.</li>' +
      '<li style="margin-bottom:4px"><strong>Turning approval rules into a flow.</strong> The approval team handed me their rules as a Markdown file. Using Claude, I analyzed it and built the whole flow around it, so each product type asks for exactly what reviewers check. I also used it for the AI compliance pre-check, to increase the product approval rate.</li>' +
      '<li style="margin-bottom:4px"><strong>Keeping advanced settings within reach.</strong> Experienced vendors still need settings from the legacy flow, like advanced payment plans and order form personalization. I included them last in the draft review, marked as optional, so vendors can apply them without breaking the guided path.</li>' +
      '<li style="margin-bottom:4px"><strong>Avoiding feature clashes.</strong> Another onboarding experiment that I designed, the Quick Start (which raised first approved products from 6.6% to 8.5%), overlapped with parts of this flow. I aligned and redesigned the integration to remove the overlap.</li>' +
      '<li style="margin-bottom:4px"><strong>Shipping in versions.</strong> The project was huge, and there was pressure to release quickly, so we split it into versions. That meant realigning specs and features again and again to fit each smaller release.</li>' +
      '<li><strong>Prototyping in code.</strong> I built the whole flow in Lovable. This allowed quick feedback from stakeholders, and it gave engineers a starting point to migrate into the codebase, which got the feature built much faster than a Figma handoff would have.</li>' +
      '</ul>' +
      '</div>' +
      '<div style="margin-top:8px;overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
      '<img width="1600" height="850" src="references/web/cases/pic-4-case-4.jpg" data-full="references/web/cases/pic-4-case-4@2x.jpg" style="width:100%;display:block" loading="lazy">' +
      '</div>',

      // Slide 5 — Impact & learnings
      '<h2 class="slide-title">Impact &amp; learnings</h2>' +
      '<div class="cs-split" style="display:flex;gap:8px;align-items:stretch">' +
      '<div style="flex:1;display:flex;flex-direction:column;gap:8px;min-width:0">' +
      '<div class="panel-sunken">' +
      '<h3>Expected impact</h3>' +
      '<ul style="margin:0 0 0 18px;padding:0">' +
      '<li style="margin-bottom:4px"><strong>Primary goal:</strong> 10% more vendors get a product approved on their first try within 14 days of starting setup, compared with the legacy flow.</li>' +
      '<li style="margin-bottom:4px"><strong>Guardrails:</strong> the approval rate stays at or above 44.9%, fewer than 30% of vendors switch back to the legacy flow, and AI drafts fail less than 10% of the time.</li>' +
      '<li><strong>Also tracking:</strong> how many sign-ups create a product (7.4% today) and how long it takes to reach a first sale (about 8 days today).</li>' +
      '</ul>' +
      '</div>' +
      '<div class="panel-sunken">' +
      '<h3>What we learned</h3>' +
      '<ul style="margin:0 0 0 18px;padding:0">' +
      '<li style="margin-bottom:4px"><strong>Data needs context.</strong> Usage numbers set the order for the product types in the flow, but an Account Manager pushed back, arguing that physical products deserved a higher spot. He was right: grouped together, they were about 11% of new products and around a quarter of revenue.</li>' +
      '<li style="margin-bottom:4px"><strong>Build in public.</strong> The Lovable prototype let internal and external stakeholders test the flow while we were still building the logic behind it, so we could act on feedback early.</li>' +
      '<li><strong>Ship in slices.</strong> Splitting a big project into versions meant constant realigning, but it will get the feature to vendors much sooner.</li>' +
      '</ul>' +
      '</div>' +
      '</div>' +
      '<div style="flex:1;min-width:0;align-self:flex-start;display:flex;flex-direction:column;gap:8px">' +
      '<div style="overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
      '<img width="1600" height="1260" src="references/web/cases/pic-5-case-4.jpg" data-full="references/web/cases/pic-5-case-4@2x.jpg" style="width:100%;display:block" loading="lazy">' +
      '</div>' +
      '<div class="panel-sunken">' +
      '<p style="margin:0"><strong>Try the prototype live:</strong> <a href="https://lovable.dev/preview/xucdgxtTbEeQ8q7GRBJoc43RC9j9CmuR" target="_blank" rel="noopener" title="Opens in a new tab">Lovable<svg class="ext-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/></svg></a></p>' +
      '</div>' +
      '</div>' +
      '</div>'
    ];

    var designSystemSlides = [
      // Slide 1 — Executive summary
      '<h2 class="slide-title">Executive summary</h2>' +
      '<div class="cs-split" style="display:flex;gap:8px;align-items:stretch">' +
      '<div style="flex:1;display:flex;flex-direction:column;gap:8px;min-width:0">' +
      '<div class="panel-sunken">' +
      '<h3>Overview</h3>' +
      '<p>PMs and engineers at Digistore24 were already prototyping with AI, and the results came out off-brand: inconsistent components, wrong UX patterns, and screens that were hard to hand over. With the frontend moving to React, we had the perfect moment to fix it: a design system built directly in code that AI could actually read.</p>' +
      '<p>I co-led the AI-ready design system project, with Storybook as the single source of truth, connected to AI, so prototypes use our real tokens and components. I set a five-milestone plan, pitched it to our CTO, and started documenting components in code.</p>' +
      '<p style="margin:0"><em>⚠️ Milestone 1 is in progress: the foundation tokens and some of the first components have shipped, and the rest are on their way.</em></p>' +
      '</div>' +
      '<div class="panel-sunken">' +
      '<h3>Role, tools &amp; stakeholders</h3>' +
      '<ul style="margin:0 0 0 18px;padding:0">' +
      '<li><strong>Company:</strong> Digistore24</li>' +
      '<li><strong>Role:</strong> Senior Product Designer</li>' +
      '<li><strong>Stakeholders:</strong> Design team, Engineering Manager, CTO</li>' +
      '<li><strong>Tools:</strong> Claude Code, GitHub, Storybook, Figma</li>' +
      '<li><strong>Live:</strong> <a href="https://digistore24-team.com/r/storybook/index.html?path=/story/introduction--introduction" target="_blank" rel="noopener" title="Opens in a new tab">Storybook<svg class="ext-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/></svg></a></li>' +
      '</ul>' +
      '</div>' +
      '</div>' +
      '<div style="flex:1;min-width:0;align-self:flex-start;overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
      '<img width="1600" height="1260" src="references/web/cases/pic-1-case-3.jpg" data-full="references/web/cases/pic-1-case-3@2x.jpg" style="width:100%;display:block" loading="lazy">' +
      '</div>' +
      '</div>',

      // Slide 2 — Context & problem
      '<h2 class="slide-title">Context &amp; problem</h2>' +
      '<div class="panel-sunken">' +
      '<p><strong>PMs and engineers started prototyping on their own, which was great, until the screens came back.</strong> Wrong colors, made-up components, patterns we\'d never use. The AI had no idea what Digistore24 looked like, and honestly, it had no way to find out.</p>' +
      '<ul style="margin:0 0 8px 18px;padding:0">' +
      '<li style="margin-bottom:4px"><strong>There was nothing for AI to read.</strong> Our design system lived in a half-finished Figma file and outdated Confluence pages. Screenshots were the only way to show AI our system, and that wasn\'t reliable.</li>' +
      '<li style="margin-bottom:4px"><strong>React gave us the pieces, not the rulebook.</strong> Engineering was rebuilding our "Frankenstein" frontend, a patchwork of versions stitched together over the years, in React. Great building blocks, but no rules for when to use what, so AI filled in the gaps itself.</li>' +
      '<li><strong>Even our own docs disagreed.</strong> Eight components had no docs page, colors were hardcoded instead of tokens, and foundations differed between Confluence, Figma and code.</li>' +
      '</ul>' +
      '<p style="margin:0">On top of that, the design team had just gone from several people to two. We couldn\'t review every screen ourselves, so the system had to do part of the job for us.</p>' +
      '</div>' +
      '<div style="margin-top:8px;overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
      '<img width="1600" height="850" loading="lazy" src="references/web/cases/pic-2-case-3.jpg" data-full="references/web/cases/pic-2-case-3@2x.jpg" style="width:100%;display:block">' +
      '</div>',

      // Slide 3 — Solution overview
      '<h2 class="slide-title">Solution overview</h2>' +
      '<div class="panel-sunken">' +
      '<p><strong>We proposed making code the source of truth.</strong> Storybook would replace Figma. A design system that lives in code, connected to AI, to guide everyone who builds, from the first prototype to the final pull request.</p>' +
      '<ul style="margin:0 0 8px 18px;padding:0">' +
      '<li style="margin-bottom:4px"><strong>Prototype:</strong> AI builds with our real components and tokens.</li>' +
      '<li style="margin-bottom:4px"><strong>Build:</strong> PMs and engineers ship screens in React that follow the design system.</li>' +
      '<li><strong>Review:</strong> every pull request gets design feedback from an agent before it merges.</li>' +
      '</ul>' +
      '<p>We planned it in five milestones:</p>' +
      '<ol style="margin:0 0 8px 18px;padding:0">' +
      '<li style="margin-bottom:4px"><strong>Foundations and the most-used components.</strong> Color, typography, spacing, radius, shadows, borders and icons, plus the 15 components used most across our platform.</li>' +
      '<li style="margin-bottom:4px"><strong>Remaining components and core patterns.</strong> The remaining components, plus core UX patterns like filtering, dialogs, empty states and search.</li>' +
      '<li style="margin-bottom:4px"><strong>Remaining patterns and UX writing.</strong> The last UX patterns, plus shared UX writing rules, so every new feature speaks in the platform\'s voice and tone.</li>' +
      '<li style="margin-bottom:4px"><strong>Accessibility and dark theme.</strong> Deliberately later, so a team of two could ship the foundations first. The goal: WCAG AA in both light and dark themes.</li>' +
      '<li><strong>Agentic experience.</strong> Making the platform usable for customers who run Digistore24 through their own AI agents.</li>' +
      '</ol>' +
      '<p style="margin:0">After each milestone, AI builds the same two or three test screens, to determine the effectiveness of our documentation.</p>' +
      '</div>' +
      '<div style="margin-top:8px;overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
      '<img width="1600" height="850" loading="lazy" src="references/web/cases/pic-3-case-3.jpg" data-full="references/web/cases/pic-3-case-3@2x.jpg" style="width:100%;display:block">' +
      '</div>',

      // Slide 4 — Key steps & challenges
      '<h2 class="slide-title">Key steps &amp; challenges</h2>' +
      '<div class="panel-sunken">' +
      '<ul style="margin:0 0 0 18px;padding:0">' +
      '<li style="margin-bottom:4px"><strong>Reviewing the migration without blocking it:</strong> the React migration started before we documented the design system (something I didn\'t fully agree with), so I reviewed each migrated page as developers finished it and turned issues into fix tickets. Reviews stayed light on purpose, so design wasn\'t the reason the migration was delayed.</li>' +
      '<li style="margin-bottom:4px"><strong>Untangling roles without formal authority:</strong> the other designer got two different answers about which came first, the migration or the design system. As the more senior designer, but not his manager, I proposed a clear split: I reviewed the migration, he led the Storybook documentation and I supported him. I also pushed to start instead of planning everything upfront, so we could hit the project\'s ETA.</li>' +
      '<li style="margin-bottom:4px"><strong>Scoping hard for a team of two:</strong> I moved accessibility to milestone 4, kept light theme only for now and split mobile layouts into a separate project. I also corrected our component estimate from "roughly 100" to 35–50, which made the first two milestones (the most important ones) realistic.</li>' +
      '<li style="margin-bottom:4px"><strong>Picking the first components with data:</strong> using Claude Code, I counted how often each component was used across our platform. I proposed the most-used ones, which became the 15 components of the first milestone.</li>' +
      '<li><strong>Shipping code as a designer:</strong> this is the designer\'s new normal. My fellow designer and I had to adapt and learn quickly through Q3 and Q4 to make the Terminal and GitHub familiar tools in our process. Thanks to a great onboarding from our Engineering Manager, we now open pull requests and request reviews every day.</li>' +
      '</ul>' +
      '</div>',

      // Slide 5 — Impact & learnings
      '<h2 class="slide-title">Impact &amp; learnings</h2>' +
      '<div class="cs-split" style="display:flex;gap:8px;align-items:stretch">' +
      '<div style="flex:1;display:flex;flex-direction:column;gap:8px;min-width:0">' +
      '<div class="panel-sunken">' +
      '<h3>Impact so far</h3>' +
      '<ul style="margin:0 0 0 18px;padding:0">' +
      '<li style="margin-bottom:4px"><strong>Foundation tokens and first components shipped:</strong> the foundation tokens went live with documentation on how to use them, along with some of the first components, like buttons, snackbars, inline messages and cards. The rest are in progress.</li>' +
      '<li style="margin-bottom:4px"><strong>React migration completed:</strong> the most-visited pages were reviewed by design along the way, without blocking engineering.</li>' +
      '<li><strong>Clear direction regarding design:</strong> after a year of restructuring the team and its goals, the CTO set the course: a design system and an automated design review agent to empower building with AI.</li>' +
      '</ul>' +
      '</div>' +
      '<div class="panel-sunken">' +
      '<h3>What we learned</h3>' +
      '<ul style="margin:0 0 0 18px;padding:0">' +
      '<li style="margin-bottom:4px"><strong>Code is the new source of truth.</strong> This is a harsh truth for designers, but an exciting one as well. We decided to adapt and learn, and now we are much more influential in how and what gets built in the platform.</li>' +
      '<li><strong>Scope to your team size.</strong> With two designers, saying no to some nice-to-haves in the project was what made the first two milestones possible.</li>' +
      '</ul>' +
      '</div>' +
      '</div>' +
      '<div style="flex:1;min-width:0;align-self:flex-start;display:flex;flex-direction:column;gap:8px">' +
      '<div style="overflow:hidden;border-radius:2px;border:1px solid #7f9db9;box-shadow:inset 0 1px 2px rgba(0,0,0,0.1)">' +
      '<img width="1600" height="1260" src="references/web/cases/pic-5-case-3.jpg" data-full="references/web/cases/pic-5-case-3@2x.jpg" style="width:100%;display:block" loading="lazy">' +
      '</div>' +
      '<div class="panel-sunken">' +
      '<p style="margin:0"><strong>See the design system live:</strong> <a href="https://digistore24-team.com/r/storybook/index.html?path=/story/introduction--introduction" target="_blank" rel="noopener" title="Opens in a new tab">Storybook<svg class="ext-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/></svg></a></p>' +
      '</div>' +
      '</div>' +
      '</div>'
    ];

    /* Phone reload: history still names the window that was open, so reopen it
       (otherwise the first back press would land on the same empty screen).
       Runs last, once the slide decks above exist. */
    if (isPhone() && history.state && configs[history.state.win]) {
      restoringFromHistory = true;
      openWindow(history.state.win);
      restoringFromHistory = false;
    }

  });
})();
