const form = $('#regForm');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const m = $('#msg'), btn = form.querySelector('button');
  m.className = 'msg'; m.textContent = 'Mengirim…'; btn.disabled = true;
  const fd = new FormData(form);
  fd.append('kategori', form.dataset.kind);
  try {
    await api('api/register.php', { method: 'POST', body: fd });
    form.closest('.card').hidden = true;
    $('#done').hidden = false;
  } catch (err) { m.className = 'msg err'; m.textContent = err.message; btn.disabled = false; }
});
