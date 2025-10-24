import { r as reactExports, j as jsxRuntimeExports, c as createRoot, T as ThemeProvider } from "./styles-BEaiMM5V.js";
import "./browser-polyfill-C9RkmLtm.js";
function InPageApp({ host, shadowRoot }) {
  const contentRef = reactExports.useRef(null);
  const dragging = reactExports.useRef(false);
  const offset = reactExports.useRef({ x: 0, y: 0 });
  reactExports.useEffect(() => {
    const header = shadowRoot.querySelector(".header");
    if (!header) return;
    function onPointerDown(e) {
      var _a, _b;
      dragging.current = true;
      offset.current.x = e.clientX - host.getBoundingClientRect().left;
      offset.current.y = e.clientY - host.getBoundingClientRect().top;
      (_b = (_a = e.target).setPointerCapture) == null ? void 0 : _b.call(_a, e.pointerId);
    }
    function onPointerMove(e) {
      if (!dragging.current) return;
      host.style.left = `${e.clientX - offset.current.x}px`;
      host.style.top = `${e.clientY - offset.current.y}px`;
      host.style.right = "auto";
    }
    function onPointerUp(e) {
      dragging.current = false;
    }
    header.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      header.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [host, shadowRoot]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-window", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "header", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { flex: 1, fontWeight: 700 }, children: "My Ext — in page" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          className: "button",
          onClick: () => {
            host.remove();
          },
          children: "Close"
        }
      ) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "content", ref: contentRef, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { marginBottom: 8 }, children: "Welcome — this is mounted as a Shadow DOM window. It can safely maintain styles separate from page CSS." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "Tip: drag the header to move, close to remove." }) })
    ] })
  ] });
}
function listenForMount() {
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if ((msg == null ? void 0 : msg.type) === "MOUNT_APP") {
      mountIntoPage();
      sendResponse == null ? void 0 : sendResponse({ ok: true });
    }
    return false;
  });
}
let mounted = false;
function mountIntoPage() {
  if (mounted) return;
  mounted = true;
  const host = document.createElement("div");
  host.id = "my-ext-host";
  host.style.position = "fixed";
  host.style.top = "80px";
  host.style.right = "20px";
  host.style.zIndex = "2147483647";
  host.style.pointerEvents = "auto";
  document.documentElement.appendChild(host);
  const shadowRoot = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = `
    :host { all: initial; }
    .app-window { font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial; }
  `;
  shadowRoot.appendChild(style);
  const mountEl = document.createElement("div");
  shadowRoot.appendChild(mountEl);
  shadowRoot.__ORIGINAL_DOCUMENT__ = document;
  const root = createRoot(mountEl);
  root.render(
    /* @__PURE__ */ jsxRuntimeExports.jsx(ThemeProvider, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(InPageApp, { host, shadowRoot }) })
  );
}
listenForMount();
