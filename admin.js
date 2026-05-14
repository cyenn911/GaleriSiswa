document.addEventListener('DOMContentLoaded', () => {
  const loginView = document.getElementById('loginView');
  const dashboardView = document.getElementById('dashboardView');
  const loginForm = document.getElementById('loginForm');
  const loginError = document.getElementById('loginError');
  const logoutBtn = document.getElementById('logoutBtn');
  const adminTableBody = document.getElementById('adminTableBody');
  const adminTotalCount = document.getElementById('adminTotalCount');
  const pendingTableBody = document.getElementById('pendingTableBody');
  const pendingTotalCount = document.getElementById('pendingTotalCount');

  checkAuth();

  async function checkAuth() {
    try {
      const res = await fetch('api/check_auth.php');
      const data = await res.json();
      if (data.logged_in) showDashboard();
    } catch (e) {}
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('api/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: document.getElementById('username').value, password: document.getElementById('password').value })
      });
      const data = await res.json();
      if (data.success) showDashboard();
      else loginError.style.display = 'block';
    } catch (e) { loginError.style.display = 'block'; }
  });

  logoutBtn.addEventListener('click', async () => {
    await fetch('api/logout.php', { method: 'POST' });
    loginView.style.display = 'flex';
    dashboardView.style.display = 'none';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    loginError.style.display = 'none';
  });

  function showDashboard() {
    loginView.style.display = 'none';
    dashboardView.style.display = 'block';
    renderAdminTable();
    renderPendingTable();
  }

  window.renderAdminTable = renderAdminTable;
  window.renderPendingTable = renderPendingTable;

  async function renderAdminTable() {
    try {
      const res = await fetch('api/get_photos.php');
      const result = await res.json();
      if (!result.success) return;
      const photos = result.data;
      adminTotalCount.textContent = photos.length;
      if (photos.length === 0) { adminTableBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 24px;">Belum ada karya di galeri.</td></tr>'; return; }
      adminTableBody.innerHTML = photos.map((photo) => `
        <tr>
          <td><img src="${photo.gambar}" alt="${photo.judul}" style="width: 80px; height: 60px; object-fit: cover; border-radius: 4px;"></td>
          <td>
            <div style="font-weight: 600; color: var(--text-primary); margin-bottom: 4px;">${photo.judul}</div>
            <div style="font-size: 13px; color: var(--text-secondary);"><i class="ph ph-user"></i> ${photo.nama_siswa} (${photo.kelas})</div>
          </td>
          <td><div style="font-size: 13px;">${photo.kategori}</div></td>
          <td>
            <div style="display: flex; gap: 8px;">
              <button onclick="editPhoto(${photo.id})" class="btn-text" style="color: #3b82f6; padding: 4px 8px; border: 1px solid #dbeafe; border-radius: 4px; background: #eff6ff;">Edit</button>
              <button onclick="deletePhoto(${photo.id})" class="btn-text" style="color: #ef4444; padding: 4px 8px; border: 1px solid #fee2e2; border-radius: 4px; background: #fef2f2;">Hapus</button>
            </div>
          </td>
        </tr>`).join('');
    } catch (e) { console.error('Error:', e); }
  }

  window.deletePhoto = async function (id) {
    if (confirm('Apakah Anda yakin ingin menghapus karya ini?')) {
      try {
        const res = await fetch('api/delete.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
        const data = await res.json();
        if (data.success) renderAdminTable();
        else alert('Gagal menghapus: ' + data.message);
      } catch (e) { alert('Error menghapus karya'); }
    }
  };

  window.editPhoto = async function (id) {
    const newTitle = prompt('Edit Judul:');
    if (newTitle === null || newTitle.trim() === '') return;
    try {
      const res = await fetch('api/edit.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, judul: newTitle }) });
      const data = await res.json();
      if (data.success) renderAdminTable();
      else alert('Gagal mengedit: ' + data.message);
    } catch (e) { alert('Error mengedit karya'); }
  };

  async function renderPendingTable() {
    try {
      const res = await fetch('api/get_pending.php');
      const result = await res.json();
      if (!result.success) return;
      const pendingPhotos = result.data;
      if (pendingTotalCount) pendingTotalCount.textContent = pendingPhotos.length;
      if (pendingTableBody) {
        if (pendingPhotos.length === 0) { pendingTableBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 24px;">Tidak ada karya yang menunggu review.</td></tr>'; return; }
        pendingTableBody.innerHTML = pendingPhotos.map((photo) => `
          <tr>
            <td><img src="${photo.gambar}" alt="${photo.judul}" style="width: 80px; height: 60px; object-fit: cover; border-radius: 4px;"></td>
            <td>
              <div style="font-weight: 600; color: var(--text-primary); margin-bottom: 4px;">${photo.judul}</div>
              <div style="font-size: 13px; color: var(--text-secondary);">${photo.kategori}</div>
            </td>
            <td>
              <div style="font-size: 13px;"><i class="ph ph-user"></i> ${photo.nama_siswa}</div>
              <div style="font-size: 12px; color: var(--text-secondary);">${photo.kelas}</div>
            </td>
            <td>
              <div style="display: flex; gap: 8px;">
                <button onclick="approvePhoto(${photo.id})" class="btn-text" style="color: #10b981; padding: 4px 8px; border: 1px solid #d1fae5; border-radius: 4px; background: #ecfdf5;">Terima</button>
                <button onclick="rejectPhoto(${photo.id})" class="btn-text" style="color: #ef4444; padding: 4px 8px; border: 1px solid #fee2e2; border-radius: 4px; background: #fef2f2;">Tolak</button>
              </div>
            </td>
          </tr>`).join('');
      }
    } catch (e) { console.error('Error:', e); }
  }

  window.approvePhoto = async function(id) {
    try {
      const res = await fetch('api/approve.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
      const data = await res.json();
      if (data.success) { renderAdminTable(); renderPendingTable(); alert('Karya berhasil disetujui!'); }
      else alert('Gagal: ' + data.message);
    } catch (e) { alert('Error menyetujui karya'); }
  };

  window.rejectPhoto = async function(id) {
    if (confirm('Yakin ingin menolak karya ini?')) {
      try {
        const res = await fetch('api/reject.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
        const data = await res.json();
        if (data.success) renderPendingTable();
        else alert('Gagal: ' + data.message);
      } catch (e) { alert('Error menolak karya'); }
    }
  };
});

