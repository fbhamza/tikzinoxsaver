document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const urlInput = document.getElementById('tiktok-url');
    const getBtn = document.getElementById('get-video-btn');
    const resultArea = document.getElementById('result-area');
    const loader = document.getElementById('loader');
    const errorMsg = document.getElementById('error-msg');
    const themeToggle = document.getElementById('theme-toggle');

    // Navigation
    const homeSection = document.getElementById('home-section');
    const privacySection = document.getElementById('privacy-section');
    const termsSection = document.getElementById('terms-section');

    // Navigation Logic
    window.showHome = () => {
        homeSection.classList.remove('hidden');
        privacySection.classList.add('hidden');
        termsSection.classList.add('hidden');
    };

    document.getElementById('link-privacy').addEventListener('click', (e) => {
        e.preventDefault();
        homeSection.classList.add('hidden');
        privacySection.classList.remove('hidden');
        termsSection.classList.add('hidden');
    });

    document.getElementById('link-terms').addEventListener('click', (e) => {
        e.preventDefault();
        homeSection.classList.add('hidden');
        privacySection.classList.add('hidden');
        termsSection.classList.remove('hidden');
    });

    // Theme Logic
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        themeToggle.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    });

    // Core Function
    getBtn.addEventListener('click', fetchVideo);
    urlInput.addEventListener('keypress', (e) => {
        if(e.key === 'Enter') fetchVideo();
    });

    async function fetchVideo() {
        const url = urlInput.value.trim();
        errorMsg.textContent = '';
        resultArea.classList.add('hidden');
        resultArea.innerHTML = '';

        if (!url) {
            errorMsg.textContent = 'Please paste a TikTok link.';
            return;
        }

        loader.classList.remove('hidden');

        try {
            const res = await fetch(`/api/tiktok-info?url=${encodeURIComponent(url)}`);
            const data = await res.json();

            if (!res.ok || data.error) throw new Error(data.error || 'Failed to fetch video');

            renderResult(data);

        } catch (err) {
            errorMsg.textContent = err.message;
        } finally {
            loader.classList.add('hidden');
        }
    }

    function renderResult(data) {
        const safeTitle = (data.title || 'tiktok_video').replace(/[^a-z0-9]/gi, '_').substring(0, 30);
        
        // Proxy download links
        const videoDl = `/api/download?url=${encodeURIComponent(data.videoUrl)}&filename=${safeTitle}.mp4`;
        const musicDl = `/api/download?url=${encodeURIComponent(data.musicUrl)}&filename=${safeTitle}_audio.mp3`;

        resultArea.innerHTML = `
            <div class="card">
                <div class="img-wrapper">
                    <img src="${data.cover}" alt="Cover">
                </div>
                <div class="card-body">
                    <div class="video-title">${data.title || 'No Title'}</div>
                    <div class="video-author">@${data.author}</div>
                    
                    <div class="btn-group">
                        <a href="${videoDl}" class="btn btn-dl-video">
                            <i class="fa-solid fa-video"></i> Download Video
                        </a>
                        <a href="${musicDl}" class="btn btn-dl-music">
                            <i class="fa-solid fa-music"></i> Download Audio
                        </a>
                    </div>
                </div>
            </div>
        `;
        resultArea.classList.remove('hidden');
    }
});