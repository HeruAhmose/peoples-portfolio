import fs from "node:fs/promises";

const CDP_HTTP = "http://127.0.0.1:9222";
const BASE = "http://127.0.0.1:4173/peoples-portfolio/";
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

class CDP {
  constructor(url) {
    this.url = url;
    this.id = 0;
    this.pending = new Map();
  }
  async open() {
    this.ws = new WebSocket(this.url);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", event => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const pending = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error
          ? pending.reject(
              new Error(`${pending.method}: ${JSON.stringify(msg.error)}`)
            )
          : pending.resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, method });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const result = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.text || "evaluation failed");
    }
    return result.result.value;
  }
  close() {
    this.ws?.close();
  }
}

async function waitForEval(cdp, expression, attempts = 40) {
  for (let i = 0; i < attempts; i++) {
    if (await cdp.eval(expression)) return true;
    await sleep(100);
  }
  throw new Error(`Timed out waiting for browser condition: ${expression}`);
}

// Public control viewport contract (actual Chromium; no external navigation).
const viewportButtonAudit = [];
async function auditPublicControls(scope, selector) {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [844, 390],
    [1440, 1000],
  ]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const items = await cdp.eval(`(async () => {
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const root=document.querySelector(${JSON.stringify(selector)});
      if (!root) return [{missingRoot:true}];
      const controls=[...root.querySelectorAll('button:not([disabled]),a[href],summary,input:not([disabled]),[role="button"]')].filter(a=>a.getClientRects().length&&getComputedStyle(a).visibility!=='hidden'&&!a.closest('[hidden],[inert],[aria-hidden="true"]'));
      const observed=[];
      for (const a of controls) {
        const before=a.getBoundingClientRect();
        const label=(a.getAttribute('aria-label')||a.innerText||a.textContent||a.getAttribute('title')||a.tagName).trim().slice(0,100);
        a.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
        a.focus({preventScroll:true});
        await new Promise(resolve=>requestAnimationFrame(resolve));
        const r=a.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2, hit=document.elementFromPoint(x,y);
        observed.push({label,tag:a.tagName,initial:{x:before.left,y:before.top,w:before.width,h:before.height},rect:{x:r.left,y:r.top,w:r.width,h:r.height},focus:document.activeElement===a,within:x>=0&&x<innerWidth&&y>=0&&y<innerHeight,hit:hit===a||a.contains(hit),hitTag:hit?.tagName,hitClass:typeof hit?.className==='string'?hit.className:null,documentOverflow:document.documentElement.scrollWidth>innerWidth+2});
      }
      return observed;
    })()`);
    viewportButtonAudit.push({ scope, width, height, items });
  }
  await cdp.send("Emulation.clearDeviceMetricsOverride");
}
function verifyPublicControls() {
  const failures = [];
  for (const sample of viewportButtonAudit) {
    for (const item of sample.items) {
      if (
        item.missingRoot ||
        !item.focus ||
        !item.within ||
        !item.hit ||
        item.rect.w <= 0 ||
        item.rect.h <= 0 ||
        item.documentOverflow
      )
        failures.push({
          scope: sample.scope,
          width: sample.width,
          height: sample.height,
          ...item,
        });
    }
  }
  console.log(
    "PUBLIC_CONTROL_VIEWPORT_AUDIT",
    JSON.stringify({ samples: viewportButtonAudit, failures })
  );
  if (failures.length)
    throw new Error(
      "PUBLIC_CONTROL_VIEWPORT_OBSTRUCTION " + JSON.stringify(failures)
    );
  console.log("PUBLIC_CONTROL_VIEWPORT_AUDIT=PASS");
}
const portalModule = await fetch(BASE + "trai-portal-sfx-v1.js");
if (!portalModule.ok || !(await portalModule.text()).includes("TRAIPortalSFX"))
  throw new Error("Portal sound module missing from Peoples build");

const targets = await (await fetch(`${CDP_HTTP}/json/list`)).json();
const target = targets.find(item => item.type === "page");
if (!target?.webSocketDebuggerUrl) throw new Error("No Chrome page target");
const cdp = new CDP(target.webSocketDebuggerUrl);
await cdp.open();

