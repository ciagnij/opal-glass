// Opal Glass, adapted from Apple Music Liquid Glass by Raitofod (GPL-3.0).
(() => {
  const root = document.documentElement;
  const topBarSelector = ".main-topBar-background";
  const mainScrollerSelector = ".main-view-container__scroll-node > [data-overlayscrollbars-viewport]";
  let dockArtwork;

  function syncTopBar(background) {
    const opacity = Number.parseFloat(background.style.opacity) || 0;
    background.parentElement?.style.setProperty("--am-tb", String(Math.min(1, opacity * 3)));
  }

  const topBarObserver = new MutationObserver((records) => {
    for (const { target } of records) syncTopBar(target);
  });
  let observedTopBar;

  function trackTopBar(main) {
    const background = main?.querySelector(topBarSelector);
    if (background === observedTopBar) return;
    topBarObserver.disconnect();
    observedTopBar = background;
    if (!background) return;
    topBarObserver.observe(background, { attributes: true, attributeFilter: ["style"] });
    syncTopBar(background);
  }

  function tagToolbar(nav) {
    nav?.querySelector(".main-globalNav-historyButtons")?.classList.add("am-history");
    const avatar = nav?.querySelector('[data-testid="user-widget-link"]');
    for (let node = avatar; node && node !== nav; node = node.parentElement) {
      const actions = node.previousElementSibling;
      if (!actions?.querySelector(":scope > button")) continue;
      actions.classList.add("am-actions");
      for (let parent = actions.parentElement; parent && parent !== nav; parent = parent.parentElement) {
        parent.classList.add("am-avatar-box");
      }
      break;
    }
  }

  function coverUrl(cover) {
    if (typeof cover !== "string") return null;
    const spotifyId = /^spotify:image:([a-f0-9]+)$/i.exec(cover);
    if (spotifyId) return `https://i.scdn.co/image/${spotifyId[1]}`;
    return cover.startsWith("https://") ? cover : null;
  }

  async function tintDock(source) {
    if (source === dockArtwork) return;
    dockArtwork = source;
    root.style.removeProperty("--opal-cover-tint");
    if (!source) return;

    const image = new Image();
    image.crossOrigin = "anonymous";
    image.src = source;
    try {
      await image.decode();
      if (dockArtwork !== source) return;
      const sampleSize = 16;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = sampleSize;
      const context = canvas.getContext("2d");
      if (!context) return;
      context.drawImage(image, 0, 0, sampleSize, sampleSize);
      const pixels = context.getImageData(0, 0, sampleSize, sampleSize).data;
      const totals = [0, 0, 0];
      let totalWeight = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const red = pixels[i], green = pixels[i + 1], blue = pixels[i + 2];
        const light = Math.max(red, green, blue);
        const chroma = light - Math.min(red, green, blue);
        if (light < 35 || chroma < 18 || pixels[i + 3] < 128) continue;
        totals[0] += red * chroma;
        totals[1] += green * chroma;
        totals[2] += blue * chroma;
        totalWeight += chroma;
      }
      if (totalWeight) {
        const color = totals.map((channel) => Math.round(channel / totalWeight)).join(" ");
        root.style.setProperty("--opal-cover-tint", `rgb(${color} / 0.37)`);
      }
    } catch {
      // Some artwork sources cannot be sampled. The dock uses its neutral fill in that case.
    }
  }

  function updateCover(player) {
    const item = player.Platform.PlayerAPI?.getState?.()?.item ?? player.Player.data?.item;
    const metadata = item?.metadata;
    const cdnImage = coverUrl(metadata?.image_xlarge_url ?? metadata?.image_url);
    // The lyrics backdrop comes from Spotify's cover URL. Always quote the URL as a CSS string.
    if (cdnImage) {
      root.style.setProperty("--am-cover", `url(${JSON.stringify(cdnImage)})`);
    } else {
      root.style.removeProperty("--am-cover");
    }
    tintDock(coverUrl(metadata?.image_small_url) ?? cdnImage);
  }

  function start() {
    const spice = window.Spicetify;
    const layout = document.querySelector(".Root__top-container");
    const history = spice?.Platform?.History;
    if (!layout || !history || !spice.Player) return setTimeout(start, 250);

    let main;
    let nav;
    let dock;
    let dockListeners;
    let artistTooltip;
    const mainObserver = new MutationObserver(trackAddedTopBar);
    const navObserver = new MutationObserver(() => tagToolbar(nav));

    function trackAddedTopBar(records) {
      if (observedTopBar?.isConnected) return;
      for (const { addedNodes } of records) {
        for (const node of addedNodes) {
          if (node.matches?.(topBarSelector) || node.querySelector?.(topBarSelector)) {
            trackTopBar(main);
            return;
          }
        }
      }
    }

    function hideArtistCredit() {
      if (artistTooltip) artistTooltip.hidden = true;
    }

    function handleArtistCredit(event) {
      const artists = event.target.closest?.(".main-nowPlayingWidget-trackInfo .main-trackInfo-artists");
      if (!artists || (event.relatedTarget instanceof Node && artists.contains(event.relatedTarget))) return;
      if (event.type === "focusout" || event.type === "pointerout") {
        if (event.type === "focusout" && artists.matches(":hover")) return;
        if (event.type === "pointerout" && artists.contains(document.activeElement)) return;
        hideArtistCredit();
        return;
      }

      const byline = artists.querySelector('[data-testid="now-playing-widget-v2-byline"]') ?? artists;
      const credit = byline.textContent.trim();
      if (!credit) return;
      if (!artistTooltip) {
        artistTooltip = document.createElement("div");
        artistTooltip.id = "opal-artist-credit";
        artistTooltip.setAttribute("role", "tooltip");
        document.body.append(artistTooltip);
      }
      artistTooltip.textContent = credit;
      artistTooltip.hidden = false;
      const box = artists.getBoundingClientRect();
      artistTooltip.style.top = `${box.top - 24}px`;
      artistTooltip.style.left = `${Math.max(8, Math.min(box.left, innerWidth - artistTooltip.offsetWidth - 8))}px`;
    }

    function bind() {
      const nextMain = document.getElementById("main-view");
      if (main !== nextMain) {
        main = nextMain;
        mainObserver.disconnect();
        if (main) mainObserver.observe(main, { childList: true, subtree: true });
        trackTopBar(main);
        syncHomeScroll(main?.querySelector(mainScrollerSelector));
      }
      const nextNav = document.getElementById("global-nav-bar");
      if (nav !== nextNav) {
        nav = nextNav;
        navObserver.disconnect();
        if (nav) navObserver.observe(nav, { childList: true, subtree: true });
        tagToolbar(nav);
      }
      const nextDock = layout.querySelector(":scope > .Root__now-playing-bar");
      if (dock !== nextDock) {
        dockListeners?.abort();
        hideArtistCredit();
        dock = nextDock;
        if (dock) {
          dockListeners = new AbortController();
          for (const type of ["pointerover", "pointerout", "focusin", "focusout"]) {
            dock.addEventListener(type, handleArtistCredit, { signal: dockListeners.signal });
          }
        }
      }
    }

    function syncHomeScroll(scroller) {
      root.classList.toggle("am-home-scrolled", root.classList.contains("am-home") && (scroller?.scrollTop ?? 0) > 0);
    }

    function route({ pathname }) {
      root.classList.toggle("am-home", pathname === "/");
      root.classList.toggle("am-search", pathname.startsWith("/search/"));
      root.classList.toggle("am-feed", pathname === "/content-feed");
      root.classList.toggle("am-lyrics", pathname === "/lyrics");
      root.classList.remove("am-home-scrolled");
      requestAnimationFrame(() => {
        trackTopBar(main);
        syncHomeScroll(main?.querySelector(mainScrollerSelector));
      });
    }

    layout.addEventListener("scroll", ({ target }) => {
      if (root.classList.contains("am-home") && target.matches?.(mainScrollerSelector)) {
        syncHomeScroll(target);
      } else if (target.matches?.("#Desktop_PanelContainer_Id > div > div > [data-overlayscrollbars-viewport]")) {
        root.classList.toggle("am-panel-scrolled", target.scrollTop > 0);
      }
    }, { capture: true, passive: true });

    new MutationObserver(bind).observe(layout, { childList: true });
    history.listen(route);
    addEventListener("resize", hideArtistCredit);
    spice.Player.addEventListener?.("songchange", () => {
      hideArtistCredit();
      updateCover(spice);
    });
    bind();
    route(history.location);
    updateCover(spice);

    if (spice.Config?.version === "2.46.7" && spice.Config.extensions?.includes("spicy-lyrics.mjs")) {
      setTimeout(() => {
        if (!spice.React || (spice.ReactDOM && spice.ReactDOMServer)) return;
        if (!main?.querySelector("section, main > :not(:only-child)")) return;
        // Spicetify 2.46.7 can leave its webpack-ready callback queued on cold starts.
        const chunks = window.rspackChunk ?? window.rspackChunkclient_web ?? window.webpackChunkclient_web;
        if (Array.isArray(chunks) && chunks.push !== Array.prototype.push) {
          chunks.push([[Symbol()], {}, (require) => require])?.O?.();
        }
      }, 2500);
    }
  }

  start();
})();
