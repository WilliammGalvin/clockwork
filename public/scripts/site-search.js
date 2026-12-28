// Site search for the header (see BaseLayout). Plain public file: the
// production CSP in vercel.json (script-src 'self') forbids inline
// scripts. The index is fetched lazily from /search-index.json, built at
// build time by src/pages/search-index.json.ts.
(function () {
  var toggle = document.getElementById('site-search-toggle');
  var panel = document.getElementById('site-search-panel');
  var input = document.getElementById('site-search-input');
  var resultsList = document.getElementById('site-search-results');
  var status = document.getElementById('site-search-status');
  if (!toggle || !panel || !input || !resultsList || !status) return;

  var index = null;
  var indexPromise = null;
  var activeIndex = -1;
  var current = [];

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open) {
      loadIndex();
      input.focus();
    } else {
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
    }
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
      li.setAttribute('role', 'option');
      li.setAttribute('id', 'site-search-result-' + i);
      li.setAttribute('aria-selected', String(i === activeIndex));
      var a = document.createElement('a');
      a.className = 'site-search-result-link';
      a.href = entry.href;
      a.tabIndex = -1;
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
      items[i].setAttribute('aria-selected', String(on));
    }
    if (activeIndex >= 0) input.setAttribute('aria-activedescendant', 'site-search-result-' + activeIndex);
    else input.removeAttribute('aria-activedescendant');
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
    setOpen(panel.hidden);
  });

  input.addEventListener('input', function () {
    runSearch(input.value);
  });

  input.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      toggle.focus();
    } else if (event.key === 'ArrowDown' && current.length) {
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

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !panel.hidden && document.activeElement !== input) {
      setOpen(false);
      toggle.focus();
    }
  });
})();
