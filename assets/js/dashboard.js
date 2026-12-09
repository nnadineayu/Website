let data = [],
  tab = "",
  askId = null;
const KAT = ["Peserta", "Panitia", "Tamu"];
const post = (a, body) =>
  api("api/attendees.php?action=" + a, {
    method: "POST",
    body: JSON.stringify(body || {}),
  });

ensureApiReady().then(() => {
  const expLink = $('a[href*="action=export"]');
  if (expLink) expLink.href = apiUrl("api/attendees.php?action=export");
});

async function load() {
  try {
    data = await api("api/attendees.php");
    render();
  } catch (e) {
    if (e.status === 401) location.replace("index.html");
    else $("#msg").textContent = e.message;
  }
}
function render() {
  const had = data.filter((p) => p.hadir).length,
    tot = data.length,
    pct = tot ? Math.round((had / tot) * 100) : 0;
  $("#sTot").textContent = tot;
  $("#sHad").textContent = had;
  $("#sBel").textContent = tot - had;
  $("#sPct").textContent = pct + "%";
  $("#pb").style.width = pct + "%";
  const tabs = $("#tabs");
  tabs.replaceChildren();
  ["", ...KAT].forEach((k) => {
    const n = k ? data.filter((p) => p.kategori === k) : data;
    tabs.append(
      h(
        "button",
        {
          cls: "sm" + (k === tab ? " on" : ""),
          on: {
            click: () => {
              tab = k;
              render();
            },
          },
        },
        (k || "Semua") +
          " (" +
          n.filter((p) => p.hadir).length +
          "/" +
          n.length +
          ")",
      ),
    );
  });
  const q = $("#q").value.trim().toLowerCase(),
    fs = $("#fs").value;
  const rows = data.filter(
    (p) =>
      (!tab || p.kategori === tab) &&
      (!fs || String(p.hadir) === fs) &&
      (!q ||
        (p.nama + " " + p.instansi + " " + p.jabatan)
          .toLowerCase()
          .includes(q)),
  );
  const tb = $("#tb");
  tb.replaceChildren();
  $("#empty").hidden = rows.length > 0;
  rows.forEach((p) => {
    const t = p.hadir && p.waktu_hadir ? p.waktu_hadir.slice(11, 16) : "";
    const info = h("td", {});
    if (p.foto)
      info.append(
        h("img", {
          cls: "ph",
          src: apiUrl(p.foto),
          alt: "Bukti kehadiran",
          on: { click: (e) => e.target.classList.toggle("big") },
        }),
      );
    info.append(p.instansi || p.jabatan || "–");
    if (p.hp) info.append(h("br"), h("small", {}, p.hp));
    tb.append(
      h(
        "tr",
        {},
        h("td", {}, h("b", {}, p.nama)),
        h("td", {}, h("span", { cls: "pill " + p.kategori }, p.kategori)),
        info,
        h(
          "td",
          {},
          h(
            "span",
            { cls: p.hadir ? "hadir" : "belum" },
            p.hadir ? "Hadir " + t : "Belum hadir",
          ),
        ),
        h(
          "td",
          { style: "white-space:nowrap;text-align:right" },
          h(
            "button",
            {
              cls: "sm" + (p.hadir ? " out" : ""),
              on: {
                click: async () => {
                  await post("toggle", { id: p.id });
                  load();
                },
              },
            },
            p.hadir ? "Batalkan" : "Check-in",
          ),
          " ",
          h(
            "button",
            {
              cls: "sm out",
              title: "Hapus",
              on: {
                click: async () => {
                  if (askId === p.id) {
                    askId = null;
                    await post("delete", { id: p.id });
                    load();
                  } else {
                    askId = p.id;
                    render();
                    setTimeout(() => {
                      if (askId === p.id) {
                        askId = null;
                        render();
                      }
                    }, 3000);
                  }
                },
              },
            },
            askId === p.id ? "Yakin?" : "✕",
          ),
        ),
      ),
    );
  });
}
$("#q").oninput = render;
$("#fs").onchange = render;
$("#logout").onclick = async () => {
  await api("api/auth.php?action=logout");
  location.replace("index.html");
};
$("#imp").onclick = () => $("#file").click();
$("#file").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const fd = new FormData();
  fd.append("file", f);
  try {
    const r = await api("api/attendees.php?action=import", {
      method: "POST",
      body: fd,
    });
    $("#msg").textContent =
      "✓ " +
      r.imported +
      " data diimpor, " +
      r.skipped +
      " dilewati (duplikat).";
    load();
  } catch (err) {
    $("#msg").textContent = err.message;
  }
  e.target.value = "";
};
let rc = false;
$("#rst").onclick = async () => {
  if (!rc) {
    rc = true;
    $("#rst").textContent = "Klik lagi untuk konfirmasi";
    setTimeout(() => {
      rc = false;
      $("#rst").textContent = "Reset kehadiran";
    }, 3000);
    return;
  }
  rc = false;
  $("#rst").textContent = "Reset kehadiran";
  await post("reset");
  $("#msg").textContent = "Semua status kehadiran direset.";
  load();
};
load();
setInterval(load, 10000);
