// The public web forms. Questions come from the server; answers are only text and are never inserted as HTML.
"use strict";
const app = document.getElementById("app");
const bar = document.getElementById("bar");
const source = document.body.dataset.source;
const target = document.body.dataset.submit || location.pathname;
const assets = document.currentScript.src.replace(/\/[^/]*$/, "");
const gonePage = document.body.dataset.missing;

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === false || value === null || value === undefined) continue;
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
  return node;
}

const head = (title, text, ...facts) => el("header", { class: "head" },
  el("div", { class: "logo" }, el("img", { src: assets + "/mark.png", alt: "" })),
  el("span", { class: "eyebrow" }, "Relics · Tech Support"),
  el("h1", null, title), text ? el("p", null, text) : null,
  facts.length ? el("ul", { class: "facts" }, facts.map((fact) => el("li", null, fact))) : null);

function show(...nodes) {
  app.replaceChildren(...nodes);
  app.removeAttribute("aria-busy");
}

function overview(data) {
  show(head("Relics forms", "Choose a form."), ...data.list.map((form) =>
    el("a", { class: "card choice", href: form.href }, el("strong", null, form.title), el("span", null, form.description),
      el("i", { class: "arrow", "aria-hidden": "true" }, "→"))));
}

// What happens with the answers, in the words of the page it stands on. Keep it true when the data path changes.
function privacy(subject) {
  return el("section", { class: "card privacy" },
    el("h2", null, `What happens with your ${subject}`),
    el("ul", null, [
      `When you press Send, your answers go to our server and are posted in a staff channel on the Relics Discord server. The staff team can read them to review your ${subject}.`,
      "Our server saves a copy, which staff can also read in our team dashboard. It is not deleted automatically. If you want it removed, ask the staff team.",
      "To stop repeated submissions and keep the service secure, our server processes technical data such as your IP address, including in server logs. The page is hosted on GitHub Pages; Discord processes everything posted on the server.",
      "This page sets no cookies and uses no tracking. Until you send, your draft is stored only in this browser.",
      "Do not include passwords or other sensitive personal data.",
    ].map((line) => el("li", null, line))));
}

