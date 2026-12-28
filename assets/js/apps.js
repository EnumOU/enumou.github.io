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

// Keep the actions available in narrow windows. Without JavaScript each card
// simply shows all its content.
const compact = matchMedia("(width < 46rem), (height < 34rem)");
const cards = [...document.querySelectorAll(".app-list article")];
function setCardLayout() {
  for (const card of cards) {
    const heading = card.querySelector("h2");
    const toggle = heading.querySelector("button");
    if (compact.matches && !toggle) {
      const button = document.createElement("button");
      button.textContent = heading.textContent;
      button.setAttribute("aria-expanded", String(location.hash === "#" + card.id));
      button.addEventListener("click", () => {
        const open = button.getAttribute("aria-expanded") === "false";
        for (const other of cards) {
          other.querySelector("h2 button").setAttribute("aria-expanded", String(open && other === card));
        }
      });
      heading.replaceChildren(button);
    } else if (!compact.matches && toggle) {
      heading.replaceChildren(toggle.textContent);
    }
  }
}
setCardLayout();
compact.addEventListener("change", setCardLayout);
