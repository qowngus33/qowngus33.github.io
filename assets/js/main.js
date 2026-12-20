document.getElementById('year').textContent = new Date().getFullYear();

const controls = document.querySelector('.scenes');
const comparison = document.querySelector('.comparison');
const scenes = controls.querySelectorAll('button');

function showScene(button) {
  scenes.forEach(scene => scene.setAttribute('aria-pressed', String(scene === button)));
  comparison.style.setProperty('--row', button.dataset.row);
  comparison.setAttribute('aria-label', button.textContent + '. Compare the input, our reconstruction and ground truth. Open the full GoPro figure.');
}

scenes.forEach(button => button.addEventListener('click', () => showScene(button)));
controls.hidden = false;
