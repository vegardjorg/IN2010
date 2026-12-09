// Skriver en HTML-fil til PDF med headless Chrome over CDP (Page.printToPDF).
// Bruk: node pdf.cjs <html> <pdf>
// Sjekker også (i utskriftsmodus) om noe stikker ut over sidebredden, og skriver det ut som «OVERFLYT».
// Chrome startes med egen profil under %TEMP% (navn med «-cdp») og lukkes alltid i finally:
// først Browser.close over CDP, så taskkill /T /F på pid, så slettes profilen.
"use strict";
const { spawn, spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const [htmlFil, pdfFil] = process.argv.slice(2).map((p) => path.resolve(p));
  if (!htmlFil || !pdfFil) { console.error("Bruk: node pdf.cjs <html> <pdf>"); process.exit(2); }
  const prof = fs.mkdtempSync(path.join(process.env.TEMP || os.tmpdir(), "hefte2010-cdp-"));
  let chrome = null, ws = null, send = null;
  try {
    chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
      "--remote-debugging-port=0", "--user-data-dir=" + prof, "about:blank"], { stdio: "ignore" });
    const portFil = path.join(prof, "DevToolsActivePort");
    let linjer = null;
    for (let i = 0; i < 400 && !linjer; i++) {
      try {
        if (fs.existsSync(portFil)) {
          const l = fs.readFileSync(portFil, "utf8").trim().split(/\r?\n/);
          if (l.length >= 2 && l[1]) linjer = l;
        }
      } catch (e) { /* Chrome skriver fila akkurat nå; prøv igjen */ }
      if (!linjer) await sleep(100);
    }
    if (!linjer) throw new Error("Chrome startet ikke (fant ikke DevToolsActivePort)");
    ws = new WebSocket("ws://127.0.0.1:" + linjer[0] + linjer[1]);
    await new Promise((ok, feil) => { ws.onopen = ok; ws.onerror = feil; });
    let id = 0; const vent = {}; const lyttere = [];
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && vent[m.id]) { vent[m.id](m); delete vent[m.id]; }
      else if (m.method) lyttere.forEach((f) => f(m));
    };
    send = (method, params = {}, sessionId) => new Promise((ok, feil) => {
      const i = ++id;
      vent[i] = (m) => (m.error ? feil(new Error(method + ": " + m.error.message)) : ok(m.result));
      const msg = { id: i, method, params }; if (sessionId) msg.sessionId = sessionId;
      ws.send(JSON.stringify(msg));
    });
    const { targetId } = await send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    const s = (m, p) => send(m, p, sessionId);
    await s("Page.enable");
    await s("Runtime.enable");
    const lastet = new Promise((ok) => lyttere.push((m) => { if (m.method === "Page.loadEventFired" && m.sessionId === sessionId) ok(); }));
    await s("Page.navigate", { url: "file:///" + htmlFil.replace(/\\/g, "/") });
    await lastet;
    await s("Runtime.evaluate", { expression: "document.fonts.ready.then(() => 1)", awaitPromise: true });

    // Overflytsjekk: utskriftsmedia, bredde = A4 minus marger (210 − 16 − 14 = 180 mm)
    await s("Emulation.setEmulatedMedia", { media: "print" });
    await s("Emulation.setDeviceMetricsOverride", { width: Math.round(180 / 25.4 * 96), height: 1100, deviceScaleFactor: 1, mobile: false });
    await sleep(200);
    const r = await s("Runtime.evaluate", { returnByValue: true, expression: `(() => {
      const B = document.body.getBoundingClientRect().right + 0.5, ut = [];
      document.querySelectorAll('section *').forEach(e => {
        if (e.closest('.mk')) return;
        const b = e.getBoundingClientRect();
        const indre = e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible';
        if (b.width && (b.right > B || indre || (e.tagName === 'PRE' && e.scrollWidth > e.clientWidth + 1))) {
          const sek = e.closest('section'); const h = sek && sek.querySelector('h2');
          ut.push((h ? h.textContent.replace(/QQ\\w+QQ/g, '').trim().slice(0, 40) : '?') + ' | ' + e.tagName + ' | ' + (e.textContent || '').trim().slice(0, 60));
        }
      });
      return ut.slice(0, 40);
    })()` });
    (r.result.value || []).forEach((x) => console.log("OVERFLYT: " + x));
    await s("Emulation.clearDeviceMetricsOverride");
    await s("Emulation.setEmulatedMedia", { media: "" });

    const pdf = await s("Page.printToPDF", { preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false });
    fs.writeFileSync(pdfFil, Buffer.from(pdf.data, "base64"));
  } finally {
    try { if (send) await Promise.race([send("Browser.close"), sleep(3000)]); } catch (e) { /* allerede lukket */ }
    try { if (ws) ws.close(); } catch (e) { /* ignorer */ }
    if (chrome && chrome.pid) spawnSync("taskkill", ["/T", "/F", "/PID", String(chrome.pid)], { stdio: "ignore" });
    // Reserve: drep alle Chrome-prosesser som bruker akkurat denne profilen (f.eks. hvis Chrome startet
    // seg selv på nytt under en annen pid før vi rakk å koble til).
    spawnSync("powershell", ["-NoProfile", "-NonInteractive", "-Command",
      "Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\" | Where-Object { $_.CommandLine -like '*" +
      path.basename(prof) + "*' } | ForEach-Object { try { Stop-Process -Id $_.ProcessId -Force -ErrorAction Stop } catch {} }"],
      { stdio: "ignore", timeout: 20000 });
    for (let i = 0; i < 40 && fs.existsSync(prof); i++) {
      try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { await sleep(250); }
    }
    if (fs.existsSync(prof)) {
      // Windows slipper filene i profilen litt etter at Chrome er drept. Slett den fra en løsrevet
      // hjelpeprosess som venter litt, så node kan avslutte nå.
      const rydd = spawn("cmd.exe", ["/d", "/c", "ping -n 21 127.0.0.1 >nul & rmdir /s /q \"" + prof + "\""],
        { detached: true, stdio: "ignore", windowsHide: true });
      rydd.unref();
    }
  }
}

main().then(() => process.exit(0), (e) => { console.error("FEIL:", e.message); process.exit(1); });
