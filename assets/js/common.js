<<<<<<< HEAD
const API_BASE =
  "https://coins-attachments-remain-firewall.trycloudflare.com/expo";
=======
const API_BASE = "http://localhost/expo";
>>>>>>> 2f8ba31bb68e8a233a2c94341f07e5c90c2028c0

const $ = (s) => document.querySelector(s);
function apiUrl(path) {
  return /^https?:\/\//i.test(path)
    ? path
    : API_BASE.replace(/\/+$/, "") + "/" + path.replace(/^\/+/, "");
}
async function api(url, opt = {}) {
  const r = await fetch(apiUrl(url), { credentials: "include", ...opt });
  const t = await r.text();
  let d;
  try {
    d = JSON.parse(t);
  } catch {
    throw new Error(
      "Server tidak merespons dengan benar. Pastikan Apache, MySQL, dan Cloudflare Tunnel menyala.",
    );
  }
  if (!r.ok)
    throw Object.assign(new Error(d.error || "Terjadi kesalahan"), {
      status: r.status,
    });
  return d;
}
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in props || {}) {
    if (k === "cls") e.className = props[k];
    else if (k === "on")
      for (const ev in props.on) e.addEventListener(ev, props.on[ev]);
    else e[k] = props[k];
  }
  kids.forEach((c) => e.append(c));
  return e;
}
