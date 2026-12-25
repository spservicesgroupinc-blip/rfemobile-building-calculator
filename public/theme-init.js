try {
  const savedTheme = localStorage.getItem('rfe-calculator-theme');
  const theme = savedTheme === 'light' || savedTheme === 'dark'
    ? savedTheme
    : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content =
    theme === 'dark' ? '#0d0c0b' : '#f4f0e9';
} catch {
  document.documentElement.dataset.theme = 'light';
}
