import express from 'express';
import { scrapeUrl, extractWasteSpecsFromText } from '../services/webIntelligence.js';
import { runHelpBotGraph, WOOD_SUPPLY_CHAIN } from '../services/agentOrchestrator.js';

const router = express.Router();

// PLATFORM HELP BOT (Silent Graph Orchestrator — no public AI branding)
router.post('/chat', async (req, res) => {
  const { message, lang = 'ar', urlToAnalyze } = req.body;
  if (!message && !urlToAnalyze) {
    return res.status(400).json({ success: false, message: 'الرجاء كتابة سؤالك' });
  }

  try {
    const result = await runHelpBotGraph({ message: message || '', lang, urlToAnalyze });
    res.json({
      success: true,
      reply: result.reply,
      suggestedTab: result.suggestedTab || null,
      suggestedTopics: [
        'كيف أبيع أو أشتري مخلفات الخشب؟',
        'اشرح لي سلسلة التوريد من الشجرة إلى المنتج',
        'كيف أصمم كشكاً أو وحدة بناء؟',
        'ما هي طرق الدفع المتاحة؟'
      ]
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'تعذر معالجة الاستفسار حالياً' });
  }
});

// SILENT URL INSPECTOR
router.post('/scrape', async (req, res) => {
  const { url, query = '' } = req.body;
  if (!url) {
    return res.status(400).json({ success: false, message: 'الرجاء إدخال رابط URL صالح' });
  }

  try {
    const result = await scrapeUrl(url, query);
    res.json({ success: true, result });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// AUTOMATED SPEC PARSER FOR WASTE LISTINGS
router.post('/extract-waste-specs', (req, res) => {
  const { rawText } = req.body;
  if (!rawText || !rawText.trim()) {
    return res.status(400).json({ success: false, message: 'يرجى إدخال النص الوصفي للمخلفات لتحليله' });
  }

  const extracted = extractWasteSpecsFromText(rawText);
  res.json({
    success: true,
    extracted
  });
});

// FULL WOOD SUPPLY CHAIN STAGES (Tree to Final Product)
router.get('/supply-chain', (req, res) => {
  res.json({
    success: true,
    stages: WOOD_SUPPLY_CHAIN
  });
});

export default router;
