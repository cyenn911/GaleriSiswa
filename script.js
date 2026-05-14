let photos = [];

const galleryGrid = document.getElementById('galleryGrid');
const categoryFilters = document.getElementById('categoryFilters');
const photoCount = document.getElementById('photoCount');

const lightboxModal = document.getElementById('lightboxModal');
const lightboxOverlay = document.getElementById('lightboxOverlay');
const modalCloseBtn = document.getElementById('modalCloseBtn');
const imageCloseBtn = document.getElementById('imageCloseBtn');
const prevPhotoBtn = document.getElementById('prevPhotoBtn');
const nextPhotoBtn = document.getElementById('nextPhotoBtn');

const lightboxImage = document.getElementById('lightboxImage');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxSubtitle = document.getElementById('lightboxSubtitle');
const lightboxDesc = document.getElementById('lightboxDesc');

const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

let currentCategory = 'Semua';
let filteredPhotos = [];
let currentIndex = 0;

async function init() {
  initTheme();
  await loadPhotosFromAPI();
  filteredPhotos = [...photos];

  if (galleryGrid) {
    if (categoryFilters) renderFilters();
    renderGallery();
  }
  setupFullBleedHero();
  setupFeaturedRotator();
  setupEventListeners();
  setupCustomCursor();
}

async function loadPhotosFromAPI() {
  try {
    const response = await fetch('api/get_photos.php');
    const result = await response.json();
    if (result.success) {
      photos = result.data.map(item => ({
        id: item.id,
        title: item.judul,
        category: item.kategori,
        studentName: item.nama_siswa,
        studentClass: item.kelas,
        description: item.keterangan || '',
        image: item.gambar,
        year: item.tahun || new Date().getFullYear().toString()
      }));
    } else {
      photos = [];
    }
  } catch (e) {
    console.error('Error loading photos:', e);
    photos = [];
  }
}

function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
    if (themeIcon) {
      themeIcon.classList.remove('ph-moon');
      themeIcon.classList.add('ph-sun');
    }
  }
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark-mode');
      const isDark = document.body.classList.contains('dark-mode');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
      if (themeIcon) {
        themeIcon.classList.toggle('ph-moon', !isDark);
        themeIcon.classList.toggle('ph-sun', isDark);
      }
    });
  }
}

function renderFilters() {
  const categories = ['Semua', ...new Set(photos.map((p) => p.category))];
  categoryFilters.innerHTML = categories
    .map((cat) => `<button class="filter-btn ${cat === currentCategory ? 'active' : ''}" data-category="${cat}">${cat}</button>`)
    .join('');

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      e.target.classList.add('active');
      currentCategory = e.target.dataset.category;
      filteredPhotos = currentCategory === 'Semua' ? [...photos] : photos.filter((p) => p.category === currentCategory);
      renderGallery();
    });
  });
}

function renderGallery() {
  if (photoCount) photoCount.textContent = filteredPhotos.length;
  if (!galleryGrid) return;

  if (filteredPhotos.length === 0) {
    galleryGrid.innerHTML = '<div style="grid-column: 1/-1; text-align:center;padding:4rem;color:var(--text-secondary);"><i class="ph ph-image-square" style="font-size:4rem;opacity:0.5;display:block;margin-bottom:1rem;"></i><h3 style="margin:0 0 0.5rem 0;">Belum ada karya</h3><p>Upload karya pertamamu sekarang!</p></div>';
    return;
  }

  galleryGrid.innerHTML = filteredPhotos
    .map((photo, index) => `
        <div class="gallery-card" data-index="${index}">
            <div class="skeleton"></div>
            <img src="${photo.image}" alt="${photo.title}" loading="lazy"
     onerror="this.src='https://via.placeholder.com/300x200?text=Error+Image'"
     onload="this.classList.add('loaded'); this.previousElementSibling.classList.add('hidden');">
            <div class="card-overlay">
                <div class="card-info">
                    <h3 class="card-title">${photo.title}</h3>
                    <p class="card-subtitle">${photo.studentName} &bull; ${photo.studentClass}</p>
                </div>
                <div class="card-category-pill">${photo.category}</div>
            </div>
        </div>`)
    .join('');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.gallery-card').forEach((card) => {
    observer.observe(card);
    card.addEventListener('click', () => openLightbox(parseInt(card.dataset.index)));
  });
}

function openLightbox(index) {
  currentIndex = index;
  updateLightboxContent();
  lightboxModal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightboxModal.classList.remove('active');
  document.body.style.overflow = '';
}

function updateLightboxContent() {
  const photo = filteredPhotos[currentIndex];
  lightboxImage.src = photo.image;
  lightboxTitle.textContent = photo.title;
  lightboxSubtitle.textContent = photo.category;
  lightboxDesc.textContent = photo.description;

  const studentInfo = document.getElementById('lightboxStudent');
  if (studentInfo) {
    studentInfo.innerHTML = `<i class="ph ph-user"></i> ${photo.studentName} &bull; ${photo.studentClass} / ${photo.year || '2025'}`;
  }

  prevPhotoBtn.style.opacity = currentIndex === 0 ? '0.5' : '1';
  prevPhotoBtn.style.cursor = currentIndex === 0 ? 'not-allowed' : 'pointer';
  nextPhotoBtn.style.opacity = currentIndex === filteredPhotos.length - 1 ? '0.5' : '1';
  nextPhotoBtn.style.cursor = currentIndex === filteredPhotos.length - 1 ? 'not-allowed' : 'pointer';
}

