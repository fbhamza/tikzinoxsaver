const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Route: Get TikTok Video Details
app.get('/api/tiktok-info', async (req, res) => {
    const url = req.query.url;
    if (!url) return res.status(400).json({ error: 'Please provide a TikTok URL.' });

    try {
        // We use a free public API (tikwm) to get the clean link
        const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}`;
        const response = await axios.get(apiUrl);

        if (response.data.code !== 0) {
            return res.status(400).json({ error: 'Could not find video. Check the URL.' });
        }

        const data = response.data.data;
        
        // Prepare clean data for frontend
        const videoData = {
            id: data.id,
            title: data.title,
            author: data.author.nickname,
            cover: data.cover,
            // The API returns a 'play' url which is the No Watermark video
            videoUrl: data.play, 
            musicUrl: data.music
        };

        res.json(videoData);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error processing request.' });
    }
});

// Route: Proxy Download (Handles Video Files)
app.get('/api/download', async (req, res) => {
    const fileUrl = req.query.url;
    const filename = req.query.filename || 'tiktok_video.mp4';

    if (!fileUrl) return res.status(400).send('No URL provided');

    try {
        const response = await axios({
            url: fileUrl,
            method: 'GET',
            responseType: 'stream'
        });

        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', response.headers['content-type']);
        response.data.pipe(res);
    } catch (error) {
        res.status(500).send('Error downloading file.');
    }
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});