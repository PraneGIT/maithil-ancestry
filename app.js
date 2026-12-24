(function () {
  const data = window.ANCESTRY_DATA;

  // Tabs
  const tabs = document.querySelectorAll(".tab");
  const panels = document.querySelectorAll(".tab-panel");
  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabs.forEach((b) => b.classList.remove("active"));
      panels.forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
    });
  });

  // Render Tree with filter support
  const treeRoot = document.getElementById("tree-root");
  function renderTree(filter) {
    treeRoot.innerHTML = "";
    data.generations.forEach((gen) => {
      const visibleNodes = gen.nodes.filter((n) => {
        if (filter === "direct") return n.highlight || n.type === "panji" || n.type === "gap-card";
        if (filter === "verified") return n.type === "verified" || n.type === "panji";
        return true;
      });
      if (!visibleNodes.length) return;

      const row = document.createElement("div");
      row.className = "gen-row";

      const label = document.createElement("div");
      label.className = "gen-label";
      label.textContent = gen.label;
      row.appendChild(label);

      const nodesRow = document.createElement("div");
      nodesRow.className = "nodes-row";

      visibleNodes.forEach((n) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = `node-card ${n.type}${n.highlight ? " highlight" : ""}`;
        card.innerHTML = `
          <span class="node-badge">${n.badge}</span>
          <div class="node-name">${n.name}</div>
          <div class="node-deva">${n.deva}</div>
          <div class="node-sub">${n.sub}</div>
        `;
        card.addEventListener("click", () => openDrawer(n));
        nodesRow.appendChild(card);
      });

      row.appendChild(nodesRow);
      treeRoot.appendChild(row);

      if (gen.connector !== "none") {
        const conn = document.createElement("div");
        conn.className = `connector${gen.connector === "dashed" ? " dashed" : ""}`;
        treeRoot.appendChild(conn);
      }
    });
  }

  renderTree("all");

  document.querySelectorAll("#tree-filters .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll("#tree-filters .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      renderTree(chip.dataset.filter);
    });
  });

  // Render Co-Partition Table
  const copBody = document.getElementById("copartition-body");
  data.copartition.forEach((r) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.grove}</td>
      <td>${r.homestead}</td>
      <td><strong>${r.khata}</strong></td>
      <td>${r.raiyat}</td>
      <td>${r.father}</td>
      <td>${r.rel}</td>
    `;
    copBody.appendChild(tr);
  });

  // Render Land Cards
  const landWrap = document.getElementById("land-cards");
  data.landRecords.forEach((item) => {
    const div = document.createElement("div");
    div.className = "info-card";
    div.innerHTML = `
      <h3>${item.title}</h3>
      <div class="meta">${item.meta}</div>
      ${item.details.map((d) => `<p>${d}</p>`).join("")}
    `;
    landWrap.appendChild(div);
  });

  // Render Panji Lines
  const panjiWrap = document.getElementById("panji-lines");
  data.panjiLines.forEach((item) => {
    const div = document.createElement("div");
    div.className = "info-card";
    div.innerHTML = `
      <h3>${item.title}</h3>
      <div class="meta">${item.meta}</div>
      ${item.details.map((d) => `<p>${d}</p>`).join("")}
    `;
    panjiWrap.appendChild(div);
  });

  // Render Timeline
  const tlWrap = document.getElementById("timeline-list");
  data.timeline.forEach((item) => {
    const div = document.createElement("div");
    div.className = `tl-item ${item.kind}`;
    div.innerHTML = `
      <div class="tl-era">${item.era}</div>
      <div class="tl-title">${item.title}</div>
      <p class="tl-how"><strong>How we know:</strong> ${item.how}</p>
      <div class="tl-source"><strong>Source:</strong> ${item.source}</div>
    `;
    tlWrap.appendChild(div);
  });

  // Render Exhausted Archives
  const exhWrap = document.getElementById("exhausted-list");
  data.exhausted.forEach((item) => {
    const div = document.createElement("div");
    div.className = "info-card";
    div.innerHTML = `
      <h3>${item.title}</h3>
      <div class="meta">${item.meta}</div>
      ${item.details.map((d) => `<p>${d}</p>`).join("")}
    `;
    exhWrap.appendChild(div);
  });

  // Render Open Points
  const openWrap = document.getElementById("open-points");
  data.openPoints.forEach((o) => {
    const div = document.createElement("div");
    div.className = "step-item";
    div.innerHTML = `<span class="open-badge">${o.badge}</span><h3>${o.title}</h3><p>${o.body}</p>`;
    openWrap.appendChild(div);
  });

  // Render Next Steps
  const stepsWrap = document.getElementById("next-steps");
  data.nextSteps.forEach((s) => {
    const div = document.createElement("div");
    div.className = "step-item";
    div.innerHTML = `<h3>${s.title}</h3><p>${s.body}</p>`;
    stepsWrap.appendChild(div);
  });

  // Copy Hindi Query
  const copyBtn = document.getElementById("copy-btn");
  copyBtn.addEventListener("click", async () => {
    const text = document.getElementById("panjikar-block").textContent;
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = "Copied!";
      setTimeout(() => (copyBtn.textContent = "Copy Hindi Query"), 1800);
    } catch {
      copyBtn.textContent = "Select & Copy Above";
    }
  });

  // Drawer logic
  const drawer = document.getElementById("detail-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  const content = document.getElementById("drawer-content");
  const closeBtn = document.getElementById("drawer-close");

  function openDrawer(node) {
    content.innerHTML = `
      <span class="node-badge">${node.badge}</span>
      <h3>${node.name}</h3>
      <div class="deva-big">${node.deva}</div>
      <div class="field">
        <div class="field-label">Summary</div>
        <div>${node.sub}</div>
      </div>
      <div class="field">
        <div class="field-label">Primary Source</div>
        <div>${node.source}</div>
      </div>
      <div class="field">
        <div class="field-label">Verbatim Archival Record</div>
        <div class="verbatim">${node.verbatim}</div>
      </div>
      <div class="field">
        <div class="field-label">Research Notes</div>
        <div>${node.notes}</div>
      </div>
    `;
    drawer.classList.remove("hidden");
    backdrop.classList.remove("hidden");
    drawer.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    drawer.classList.add("hidden");
    backdrop.classList.add("hidden");
    drawer.setAttribute("aria-hidden", "true");
  }

  closeBtn.addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawer();
  });
})();
