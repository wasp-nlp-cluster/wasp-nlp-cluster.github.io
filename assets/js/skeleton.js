/* a placeholder shimmers where each photo will appear, until it has arrived */
(function () {
  Array.prototype.forEach.call(document.images, function (img) {
    if (img.complete) return;
    img.classList.add("cl-loading");
    function done() {
      img.classList.remove("cl-loading");
    }
    img.addEventListener("load", done);
    img.addEventListener("error", done);
  });
})();
