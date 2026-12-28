// Learn dropdown behaviour for the site header (see BaseLayout).
// Kept as a plain public file: the production CSP in vercel.json
// (script-src 'self') forbids inline scripts, and Astro inlines
// bundled scripts that are small enough.
var learnButton = document.querySelector('.nav-dropdown-button');
var learnMenu = document.getElementById('learn-menu');
if (learnButton && learnMenu) {
  var setOpen = function (open) {
    learnButton.setAttribute('aria-expanded', String(open));
    learnMenu.hidden = !open;
  };
  learnButton.addEventListener('click', function () {
    setOpen(learnMenu.hidden !== false);
  });
  document.addEventListener('click', function (event) {
    if (
      !learnMenu.hidden &&
      !(event.target instanceof Element && event.target.closest('.nav-item--dropdown'))
    ) {
      setOpen(false);
    }
  });
  // Tabbing past the last item (or back out) closes the menu, so it
  // never stays open over the page while focus is elsewhere.
  var dropdownItem = learnButton.closest('.nav-item--dropdown');
  if (dropdownItem) {
    dropdownItem.addEventListener('focusout', function (event) {
      if (
        event.relatedTarget instanceof Node &&
        !dropdownItem.contains(event.relatedTarget)
      ) {
        setOpen(false);
      }
    });
  }
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !learnMenu.hidden) {
      setOpen(false);
      learnButton.focus();
    }
  });
}
