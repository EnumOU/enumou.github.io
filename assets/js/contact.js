const selected = new URLSearchParams(location.search).get("app");
const contact = document.querySelector("#contact a");
if (contact) {
  const name = ["Bassdrive", "Boop", "Toccata", "Vela"].find(app => app.toLowerCase() === selected);
  if (name) {
    contact.href = "mailto:support@enum.ee?subject=" + encodeURIComponent(name + " — Support");
    document.querySelector("[data-feedback]").search = "?app=" + selected;
  }
}

const form = document.querySelector("#feedback");
if (form) {
  const app = document.querySelector("#app");
  if ([...app.options].some(option => option.value === selected)) app.value = selected;
  function updateLinks() {
    const icon = document.querySelector("#app-icon");
    icon.src = app.value === "enum" ? "img/logo.png" : `img/apps/${app.value}.webp`;
    document.querySelector("[data-help]").search = "?app=" + app.value;
  }
  updateLinks();
  app.addEventListener("change", updateLinks);

  const status = document.querySelector("#status");
  const fallback = document.querySelector("#fallback");
  const message = document.querySelector("#message");
  const fields = form.querySelector("fieldset");
  const button = form.querySelector("[type=submit] span");
  const prompts = {
    other: message.placeholder,
    idea: "What would you like to see in the app?",
    bug: "What happened, and what did you expect instead?"
  };
  function updatePrompt() {
    message.placeholder = prompts[form.elements.category.value];
  }
  form.addEventListener("change", updatePrompt);
  updatePrompt();
  let previous, id;
  document.querySelector(".feedback-panel").hidden = false;
  message.addEventListener("input", () => message.setCustomValidity(""));
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (fields.disabled) return;
    if (!message.value.trim()) {
      message.setCustomValidity("Enter a message.");
      message.reportValidity();
      return;
    }
    const data = {
      app: app.value, category: form.elements.category.value,
      message: message.value.trim(), email: document.querySelector("#reply").value.trim()
    };
    fields.disabled = true;
    fallback.hidden = true;
    button.textContent = "Sending…";
    status.textContent = "Sending…";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const current = JSON.stringify(data);
      if (current !== previous) {
        id = crypto.randomUUID();
        previous = current;
      }
      const result = await fetch("https://feedback.enum.ee/v1/feedback", {
        method: "POST", credentials: "omit", redirect: "error", referrerPolicy: "no-referrer",
        headers: {"Content-Type": "application/json"},
        signal: controller.signal, body: JSON.stringify({...data, id})
      });
      if (result.status !== 202 || (await result.json()).accepted !== true) throw new Error();
      form.reset();
      document.querySelector("h1").textContent = "Thank you";
      form.hidden = true;
      status.textContent = "We’ve received your feedback.";
      status.focus();
    } catch {
      status.textContent = "We couldn’t confirm delivery. Your message is still here.";
      fields.disabled = false;
      button.textContent = "Retry";
      fallback.hidden = false;
      fallback.scrollIntoView({ block: "nearest" });
    } finally { clearTimeout(timeout); }
  });
  document.querySelector("#copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(message.value);
      status.textContent = "Message copied.";
    } catch { message.select(); }
  });
}
