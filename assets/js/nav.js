/* the menu button on small screens */
(function () {
  var button = document.querySelector(".site-menu");
  var nav = document.getElementById("site-nav");
  if (!button || !nav) return;
  function set(open) {
    nav.classList.toggle("open", open);
    button.setAttribute("aria-expanded", String(open));
  }
  document.addEventListener("click", function (e) {
    if (nav.classList.contains("open") && !nav.contains(e.target) && !button.contains(e.target)) set(false);
  });

  button.addEventListener("click", function () {
    set(!nav.classList.contains("open"));
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !nav.classList.contains("open")) return;
    set(false);
    button.focus();
  });
})();
