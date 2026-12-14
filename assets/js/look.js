(function () {
  var fonts = [["bricolage", "Bricolage", "\"Bricolage Grotesque\""], ["geist", "Geist", "\"Geist\""], ["journal", "Newsreader", "\"Newsreader\""], ["hanken", "Hanken", "\"Hanken Grotesk\""]];
  var colors = [["blueprint", "Blueprint", "#1d5bb8"], ["jade", "Jade", "#0a7354"], ["vermilion", "Vermilion", "#c2410c"], ["mulberry", "Mulberry", "#8b2a68"]];
  var root = document.documentElement;
  var link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Figtree:wght@400..800&family=Geist:wght@400..800&family=Geist+Mono:wght@500..700&family=IBM+Plex+Mono:wght@500;600;700&family=Newsreader:opsz,wght@6..72,400..700&display=swap";
  link.onload = function () {
    document.fonts.ready.then(announce);
  };
  document.head.appendChild(link);

  function announce() {
    window.dispatchEvent(new Event("cl-look"));
  }
  /* only an explicit pick is saved, so a new default still reaches everyone else */
  var chosen = { font: "hanken", color: "vermilion" };
  [
    ["font", fonts],
    ["color", colors],
  ].forEach(function (pair) {
    var saved = null;
    try {
      saved = localStorage.getItem("cl-" + pair[0]);
    } catch (e) {}
    if (
      pair[1].some(function (item) {
        return item[0] === saved;
      })
    )
      chosen[pair[0]] = saved;
  });

  var box = document.createElement("div");
  box.className = "cl-look";
  var panel = document.createElement("div");
  panel.className = "cl-look-panel";
  function group(title, kind, items) {
    var p = document.createElement("p");
    p.textContent = title;
    var row = document.createElement("div");
    items.forEach(function (item) {
      var b = document.createElement("button");
      b.type = "button";
      if (kind === "color") {
        var dot = document.createElement("i");
        dot.style.background = item[2];
        b.appendChild(dot);
      } else {
        b.style.fontFamily = item[2];
      }
      b.appendChild(document.createTextNode(item[1]));
      b.dataset.value = item[0];
      b.onclick = function () {
        chosen[kind] = item[0];
        try {
          localStorage.setItem("cl-" + kind, item[0]);
        } catch (e) {}
        crossFade();
      };
      row.appendChild(b);
    });
    panel.appendChild(p);
    panel.appendChild(row);
    return row;
  }
  var rows = { font: group("Fonts", "font", fonts), color: group("Colors", "color", colors) };
  var toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "cl-look-toggle";
  toggle.innerHTML = '<span aria-hidden="true">Aa</span><i aria-hidden="true"></i>';
  toggle.setAttribute("aria-haspopup", "true");
  toggle.setAttribute("aria-expanded", "false");
  /* fetch the fonts when the panel opens, so a pick does not jump from a stand-in font */
  var warmed = false;
  function warm() {
    if (warmed || !document.fonts.load) return;
    warmed = true;
    ["Bricolage Grotesque", "Figtree", "Geist", "Geist Mono", "Newsreader", "IBM Plex Mono"].forEach(function (name) {
      document.fonts.load('400 1em "' + name + '"');
      document.fonts.load('700 1em "' + name + '"');
    });
  }
  /* old look fades into the new one; browsers without view transitions just switch */
  var latest = null;
  function crossFade() {
    if (!document.startViewTransition) return apply();
    root.classList.add("cl-switching");
    var transition = document.startViewTransition(apply);
    latest = transition;
    transition.finished.finally(function () {
      if (latest === transition) root.classList.remove("cl-switching");
    });
  }
  function open(yes) {
    if (yes) warm();
    box.classList.toggle("cl-open", yes);
    toggle.setAttribute("aria-expanded", String(yes));
  }
  toggle.onclick = function () {
    open(!box.classList.contains("cl-open"));
  };
  document.addEventListener("click", function (e) {
    if (!box.contains(e.target)) open(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !box.classList.contains("cl-open")) return;
    open(false);
    toggle.focus();
  });
  function apply() {
    var names = [];
    ["font", "color"].forEach(function (kind) {
      root.setAttribute("data-" + kind, chosen[kind]);
      Array.prototype.forEach.call(rows[kind].children, function (b) {
        var on = b.dataset.value === chosen[kind];
        b.setAttribute("aria-pressed", String(on));
        if (on) names.push(b.textContent);
      });
    });
    var label = "Fonts and colors: " + names.join(", ");
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    announce();
    document.fonts.ready.then(announce);
  }
  box.appendChild(toggle);
  box.appendChild(panel);
  var bar = document.getElementById("cl-look-slot");
  if (!bar) return;
  bar.appendChild(box);
  apply();
})();
