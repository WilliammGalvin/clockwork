// Guided path progress: remembers which step pages were visited in this
// browser tab (sessionStorage only, no persistence beyond the tab) and
// reflects that on the guided index. Plain public file like learn-menu.js:
// the production CSP (script-src 'self') forbids inline scripts.
var GUIDED_VISITED_KEY = 'clockwork:guided-visited:v1';

function readGuidedVisited() {
  try {
    var raw = window.sessionStorage.getItem(GUIDED_VISITED_KEY);
    var parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter(function (slug) { return typeof slug === 'string'; })
      : [];
  } catch (error) {
    return null;
  }
}

function writeGuidedVisited(slugs) {
  try {
    window.sessionStorage.setItem(GUIDED_VISITED_KEY, JSON.stringify(slugs));
  } catch (error) {
    // Storage unavailable: progress simply does not persist.
  }
}

// Step page: record this visit.
var stepEl = document.querySelector('[data-guided-step]');
if (stepEl) {
  var visited = readGuidedVisited();
  var slug = stepEl.getAttribute('data-guided-step');
  if (visited !== null && slug && visited.indexOf(slug) === -1) {
    visited.push(slug);
    writeGuidedVisited(visited);
  }

  // Step sidebar: tick every step visited in this tab (session scope,
  // same store and semantics as the index). Course-mode ticks are
  // applied separately by course-mode.js through its data-course-row
  // and data-course-marker hooks on the same links.
  if (visited !== null) {
    Array.prototype.forEach.call(
      document.querySelectorAll('[data-guided-sidebar-link]'),
      function (link) {
        if (visited.indexOf(link.getAttribute('data-guided-sidebar-link')) === -1) return;
        link.setAttribute('data-visited', '');
        var marker = link.querySelector('[data-sidebar-visited]');
        if (marker) marker.hidden = false;
      },
    );
  }
}

// Guided index: show visited rows, progress count, and Continue action.
var progressEl = document.querySelector('[data-guided-progress]');
if (progressEl) {
  var rows = Array.prototype.slice.call(document.querySelectorAll('[data-guided-row]'));
  var seen = readGuidedVisited() || [];
  var visitedCount = 0;
  var nextRow = null;

  rows.forEach(function (row) {
    var rowSlug = row.getAttribute('data-guided-row');
    if (seen.indexOf(rowSlug) !== -1) {
      visitedCount += 1;
      row.setAttribute('data-visited', '');
      var marker = row.querySelector('.step-visited');
      if (marker) marker.hidden = false;
    } else if (!nextRow) {
      nextRow = row;
    }
  });

  if (visitedCount > 0) {
    progressEl.textContent = visitedCount + ' of ' + rows.length + ' steps visited';
    progressEl.hidden = false;
  }

  var continueLink = document.querySelector('[data-guided-continue]');
  if (continueLink && nextRow && visitedCount > 0) {
    continueLink.setAttribute('href', nextRow.getAttribute('href'));
    continueLink.textContent = 'Continue with ' + nextRow.getAttribute('data-guided-title');
  }

  var resetButton = document.querySelector('[data-guided-reset]');
  if (resetButton && visitedCount > 0) {
    resetButton.hidden = false;
    resetButton.addEventListener('click', function () {
      try {
        window.sessionStorage.removeItem(GUIDED_VISITED_KEY);
      } catch (error) {
        // Nothing to clear when storage is unavailable.
      }
      window.location.reload();
    });
  }
}
