(function () {
  var list = document.querySelector(".cl-members");
  if (!list) return;
  var add = list.querySelector(".cl-add");
  var tiles = Array.prototype.slice.call(list.querySelectorAll("li[data-areas]"));
  /* shuffle so that nobody is always first */
  for (var i = tiles.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = tiles[i];
    tiles[i] = tiles[j];
    tiles[j] = t;
  }
  tiles.forEach(function (li) {
    list.insertBefore(li, add);
  });
  var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var empty = document.querySelector("[data-empty]");
  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      var id = button.getAttribute("data-filter");
      var shown = 0;
      tiles.forEach(function (li) {
        var match = !id || li.getAttribute("data-areas").split(" ").indexOf(id) > -1;
        var was = li.hidden;
        li.hidden = !match;
        if (match && was && li.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          li.animate([{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], { duration: 220, delay: Math.min(shown, 8) * 25, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" });
        }
        if (match) shown++;
      });
      buttons.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === button));
      });
      empty.hidden = shown > 0;
    });
  });
})();
