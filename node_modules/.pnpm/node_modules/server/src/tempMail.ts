import { Router } from 'express';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

interface TempEmail {
  id: string;
  address: string;
  expiresAt: string;
  createdAt: number;
  login: string;
  domain: string;
}

const emails = new Map<string, TempEmail>();
const messages = new Map<string, any[]>();

// Helper to generate a new temp email using 1secmail
function generateEmail() {
  const login = uuidv4().replace(/-/g, '').slice(0, 10);
  const domain = '1secmail.com';
  return { login, domain, address: `${login}@${domain}` };
}

// POST /api/create
router.post('/create', (req, res) => {
  const { login, domain, address } = generateEmail();
  const id = uuidv4();
  const createdAt = Date.now();
  const expiresAt = new Date(createdAt + 10 * 60 * 1000).toISOString();
  emails.set(id, { id, address, expiresAt, createdAt, login, domain });
  messages.set(id, []);
  res.json({ id, address, expiresAt });
});

// GET /api/messages/:id
router.get('/messages/:id', async (req, res) => {
  const { id } = req.params;
  const email = emails.get(id);
  if (!email) return res.status(404).json([]);
  // Poll 1secmail for messages
  try {
    const url = `https://www.1secmail.com/api/v1/?action=getMessages&login=${email.login}&domain=${email.domain}`;
    const { data } = await axios.get(url);
    // Save messages in memory (for modal body fetch)
    messages.set(id, data);
    res.json(data.map((msg: any) => ({
      id: msg.id,
      from: msg.from,
      subject: msg.subject,
      date: msg.date
    })));
  } catch {
    res.status(500).json([]);
  }
});

// GET /api/message/:id/:msgId (fetch body)
router.get('/message/:id/:msgId', async (req, res) => {
  const { id, msgId } = req.params;
  const email = emails.get(id);
  if (!email) return res.status(404).json({});
  try {
    const url = `https://www.1secmail.com/api/v1/?action=readMessage&login=${email.login}&domain=${email.domain}&id=${msgId}`;
    const { data } = await axios.get(url);
    res.json({ body: data.textBody || data.htmlBody || '' });
  } catch {
    res.status(500).json({ body: '' });
  }
});

// DELETE /api/:id
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  emails.delete(id);
  messages.delete(id);
  res.json({ ok: true });
});

// Cleanup expired emails every minute
setInterval(() => {
  const now = Date.now();
  for (const [id, email] of emails.entries()) {
    if (now > new Date(email.expiresAt).getTime()) {
      emails.delete(id);
      messages.delete(id);
    }
  }
}, 60 * 1000);

export default router;
