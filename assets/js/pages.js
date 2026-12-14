(function () {
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  /* gentle entrance for blocks as they come into view */
  if (!still && "IntersectionObserver" in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("cl-hidden");
        seen.unobserve(entry.target);
      });
    });
    all(".cl-reveal").forEach(function (el) {
      el.classList.add("cl-hidden");
      seen.observe(el);
    });
  }

  /* events: live ticket and ready-made event file */
  var event = document.getElementById("cl-event");
  if (event) {
    var ticket = document.getElementById("cl-ticket");
    var error = event.querySelector(".cl-error");
    var value = function (name) {
      return event.elements[name].value.trim();
    };
    var put = function (key, text) {
      var el = ticket.querySelector('[data-t="' + key + '"]');
      if (el.textContent === text) return;
      el.textContent = text;
      if (!still && el.animate) el.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
    };
    var draw = function () {
      var date = value("date") ? new Date(value("date") + "T12:00:00Z") : null;
      put("day", date ? String(date.getUTCDate()) : "?");
      put("month", date ? date.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }) : "Pick a date");
      put("category", value("category"));
      put("title", value("title") || "Your event");
      put("when", value("from") + " to " + value("to") + ", " + value("location_type"));
      put("host", "Hosted by " + (value("host") || "you"));
    };
    /* offset of Swedish time on that day, so summer time is right */
    var offset = function (date) {
      var noon = new Date(date + "T12:00:00Z");
      var hour = +new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Europe/Stockholm" }).format(noon);
      return "+0" + (hour - 12) + ":00";
    };
    event.addEventListener("input", function () {
      error.textContent = "";
      draw();
    });
    event.addEventListener("change", draw);
    event.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = !value("title")
        ? ["title", "Give the event a title."]
        : !value("date")
          ? ["date", "Pick a date."]
          : !value("from") || !value("to") || value("to") <= value("from")
            ? ["to", "The end time must be after the start time."]
            : !value("host")
              ? ["host", "Add your name as host."]
              : null;
      if (bad) {
        error.textContent = bad[1];
        event.elements[bad[0]].focus();
        return;
      }
      var q = JSON.stringify;
      var zone = offset(value("date"));
      var file = [
        "---",
        "layout: event",
        "title: " + q(value("title")),
        "category: " + q(value("category")),
        "start: " + value("date") + "T" + value("from") + ":00" + zone,
        "end: " + value("date") + "T" + value("to") + ":00" + zone,
        "host: " + q(value("host")),
        "location_type: " + q(value("location_type")),
        "location: " + q(value("location")),
        "short_description: " + q(value("short_description")),
        "---",
        "",
      ].join("\n");
      var slug = value("title").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "event";
      window.open("https://github.com/" + event.dataset.repo + "/new/" + event.dataset.branch + "?filename=" + encodeURIComponent("_events/" + value("date") + "-" + slug + ".md") + "&value=" + encodeURIComponent(file), "_blank", "noopener");
    });
    draw();
  }

  /* collaboration: springy wires from what you came for to the ways in */
  var net = document.getElementById("cl-net");
  if (net) {
    var buttons = all("[data-intent]", net);
    var groups = all("[data-group]", net);
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    net.insertBefore(canvas, net.firstChild);
    var ctx = canvas.getContext("2d");
    var wires = [0, 1, 2, 3].map(function () {
      return { y: null, v: 0 };
    });
    var active = buttons[0];
    var running = false;
    var draw2 = function () {
      var box = net.getBoundingClientRect();
      var ratio = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(box.width * ratio) || canvas.height !== Math.round(box.height * ratio)) {
        canvas.width = Math.round(box.width * ratio);
        canvas.height = Math.round(box.height * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, box.width, box.height);
      var from = active.getBoundingClientRect();
      var x1 = from.right - box.left;
      var y1 = from.top + from.height / 2 - box.top;
      var list = net.querySelector('[data-group="' + active.dataset.intent + '"]');
      var moving = false;
      all("li", list).forEach(function (li, i) {
        var to = li.getBoundingClientRect();
        var x2 = to.left - box.left;
        var goal = to.top + to.height / 2 - box.top;
        var w = wires[i];
        if (x2 <= x1) return; /* stacked layout: no room for wires */
        if (w.y === null || still) w.y = still ? goal : y1;
        w.v = (w.v + (goal - w.y) * 0.09) * 0.8;
        w.y = still ? goal : w.y + w.v;
        if (Math.abs(goal - w.y) > 0.4 || Math.abs(w.v) > 0.4) moving = true;
        var mid = (x1 + x2) / 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.bezierCurveTo(mid, y1, mid, w.y, x2, w.y);
        ctx.strokeStyle = getComputedStyle(net).getPropertyValue("--cl-accent").trim();
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.arc(x2, w.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
      running = moving;
      if (moving) requestAnimationFrame(draw2);
    };
    var kick = function () {
      if (!running) {
        running = true;
        requestAnimationFrame(draw2);
      }
    };
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        active = button;
        buttons.forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === button));
        });
        groups.forEach(function (g) {
          g.hidden = g.dataset.group !== button.dataset.intent;
        });
        kick();
      });
    });
    addEventListener("cl-look", kick);
    if ("ResizeObserver" in window) new ResizeObserver(kick).observe(net);
    kick();
  }

  /* contact: write the email for you */
  var mail = document.getElementById("cl-mail");
  if (mail) {
    var topic = new URLSearchParams(location.search).get("topic");
    all('[name="topic"]', mail).forEach(function (radio) {
      if (radio.value === topic) radio.checked = true;
    });
    mail.addEventListener("submit", function (e) {
      e.preventDefault();
      var message = mail.elements.message.value.trim();
      var out = mail.querySelector(".cl-error");
      if (!message) {
        out.textContent = "Write a short message first.";
        mail.elements.message.focus();
        return;
      }
      out.textContent = "";
      var subject = mail.querySelector('[name="topic"]:checked').dataset.subject;
      var name = mail.elements.name.value.trim();
      location.href = "mailto:" + mail.dataset.to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(message + (name ? "\n\n" + name : ""));
    });
  }
})();
