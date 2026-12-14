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
  function file() {
    var github = value("github_username");
    var lines = ["---", "layout: member", "fullname: " + quote(value("fullname")), "position: " + quote(value("position")), "affiliation: " + quote(value("affiliation")), "state: current"];
    if (value("email")) lines.push("email: " + quote(value("email")));
    lines.push("working_on: " + quote(value("working_on")));
    lines.push("areas: [" + areas().join(", ") + "]");
    if (github) {
      lines.push("github_username: " + quote(github));
      lines.push("image: " + quote("https://github.com/" + github + ".png"));
    }
    lines.push("---", "");
    return lines.join("\n");
  }
  function problem() {
    if (!value("fullname")) return ["fullname", "Add your name."];
    if (!value("affiliation")) return ["affiliation", "Add your university or company."];
    if (value("email") && !form.elements.email.checkValidity()) return ["email", "That email address does not look right."];
    if (!value("working_on")) return ["working_on", "Say in one line what you are working on."];
    if (value("github_username") && !/^[a-z0-9-]{1,39}$/i.test(value("github_username"))) return ["github_username", "A GitHub username has only letters, numbers and hyphens."];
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
      form.elements[bad[0]].focus();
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
