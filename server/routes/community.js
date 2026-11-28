import express from 'express';
import db from '../db/db.js';
import { authenticate } from '../middleware/auth.js';
import { scrapeUrl } from '../services/webIntelligence.js';

const router = express.Router();

// GET ALL ARTICLES
router.get('/articles', (req, res) => {
  const articles = db.find('articles');
  res.json({ success: true, count: articles.length, articles });
});

// GET OFFICIAL ALGERIAN INSTITUTIONAL RESOURCES
router.get('/official-resources', (req, res) => {
  const resources = db.find('officialResources');
  res.json({ success: true, count: resources.length, resources });
});

// LIVE VERIFY AN OFFICIAL RESOURCE URL (Checks status, latency & extracts clean summary)
router.post('/official-resources/verify', async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ success: false, message: 'الرابط مطلوب للتحقق' });
  }

  try {
    const result = await scrapeUrl(url, 'الجزائر النفايات التجارة الدفع المعايير');
    res.json({
      success: true,
      verification: {
        url,
        reachable: result.reachable,
        statusCode: result.statusCode,
        latencyMs: result.latencyMs,
        extractedTitle: result.metadata?.title || null,
        extractedSummary: result.fitMarkdown ? result.fitMarkdown.slice(0, 320) : null,
        checkedAt: new Date().toISOString(),
        error: result.error || null
      }
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET CONVERSATIONS FOR CURRENT USER
router.get('/conversations', authenticate, (req, res) => {
  const user = req.user;
  const convos = db.find('conversations', c => c.participantIds && c.participantIds.includes(user.id));
  res.json({ success: true, conversations: convos });
});

// SEND MESSAGE IN CONVERSATION OR CREATE NEW
router.post('/messages', authenticate, (req, res) => {
  const { recipientId, conversationId, messageText, subject } = req.body;
  const user = req.user;

  if (!messageText) {
    return res.status(400).json({ success: false, message: 'محتوى الرسالة مطلوب' });
  }

  let convId = conversationId;
  if (!convId && recipientId) {
    const recipient = db.findById('users', recipientId);
    if (!recipient) return res.status(404).json({ success: false, message: 'المستلم غير موجود' });

    // Check if conversation already exists
    let existingConvo = db.findOne('conversations', c =>
      c.participantIds && c.participantIds.includes(user.id) && c.participantIds.includes(recipientId)
    );

    if (!existingConvo) {
      existingConvo = db.insert('conversations', {
        participantIds: [user.id, recipientId],
        participantNames: [user.name, recipient.name],
        subject: subject || 'محادثة عبر منصة خشبة',
        lastMessage: messageText,
        lastMessageAt: new Date().toISOString()
      });
    }
    convId = existingConvo.id;
  }

  const newMsg = db.insert('messages', {
    conversationId: convId,
    senderId: user.id,
    senderName: user.name,
    recipientId: recipientId || null,
    text: messageText,
    isRead: false
  });

  // Update conversation last message
  db.update('conversations', convId, {
    lastMessage: messageText,
    lastMessageAt: new Date().toISOString()
  });

  res.status(201).json({ success: true, message: newMsg, conversationId: convId });
});

// GET MESSAGES IN CONVERSATION
router.get('/conversations/:id/messages', authenticate, (req, res) => {
  const msgs = db.find('messages', m => m.conversationId === req.params.id);
  res.json({ success: true, count: msgs.length, messages: msgs });
});

// GET VERIFIED PARTNERS DIRECTORY
router.get('/verified-partners', (req, res) => {
  const verifiedUsers = db.find('users', u => u.isVerifiedPro === true).map(u => ({
    id: u.id,
    name: u.organizationName || u.name,
    role: u.role,
    wilaya: u.wilaya,
    membershipTier: u.membershipTier,
    commercialRegister: u.commercialRegister ? `${u.commercialRegister.slice(0, 5)}***` : 'موثق رسمياً'
  }));
  res.json({ success: true, partners: verifiedUsers });
});

// DIRECT ONE-CLICK ACTOR CONNECTION (Link buyer/manufacturer with supplier/seller)
router.post('/quick-connect', authenticate, (req, res) => {
  const { targetUserId, subject, initialMessage } = req.body;
  const user = req.user;

  if (!targetUserId || !initialMessage) {
    return res.status(400).json({ success: false, message: 'يرجى تحديد الطرف المستهدف ورسالة التواصل' });
  }

  const targetUser = db.findById('users', targetUserId);
  if (!targetUser) {
    return res.status(404).json({ success: false, message: 'الحساب المستهدف غير موجود' });
  }

  let convo = db.findOne('conversations', c =>
    c.participantIds && c.participantIds.includes(user.id) && c.participantIds.includes(targetUserId)
  );

  if (!convo) {
    convo = db.insert('conversations', {
      participantIds: [user.id, targetUserId],
      participantNames: [user.organizationName || user.name, targetUser.organizationName || targetUser.name],
      subject: subject || 'ربط وتواصل مباشر حول صفقة خشب/مخلفات',
      lastMessage: initialMessage,
      lastMessageAt: new Date().toISOString()
    });
  }

  const newMsg = db.insert('messages', {
    conversationId: convo.id,
    senderId: user.id,
    senderName: user.name,
    recipientId: targetUserId,
    text: initialMessage,
    isRead: false
  });

  res.status(201).json({
    success: true,
    message: `تم فتح قناة تواصل مباشر مع ${targetUser.organizationName || targetUser.name} بنجاح!`,
    conversationId: convo.id,
    sentMessage: newMsg
  });
});

export default router;
