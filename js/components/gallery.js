/* ==========================================================================
   gallery.js: click-to-load YouTube videos and the image lightbox
   ========================================================================== */

// Click-to-load video: a light thumbnail first; the YouTube player
// (privacy-enhanced youtube-nocookie domain) loads only on click.
export function initVideos(root = document) {
  root.querySelectorAll(".video-thumb[data-video-id]").forEach((thumb) => {
    thumb.addEventListener("click", (event) => {
      event.preventDefault();
      const iframe = document.createElement("iframe");
      iframe.className = "video-frame";
      iframe.src = `https://www.youtube-nocookie.com/embed/${thumb.dataset.videoId}?autoplay=1&rel=0`;
      const label = thumb.querySelector(".visually-hidden")?.textContent.replace("Play video: ", "");
      iframe.title = thumb.dataset.title || label || "Project video";
      iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      thumb.replaceWith(iframe);
      iframe.focus();
    });
  });
}

// Lightbox: gallery thumbnails are links to the full image (works without
// JS). With JS they open in a <dialog> with previous/next and arrow keys.
export function initLightbox(root = document) {
  const links = root.querySelectorAll(".gallery-item");
  if (!links.length || typeof HTMLDialogElement !== "function") return;

  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", "Image viewer");
  dialog.innerHTML = `
    <figure class="lightbox-figure">
      <img class="lightbox-img" alt="">
      <figcaption class="lightbox-caption"></figcaption>
    </figure>
    <p class="lightbox-count" aria-live="polite"></p>
    <button class="lightbox-btn lightbox-close" type="button" aria-label="Close image viewer">&times;</button>
    <button class="lightbox-btn lightbox-prev" type="button" aria-label="Previous image">&#8249;</button>
    <button class="lightbox-btn lightbox-next" type="button" aria-label="Next image">&#8250;</button>`;
  document.body.append(dialog);

  const img = dialog.querySelector(".lightbox-img");
  const caption = dialog.querySelector(".lightbox-caption");
  const count = dialog.querySelector(".lightbox-count");
  const prev = dialog.querySelector(".lightbox-prev");
  const next = dialog.querySelector(".lightbox-next");
  let group = [];
  let index = 0;

  function show(i) {
    index = (i + group.length) % group.length;
    const link = group[index];
    img.src = link.href;
    img.alt = link.querySelector("img").alt;
    caption.textContent = link.dataset.caption || "";
    count.textContent = `${index + 1} / ${group.length}`;
    prev.hidden = next.hidden = group.length < 2;
  }

  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      group = Array.from(link.closest(".gallery").querySelectorAll(".gallery-item"));
      show(group.indexOf(link));
      dialog.showModal();
    });
  });

  dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
  prev.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });

  // Clicking the dark backdrop (outside the content) closes the viewer
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}
