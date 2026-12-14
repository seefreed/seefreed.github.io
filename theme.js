// Apply the saved appearance before the first paint.
const storage = {
  read(key, fallback) {
    try { return localStorage.getItem('tingke.' + key) || fallback; }
    catch { return fallback; }
  },
  write(key, value) {
    try { localStorage.setItem('tingke.' + key, value); } catch {}
  }
};
const systemDark = matchMedia('(prefers-color-scheme: dark)');
function setTheme(value) {
  const root = document.documentElement;
  root.dataset.theme = value;
  root.classList.toggle('dark', value === 'dark' || (value === 'auto' && systemDark.matches));
}
setTheme(storage.read('theme', 'auto'));
systemDark.addEventListener('change', () => setTheme(document.documentElement.dataset.theme));
