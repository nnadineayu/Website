api('api/auth.php').then(d => { if (d.admin) location.replace('dashboard.html'); }).catch(() => {});
$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const m = $('#msg'); m.className = 'msg'; m.textContent = 'Memeriksa…';
  try {
    await api('api/auth.php?action=login', { method: 'POST', body: JSON.stringify({ username: $('#u').value.trim(), password: $('#p').value }) });
    location.replace('dashboard.html');
  } catch (err) { m.className = 'msg err'; m.textContent = err.message; }
});
