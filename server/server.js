import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import db from './db/db.js';
import { runSeed } from './db/seed.js';

import authRoutes from './routes/auth.js';
import wasteRoutes from './routes/waste.js';
import productRoutes from './routes/products.js';
import configuratorRoutes from './routes/configurator.js';
import logisticsRoutes from './routes/logistics.js';
import productionRoutes from './routes/production.js';
import orderRoutes from './routes/orders.js';
import paymentRoutes from './routes/payments.js';
import impactRoutes from './routes/impact.js';
import rfqRoutes from './routes/rfq.js';
import rewardsRoutes from './routes/rewards.js';
import communityRoutes from './routes/community.js';
import aiRoutes from './routes/ai.js';
import adminRoutes from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';

// Auto-seed database on startup if empty (essential for Render ephemeral storage)
if (db.find('users').length === 0) {
  await runSeed();
  db.load();
}

// Middlewares
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    platform: 'KHASHABA Green Marketplace & Circular Economy',
    version: '1.0.0',
    hub: 'Biskra, Algeria',
    timestamp: new Date().toISOString()
  });
});

// Mount modular API routes
app.use('/api/auth', authRoutes);
app.use('/api/waste', wasteRoutes);
app.use('/api/products', productRoutes);
app.use('/api/configurator', configuratorRoutes);
app.use('/api/logistics', logisticsRoutes);
app.use('/api/production', productionRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/impact', impactRoutes);
app.use('/api/rfq', rfqRoutes);
app.use('/api/rewards', rewardsRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);

// Serve static frontend build if it exists
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

// Fallback to index.html for client-side SPA routing (only for non-API routes)
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(200).send(`
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
          <head>
            <meta charset="utf-8" />
            <title>KHASHABA Backend API</title>
            <style>
              body { font-family: sans-serif; text-align: center; padding: 50px; background: #F5F1E8; color: #173F35; }
              h1 { color: #173F35; }
              p { color: #4C956C; }
              code { background: #FFFFFF; padding: 4px 8px; border-radius: 4px; border: 1px solid #BA824A; }
            </style>
          </head>
          <body>
            <h1>منصة خشبة | KHASHABA Green Marketplace API</h1>
            <p>الخادم الخلفي يعمل بنجاح على المنفذ 8000</p>
            <p>فحص الصحة: <code>GET /api/health</code></p>
            <p>سوق المخلفات: <code>GET /api/waste</code></p>
            <p>كتالوج المنتجات: <code>GET /api/products</code></p>
            <p>أداة التخصيص: <code>GET /api/configurator/options</code></p>
            <p>مؤشرات الأثر البيئي: <code>GET /api/impact/metrics</code></p>
          </body>
        </html>
      `);
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    message: 'حدث خطأ داخلي في الخادم',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.listen(PORT, HOST, () => {
  console.log(`🌲 KHASHABA Server running on http://${HOST}:${PORT}`);
  console.log(`🌿 Pilot Hub: Biskra, Algeria (ولاية بسكرة)`);
  console.log(`📊 Mode: Circular Economy & Reverse Logistics Platform`);
});
