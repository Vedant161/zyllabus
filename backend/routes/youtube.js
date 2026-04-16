const express = require('express');
const router = express.Router();
const yts = require('yt-search');
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

router.get('/search', async (req, res) => {
  const { q, summary } = req.query;
  if (!q && !summary) return res.status(400).json({ message: 'Query or Summary is required' });
  
  try {
    let finalQuery = q;

    // AI Smart Detection: If summary is provided, analyze it
    if (summary) {
      console.log('AI Smart Detection analyzing content...');
      const chatCompletion = await groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `You are an educational assistant. Analyze the provided summary and return a JSON object with:
              1. "topic": A 3-5 word phrase for a YouTube search.
              2. "keywords": An array of 8-10 specific academic keywords.
              Return ONLY the JSON. No other text.`,
          },
          {
            role: 'user',
            content: summary,
          },
        ],
        model: 'llama-3.3-70b-versatile',
        response_format: { type: 'json_object' }
      });
      
      try {
        const result = JSON.parse(chatCompletion.choices[0]?.message?.content || '{}');
        const keywords = result.keywords || [];
        const aiTopic = result.topic;

        if (aiTopic) {
          finalQuery = `${aiTopic} tutorial`;
        }
        
        const videos = await getVideos(finalQuery);
        return res.json({ videos, query: finalQuery, keywords });
      } catch (parseError) {
        console.error('AI Parse Error:', parseError);
      }
    }

    const videos = await getVideos(finalQuery);
    res.json({ videos, query: finalQuery, keywords: [] });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch YouTube videos' });
  }
});

async function getVideos(query) {
  const r = await yts(query);
  return r.videos.slice(0, 20).map(video => ({
    id: video.videoId,
    title: video.title,
    channel: video.author.name,
    views: video.views ? `${video.views.toLocaleString()} views` : 'N/A',
    date: video.ago || 'N/A',
    thumb: video.thumbnail,
    url: video.url,
    duration: video.timestamp
  }));
}

module.exports = router;