function navigateLightbox(direction) {
  if (direction === 'prev' && currentIndex > 0) { currentIndex--; updateLightboxContent(); }
  else if (direction === 'next' && currentIndex < filteredPhotos.length - 1) { currentIndex++; updateLightboxContent(); }
}

function setupEventListeners() {
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById('submitBtn');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Mengirim...';
      submitBtn.style.backgroundColor = '#10b981';
      setTimeout(() => {
        submitBtn.textContent = 'Terkirim (Simulasi)';
        contactForm.reset();
        setTimeout(() => { submitBtn.textContent = originalText; submitBtn.style.backgroundColor = ''; }, 3000);
      }, 800);
    });
  }

  if (modalCloseBtn && imageCloseBtn && lightboxOverlay && prevPhotoBtn && nextPhotoBtn) {
    modalCloseBtn.addEventListener('click', closeLightbox);
    imageCloseBtn.addEventListener('click', closeLightbox);
    lightboxOverlay.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', (e) => {
      if (!lightboxModal || !lightboxModal.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox('prev');
      if (e.key === 'ArrowRight') navigateLightbox('next');
    });
    prevPhotoBtn.addEventListener('click', () => navigateLightbox('prev'));
    nextPhotoBtn.addEventListener('click', () => navigateLightbox('next'));
  }
}

function setupFullBleedHero() {
  const heroSection = document.getElementById('heroSection');
  if (heroSection && photos.length > 0) {
    heroSection.style.backgroundImage = `url('${photos[0].image}')`;
    if (photos.length > 1) {
      let heroIndex = 0;
      const heroBg = document.createElement('div');
      heroBg.style.cssText = `position: absolute; inset: 0; z-index: 0; background-size: cover; background-position: center; opacity: 0; transition: opacity 1.2s ease-in-out;`;
      heroSection.style.position = 'relative';
      heroSection.insertBefore(heroBg, heroSection.firstChild);
      heroSection.style.transition = 'background-image 0s';
      setInterval(() => {
        heroIndex = (heroIndex + 1) % photos.length;
        const nextImage = photos[heroIndex].image;
        const img = new Image();
        img.onload = () => {
          heroBg.style.backgroundImage = `url('${nextImage}')`;
          heroBg.style.opacity = '1';
          setTimeout(() => { heroSection.style.backgroundImage = `url('${nextImage}')`; heroBg.style.opacity = '0'; }, 1300);
        };
        img.src = nextImage;
      }, 5000);
    }
  }
  const statPhotos = document.getElementById('statPhotos');
  const statStudents = document.getElementById('statStudents');
  if (statPhotos && statStudents) {
    statPhotos.textContent = photos.length;
    statStudents.textContent = new Set(photos.map(p => p.studentName)).size;
  }
  setTimeout(() => { document.querySelectorAll('.animate-in').forEach(el => el.classList.add('active')); }, 100);
}

function setupCustomCursor() {
  const cursorDot = document.getElementById('cursorDot');
  const cursorOutline = document.getElementById('cursorOutline');
  if (!cursorDot || !cursorOutline) return;
  window.addEventListener('mousemove', (e) => {
    cursorDot.style.left = `${e.clientX}px`;
    cursorDot.style.top = `${e.clientY}px`;
    cursorOutline.animate({ left: `${e.clientX}px`, top: `${e.clientY}px` }, { duration: 150, fill: "forwards" });
  });
  const selector = 'a, button, input, textarea, select, .action-pill, .nav-btn, .filter-btn, .gallery-card, .modal-close, .image-close-btn, .btn-outline, .btn-text';
  document.addEventListener('mouseover', (e) => { if (e.target.closest(selector)) document.body.classList.add('cursor-hover'); });
  document.addEventListener('mouseout', (e) => { if (e.target.closest(selector)) document.body.classList.remove('cursor-hover'); });
}

let rotatorAutoPlay;
function setupFeaturedRotator() {
  const container = document.getElementById('rotatorContainer');
  const dotsContainer = document.getElementById('rotatorDots');
  if (!container || !photos || photos.length < 3) return;
  const featured = [...photos].sort(() => 0.5 - Math.random()).slice(0, 3);
  container.innerHTML = featured.map(p => `<div class="rotator-slide"><img src="${p.image}" alt=""><div class="rotator-slide-overlay"><div class="rotator-tag">Karya Unggulan</div><h3 class="rotator-title">${p.title}</h3><p class="rotator-subtitle">${p.studentName}</p></div></div>`).join('');
  dotsContainer.innerHTML = featured.map((_, i) => `<div class="rotator-dot ${i === 0 ? 'active' : ''}" data-idx="${i}"></div>`).join('');
  let currentSlide = 0;
  function goToSlide(idx) { currentSlide = idx; container.style.transform = `translateX(-${idx * 100}%)`; document.querySelectorAll('.rotator-dot').forEach((d, i) => d.classList.toggle('active', i === idx)); }
  function nextSlide() { goToSlide((currentSlide + 1) % featured.length); }
  document.querySelectorAll('.rotator-dot').forEach(dot => { dot.addEventListener('click', (e) => { clearInterval(rotatorAutoPlay); goToSlide(parseInt(e.target.dataset.idx)); rotatorAutoPlay = setInterval(nextSlide, 4000); }); });
  rotatorAutoPlay = setInterval(nextSlide, 4000);
}

document.addEventListener("DOMContentLoaded", () => { init(); });
