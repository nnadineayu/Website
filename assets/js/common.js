const REMOTE_CONFIG_URL =
  "https://gist.githubusercontent.com/nnadineayu/31c3bd09aaef7073c7a2118752849650/raw/63f3c8177361eaea3a2200c4b1b35f8cd6c6ad17/expo-config.json";

let API_BASE = "";

let apiConfigPromise = null;

function ensureApiReady() {
  if (!apiConfigPromise) {
    apiConfigPromise = (async () => {
      try {
        const res = await fetch(`${REMOTE_CONFIG_URL}?t=${Date.now()}`);
        if (res.ok) {
          const cfg = await res.json();
          if (cfg.api_base_url) {
            API_BASE = cfg.api_base_url.trim().replace(/\/+$/, "");
          }
        }
      } catch (e) {
        // Tetap gunakan fallback jika gagal memuat config dari Gist
      }
    })();
  }
  return apiConfigPromise;
}

const $ = (s) => document.querySelector(s);

function apiUrl(path) {
  return /^https?:\/\//i.test(path)
    ? path
    : API_BASE.replace(/\/+$/, "") + "/" + path.replace(/^\/+/, "");
}

async function api(url, opt = {}) {
  await ensureApiReady();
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
