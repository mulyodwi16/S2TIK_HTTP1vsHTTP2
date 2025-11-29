document.addEventListener('DOMContentLoaded', () => {
  const loadBtn = document.getElementById('load-images');
  const clearBtn = document.getElementById('clear-images');
  const container = document.getElementById('images-container');
  const noImages = document.getElementById('no-images');
  const loading = document.getElementById('loading');

  const IMAGES = [
    '/images/img1.jpg',
    '/images/img2.jpg',
    '/images/img3.jpg',
    '/images/img4.jpg',
    '/images/img5.jpg',
  ];

  function showLoading(show) {
    loading.style.display = show ? 'block' : 'none';
  }

  function showNoImages(show) {
    noImages.style.display = show ? 'block' : 'none';
  }

  loadBtn.addEventListener('click', () => {
    container.innerHTML = '';
    showNoImages(false);
    showLoading(true);

    // Simulate loading delay
    setTimeout(() => {
      showLoading(false);

      IMAGES.forEach((src, index) => {
        const colDiv = document.createElement('div');
        colDiv.className = 'col-6 col-md-4 col-lg-3';

        const img = document.createElement('img');
        img.src = src;
        img.alt = `Image ${index + 1}`;
        img.loading = 'lazy';

        colDiv.appendChild(img);
        container.appendChild(colDiv);
      });
    }, 300);
  });

  clearBtn.addEventListener('click', () => {
    container.innerHTML = '';
    showLoading(false);
    showNoImages(true);
  });
});
