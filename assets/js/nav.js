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

  var glide = document.createElement("i");
  glide.className = "site-glide";
  glide.setAttribute("aria-hidden", "true");
  nav.prepend(glide);
  nav.addEventListener("pointerover", function (e) {
    var link = e.target.closest("a");
    if (!link || e.pointerType !== "mouse") return;
    // the first time it appears in place; after that it slides
    glide.style.transition = glide.classList.contains("on") ? "" : "opacity 0.15s ease";
    var right = nav.clientWidth - link.offsetLeft - link.offsetWidth;
    var bottom = nav.clientHeight - link.offsetTop - link.offsetHeight;
    glide.style.clipPath =
      "inset(" + link.offsetTop + "px " + right + "px " + bottom + "px " + link.offsetLeft + "px round 99px)";
    glide.classList.add("on");
  });
  nav.addEventListener("pointerleave", function () {
    glide.classList.remove("on");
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
