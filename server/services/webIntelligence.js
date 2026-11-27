import * as cheerio from 'cheerio';

/**
 * KHASHABA Web Intelligence & Extraction Service
 * Inspired by Crawl4AI (Pruning, BM25 Content Filtering, Fit Markdown)
 * and Firecrawl (/scrape, /extract structured schema patterns).
 */

const BLOCKED_HOSTS = [
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  '169.254.169.254'
];

export function isSafePublicUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (BLOCKED_HOSTS.includes(host)) return false;
    if (host.startsWith('10.') || host.startsWith('192.168.') || /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Multilingual tokenizer (Arabic + French + English) with Arabic normalization
 */
export function tokenizeText(text = '') {
  const normalized = text
    .toLowerCase()
    // Remove Arabic diacritics & tatweel
    .replace(/[\u064B-\u065F\u0640]/g, '')
    // Normalize Arabic Alef & Yeh/Teh Marbuta
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');

  return normalized
    .split(/[^a-z0-9\u0600-\u06FF]+/)
    .filter(tok => tok.length >= 2);
}

/**
 * Crawl4AI-style BM25Okapi scorer for ranking knowledge chunks or scraped blocks
 */
export function rankDocumentsBM25(query, documents, textExtractor = (d) => String(d)) {
  const queryTokens = tokenizeText(query);
  if (queryTokens.length === 0 || documents.length === 0) {
    return documents.map(doc => ({ doc, score: 0 }));
  }

  const k1 = 1.5;
  const b = 0.75;
  const tokenizedDocs = documents.map(d => tokenizeText(textExtractor(d)));
  const avgDocLen = tokenizedDocs.reduce((sum, t) => sum + t.length, 0) / documents.length || 1;

  // Document frequency per query token
  const df = {};
  queryTokens.forEach(qt => {
    if (df[qt] !== undefined) return;
    df[qt] = tokenizedDocs.reduce((count, docTokens) => count + (docTokens.includes(qt) ? 1 : 0), 0);
  });

  const N = documents.length;

  return documents
    .map((doc, idx) => {
      const tokens = tokenizedDocs[idx];
      const docLen = tokens.length || 1;
      const tfMap = {};
      tokens.forEach(t => { tfMap[t] = (tfMap[t] || 0) + 1; });

      let score = 0;
      queryTokens.forEach(qt => {
        const tf = tfMap[qt] || 0;
        if (tf === 0) return;
        const nq = df[qt] || 0;
        const idf = Math.log((N - nq + 0.5) / (nq + 0.5) + 1);
        const num = tf * (k1 + 1);
        const den = tf + k1 * (1 - b + b * (docLen / avgDocLen));
        score += idf * (num / den);
      });

      return { doc, score };
    })
    .sort((a, bItem) => bItem.score - a.score);
}

/**
 * Crawl4AI Pruning + Markdown Generator
 * Converts raw HTML into clean metadata, fit markdown, and extracted links
 */
export function htmlToFitMarkdown(html, baseUrl = '', userQuery = '') {
  const $ = cheerio.load(html);

  const title = $('title').first().text().trim() || $('meta[property="og:title"]').attr('content') || '';
  const description =
    $('meta[name="description"]').attr('content') ||
    $('meta[property="og:description"]').attr('content') ||
    '';
  const lang = $('html').attr('lang') || 'unknown';

  // Prune noisy boilerplate elements (Crawl4AI PruningContentFilter pattern)
  $('script, style, noscript, svg, iframe, nav, footer, aside, form, .cookie, #cookie').remove();

  const blocks = [];
  const seenText = new Set();

  $('h1, h2, h3, h4, p, li').each((_, el) => {
    const tag = el.tagName?.toLowerCase();
    const text = $(el).text().replace(/\s+/g, ' ').trim();
    if (!text || text.length < 15 || seenText.has(text)) return;
    seenText.add(text);

    if (tag === 'h1') blocks.push(`# ${text}`);
    else if (tag === 'h2') blocks.push(`## ${text}`);
    else if (tag === 'h3' || tag === 'h4') blocks.push(`### ${text}`);
    else if (tag === 'li') blocks.push(`- ${text}`);
    else blocks.push(text);
  });

  // Extract clean absolute links
  const links = [];
  const seenLinks = new Set();
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href');
    const label = $(el).text().replace(/\s+/g, ' ').trim();
    if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
    try {
      const absUrl = baseUrl ? new URL(href, baseUrl).href : href;
      if (!seenLinks.has(absUrl) && label.length > 2) {
        seenLinks.add(absUrl);
        links.push({ label: label.slice(0, 80), url: absUrl });
      }
    } catch {
      // ignore invalid URLs
    }
  });

  const rawMarkdown = blocks.join('\n\n');
  let fitMarkdown = rawMarkdown;

  // Apply BM25 relevance filtering if a query is provided
  if (userQuery && blocks.length > 0) {
    const ranked = rankDocumentsBM25(userQuery, blocks, b => b)
      .filter(r => r.score > 0)
      .slice(0, 8)
      .map(r => r.doc);
    if (ranked.length > 0) {
      fitMarkdown = ranked.join('\n\n');
    }
  }

  return {
    metadata: { title, description, lang },
    rawMarkdown: rawMarkdown.slice(0, 8000),
    fitMarkdown: fitMarkdown.slice(0, 3000),
    links: links.slice(0, 20),
    blocksCount: blocks.length
  };
}

/**
 * Firecrawl-style live URL /scrape with timeout & latency measurement
 */
