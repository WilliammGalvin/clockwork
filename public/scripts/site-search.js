// Site search overlay for the header (see BaseLayout). Plain public
// file: the production CSP in vercel.json (script-src 'self') forbids
// inline scripts. The index is fetched lazily from /search-index.json,
// built at build time by src/pages/search-index.json.ts.
//
// Lifecycle: Cmd/Ctrl+K or `/` (outside a field), the header toggle, or
// the backdrop/Close button open and close a centred dialog over a
// blurred backdrop. Open focuses the combobox input and traps Tab
// inside the (two tabbable) dialog controls; close returns focus to
// the invoking element, falling back to the toggle. Enter/exit runs
// over 240ms/150ms in CSS under `prefers-reduced-motion: no-preference`
// (opacity-only cross-fade otherwise); the exit timer below must stay
// just past those durations so `hidden` lands after the fade.
(function () {
  var toggle = document.getElementById('site-search-toggle');
  var panel = document.getElementById('site-search-panel');
  var backdrop = document.getElementById('site-search-backdrop');
  var closeButton = document.getElementById('site-search-close');
  var input = document.getElementById('site-search-input');
  var resultsList = document.getElementById('site-search-results');
  var status = document.getElementById('site-search-status');
  if (!toggle || !panel || !input || !resultsList || !status) return;

  var index = null;
  var indexPromise = null;
  var activeIndex = -1;
  var current = [];
  var isOpen = false;
  var returnFocus = null;
  var closeTimer = null;

  function openSearch(invoker) {
    if (isOpen) {
      input.focus();
      return;
    }
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    var candidate = invoker || document.activeElement;
    returnFocus =
      candidate &&
      candidate !== document.body &&
      !panel.contains(candidate) &&
      typeof candidate.focus === 'function'
        ? candidate
        : toggle;
    isOpen = true;
    toggle.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    panel.classList.remove('is-closing');
    // Force reflow so the enter transition runs from the rest state.
    void panel.offsetWidth;
    panel.classList.add('is-open');
    loadIndex();
    input.focus();
  }

  function closeSearch() {
    if (!isOpen) return;
    isOpen = false;
    toggle.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    panel.classList.remove('is-open');
    panel.classList.add('is-closing');
    var target =
      returnFocus && document.contains(returnFocus) ? returnFocus : toggle;
    target.focus();
    var delay = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
      ? 165
      : 135;
    closeTimer = setTimeout(function () {
      panel.hidden = true;
      panel.classList.remove('is-closing');
      closeTimer = null;
    }, delay);
  }

  // Tabbable controls inside the dialog. Result links carry
  // tabindex="-1" (combobox active-descendant pattern: focus stays in
  // the input), so they are not tab stops and stay out of the trap.
  function dialogFocusables() {
    var nodes = panel.querySelectorAll('button, input');
    var list = [];
    for (var i = 0; i < nodes.length; i++) {
      if (!nodes[i].disabled && nodes[i].tabIndex >= 0) list.push(nodes[i]);
    }
    return list;
  }

  function loadIndex() {
    if (index || indexPromise) return indexPromise;
    indexPromise = fetch('/search-index.json')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        index = Array.isArray(data) ? data : [];
        if (!input.value.trim()) render('');
        else runSearch(input.value);
      })
      .catch(function () {
        status.textContent = 'Search index could not be loaded.';
      });
    return indexPromise;
  }

  function matches(entry, query) {
    var haystack = (entry.title + ' ' + entry.group + ' ' + entry.snippet).toLowerCase();
    return query
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .every(function (term) { return haystack.indexOf(term) !== -1; });
  }

  function titleMatches(entry, query) {
    var title = entry.title.toLowerCase();
    return query.toLowerCase().split(/\s+/).filter(Boolean)
      .every(function (term) { return title.indexOf(term) !== -1; });
  }

  function render(query) {
    var q = (query || '').trim();
    current = !index ? [] : q ? index
      .filter(function (e) { return matches(e, q); })
      .sort(function (a, b) {
        var ta = titleMatches(a, q) ? 0 : 1;
        var tb = titleMatches(b, q) ? 0 : 1;
        return ta - tb;
      })
      .slice(0, 8) : [];
    activeIndex = current.length ? 0 : -1;
    resultsList.textContent = '';
    current.forEach(function (entry, i) {
      var li = document.createElement('li');
      li.className = 'site-search-result' + (i === activeIndex ? ' is-active' : '');
      // role="none" makes the wrapper transparent so the option
      // anchor is owned by the listbox (axe aria-required-parent).
      li.setAttribute('role', 'none');
      // The option role sits on the anchor itself: an option wrapping
      // a link is nested-interactive (axe serious) now that the
      // overlay is audited in its open state.
      var a = document.createElement('a');
      a.className = 'site-search-result-link';
      a.href = entry.href;
      a.tabIndex = -1;
      a.setAttribute('role', 'option');
      a.setAttribute('id', 'site-search-result-' + i);
      a.setAttribute('aria-selected', String(i === activeIndex));
      var title = document.createElement('span');
      title.className = 'site-search-result-title';
      title.textContent = entry.title;
      var meta = document.createElement('span');
      meta.className = 'site-search-result-meta';
      meta.textContent = entry.group + (entry.snippet ? ' · ' + entry.snippet : '');
      a.appendChild(title);
      a.appendChild(meta);
      li.appendChild(a);
      resultsList.appendChild(li);
    });
    input.setAttribute('aria-expanded', String(current.length > 0));
    syncActiveDescendant();
    if (!q) status.textContent = '';
    else if (!index) status.textContent = 'Loading search index.';
    else if (current.length === 0) status.textContent = 'No results for "' + q + '".';
    else status.textContent = current.length + (current.length === 1 ? ' result' : ' results');
  }

  function syncActiveDescendant() {
    var items = resultsList.children;
    for (var i = 0; i < items.length; i++) {
      var on = i === activeIndex;
      items[i].classList.toggle('is-active', on);
      var link = items[i].querySelector('a');
      if (link) link.setAttribute('aria-selected', String(on));
    }
    if (activeIndex >= 0) {
      input.setAttribute('aria-activedescendant', 'site-search-result-' + activeIndex);
      if (items[activeIndex]) items[activeIndex].scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  }

  function runSearch(value) {
    if (!index) {
      loadIndex();
      status.textContent = 'Loading search index.';
      return;
    }
    render(value);
  }

  toggle.addEventListener('click', function () {
    if (isOpen) closeSearch();
    else openSearch(toggle);
  });

  if (backdrop) {
    backdrop.addEventListener('click', function () {
      closeSearch();
    });
  }
  if (closeButton) {
    closeButton.addEventListener('click', function () {
      closeSearch();
    });
  }

  input.addEventListener('input', function () {
    runSearch(input.value);
  });

  input.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowDown' && current.length) {
      event.preventDefault();
      activeIndex = Math.min(activeIndex + 1, current.length - 1);
      syncActiveDescendant();
    } else if (event.key === 'ArrowUp' && current.length) {
      event.preventDefault();
      activeIndex = Math.max(activeIndex - 1, 0);
      syncActiveDescendant();
    } else if (event.key === 'Enter' && activeIndex >= 0 && current[activeIndex]) {
      event.preventDefault();
      window.location.href = current[activeIndex].href;
    }
  });

  function isTypingTarget(target) {
    return (
      !!target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    );
  }

  document.addEventListener('keydown', function (event) {
    // Cmd/Ctrl+K toggles the overlay from anywhere.
    if (
      (event.metaKey || event.ctrlKey) &&
      !event.altKey &&
      event.key.toLowerCase() === 'k'
    ) {
      event.preventDefault();
      if (isOpen) closeSearch();
      else openSearch(document.activeElement);
      return;
    }
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      closeSearch();
      return;
    }
    if (isOpen && event.key === 'Tab') {
      var list = dialogFocusables();
      if (!list.length) return;
      var first = list[0];
      var last = list[list.length - 1];
      if (!panel.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }
    // `/` opens search, but never hijacks typing in a field.
    if (
      !isOpen &&
      event.key === '/' &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !isTypingTarget(event.target)
    ) {
      event.preventDefault();
      openSearch(event.target);
    }
  });
})();
