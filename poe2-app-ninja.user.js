// ==UserScript==
// @name         POE2 Trade Assistant: actualizar desde poe.ninja
// @namespace    poe2-trade-assistant
// @version      1.0.0
// @description  Cuando la app abre tu personaje en poe.ninja, toma el código de Path of Building y las misiones, los manda a la app y cierra la pestaña.
// @match        https://poe.ninja/*
// @match        https://amatojoaquin.github.io/poe2-trade-assistant/*
// @match        http://localhost:5173/*
// @match        http://127.0.0.1:5173/*
// @downloadURL  https://amatojoaquin.github.io/poe2-trade-assistant/poe2-app-ninja.user.js
// @updateURL    https://amatojoaquin.github.io/poe2-trade-assistant/poe2-app-ninja.user.js
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict'
  // En la app: solo avisa que el script está instalado.
  if (location.hostname !== 'poe.ninja') {
    document.documentElement.dataset.poe2Ninja = '1'
    return
  }
  // En poe.ninja: solo actúa en la pestaña que abrió la app (link con #poe2-app).
  if (location.hash !== '#poe2-app' || !window.opener) return

  const send = (data) => { window.opener.postMessage({ source: 'poe2-app-ninja', v: 1, ...data }, '*') }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  const code = () => document.querySelector('input[aria-label="Import code for Path of Building"]')?.value?.trim() || ''

  async function run() {
    let t = 0
    while (!code() && t < 60) { await sleep(500); t++ } // espera a que la página cargue el personaje (máx. 30 s)
    if (!code()) return send({ error: 'poe.ninja no mostró el código del personaje. ¿Tu perfil es público en pathofexile.com?' })
    await sleep(2500) // poe.ninja puede traer una versión más nueva del personaje apenas se abre ("Live")
    // Misiones: vista "All" de Quest Rewards.
    const all = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'All')
    if (all && all.getAttribute('aria-pressed') !== 'true') { all.click(); await sleep(500) }
    const head = [...document.querySelectorAll('button,h2,h3')].find((e) => e.textContent.trim() === 'Quest Rewards')
    let sec = head
    while (sec && !/^Act 1$/m.test(sec.innerText)) sec = sec.parentElement
    const txt = sec?.innerText || ''
    const quests = txt.includes('Act 1') ? txt.slice(txt.search(/^Act 1$/m)) : ''
    send({ code: code(), quests })
    await sleep(300)
    window.close()
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run)
  else run()
})()
