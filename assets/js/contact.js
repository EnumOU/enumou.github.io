const app = document.querySelector("#app");
const selected = new URLSearchParams(location.search).get("app");
if ([...app.options].some(option => option.value === selected)) app.value = selected;
function updateLinks() {
  const subject = app.value === "enum" ? "Support" : app.selectedOptions[0].text + " — Support";
  const contact = document.querySelector("#contact a");
  if (contact) contact.href = "mailto:support@enum.ee?subject=" + encodeURIComponent(subject);
  for (const link of document.querySelectorAll("[data-help], [data-feedback]")) {
    link.search = "?app=" + app.value;
  }
}
updateLinks();
app.addEventListener("change", updateLinks);

const form = document.querySelector("#feedback");
if (form) {
  const status = document.querySelector("#status");
  const fallback = document.querySelector("#fallback");
  const message = document.querySelector("#message");
  const fields = form.querySelector("fieldset");
  const button = form.querySelector("[type=submit]");
  let previous, id;
  form.hidden = false;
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
      app: app.value, category: document.querySelector("#category").value,
      message: message.value.trim(), email: document.querySelector("#reply").value.trim()
    };
    fields.disabled = true;
    fallback.hidden = true;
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
      form.hidden = true;
      status.textContent = "Thanks for your feedback. We’ve received your message.";
      status.focus();
    } catch {
      status.textContent = "We couldn’t confirm delivery. Your message is still here.";
      fields.disabled = false;
      button.textContent = "Retry";
      fallback.hidden = false;
    } finally { clearTimeout(timeout); }
  });
  document.querySelector("#copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(message.value);
      status.textContent = "Message copied.";
    } catch { message.select(); }
  });
}
