/* A small formatting editor for "About you". The visitor sees bold, links and lists;
   the textarea behind it keeps the Markdown that goes into the member file.
   Without this script the plain textarea stays, and Markdown can be typed by hand. */
(function () {
  var area = document.querySelector('#cl-join textarea[name="description"]');
  if (!area) return;

  var box = document.createElement("div");
  box.className = "cl-editor";
  box.innerHTML =
    '<div class="cl-tools" role="toolbar" aria-label="Formatting">' +
    '<button type="button" data-do="bold" title="Bold"><b>B</b></button>' +
    '<button type="button" data-do="italic" title="Italic"><i>I</i></button>' +
    '<button type="button" data-do="insertUnorderedList" title="Bulleted list">List</button>' +
    '<button type="button" data-do="link" title="Link the selected text">Link</button>' +
    "</div>" +
    '<div class="cl-linkbar" hidden><input type="url" aria-label="Link address" placeholder="https://..."><button type="button">Add link</button></div>' +
    '<div class="cl-write" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="cl-about-label"></div>';
  area.hidden = true;
  area.after(box);

  var write = box.querySelector(".cl-write");
  var tools = box.querySelector(".cl-tools");
  var linkbar = box.querySelector(".cl-linkbar");
  var address = linkbar.querySelector("input");
  var picked = null; // the selected text, kept while the address is typed
  write.setAttribute("data-placeholder", area.placeholder);
  document.execCommand("defaultParagraphSeparator", false, "p");

  /* characters that Markdown or HTML would otherwise act on */
  function plain(text) {
    return text.replace(/\u00a0/g, " ").replace(/[\\`*_\[\]<>|]/g, "\\$&");
  }
  function inline(node) {
    if (node.nodeType === 3) return plain(node.textContent);
    if (node.nodeName === "BR") return "\n";
    var text = Array.prototype.map.call(node.childNodes, inline).join("");
    var mark = /^(B|STRONG)$/.test(node.nodeName) ? "**" : /^(I|EM)$/.test(node.nodeName) ? "*" : "";
    if (node.nodeName === "A") {
      var href = node.getAttribute("href").replace(/[()\s]/g, encodeURIComponent);
      return text.trim() ? "[" + text + "](" + href + ")" : "";
    }
    if (!mark || !text.trim()) return text;
    // the marks must hug the words, so spaces go outside them
    var parts = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
    return parts[1] + mark + parts[2] + mark + parts[3];
  }
  function markdown() {
    var blocks = [];
    var line = "";
    function end() {
      // a paragraph that starts like a heading or a list is meant as text
      if (line.trim()) blocks.push(line.trim().replace(/^([#+-])/, "\\$1").replace(/^(\d+)\./, "$1\\."));
      line = "";
    }
    function walk(node) {
      if (node.nodeName === "UL" || node.nodeName === "OL") {
        end();
        var items = Array.prototype.map.call(node.children, function (li) {
          return "- " + inline(li).trim().replace(/\n+/g, " ");
        });
        blocks.push(items.join("\n"));
      } else if (node.nodeName === "P" || node.nodeName === "DIV") {
        end();
        Array.prototype.forEach.call(node.childNodes, walk);
        end();
      } else {
        line += inline(node);
      }
    }
    Array.prototype.forEach.call(write.childNodes, walk);
    end();
    return blocks.join("\n\n");
  }
  function sync() {
    area.value = markdown();
    write.classList.toggle("cl-blank-text", !write.textContent && !write.querySelector("li"));
  }
  /* which of bold, italic and list apply where the cursor is */
  function states() {
    if (!write.contains(document.getSelection().anchorNode)) return;
    Array.prototype.forEach.call(tools.children, function (b) {
      if (b.dataset.do !== "link") b.setAttribute("aria-pressed", String(document.queryCommandState(b.dataset.do)));
    });
  }

  write.addEventListener("input", sync);
  document.addEventListener("selectionchange", states);
  /* pasted text arrives without the styling of the page it came from */
  write.addEventListener("paste", function (e) {
    e.preventDefault();
    document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
  });
  // pressing a tool must not take the selection away from the text
  tools.addEventListener("mousedown", function (e) {
    e.preventDefault();
  });
  tools.addEventListener("click", function (e) {
    var button = e.target.closest("button");
    if (!button) return;
    if (button.dataset.do === "link") {
      var selection = document.getSelection();
      picked = write.contains(selection.anchorNode) && !selection.isCollapsed ? selection.getRangeAt(0).cloneRange() : null;
      linkbar.hidden = !linkbar.hidden;
      if (!linkbar.hidden) address.focus();
      return;
    }
    write.focus();
    document.execCommand(button.dataset.do);
    sync();
    states();
    area.dispatchEvent(new Event("input", { bubbles: true }));
  });
  function addLink() {
    var url = address.value.trim();
    if (!url) return;
    if (!/^(https?:|mailto:)/i.test(url)) url = "https://" + url;
    write.focus();
    var selection = document.getSelection();
    if (picked) {
      selection.removeAllRanges();
      selection.addRange(picked);
      document.execCommand("createLink", false, url);
    } else {
      // nothing was selected: the address itself becomes the link
      var a = document.createElement("a");
      a.href = url;
      a.textContent = url;
      write.appendChild(a);
    }
    address.value = "";
    picked = null;
    linkbar.hidden = true;
    sync();
    area.dispatchEvent(new Event("input", { bubbles: true }));
  }
  linkbar.querySelector("button").addEventListener("click", addLink);
  address.addEventListener("input", function (e) {
    e.stopPropagation();
  });
  address.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault(); // otherwise the whole form is sent
      addLink();
    }
  });
  area.focus = function () {
    write.focus();
  };
  sync();
})();
