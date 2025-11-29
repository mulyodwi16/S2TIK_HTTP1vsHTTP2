document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start-comparison');
    const resetBtn = document.getElementById('reset-comparison');

    const http1Container = document.getElementById('http1-images');
    const http2Container = document.getElementById('http2-images');

    const http1Time = document.getElementById('http1-time');
    const http2Time = document.getElementById('http2-time');
    const http1Requests = document.getElementById('http1-requests');
    const http2Requests = document.getElementById('http2-requests');

    const resultsCard = document.getElementById('results-card');
    const http1Bar = document.getElementById('http1-bar');
    const http2Bar = document.getElementById('http2-bar');
    const improvementValue = document.getElementById('improvement-value');

    const IMAGES = [
        '/images/img1.jpg',
        '/images/img2.jpg',
        '/images/img3.jpg',
        '/images/img4.jpg',
        '/images/img5.jpg',
    ];

    function reset() {
        http1Container.innerHTML = '<div class="empty-state"><span>Click "Start Comparison"</span></div>';
        http2Container.innerHTML = '<div class="empty-state"><span>Click "Start Comparison"</span></div>';

        http1Time.textContent = '—';
        http2Time.textContent = '—';
        http1Requests.textContent = '0';
        http2Requests.textContent = '0';

        resultsCard.style.display = 'none';

        startBtn.disabled = false;
    }

    function loadImages(container, protocol, port) {
        return new Promise((resolve) => {
            const start = performance.now();
            container.innerHTML = '';

            console.log(`[${protocol}] Starting to load ${IMAGES.length} images from port ${port}`);

            // Create array of loading promises
            const loadPromises = IMAGES.map((imagePath, index) => {
                return new Promise((imgResolve) => {
                    const colDiv = document.createElement('div');
                    colDiv.className = 'col-6 col-md-4 col-lg-3';
                    colDiv.style.display = 'flex';
                    colDiv.style.justifyContent = 'center';
                    colDiv.style.alignItems = 'center';

                    const img = document.createElement('img');
                    img.alt = `Image ${index + 1}`;
                    img.style.width = '100%';
                    img.style.height = '100px';
                    img.style.objectFit = 'cover';
                    img.style.borderRadius = '6px';
                    img.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.1)';
                    img.style.maxWidth = '120px';
                    img.style.backgroundColor = '#f0f0f0';

                    const imageUrl = `https://localhost:${port}${imagePath}`;
                    console.log(`[${protocol}] Loading image ${index + 1}: ${imageUrl}`);

                    // Load image and resolve when done
                    img.onload = () => {
                        console.log(`✓ [${protocol}] Loaded ${imagePath}`);
                        imgResolve();
                    };

                    img.onerror = (err) => {
                        console.error(`✗ [${protocol}] Error loading ${imagePath}`, err);
                        img.style.opacity = '0.5';
                        img.alt = 'Failed to load';
                        imgResolve();
                    };

                    // Set crossOrigin empty string untuk same-origin requests
                    img.crossOrigin = '';

                    // Load from server
                    img.src = imageUrl;

                    colDiv.appendChild(img);
                    container.appendChild(colDiv);
                });
            });

            // Wait for ALL images to load
            Promise.all(loadPromises).then(() => {
                const end = performance.now();
                const duration = end - start;

                console.log(`[${protocol}] Total loading time: ${duration.toFixed(2)}ms`);

                if (protocol === 'http1') {
                    http1Time.textContent = duration.toFixed(2);
                    http1Requests.textContent = IMAGES.length;
                } else {
                    http2Time.textContent = duration.toFixed(2);
                    http2Requests.textContent = IMAGES.length;
                }

                resolve(duration);
            });
        });
    }

    async function startComparison() {
        startBtn.disabled = true;
        resultsCard.style.display = 'none';

        // Load both protocols simultaneously
        const [http1Duration, http2Duration] = await Promise.all([
            loadImages(http1Container, 'http1', 8080),
            loadImages(http2Container, 'http2', 8443),
        ]);

        // Show results
        setTimeout(() => {
            resultsCard.style.display = 'block';

            // Calculate percentages for progress bars
            const maxDuration = Math.max(http1Duration, http2Duration);
            const http1Percent = (http1Duration / maxDuration) * 100;
            const http2Percent = (http2Duration / maxDuration) * 100;

            http1Bar.style.width = http1Percent + '%';
            http2Bar.style.width = http2Percent + '%';

            // Calculate improvement
            const improvement = ((http1Duration - http2Duration) / http1Duration) * 100;
            if (improvement > 0) {
                improvementValue.textContent = improvement.toFixed(1) + '%';
                improvementValue.style.color = 'green';
            } else {
                improvementValue.textContent = Math.abs(improvement).toFixed(1) + '% lebih lambat';
                improvementValue.style.color = '#dc3545';
            }
        }, 500);
    }

    startBtn.addEventListener('click', startComparison);
    resetBtn.addEventListener('click', reset);

    // Initial state
    reset();
});
