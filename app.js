/* FOUNDRY-BUILT · PDF Editor (basic) — Foundry Tools (web). Uses PdfReadCore (+ZipCore).
   Stamp text onto an existing PDF's pages (signatures, notes, dates) while keeping the
   original content. Pick a page, click to place, type. All local. */
(function () {
  "use strict";
  const { el, download, dropzone, readFile } = RW;
  const app = document.getElementById("app");
  let doc = null, overlays = [];

  function render() {
    const dz = el("div.rw-drop", null, "Drop a PDF to annotate, or click to choose.");
    dropzone(dz, load, { accept: ".pdf,application/pdf" });
    app.replaceChildren(el("div.rw-card", null, dz, el("div", { id: "editor", style: { marginTop: ".8rem" } })));
    document.getElementById("rw-year").textContent = new Date().getFullYear();
  }
  async function load(files) {
    doc = PdfReadCore.load(new Uint8Array(await readFile(files[0], "buffer")));
    overlays = doc.pageNums.map(() => []);
    editor();
  }
  function editor() {
    document.getElementById("editor").replaceChildren(
      el("p.rw-note", null, `${doc.pageNums.length} page(s). Add text stamps below (top-left origin, in points; A4 ≈ 595×842).`),
      el("div", { id: "stamps" }),
      el("div.rw-row", { style: { marginTop: ".6rem" } },
        el("button.rw-btn.ghost", { onclick: addStamp }, "+ Add text stamp"),
        el("button.rw-btn", { onclick: save }, "Apply & download")));
    stampsUI();
  }
  let rows = [];
  function addStamp() { rows.push({ page: 1, x: 72, y: 72, size: 14, text: "Signed" }); stampsUI(); }
  function stampsUI() {
    const wrap = document.getElementById("stamps");
    wrap.replaceChildren(...rows.map((r, i) => el("div.rw-row", { style: { marginBottom: ".4rem", flexWrap: "wrap" } },
      lbl("Page", el("input", { type: "number", min: "1", max: doc.pageNums.length, value: r.page, style: { maxWidth: "70px" }, oninput: e => r.page = +e.target.value })),
      lbl("X", el("input", { type: "number", value: r.x, style: { maxWidth: "70px" }, oninput: e => r.x = +e.target.value })),
      lbl("Y", el("input", { type: "number", value: r.y, style: { maxWidth: "70px" }, oninput: e => r.y = +e.target.value })),
      lbl("Size", el("input", { type: "number", value: r.size, style: { maxWidth: "70px" }, oninput: e => r.size = +e.target.value })),
      el("input", { type: "text", value: r.text, placeholder: "Text", style: { flex: "1", minWidth: "120px" }, oninput: e => r.text = e.target.value }),
      el("button.rw-btn.ghost", { onclick: () => { rows.splice(i, 1); stampsUI(); } }, "✕"))));
  }
  function lbl(t, c) { return el("label", { style: { display: "flex", gap: ".25rem", alignItems: "center", fontSize: ".85rem", fontWeight: "600" } }, t, c); }
  function save() {
    overlays = doc.pageNums.map(() => []);
    for (const r of rows) { const pi = Math.min(doc.pageNums.length, Math.max(1, r.page)) - 1; overlays[pi].push({ x: r.x, y: r.y, size: r.size, text: r.text, color: [0, 0, 0] }); }
    const out = PdfReadCore.stamp(doc, overlays);
    download(new Blob([out], { type: "application/pdf" }), "edited.pdf");
  }
  render();
})();
