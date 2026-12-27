document.querySelector("[data-current-year]").textContent = new Date().getFullYear();

const copyButton = document.querySelector("[data-copy-email]");

if (copyButton && navigator.clipboard?.writeText) {
  const address = copyButton.previousElementSibling;
  let reset;

  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address.textContent);
      copyButton.textContent = "Copied!";
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(address);
      copyButton.textContent = "Selected";
    }
    clearTimeout(reset);
    reset = setTimeout(() => {
      copyButton.textContent = "Copy email";
    }, 2200);
  });
}
