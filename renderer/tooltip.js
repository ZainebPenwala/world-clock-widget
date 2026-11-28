const api = window.worldClock, el = document.getElementById('tip');
// Measure synchronously: a hidden window pauses requestAnimationFrame, which would swallow the 2nd+ hover.
api.onTipText(text => {
  el.textContent = text;
  api.tipSize(el.offsetWidth + 16, el.offsetHeight + 16);
});