const preview = document.querySelector("dialog");

if (preview.showModal) {
  const closeButton = preview.querySelector("button");

  for (const link of document.querySelectorAll(".screenshot")) {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      preview.replaceChildren(closeButton, link.querySelector("img").cloneNode());
      preview.showModal();
      preview.scrollTop = 0;
    });
  }

  preview.addEventListener("click", () => preview.close());
}
