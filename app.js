const menu = document.querySelector("#menu");
const links = document.querySelector("#links");
function toggleMenu(open) {
  links.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.onclick = () => toggleMenu(!links.classList.contains("open"));
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && links.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});

const form = document.querySelector("form");
const input = form.querySelector("input");
const hint = form.querySelector("small");
const examples = ["api:8080", "tenant-a:8000", "admin:5173", "myapp:3000"];
let next = 0;
function validate() {
  const match = input.value.match(
    /^https?:\/\/[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.127001\.it(?::(\d{1,5}))?\/?$/i,
  );
  const valid = match && (!match[1] || (+match[1] > 0 && +match[1] <= 65535));
  input.setCustomValidity(valid ? "" : "Try http://app.127001.it:3000");
  hint.innerHTML = valid
    ? "<strong>↳</strong> Resolves to <strong>127.0.0.1</strong>"
    : "Use a subdomain of 127001.it and a valid port.";
}
input.oninput = validate;
validate();
form.querySelector(".shuffle").onclick = () => {
  const [name, port] = examples[next++ % examples.length].split(":");
  input.value = "http://" + name + ".127001.it:" + port;
  validate();
};
async function copy(button, value) {
  const label = button.querySelector("span");
  try {
    await navigator.clipboard.writeText(value);
    label.textContent = "Copied!";
  } catch {
    label.textContent = "Copy failed";
    if (button.form) input.select();
  }
  clearTimeout(button.timer);
  button.timer = setTimeout(
    () => (label.textContent = button.form ? "Copy URL" : "Copy"),
    1700,
  );
}
form.onsubmit = (event) => {
  event.preventDefault();
  copy(form.querySelector(".primary"), input.value);
};
document.querySelectorAll(".panel").forEach((panel) => {
  const button = document.createElement("button");
  button.innerHTML =
    '<svg class="icon"><use href="#copy"/></svg><span>Copy</span>';
  button.onclick = () => copy(button, panel.querySelector("pre").textContent);
  panel.querySelector("h3").append(button);
});
