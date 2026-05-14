document.addEventListener('DOMContentLoaded', () => {
  const uploadForm = document.getElementById('uploadForm');
  const imageUpload = document.getElementById('imageUpload');
  const imagePreview = document.getElementById('imagePreview');
  const dropArea = document.getElementById('dropArea');
  const removeImageBtn = document.getElementById('removeImageBtn');
  const submitBtn = document.getElementById('submitUploadBtn');

  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(ev => dropArea.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); }, false));
  ['dragenter', 'dragover'].forEach(ev => dropArea.addEventListener(ev, () => dropArea.classList.add('highlight'), false));
  ['dragleave', 'drop'].forEach(ev => dropArea.addEventListener(ev, () => dropArea.classList.remove('highlight'), false));
  dropArea.addEventListener('drop', e => { handleFiles(e.dataTransfer.files); imageUpload.files = e.dataTransfer.files; }, false);
  imageUpload.addEventListener('change', () => handleFiles(imageUpload.files));

  function handleFiles(files) {
    if (files.length === 0) return;
    const file = files[0];
    if (!file.type.match('image.*')) { alert('Hanya JPG/PNG diperbolehkan.'); return; }
    const reader = new FileReader();
    reader.onload = (e) => { imagePreview.querySelector('img').src = e.target.result; imagePreview.style.display = 'block'; };
    reader.readAsDataURL(file);
  }

  removeImageBtn.onclick = () => { imagePreview.style.display = 'none'; imageUpload.value = ''; };

  uploadForm.onsubmit = async (e) => {
    e.preventDefault();
    if (!imageUpload.files || imageUpload.files.length === 0) { alert('Pilih foto terlebih dahulu.'); return; }

    submitBtn.textContent = 'Mengirim...';
    submitBtn.disabled = true;

    const formData = new FormData();
    formData.append('judul', document.getElementById('title').value);
    formData.append('nama_siswa', document.getElementById('studentName').value);
    formData.append('kelas', document.getElementById('studentClass').value);
    formData.append('kategori', document.getElementById('category').value);
    formData.append('keterangan', document.getElementById('description').value);
    formData.append('gambar', imageUpload.files[0]);

    try {
      const res = await fetch('api/upload.php', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success) { alert('Upload berhasil! Karya akan muncul setelah disetujui Admin.'); uploadForm.reset(); imagePreview.style.display = 'none'; }
      else alert('Gagal upload: ' + data.message);
    } catch (e) { alert('Error saat upload. Pastikan server PHP berjalan.'); console.error(e); }
    finally { submitBtn.textContent = 'Kirim ke Admin'; submitBtn.disabled = false; }
  };
});