export async function scrapeUrl(url, query = '') {
  if (!isSafePublicUrl(url)) {
    throw new Error('رابط غير صالح أو غير مسموح به أمنياً');
  }

  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': 'KHASHABA-WebIntelligence/1.0 (+https://khashaba.dz)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      }
    });

    const latencyMs = Date.now() - startedAt;
    const contentType = response.headers.get('content-type') || '';

    if (!response.ok) {
      return {
        url,
        reachable: false,
        statusCode: response.status,
        latencyMs,
        error: `HTTP ${response.status}`
      };
    }

    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      return {
        url,
        reachable: true,
        statusCode: response.status,
        latencyMs,
        metadata: { title: url, description: `Content-Type: ${contentType}`, lang: 'n/a' },
        fitMarkdown: '',
        links: []
      };
    }

    const html = await response.text();
    const parsed = htmlToFitMarkdown(html, url, query);

    return {
      url,
      reachable: true,
      statusCode: response.status,
      latencyMs,
      ...parsed
    };
  } catch (err) {
    return {
      url,
      reachable: false,
      statusCode: 0,
      latencyMs: Date.now() - startedAt,
      error: err.name === 'AbortError' ? 'انتهت مهلة الاتصال (7 ثوانٍ)' : err.message
    };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Firecrawl /extract & Crawl4AI Schema Extraction pattern:
 * Turns messy Arabic/French/English supplier text into structured Wood Waste JSON
 */
export function extractWasteSpecsFromText(rawText = '') {
  const text = rawText.trim();
  const lower = text.toLowerCase();

  // 1. Category detection
  let categoryId = 'cat_clean_sawdust';
  let categoryName = 'نشارة الخشب النظيفة';

  if (/طبال|صناديق|palette|pallet|crate/i.test(text)) {
    categoryId = 'cat_pallets_crates';
    categoryName = 'الطبالي والصناديق الخشبية المسترجعة';
  } else if (/رقائق|نشارة خشنة|copeaux|chips/i.test(text)) {
    categoryId = 'cat_wood_chips';
    categoryName = 'رقائق الخشب الطبيعي';
  } else if (/قصاصات|أطراف|زان|بلوط|chutes|offcuts/i.test(text)) {
    categoryId = 'cat_natural_offcuts';
    categoryName = 'قصاصات الخشب الصلب والطبيعي';
  } else if (/أثاث|تشكيل|mdf|ameublement/i.test(text)) {
    categoryId = 'cat_furniture_waste';
    categoryName = 'مخلفات مصانع الأثاث وقطع التشكيل';
  }

  // 2. Law 01-19 Chemical/Paint Quarantine detection
  const isQuarantineTreated = /طلاء|مدهون|دهان|كيميائ|ورنيش|ملامين|peint|vernis|traité|treated|chemical/i.test(lower);
  if (isQuarantineTreated) {
    categoryId = 'cat_chem_quarantine';
    categoryName = 'مخلفات معالجة كيميائياً أو مطلية (منطقة عزل)';
  }

  // 3. Quantity extraction (kg or tons)
  let quantityKg = 1000;
  const tonMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(طن|اطنان|tonnes?|tons?|t\b)/i);
  const kgMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(كغ|كيلو|كيلوغرام|kg\b)/i);
  if (tonMatch) {
    quantityKg = Math.round(parseFloat(tonMatch[1].replace(',', '.')) * 1000);
  } else if (kgMatch) {
    quantityKg = Math.round(parseFloat(kgMatch[1].replace(',', '.')));
  }

  // 4. Moisture percentage extraction
  let moisturePercent = 12.0;
  const moistMatch = text.match(/(?:رطوبة|humidit[ée]|moisture)[^\d]{0,15}(\d+(?:[.,]\d+)?)\s*%?/i)
    || text.match(/(\d+(?:[.,]\d+)?)\s*%/);
  if (moistMatch) {
    const val = parseFloat(moistMatch[1].replace(',', '.'));
    if (val > 0 && val <= 80) moisturePercent = val;
  }

  // 5. Wilaya extraction
  const wilayas = [
    { key: /بسكرة|biskra|طولقة|سيدي عقبة/i, value: '07 - بسكرة' },
    { key: /باتنة|batna|عين التوتة/i, value: '05 - باتنة' },
    { key: /الجزائر|alger|باب الزوار/i, value: '16 - الجزائر العاصمة' },
    { key: /وهران|oran/i, value: '31 - وهران' },
    { key: /قسنطينة|constantine/i, value: '25 - قسنطينة' },
    { key: /ورقلة|ouargla/i, value: '30 - ورقلة' }
  ];
  let wilaya = '07 - بسكرة';
  for (const w of wilayas) {
    if (w.key.test(text)) {
      wilaya = w.value;
      break;
    }
  }

  const estimatedCo2AvoidedKg = Math.round(quantityKg * 1.8);
  const estimatedEcoPoints = isQuarantineTreated ? 10 : Math.min(500, Math.round(quantityKg * 0.02 + 25));

  return {
    title: text.slice(0, 75) + (text.length > 75 ? '...' : ''),
    categoryId,
    categoryName,
    quantityKg,
    moisturePercent,
    wilaya,
    isQuarantineTreated,
    quarantineWarning: isQuarantineTreated
      ? 'تنبيه (القانون 01-19): تم رصد مؤشرات طلاء أو معالجة كيميائية — يجب توجيه الشحنة إلى منطقة العزل البيئي.'
      : null,
    estimatedCo2AvoidedKg,
    estimatedEcoPoints
  };
}