try {
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
    source: `(() => {
      const Native = window.AudioContext || window.webkitAudioContext;
      window.__peoplesAudioProbe = { contexts: 0, oscillators: 0 };
      if (Native) {
        const Wrapped = new Proxy(Native, {
          construct(Target, args) {
            const ctx = new Target(...args);
            window.__peoplesAudioProbe.contexts++;
            const nativeOscillator = ctx.createOscillator.bind(ctx);
            ctx.createOscillator = (...oscArgs) => {
              window.__peoplesAudioProbe.oscillators++;
              return nativeOscillator(...oscArgs);
            };
            return ctx;
          }
        });
        window.AudioContext = Wrapped;
        if (window.webkitAudioContext) window.webkitAudioContext = Wrapped;
      }
      const nativeRaf = window.requestAnimationFrame.bind(window);
      window.__peoplesMotionProbe = { callbacks: 0 };
      window.requestAnimationFrame = callback => nativeRaf(time => {
        window.__peoplesMotionProbe.callbacks++;
        return callback(time);
      });
    })();`,
  });

  await cdp.send("Page.navigate", { url: BASE });
  await sleep(900);

  const introStart = await cdp.eval(`(() => ({
    probe: window.__peoplesAudioProbe,
    motion: window.__peoplesMotionProbe,
    introStep: document.querySelector('[data-peoples-intro-step]')?.dataset.peoplesIntroStep,
    canvas: !!document.querySelector('[data-peoples-intro-step] canvas'),
    mounted: document.documentElement.dataset.peoplesAppMounted,
    overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth)
  }))()`);
  const validIntroStart = ["1", "2"].includes(introStart.introStep);
  if (
    introStart.probe.contexts !== 0 ||
    introStart.probe.oscillators !== 0 ||
    !validIntroStart ||
    introStart.mounted !== "true" ||
    introStart.overflow > 1
  ) {
    throw new Error(`intro contract ${JSON.stringify(introStart)}`);
  }

  const rafBefore = introStart.motion.callbacks;
  await sleep(300);
  const rafAfter = await cdp.eval(`window.__peoplesMotionProbe.callbacks`);
  if (introStart.canvas && rafAfter <= rafBefore) {
    throw new Error(
      `LatticeIgnition motion loop did not advance: ${rafBefore} -> ${rafAfter}`
    );
  }

  await cdp.eval(
    `document.querySelector('button[aria-label="Skip the opening sequence"]')?.click(); true`
  );
  await waitForEval(
    cdp,
    `!!document.querySelector('[data-peoples-sound]')`,
    60
  );
  await sleep(150);

  const initial = await cdp.eval(`(() => {
    const b = document.querySelector('[data-peoples-sound]');
    return {
      state: b?.dataset.peoplesSound,
      pressed: b?.getAttribute('aria-pressed'),
      probe: window.__peoplesAudioProbe,
      mounted: document.documentElement.dataset.peoplesAppMounted,
      overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth)
    };
  })()`);
  if (
    initial.state !== "off" ||
    initial.pressed !== "false" ||
    initial.probe.contexts !== 0 ||
    initial.probe.oscillators !== 0 ||
    initial.mounted !== "true" ||
    initial.overflow > 1
  ) {
    throw new Error(`initial contract ${JSON.stringify(initial)}`);
  }

  await cdp.eval(
    `document.querySelector('[data-peoples-sound]')?.click(); true`
  );
  await sleep(220);
  const afterEnable = await cdp.eval(`(() => ({
    state: document.querySelector('[data-peoples-sound]')?.dataset.peoplesSound,
    probe: window.__peoplesAudioProbe
  }))()`);
  if (
    afterEnable.state !== "on" ||
    afterEnable.probe.contexts < 1 ||
    afterEnable.probe.oscillators < 1
  ) {
    throw new Error(
      `sound did not explicitly enable ${JSON.stringify(afterEnable)}`
    );
  }

  const beforeNav = afterEnable.probe.oscillators;
  await cdp.eval(
    `([...document.querySelectorAll('nav button')].find(button => button.textContent.includes('3D GALLERY')))?.click(); true`
  );
  await sleep(650);
  const afterNav = await cdp.eval(`(() => ({
    path: location.pathname,
    probe: window.__peoplesAudioProbe
  }))()`);
  if (
    afterNav.probe.contexts < 1 ||
    afterNav.probe.oscillators !== beforeNav + 2 ||
    !afterNav.path.endsWith("/gallery")
  ) {
    throw new Error(
      `navigation SFX/route failed ${JSON.stringify({ beforeNav, afterNav })}`
    );
  }

  await waitForEval(
    cdp,
    `document.documentElement.dataset.traiV5Internal !== "true"`
  );
  const beforeRepeat = afterNav.probe.oscillators;
  await cdp.eval(
    `([...document.querySelectorAll('nav button')].find(button => button.textContent.includes('3D GALLERY')))?.click(); true`
  );
  const repeat = await cdp.eval(`(() => ({
    path: location.pathname,
    cueCount: window.__peoplesAudioProbe.oscillators,
    transition: document.documentElement.dataset.traiV5Internal
  }))()`);
  if (
    !repeat.path.endsWith("/gallery") ||
    repeat.cueCount !== beforeRepeat ||
    repeat.transition === "true"
  ) {
    throw new Error(
      `current-section interaction replayed effects ${JSON.stringify(repeat)}`
    );
  }

  await cdp.eval(
    `document.querySelector('[data-peoples-sound]')?.click(); true`
  );
  await sleep(150);
  const mutedBefore = await cdp.eval(`window.__peoplesAudioProbe.oscillators`);
  await cdp.eval(
    `document.querySelector('button[aria-label="Open H.K. Assistant"]')?.click(); true`
  );
  await sleep(250);
  const mutedAfter = await cdp.eval(`window.__peoplesAudioProbe.oscillators`);
  if (mutedAfter !== mutedBefore) {
    throw new Error(`mute failed ${mutedBefore}->${mutedAfter}`);
  }

  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await cdp.send("Page.navigate", { url: BASE });
  await sleep(900);
  const reducedIntro = await cdp.eval(`(() => ({
    media: matchMedia('(prefers-reduced-motion: reduce)').matches,
    intro: !!document.querySelector('[data-peoples-intro-step]'),
    canvas: !!document.querySelector('[data-peoples-intro-step] canvas'),
    probe: window.__peoplesAudioProbe
  }))()`);
  if (
    !reducedIntro.media ||
    reducedIntro.canvas ||
    reducedIntro.probe.contexts !== 0
  ) {
    throw new Error(
      `reduced-motion intro contract ${JSON.stringify(reducedIntro)}`
    );
  }

  if (!reducedIntro.intro) throw new Error("reduced-motion intro missing");
  await waitForEval(cdp, `!!document.querySelector('.trai-v5-launcher')`, 60);
  await cdp.eval(`document.querySelector('.trai-v5-launcher').click(); true`);
  await waitForEval(
    cdp,
    `!!document.querySelector('dialog.trai-v5-dialog[open]')`
  );
  // R01 companion links: exercise actual hosted Chromium DOM and native keyboard activation.
  // Deliberately prevent the final navigation in this audit only, after checking
  // whether application handlers intercepted it. No production endpoint is invoked.
  const companionExpected = [
    {
      id: "nu-ta-meri",
      label: "Nu Ta Meri · Meridian arrival",
      url: "https://heruahmose.github.io/trai-portfolio/nu-ta-meri/#meridian-arrival",
    },
    {
      id: "trai-coin",
      label: "TRAI Coin · Decision ledger",
      url: "https://heruahmose.github.io/trai-portfolio/trai-coin/#decision-ledger",
    },
    {
      id: "aether-public-lab",
      label: "Aether Genesis · Public resonance lab",
      url: "https://heruahmose.github.io/trai-portfolio/research/#aether-resonance-lab",
    },
    {
      id: "living-blueprint",
      label: "The Living Blueprint · Venture directory",
      url: "https://heruahmose.github.io/trai-portfolio/studio/index.html#ventures",
    },
  ];
  const companionResults = [];
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  for (const width of [320, 390, 1440]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height: width === 320 ? 568 : width === 390 ? 844 : 1000,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const links = await cdp.eval(
      `Array.from(document.querySelectorAll('dialog[open] .trai-v5-companions a')).map(a => ({id:a.dataset.traiEstateId,label:a.textContent,url:a.getAttribute('href')}))`
    );
    if (JSON.stringify(links) !== JSON.stringify(companionExpected))
      throw new Error(
        "Estate companion identity mismatch at " +
          width +
          ": " +
          JSON.stringify(links)
      );
    for (const item of companionExpected) {
      const rect = await cdp.eval(`(() => {
        const a = document.querySelector('dialog[open] .trai-v5-companions a[data-trai-estate-id="' + ${JSON.stringify(item.id)} + '"]');
        a.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}); a.focus({preventScroll:true});
        const r = a.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        window.__companionActivation = null;
        a.addEventListener('click',event=>{
          window.__companionActivation={trusted:event.isTrusted,defaultPrevented:event.defaultPrevented,href:a.getAttribute('href')};
          event.preventDefault();
        },{once:true});
        return {focus:document.activeElement===a,hit:hit===a||a.contains(hit),width:r.width,height:r.height,left:r.left,right:r.right,viewport:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth+2};
      })()`);
      if (
        !rect.focus ||
        !rect.hit ||
        rect.height < 43 ||
        rect.width <= 0 ||
        rect.left < -1 ||
        rect.right > rect.viewport + 2 ||
        rect.overflow
      )
        throw new Error(
          "Estate companion focus/reflow failure " +
            width +
            " " +
            item.id +
            ": " +
            JSON.stringify(rect)
        );
      await cdp.send("Input.dispatchKeyEvent", {
        type: "keyDown",
        key: "Enter",
        code: "Enter",
        windowsVirtualKeyCode: 13,
      });
      await cdp.send("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: "Enter",
        code: "Enter",
        windowsVirtualKeyCode: 13,
      });
      const activation = await cdp.eval(`window.__companionActivation`);
      if (
        !activation?.trusted ||
        activation.defaultPrevented ||
        activation.href !== item.url
      )
        throw new Error(
          "Estate companion native activation was intercepted: " +
            JSON.stringify(activation)
        );
      companionResults.push({ width, id: item.id, rect, activation });
    }
  }
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  console.log(
    "TRAI_COMPANION_NATIVE_LINKS=PASS (12 trusted keyboard activations; 320/390/1440; reduced motion)",
    JSON.stringify(companionResults)
  );

  await waitForEval(
    cdp,
    `(() => {
      const portal = document.querySelector('dialog.trai-v5-observatory[open]');
      const selected = portal?.querySelector('.trai-v5-world[aria-pressed="true"]');
      const scene = portal?.querySelector('svg[data-portal-scene]');
      return portal?.querySelector('#trai-v5-title')?.textContent === 'The Observatory' &&
        portal.querySelector('.trai-v5-head__kicker')?.textContent === 'WORLD PORTAL / THE LIVING BLUEPRINT' &&
        !!selected?.dataset.worldId && scene?.dataset.portalScene === selected.dataset.worldId;
    })()`
  );
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  });
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  });
  await waitForEval(
    cdp,
    `!document.querySelector('dialog.trai-v5-dialog[open]') &&
      document.activeElement.matches('.trai-v5-launcher')`
  );
  if (
    !(await cdp.eval(`!!document.querySelector('[data-peoples-intro-step]')`))
  )
    throw new Error("Escape from portal skipped the underlying intro");

  await cdp.eval(`(() => {
    const intro = document.querySelector('[data-peoples-intro-step]');
    const controls = Array.from(intro.querySelectorAll("button:not([disabled])"))
      .filter(control => control.getClientRects().length > 0);
    controls.at(-1).focus();
    window.__peoplesIntroFirstControl = controls[0];
    return true;
  })()`);
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: "Tab",
    code: "Tab",
    windowsVirtualKeyCode: 9,
  });
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key: "Tab",
    code: "Tab",
    windowsVirtualKeyCode: 9,
  });
  if (
    !(await cdp.eval(
      `document.activeElement === window.__peoplesIntroFirstControl`
    ))
  )
    throw new Error("intro Tab loop left its focus boundary");
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  });
  await cdp.send("Input.dispatchKeyEvent", {
    type: "keyUp",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  });
  console.log("PEOPLES_INTRO_PORTAL_KEYBOARD=PASS");
  await waitForEval(
    cdp,
    `!!document.querySelector('[data-peoples-sound]')`,
    60
  );
  await sleep(150);
  const reduced = await cdp.eval(`(() => ({
    media: matchMedia('(prefers-reduced-motion: reduce)').matches,
    sound: document.querySelector('[data-peoples-sound]')?.dataset.peoplesSound,
    probe: window.__peoplesAudioProbe,
    overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)
  }))()`);
  if (
    !reduced.media ||
    reduced.sound !== "off" ||
    reduced.probe.contexts !== 0 ||
    reduced.overflow > 1 ||
    reduced.broken.length
  ) {
    throw new Error(
      `reduced-motion/layout contract ${JSON.stringify(reduced)}`
    );
  }

  const sceneChecks = [];
  for (const route of [
    "materials",
    "community",
    "research",
    "gallery",
    "timeline",
  ]) {
    const selector = `[data-portfolio-scene="${route}"]`;
    await cdp.send("Page.navigate", { url: BASE + route + "/" });
    await waitForEval(
      cdp,
      `!!document.querySelector(${JSON.stringify(selector)})`,
      60
    );
    const check = await cdp.eval(`(async () => {
      const scene = document.querySelector(${JSON.stringify(selector)});
      const intro = !!document.querySelector("[data-peoples-intro-step]");
      const controls = [...scene.querySelectorAll("input[type=radio]")];
      const first = scene.querySelector("[aria-live]").textContent;
      controls.at(-1).click();
      for (let attempt = 0; scene.dataset.frame !== "2" && attempt < 60; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      const img = scene.querySelector('[data-scene-layer="active"]');
      await img.decode();
      return {
        intro,
        controls: controls.length,
        frame: scene.dataset.frame,
        changed: scene.querySelector("[aria-live]").textContent !== first,
        width: img.naturalWidth,
        silent: window.__peoplesAudioProbe.contexts === 0,
        still: getComputedStyle(img).transitionDuration === "0s",
      };
    })()`);
    if (
      check.intro ||
      check.controls !== 3 ||
      check.frame !== "2" ||
      !check.changed ||
      !check.width ||
      !check.silent ||
      !check.still
    ) {
      throw new Error(`opening contract ${route}: ${JSON.stringify(check)}`);
    }
    sceneChecks.push({ route, ...check });
  }
  console.log("PEOPLES_ROUTE_OPENINGS=PASS");
  // Same-document fragments must not enter the static route transition lock
  // or swallow React's skip handler. Exercise the real page, not a mock.
  const fragmentChecks = [];
  async function waitForFragmentDocument(expression) {
    for (let attempt = 0; attempt < 80; attempt++) {
      try {
        if (await cdp.eval(expression)) return;
      } catch (error) {
        const message = String(error);
        if (
          !message.includes("Not attached to an active page") &&
          !message.includes("Cannot find context") &&
          !message.includes("Execution context was destroyed")
        )
          throw error;
      }
      await sleep(100);
    }
    throw new Error("Timed out waiting for fresh fragment document");
  }
  for (const [width, height, mobile, motion] of [
    [320, 568, true, "reduce"],
    [390, 844, true, "no-preference"],
    [768, 1024, false, "reduce"],
    [1440, 900, false, "no-preference"],
  ]) {
    // A unique query forces a real document navigation without a reload race.
    const fixtureUrl = BASE + "?fragmentAudit=" + width;
    await cdp.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: motion }],
    });
    await cdp.send("Page.navigate", { url: fixtureUrl });
    await waitForFragmentDocument(
      `location.href === ${JSON.stringify(fixtureUrl)} &&
        document.readyState !== "loading" &&
        matchMedia("(prefers-reduced-motion: reduce)").matches === ${motion === "reduce"} &&
        !!document.querySelector('[data-peoples-intro-step]') &&
        !!window.TRAIOrganismV5`
    );
    console.log("PEOPLES_FRAGMENT_FIXTURE_READY", width);
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile,
    });
    await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: mobile });
    await cdp.eval(
      `document.querySelector('button[aria-label="Skip the opening sequence"]').click(); true`
    );
    await waitForEval(
      cdp,
      `!!document.querySelector('#peoples-main') && !!document.querySelector('.founder-archive-link')`,
      80
    );
    const origin = await cdp.eval("performance.timeOrigin");
    console.log("PEOPLES_FRAGMENT_FIXTURE_MOUNTED", width);
    async function nativeEnter(selector) {
      await cdp.eval(
        `document.querySelector(${JSON.stringify(selector)}).focus(); true`
      );
      await cdp.send("Input.dispatchKeyEvent", {
        type: "keyDown",
        key: "Enter",
        code: "Enter",
        windowsVirtualKeyCode: 13,
      });
      await cdp.send("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: "Enter",
        code: "Enter",
        windowsVirtualKeyCode: 13,
      });
    }
    await nativeEnter('a[href="#peoples-main"]');
    await waitForEval(
      cdp,
      `document.activeElement?.id === "peoples-main" && location.hash === ""`,
      40
    );
    if (mobile) {
      const point = await cdp.eval(`(() => {
        const a = document.querySelector('.founder-archive-link');
        a.scrollIntoView({block:'center',behavior:'instant'});
        const r = a.getBoundingClientRect(), x = r.left + r.width/2, y = r.top + r.height/2;
        const hit = document.elementFromPoint(x,y);
        return {x,y,hit:hit===a||a.contains(hit),width:r.width,height:r.height};
      })()`);
      if (!point.hit || point.width <= 0 || point.height <= 0)
        throw new Error("Founder archive touch target obstructed");
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: point.x, y: point.y }],
      });
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    } else {
      await nativeEnter(".founder-archive-link");
    }
    await waitForEval(
      cdp,
      `(() => {
        const top = document.querySelector("#founder-archive")?.getBoundingClientRect().top;
        return location.hash === "#founder-archive" && scrollY > 100 &&
          top >= -2 && top <= 160 &&
          (${mobile} || document.activeElement?.id === "founder-archive");
      })()`,
      60
    );
    const landed = await cdp.eval(`(() => ({
      top: document.querySelector("#founder-archive").getBoundingClientRect().top,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      timeOrigin: performance.timeOrigin,
      sound: document.querySelector("[data-peoples-sound]").dataset.peoplesSound,
      intro: !!document.querySelector("[data-peoples-intro-step]"),
    }))()`);
    if (
      landed.top < -2 ||
      landed.top > 160 ||
      landed.overflow > 0 ||
      landed.timeOrigin !== origin ||
      landed.sound !== "off" ||
      landed.intro
    )
      throw new Error(
        `Fragment landing contract ${JSON.stringify({ width, landed })}`
      );
    await nativeEnter('a[href="#peoples-main"]');
    await waitForEval(
      cdp,
      `document.activeElement?.id === "peoples-main" && scrollY <= 16`,
      40
    );
    fragmentChecks.push({ width, height, mobile, motion, landed });
    console.log("PEOPLES_FRAGMENT_FIXTURE_PASS", width);
  }
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: false });
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  console.log("PEOPLES_SAME_DOCUMENT_FRAGMENTS=PASS");

  // Isolate the viewport exercise from the pre-existing keyboard/audio checks.
  await cdp.send("Page.navigate", { url: BASE });
  await waitForEval(
    cdp,
    `!!document.querySelector('[data-peoples-intro-step]') && !!document.querySelector('.trai-v5-launcher')`,
    60
  );
  await auditPublicControls("intro", "[data-peoples-intro-step]");
  await cdp.eval(`document.querySelector('.trai-v5-launcher').click(); true`);
  await waitForEval(
    cdp,
    `!!document.querySelector('dialog.trai-v5-dialog[open]')`,
    60
  );
  await auditPublicControls("portal-selected", "dialog[open]");
  verifyPublicControls();

  const report = {
    introStart,
    motion: { before: rafBefore, after: rafAfter },
    initial,
    afterEnable,
    navigation: { before: beforeNav, after: afterNav },
    muted: { before: mutedBefore, after: mutedAfter },
    reducedIntro,
    reduced,
    sceneChecks,
    fragmentChecks,
    failures: 0,
  };
  await fs.writeFile(
    "peoples-experience-audit.json",
    JSON.stringify(report, null, 2)
  );
  console.log("PEOPLES_EXPERIENCE_RUNTIME=PASS");
  console.log(JSON.stringify(report));
} finally {
  cdp.close();
}
