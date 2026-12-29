// Course mode: opt-in, persistent visited marking for part pages and
// checked-understanding marking for guided steps.
// Default OFF. While off, all marking is inert even if stored data
// exists; turning it off hides marking without deleting stored data.
// Plain public file like guided-progress.js: the production CSP
// (script-src 'self') forbids inline scripts.
(function () {
  var ENABLED_KEY = 'clockwork:course-mode:enabled';
  var VISITED_KEY = 'clockwork:course-mode:visited';
  var CHECKED_KEY = 'clockwork:course-mode:checked';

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

  function readList(key) {
    try {
      var raw = window.localStorage.getItem(key);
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

  function writeList(key, slugs) {
    try {
      window.localStorage.setItem(key, JSON.stringify(slugs));
    } catch (error) {
      // Storage unavailable: marking simply does not persist.
    }
  }

  function readVisited() {
    return readList(VISITED_KEY);
  }

  function writeVisited(slugs) {
    writeList(VISITED_KEY, slugs);
  }

  function readChecked() {
    return readList(CHECKED_KEY);
  }

  function writeChecked(slugs) {
    writeList(CHECKED_KEY, slugs);
  }

  var enabled = readEnabled();
  var visited = readVisited();
  var checked = readChecked();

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
  // Each root owns one trigger button and one dialog (one root per page
  // at present); wire them per root so focus returns to its own opener.
  var roots = Array.prototype.slice.call(
    document.querySelectorAll('[data-course-mode-root]'),
  );
  var status = document.querySelector('[data-course-status]');
  var progress = document.querySelector('[data-course-progress]');
  var currentEl = document.querySelector('[data-course-current]');
  // Guided index rows carry data-course-row; part and guided step pages
  // carry data-course-current with the slug being read.
  var indexRows = Array.prototype.slice.call(
    document.querySelectorAll('[data-course-row]'),
  );

  function checkedCount() {
    var count = 0;
    indexRows.forEach(function (row) {
      if (checked.indexOf(row.getAttribute('data-course-row')) !== -1) {
        count += 1;
      }
    });
    return count;
  }

  function progressText() {
    return checkedCount() + ' of ' + indexRows.length + ' checked';
  }

  var selfCheck = document.querySelector('[data-self-check]');
  var checkedStatus = document.querySelector('[data-checked-status]');
  var checkedAgain = document.querySelector('[data-checked-again]');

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
      toggle.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    });
    roots.forEach(function (root) {
      var action = root.querySelector('[data-course-action]');
      if (action) {
        action.textContent = enabled
          ? 'Turn off course mode'
          : 'Turn on course mode';
      }
      var state = root.querySelector('[data-course-dialog-state]');
      if (state) {
        state.textContent = enabled
          ? 'Course mode is on.'
          : 'Course mode is off.';
      }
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

    // Checked indicators on part and guided step pages.
    var checkedIndicators = document.querySelectorAll('[data-course-checked]');
    Array.prototype.forEach.call(checkedIndicators, function (indicator) {
      var slug = indicator.getAttribute('data-course-current');
      indicator.hidden = !(
        enabled &&
        slug &&
        checked.indexOf(slug) !== -1
      );
    });

    // Guided index: per row ticks and the progress line.
    indexRows.forEach(function (row) {
      var slug = row.getAttribute('data-course-row');
      var marker = row.querySelector('[data-course-marker]');
      if (marker) {
        marker.hidden = !(enabled && visited.indexOf(slug) !== -1);
      }
      var checkedMarker = row.querySelector('[data-course-checked-marker]');
      if (checkedMarker) {
        checkedMarker.hidden = !(enabled && checked.indexOf(slug) !== -1);
      }
    });
    if (progress) {
      progress.textContent = progressText();
      progress.hidden = !enabled;
    }

    // Step-page self-check: revealed by script only, inert while off.
    if (selfCheck) {
      var checkSlug = selfCheck.getAttribute('data-self-check-slug');
      selfCheck.hidden = !(enabled && checkSlug);
      var knew = selfCheck.querySelector('[data-check-knew]');
      if (knew) {
        knew.setAttribute(
          'aria-pressed',
          enabled && checked.indexOf(checkSlug) !== -1 ? 'true' : 'false',
        );
      }
      if (!enabled) {
        if (checkedStatus) checkedStatus.textContent = '';
        if (checkedAgain) checkedAgain.hidden = true;
      }
    }
  }

  recordCurrentVisit();
  applyState();

  function setEnabled(on) {
    enabled = on;
    writeEnabled(enabled);
    recordCurrentVisit();
    applyState();
    // Seam for guided-progress.js (Stage 3): re-apply the guided index
    // continue target and re-entry line for the new on/off state.
    try {
      window.dispatchEvent(new window.CustomEvent('clockwork:course-mode-changed'));
    } catch (error) {
      // No event support: the next page load applies the stored state.
    }
    if (status) {
      status.textContent = enabled
        ? indexRows.length
          ? 'Course mode on. ' + progressText() + '.'
          : 'Course mode on. Visited marking is on.'
        : 'Course mode off. Visited marking is hidden.';
    }
  }

  // Checked understanding: the step-page self-check after the recall
  // answer is revealed. Copy is pinned in the copy spec (§3.14).
  if (selfCheck) {
    var slug = selfCheck.getAttribute('data-self-check-slug');
    var knewButton = selfCheck.querySelector('[data-check-knew]');
    var againButton = selfCheck.querySelector('[data-check-again]');
    var details = selfCheck.closest ? selfCheck.closest('details') : null;

    if (details) {
      details.addEventListener('toggle', function () {
        if (
          details.open &&
          enabled &&
          slug &&
          checked.indexOf(slug) !== -1 &&
          checkedStatus
        ) {
          checkedStatus.textContent = 'This step is checked.';
        }
      });
    }
    if (knewButton) {
      knewButton.addEventListener('click', function () {
        if (!enabled || !slug) return;
        if (checked.indexOf(slug) === -1) {
          checked.push(slug);
          writeChecked(checked);
        }
        applyState();
        if (checkedAgain) checkedAgain.hidden = true;
        if (checkedStatus) {
          checkedStatus.textContent = 'Checked. You knew that one.';
        }
      });
    }
    if (againButton) {
      againButton.addEventListener('click', function () {
        if (!enabled || !slug) return;
        var at = checked.indexOf(slug);
        if (at !== -1) {
          checked.splice(at, 1);
          writeChecked(checked);
        }
        if (details) details.open = false;
        applyState();
        if (checkedStatus) {
          checkedStatus.textContent = 'Not checked yet. Looking again is fine.';
        }
        if (checkedAgain) {
          checkedAgain.hidden = false;
          var againLink = checkedAgain.querySelector('a');
          if (againLink) againLink.focus();
        }
      });
    }
  }

  // Native <dialog>: showModal() supplies Escape-to-close, the inert
  // background and the focus trap; the close handler returns focus to
  // the trigger that opened it (Escape, backdrop click, Close, action).
  roots.forEach(function (root) {
    var opener = root.querySelector('[data-course-toggle]');
    var dialog = root.querySelector('[data-course-dialog]');
    var action = root.querySelector('[data-course-action]');
    var closeButton = root.querySelector('[data-course-close]');
    if (!opener || !dialog) return;

    opener.addEventListener('click', function () {
      if (typeof dialog.showModal === 'function') {
        opener.setAttribute('aria-expanded', 'true');
        dialog.showModal();
        var primary = dialog.querySelector('[data-course-action]');
        if (primary) primary.focus();
      }
    });
    dialog.addEventListener('close', function () {
      opener.setAttribute('aria-expanded', 'false');
      opener.focus();
    });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
    if (closeButton) {
      closeButton.addEventListener('click', function () {
        dialog.close();
      });
    }
    if (action) {
      action.addEventListener('click', function () {
        setEnabled(!enabled);
        dialog.close();
      });
    }
  });
})();
