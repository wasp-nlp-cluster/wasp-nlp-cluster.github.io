(function () {
  var form = document.getElementById("cl-join");
  if (!form) return;
  var error = form.querySelector(".cl-error");
  var out = document.getElementById("cl-file");

  function value(name) {
    return form.elements[name].value.trim();
  }
  function areas() {
    return Array.prototype.slice.call(form.querySelectorAll('[name="areas"]:checked')).map(function (box) {
      return box.value;
    });
  }
  /* JSON strings are valid YAML strings, so quoting with JSON keeps any input safe */
  function quote(text) {
    return JSON.stringify(text);
  }
  function slug(name) {
    var s = name
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return s || "new-member";
  }
  /* people paste either a whole profile link or just the name in it */
  var profiles = {
    scholar: { key: "scholar_userid", from: /[?&]user=([\w-]+)/, ok: /^[\w-]{8,20}$/, say: "Paste your Google Scholar profile link, or the ID after user= in it." },
    linkedin: { key: "linkedin_username", from: /linkedin\.com\/in\/([^\/?#]+)/i, ok: /^[^\s\/:?#.]{2,100}$/, say: "Paste your LinkedIn profile link, or your username there." },
    twitter: { key: "twitter_username", from: /(?:twitter|x)\.com\/@?(\w+)/i, ok: /^\w{1,15}$/, say: "Paste your X profile link, or your username there." },
  };
  function handle(name) {
    var found = value(name).match(profiles[name].from);
    return found ? found[1] : value(name).replace(/^@/, "");
  }
  function link(name) {
    var text = value(name);
    return !text || /^https?:\/\//i.test(text) ? text : "https://" + text;
  }
  function file() {
    var github = value("github_username");
    var lines = ["---", "layout: member", "fullname: " + quote(value("fullname")), "position: " + quote(value("position")), "affiliation: " + quote(value("affiliation")), "state: current"];
    /* everything below is optional: a line is written only when it was filled in */
    function add(key, text) {
      if (text) lines.push(key + ": " + quote(text));
    }
    add("email", value("email"));
    add("working_on", value("working_on"));
    if (areas().length) lines.push("areas: [" + areas().join(", ") + "]");
    add("pronouns", value("pronouns"));
    add("website", link("website"));
    Object.keys(profiles).forEach(function (name) {
      add(profiles[name].key, handle(name));
    });
    add("github_username", github);
    add("image", link("image") || (github && "https://github.com/" + github + ".png"));
    add("description", value("description"));
    lines.push("---", "");
    return lines.join("\n");
  }
  function problem() {
    if (!value("fullname")) return ["fullname", "Add your name."];
    if (!value("affiliation")) return ["affiliation", "Add your university or company."];
    if (value("email") && !form.elements.email.checkValidity()) return ["email", "That email address does not look right."];
    if (!value("working_on")) return ["working_on", "Say in one line what you are working on."];
    if (value("description").length > 1200) return ["description", "About you is too long. Keep it under 1200 characters."];
    if (value("github_username") && !/^[a-z0-9-]{1,39}$/i.test(value("github_username"))) return ["github_username", "A GitHub username has only letters, numbers and hyphens."];
    var urls = ["website", "image"];
    for (var i = 0; i < urls.length; i++) {
      if (value(urls[i]) && !/^https?:\/\/[^\s\/]+\.[^\s]+$/i.test(link(urls[i]))) return [urls[i], "That link does not look right."];
    }
    var names = Object.keys(profiles);
    for (var j = 0; j < names.length; j++) {
      if (value(names[j]) && !profiles[names[j]].ok.test(handle(names[j]))) return [names[j], profiles[names[j]].say];
    }
    return null;
  }
  function refresh() {
    out.textContent = "_members/" + slug(value("fullname")) + ".md\n\n" + file();
  }

  form.addEventListener("change", function (event) {
    if (event.target.name === "areas" && areas().length > 3) {
      event.target.checked = false;
      error.textContent = "Pick at most three areas.";
    } else {
      error.textContent = "";
    }
    refresh();
  });
  form.addEventListener("input", refresh);
  document.getElementById("cl-preview").addEventListener("click", function () {
    refresh();
    out.hidden = !out.hidden;
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var bad = problem();
    if (bad) {
      error.textContent = bad[1];
      var field = form.elements[bad[0]];
      var more = field.closest("details");
      if (more) more.open = true;
      field.focus();
      return;
    }
    var url =
      "https://github.com/" +
      form.getAttribute("data-repo") +
      "/new/" +
      form.getAttribute("data-branch") +
      "?filename=" +
      encodeURIComponent("_members/" + slug(value("fullname")) + ".md") +
      "&value=" +
      encodeURIComponent(file());
    window.open(url, "_blank", "noopener");
  });
})();
