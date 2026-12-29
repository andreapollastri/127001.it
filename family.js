// The family: the list of projects becomes a stage that shows one at a time,
// with a tab for each. It moves on when the bar under the selected tab is full;
// hovering, keyboard focus, the pause button and a band out of view hold it.
// Without JavaScript the list stays, as plain links.
(() => {
  const band = document.querySelector("[data-family]");
  if (!band) return;
  const list = band.querySelector(".family-list");
  const items = [...list.querySelectorAll("a")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = Math.max(
    0,
    items.findIndex((a) => a.hasAttribute("aria-current")),
  );

  const element = (tag, attributes = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes))
      node.setAttribute(name, value);
    node.append(...children);
    return node;
  };
  const icon = (path) => {
    const box = element("span", {
      class: "family-icon",
      "aria-hidden": "true",
    });
    box.innerHTML = `<svg viewBox="0 0 10 10" width="20" height="20" fill="currentColor" shape-rendering="crispEdges"><path d="${path}"/></svg>`;
    return box;
  };
  const button = (label, path, onclick) => {
    const node = element(
      "button",
      { type: "button", "aria-label": label },
      icon(path),
    );
    node.onclick = onclick;
    return node;
  };

  const stage = element("div", { class: "family-stage" });
  const tablist = element("div", {
    class: "family-tabs",
    role: "tablist",
    "aria-label": "The projects of the family",
  });
  const tabs = [];
  const panels = [];
  items.forEach((item, n) => {
    const id = item.dataset.id;
    const name = item.querySelector("span").textContent;
    const logo = item.querySelector("img").getAttribute("src");
    const here = item.hasAttribute("aria-current");
    const style = item.getAttribute("style");
    const bar = element("span", { class: "family-bar", "aria-hidden": "true" });
    bar.onanimationend = () => {
      if (n === index && playing) select(index + 1);
    };
    const tab = element(
      "button",
      {
        type: "button",
        role: "tab",
        id: `family-tab-${id}`,
        class: `family-tab${here ? " is-here" : ""}`,
        "aria-controls": `family-panel-${id}`,
        style,
      },
      element("img", { src: logo, alt: "", width: 30, height: 30 }),
      element("span", {}, name),
      bar,
    );
    tab.onclick = () => select(n);
    tabs.push(tab);

    const count = element(
      "p",
      { class: "family-count" },
      `${String(n + 1).padStart(2, "0")} / ${items.length}`,
    );
    if (here) count.append(element("span", {}, "You are here"));
    const link = element(
      "a",
      { class: "family-link", href: item.href },
      item.href.replace(/^https?:\/\/|\/$/g, "") + " ",
      element("span", { "aria-hidden": "true" }, "→"),
    );
    panels.push(
      element(
        "div",
        {
          class: "family-panel",
          role: "tabpanel",
          id: `family-panel-${id}`,
          "aria-labelledby": tab.id,
          style,
        },
        element(
          "div",
          { class: "family-copy" },
          count,
          element("p", { class: "family-name" }, name),
          element(
            "p",
            { class: "family-text" },
            item.querySelector("small").textContent,
          ),
          link,
        ),
        element(
          "div",
          { class: "family-art", "aria-hidden": "true" },
          element("img", { src: logo, alt: "", width: 96, height: 96 }),
        ),
      ),
    );
  });

  let playing = false;
  function select(next, focus) {
    index = (next + tabs.length) % tabs.length;
    tabs.forEach((tab, n) => {
      const on = n === index;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      panels[n].classList.toggle("is-active", on);
      panels[n].inert = !on;
    });
    const tab = tabs[index];
    if (focus) tab.focus();
    if (tablist.scrollWidth > tablist.clientWidth)
      tablist.scrollTo({
        left: tab.offsetLeft - (tablist.clientWidth - tab.offsetWidth) / 2,
        behavior: reduced ? "auto" : "smooth",
      });
  }
  const pausePath = "M2 1h2v8H2zM6 1h2v8H6z";
  const playPath = "M2 1h2v1h2v1h2v1h1v2H8v1H6v1H4v1H2z";
  const toggle = button("Pause", pausePath, () => play(!playing));
  function play(on) {
    playing = on;
    band.classList.toggle("is-playing", on);
    toggle.setAttribute("aria-label", on ? "Pause" : "Play");
    toggle.replaceChildren(icon(on ? pausePath : playPath));
    stage.setAttribute("aria-live", on ? "off" : "polite");
  }

  tablist.onkeydown = (event) => {
    const next = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next, true);
  };

  // A swipe on the stage changes project, and is not a click on its link.
  let start = null;
  let swiped = false;
  stage.onpointerdown = (event) => {
    start = event.clientX;
    swiped = false;
  };
  stage.onpointerup = (event) => {
    if (start === null) return;
    const move = event.clientX - start;
    start = null;
    if (Math.abs(move) < 48) return;
    swiped = true;
    select(index + (move < 0 ? 1 : -1));
  };
  stage.addEventListener(
    "click",
    (event) => {
      if (swiped) event.preventDefault();
      swiped = false;
    },
    true,
  );
  stage.ondragstart = (event) => event.preventDefault();

  if ("IntersectionObserver" in window)
    new IntersectionObserver(
      ([entry]) => band.classList.toggle("is-offscreen", !entry.isIntersecting),
      { threshold: 0.25 },
    ).observe(band);

  stage.append(...panels);
  tablist.append(...tabs);
  band.querySelector(".family-head").append(
    element(
      "div",
      { class: "family-controls" },
      button(
        "Previous project",
        "M6 1h2v2H6v1H5v2h1v1h2v2H6V8H4V6H3V4h1V2h2z",
        () => select(index - 1),
      ),
      toggle,
      button(
        "Next project",
        "M2 1h2v1h2v2h1v2H6v2H4v1H2V7h2V6h1V4H4V3H2z",
        () => select(index + 1),
      ),
    ),
  );
  list.replaceWith(stage, tablist);
  play(!reduced);
  select(index);
})();