function render(form) {
  document.title = form.title;
  const key = "relics-form:" + location.pathname;
  let draft = {};
  try { draft = (!form.preview && JSON.parse(localStorage.getItem(key))) || {}; } catch { draft = {}; }

  const fields = form.questions.map((item) => {
    const name = "q-" + item.id;
    const error = el("p", { class: "error", role: "alert" });
    let control, read, extra = null;
    if (item.type === "choice" || item.type === "checkbox" || item.type === "confirm") {
      const one = item.type === "choice";
      const inputs = item.options.map((option) => el("input", { type: one ? "radio" : "checkbox", name, value: option }));
      const saved = [].concat(draft[item.id] || []);
      inputs.forEach((input) => { input.checked = saved.includes(input.value); });
      control = el("div", { class: item.type === "confirm" ? "options confirm" : "options" }, inputs.map((input, i) => el("label", { class: "option" }, input, el("span", null, item.options[i]))));
      read = () => {
        const chosen = inputs.filter((input) => input.checked).map((input) => input.value);
        return item.type === "checkbox" ? chosen : chosen[0] || "";
      };
    } else {
      const long = item.type === "long";
      const input = el(long ? "textarea" : "input", { type: long ? null : "text", id: name, maxlength: form.limits[item.type],
        inputmode: item.type === "discord_id" ? "numeric" : null, autocomplete: "off", "aria-label": item.label });
      input.value = typeof draft[item.id] === "string" ? draft[item.id] : "";
      if (long) {
        extra = el("span", { class: "count" });
        const count = () => { extra.textContent = `${input.value.length} / ${form.limits.long}`; };
        input.addEventListener("input", count);
        count();
      }
      control = input;
      read = () => input.value.trim();
    }
    // The first line is the question; further lines (a customer's details, for example) read as a quieter block below it.
    const [first, ...rest] = item.label.split("\n");
    const details = rest.join("\n").trim();
    const number = el("span", { class: "number", "aria-hidden": "true" });
    const card = el("fieldset", { class: "card field", "aria-label": first },
      el("div", { class: "title" }, number, el("div", { class: "question" }, first,
        item.required ? el("span", { class: "required", title: "Required" }, "*") : el("span", { class: "optional" }, " (optional)"))),
      details ? el("div", { class: "details" }, details) : null,
      item.help ? el("div", { class: "help" }, item.help) : null, control, extra, error);
    return { item, card, read, error, number, shown: true };
  });

  // Questions that depend on an earlier answer appear and disappear; hidden ones are not sent.
  function update() {
    const given = {};
    let visible = 0, answered = 0;
    for (const field of fields) {
      const condition = field.item.show_if;
      field.shown = !condition || (given[condition.question] || []).some((value) => condition.values.includes(value));
      field.card.hidden = !field.shown;
      if (!field.shown) continue;
      const value = field.read();
      given[field.item.id] = [].concat(value).filter(Boolean);
      const done = given[field.item.id].length > 0;
      field.number.textContent = String(++visible);
      field.card.classList.toggle("answered", done);
      if (done) answered += 1;
    }
    bar.value = visible ? answered / visible : 0;
    tally.textContent = `${answered} of ${visible} answered`;
  }

  function changed(event) {
    const field = fields.find((entry) => entry.card.contains(event.target));
    if (field) { field.error.textContent = ""; field.card.classList.remove("invalid"); }
    update();
    if (!form.preview) {
      try { localStorage.setItem(key, JSON.stringify(Object.fromEntries(fields.map((f) => [f.item.id, f.read()])))); } catch { /* private window */ }
    }
  }

  const trap = el("input", { type: "text", name: "website", class: "trap", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" });
  const status = el("p", { class: "error", role: "alert" });
  const tally = el("strong", null, "");
  const saved = el("span", null, form.preview ? "Preview only" : "Draft stays on this device");
  const send = el("button", { type: "submit", disabled: Boolean(form.preview) }, "Send");
  let token = form.token;

  function mark(problems) {
    let first = null;
    for (const field of fields) {
      const text = field.shown ? problems[field.item.id] || "" : "";
      field.error.textContent = text;
      field.card.classList.toggle("invalid", Boolean(text));
      if (text && !first) first = field;
    }
    if (first) {
      first.card.scrollIntoView({ block: "center" });
      first.card.querySelector("input, textarea")?.focus({ preventScroll: true });
    }
  }

  async function submit(event) {
    event.preventDefault();
    update();
    const missing = {};
    for (const field of fields) {
      const value = field.read();
      if (!field.shown) continue;
      if (field.item.required && !value.length) missing[field.item.id] = "Please answer this question.";
      else if (field.item.type === "discord_id" && value && !/^[1-9][0-9]{16,19}$/.test(value)) {
        missing[field.item.id] = "A Discord user ID has 17 to 20 digits (not your username).";
      }
    }
    mark(missing);
    status.textContent = Object.keys(missing).length ? "Please check the marked questions." : "";
    if (status.textContent) return;
    send.disabled = true;
    send.textContent = "Sending…";
    try {
      const answers = Object.fromEntries(fields.filter((f) => f.shown).map((f) => [f.item.id, f.read()]));
      const response = await fetch(target, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, answers, website: trap.value }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data.problems) mark(data.problems);
        if (response.status === 404) throw new Error("This form was closed. Your answers are kept on your device.");
        throw new Error(data.detail || "Could not send the form. Please try again.");
      }
      try { localStorage.removeItem(key); } catch { /* private window */ }
      bar.value = 1;
      show(head(form.title), el("section", { class: "card done", role: "status" }, el("div", { class: "tick", "aria-hidden": "true" }),
        el("h2", null, "Sent"), el("p", null, form.success),
        gonePage ? el("a", { class: "back", href: "/" }, "Back to relicstech.site") : null));
      window.scrollTo(0, 0);
    } catch (problem) {
      status.textContent = problem.message === "Failed to fetch" ? "No connection. Please try again." : problem.message;
      send.disabled = false;
      send.textContent = "Send";
    }
  }

  show(...[form.preview ? el("div", { class: "banner" }, "Preview of the saved form. Nothing can be sent from here.") : null,
    head(form.title, form.description, "* required"),
    el("form", { novalidate: true, onsubmit: submit, oninput: changed, onchange: changed },
      fields.map((field) => field.card), trap,
      privacy(/\/appeal\b/.test(source) ? "appeal" : "application"),
      el("div", { class: "send" }, status, el("div", { class: "tally" }, tally, saved), send))].filter(Boolean));
  app.querySelector("form").classList.add("fields");
  update();
}

// A switched-off form answers 404. A page on a static website then moves on to that site's own "not found" page.
fetch(source, { cache: "no-store" }).then((response) => {
  if (response.status === 404 && gonePage) return location.replace(gonePage);
  if (!response.ok) throw new Error();
  return response.json().then((data) => data.list ? overview(data) : render(data));
}).catch(() => show(el("p", { class: "wait" }, "This form is not available.")));
