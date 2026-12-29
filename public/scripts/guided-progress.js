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

// Checked-understanding Stage 3 reads the course-mode stores owned by
// course-mode.js (Stage 1 adds the checked list there). Assumed contract,
// read defensively: localStorage 'clockwork:course-mode:checked' holds a
// JSON array of step slugs in check order (oldest first), keyed like
// 'clockwork:course-mode:visited'; entries may also be objects carrying a
// slug, and the value may be absent or unparsable. Course mode on/off
// lives under 'clockwork:course-mode:enabled' ('1' while on).
var COURSE_ENABLED_KEY = 'clockwork:course-mode:enabled';
var COURSE_VISITED_KEY = 'clockwork:course-mode:visited';
var COURSE_CHECKED_KEY = 'clockwork:course-mode:checked';

function readCourseSlugs(key) {
  try {
    var raw = window.localStorage.getItem(key);
    var parsed = raw ? JSON.parse(raw) : [];
    var list = Array.isArray(parsed)
      ? parsed
      : parsed && Array.isArray(parsed.checked)
        ? parsed.checked
        : parsed && Array.isArray(parsed.visited)
          ? parsed.visited
          : [];
    var seen = {};
    var slugs = [];
    list.forEach(function (entry) {
      var slug =
        typeof entry === 'string'
          ? entry
          : entry && typeof entry.slug === 'string'
            ? entry.slug
            : null;
      if (slug && !seen[slug]) {
        seen[slug] = true;
        slugs.push(slug);
      }
    });
    return slugs;
  } catch (error) {
    return [];
  }
}

function courseModeOn() {
  try {
    return window.localStorage.getItem(COURSE_ENABLED_KEY) === '1';
  } catch (error) {
    return false;
  }
}

function rowPartName(row) {
  var name =
    row.getAttribute('data-guided-part-name') ||
    row
      .getAttribute('data-guided-row')
      .replace(/-/g, ' ')
      .replace(/^./, function (ch) { return ch.toUpperCase(); });
  return name.charAt(0).toLowerCase() + name.slice(1);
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

  // Sidebar emphasis (Stage 3): with course mode on and stored course
  // data, underline the first unchecked step as the one to check next.
  // Course-mode checked ticks themselves are applied by course-mode.js.
  if (courseModeOn()) {
    var checkedSlugs = readCourseSlugs(COURSE_CHECKED_KEY);
    var courseVisitedSlugs = readCourseSlugs(COURSE_VISITED_KEY);
    if (checkedSlugs.length > 0 || courseVisitedSlugs.length > 0) {
      var sidebarLinks = document.querySelectorAll('[data-course-row]');
      for (var i = 0; i < sidebarLinks.length; i += 1) {
        var link = sidebarLinks[i];
        var linkSlug = link.getAttribute('data-course-row');
        if (checkedSlugs.indexOf(linkSlug) !== -1) continue;
        link.setAttribute('data-course-next', '');
        var title = link.querySelector('.guided-sidebar-title');
        if (title && !title.querySelector('[data-course-next-note]')) {
          var note = document.createElement('span');
          note.className = 'guided-sidebar-sr';
          note.setAttribute('data-course-next-note', '');
          note.textContent = 'Next to check: ';
          title.insertBefore(note, title.firstChild);
        }
        break;
      }
    }
  }
}

