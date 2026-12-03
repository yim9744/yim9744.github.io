const viewer = document.getElementById('image-viewer');
const viewerImage = viewer.querySelector('img');
let previousFocus;
document.querySelectorAll('.image-open').forEach(button => {
  button.addEventListener('click', () => {
    const image = button.querySelector('img');
    previousFocus = button;
    viewerImage.src = image.src;
    viewerImage.alt = image.alt;
    viewer.showModal();
  });
});
viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener('close', () => {
  viewerImage.removeAttribute('src');
  if (previousFocus) previousFocus.focus();
});
