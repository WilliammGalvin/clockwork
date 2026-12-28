// Course mode: an opt-in, persistent visited marking for part pages.
// Default OFF. While off, all marking is inert even if stored data
// exists; turning it off hides marking without deleting stored data.
// Plain public file like guided-progress.js: the production CSP
// (script-src 'self') forbids inline scripts.
(function () {
  var ENABLED_KEY = 'clockwork:course-mode:enabled';
  var VISITED_KEY = 'clockwork:course-mode:visited';

  function readEnabled() {
    try {
      return window.localStorage.getItem(ENABLED_KEY) === '1';
    } catch (error) {
      return false;
    }
  }

  function writeEnabled(on) {
    try {
      window.localStorage.setItem(ENABLED_KEY, on ? '1' : '0');
    } catch (error) {
      // Storage unavailable: the in-page state still applies for now.
    }
  }

  function readVisited() {
    try {
      var raw = window.localStorage.getItem(VISITED_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      var seen = {};
      return parsed.filter(function (slug) {
        if (typeof slug !== 'string' || seen[slug]) return false;
        seen[slug] = true;
        return true;
      });
    } catch (error) {
      return [];
    }
  }

  function writeVisited(slugs) {
    try {
      window.localStorage.setItem(VISITED_KEY, JSON.stringify(slugs));
    } catch (error) {
      // Storage unavailable: marking simply does not persist.
    }
  }

  var enabled = readEnabled();
  var visited = readVisited();

  // Reveal the toggle wrapper (hidden in markup so no-JS visits simply
  // never see an inert control).
  Array.prototype.forEach.call(
    document.querySelectorAll('[data-course-mode-root]'),
    function (root) {
      root.hidden = false;
    },
  );

  var toggles = Array.prototype.slice.call(
    document.querySelectorAll('[data-course-toggle]'),
  );
  var status = document.querySelector('[data-course-status]');
  var progress = document.querySelector('[data-course-progress]');
  var currentEl = document.querySelector('[data-course-current]');
  // Guided index rows carry data-course-row; part and guided step pages
  // carry data-course-current with the slug being read.
  var indexRows = Array.prototype.slice.call(
    document.querySelectorAll('[data-course-row]'),
  );

  function courseCount() {
    var count = 0;
    indexRows.forEach(function (row) {
      if (visited.indexOf(row.getAttribute('data-course-row')) !== -1) {
        count += 1;
      }
    });
    return count;
  }

  function progressText() {
    return courseCount() + ' of ' + indexRows.length + ' visited';
  }

  function recordCurrentVisit() {
    if (!enabled || !currentEl) return;
    var slug = currentEl.getAttribute('data-course-current');
    if (slug && visited.indexOf(slug) === -1) {
      visited.push(slug);
      writeVisited(visited);
    }
  }

  function applyState() {
    toggles.forEach(function (toggle) {
      toggle.checked = enabled;
    });

    // Part and guided step pages: the visited indicator on this page.
    var indicators = document.querySelectorAll('[data-course-visited]');
    Array.prototype.forEach.call(indicators, function (indicator) {
      var slug = indicator.getAttribute('data-course-current');
      indicator.hidden = !(
        enabled &&
        slug &&
        visited.indexOf(slug) !== -1
      );
    });

    // Guided index: per row ticks and the progress line.
    indexRows.forEach(function (row) {
      var marker = row.querySelector('[data-course-marker]');
      if (!marker) return;
      marker.hidden = !(
        enabled &&
        visited.indexOf(row.getAttribute('data-course-row')) !== -1
      );
    });
    if (progress) {
      progress.textContent = progressText();
      progress.hidden = !enabled;
    }
  }

  recordCurrentVisit();
  applyState();

  toggles.forEach(function (toggle) {
    toggle.addEventListener('change', function () {
      enabled = toggle.checked;
      writeEnabled(enabled);
      recordCurrentVisit();
      applyState();
      if (status) {
        status.textContent = enabled
          ? indexRows.length
            ? 'Course mode on. ' + progressText() + '.'
            : 'Course mode on. Visited marking is on.'
          : 'Course mode off. Visited marking is hidden.';
      }
    });
  });
})();