// Guided index: show visited rows, progress count, and Continue action.
// Continue targeting (Stage 3): session visits keep today's behaviour
// (first unvisited this tab). With course mode on and stored course data,
// the target is the first unchecked step instead, and returning after a
// gap (stored data, nothing visited yet this tab) adds a one-line
// re-entry offer to re-check the oldest checked step.
var progressEl = document.querySelector('[data-guided-progress]');
if (progressEl) {
  var rows = Array.prototype.slice.call(document.querySelectorAll('[data-guided-row]'));
  var continueLink = document.querySelector('[data-guided-continue]');
  var reentryEl = document.querySelector('[data-return-reentry]');
  var defaultHref = continueLink ? continueLink.getAttribute('href') : null;
  var defaultText = continueLink ? continueLink.textContent : null;

  function rowForSlug(slug) {
    for (var r = 0; r < rows.length; r += 1) {
      if (rows[r].getAttribute('data-guided-row') === slug) return rows[r];
    }
    return null;
  }

  function oldestCheckedRow(checkedSlugs) {
    for (var c = 0; c < checkedSlugs.length; c += 1) {
      var row = rowForSlug(checkedSlugs[c]);
      if (row) return row;
    }
    return null;
  }

  function applyGuidedIndex() {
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

    if (continueLink) {
      continueLink.setAttribute('href', defaultHref);
      continueLink.textContent = defaultText;
    }
    if (reentryEl) {
      reentryEl.hidden = true;
      reentryEl.textContent = '';
    }

    var on = courseModeOn();
    var checkedSlugs = on ? readCourseSlugs(COURSE_CHECKED_KEY) : [];
    var courseVisitedSlugs = on ? readCourseSlugs(COURSE_VISITED_KEY) : [];
    var checkedCount = 0;
    var courseVisitedCount = 0;
    rows.forEach(function (row) {
      var slug = row.getAttribute('data-guided-row');
      if (checkedSlugs.indexOf(slug) !== -1) checkedCount += 1;
      if (courseVisitedSlugs.indexOf(slug) !== -1) courseVisitedCount += 1;
    });
    var courseActive = on && (checkedCount > 0 || courseVisitedCount > 0);

    if (continueLink && courseActive) {
      var firstUnchecked = null;
      rows.forEach(function (row) {
        if (!firstUnchecked && checkedSlugs.indexOf(row.getAttribute('data-guided-row')) === -1) {
          firstUnchecked = row;
        }
      });
      if (firstUnchecked) {
        continueLink.setAttribute('href', firstUnchecked.getAttribute('href'));
        continueLink.textContent =
          'Continue with ' + firstUnchecked.getAttribute('data-guided-title');
      } else {
        var oldest = oldestCheckedRow(checkedSlugs);
        if (oldest) {
          continueLink.setAttribute('href', oldest.getAttribute('href'));
          continueLink.textContent = 'Re-check the ' + rowPartName(oldest);
        }
      }
    } else if (continueLink && nextRow && visitedCount > 0) {
      continueLink.setAttribute('href', nextRow.getAttribute('href'));
      continueLink.textContent = 'Continue with ' + nextRow.getAttribute('data-guided-title');
    }

    // Re-entry after a gap: stored checks from an earlier session (none
    // of this tab's session visits yet), course mode on.
    if (reentryEl && courseActive && checkedCount > 0 && visitedCount === 0) {
      var oldestChecked = oldestCheckedRow(checkedSlugs);
      if (oldestChecked) {
        var openedOnly = 0;
        rows.forEach(function (row) {
          var slug = row.getAttribute('data-guided-row');
          if (
            courseVisitedSlugs.indexOf(slug) !== -1 &&
            checkedSlugs.indexOf(slug) === -1
          ) {
            openedOnly += 1;
          }
        });
        var recheckLink = document.createElement('a');
        recheckLink.setAttribute('href', oldestChecked.getAttribute('href'));
        recheckLink.textContent = 'Re-check the ' + rowPartName(oldestChecked);
        reentryEl.textContent =
          checkedCount +
          ' of ' +
          rows.length +
          ' checked' +
          (openedOnly > 0 ? ', ' + openedOnly + ' opened but not checked. ' : '. ');
        reentryEl.appendChild(recheckLink);
        reentryEl.appendChild(document.createTextNode(' when you like.'));
        reentryEl.hidden = false;
      }
    }
  }

  applyGuidedIndex();
  // Course mode toggles in-page (course-mode.js) re-apply the target.
  window.addEventListener('clockwork:course-mode-changed', applyGuidedIndex);

  var resetButton = document.querySelector('[data-guided-reset]');
  if (resetButton) {
    var seenAtLoad = readGuidedVisited() || [];
    if (seenAtLoad.length > 0) {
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
}
