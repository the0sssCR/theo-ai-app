import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';
import { google } from 'googleapis';
import cookieParser from 'cookie-parser';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Firebase Config
const firebaseConfig = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));

// Initialize Firebase Admin
if (!admin.apps.length) {
  try {
    // Use the project ID from config, but let the environment handle the credential
    admin.initializeApp({
      projectId: firebaseConfig.projectId,
    });
    console.log(`[Firebase Admin] Initialized with projectId: ${firebaseConfig.projectId}`);
  } catch (e) {
    console.error('[Firebase Admin] Initialization failed:', e);
    admin.initializeApp();
  }
}

// Initialize Firestore
let db: admin.firestore.Firestore = getFirestore(); // Initialize with default immediately to avoid undefined

async function initializeFirestore() {
  const configDatabaseId = firebaseConfig.firestoreDatabaseId;
  const configProjectId = firebaseConfig.projectId;

  console.log(`[Firestore] Initializing... Config Project: ${configProjectId}, Config DB: ${configDatabaseId}`);

  // Try the configured database if it's specific
  if (configDatabaseId && configDatabaseId !== '(default)') {
    try {
      const namedDb = getFirestore(admin.app(), configDatabaseId);
      // Quick check
      await namedDb.collection('test_connection').limit(1).get();
      db = namedDb;
      console.log(`[Firestore] Connected to named database: ${configDatabaseId}`);
      return;
    } catch (e: any) {
      console.warn(`[Firestore] Named database ${configDatabaseId} not found or inaccessible. Falling back to (default).`);
    }
  }

  // Ensure we are on the default one
  try {
    db = getFirestore(admin.app());
    await db.collection('test_connection').limit(1).get();
    console.log('[Firestore] Connected to (default) database');
  } catch (e: any) {
    console.error('[Firestore] Failed to connect to (default) database:', e.message);
  }
}

// Start initialization but don't block the script execution
initializeFirestore().catch(err => console.error('[Firestore] Critical Init Error:', err));

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cookieParser());

  // Helper to get OAuth client with correct redirect URI
  const getOAuthClient = (req?: express.Request) => {
    const protocol = req?.headers['x-forwarded-proto'] || req?.protocol || 'http';
    const host = req?.headers['host'] || 'localhost:3000';
    
    // Force https for production environments
    const finalProtocol = (host.includes('localhost') || host.includes('0.0.0.0')) ? protocol : 'https';
    const appUrl = process.env.APP_URL || `${finalProtocol}://${host}`;
    
    const redirectUri = `${appUrl}/auth/google/callback`;
    console.log(`[OAuth] Using redirect URI: ${redirectUri}`);
    
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      console.error('[OAuth] GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET missing in environment');
    }
    
    return new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      redirectUri
    );
  };

  const SCOPES = [
    'https://www.googleapis.com/auth/gmail.send',
    'https://www.googleapis.com/auth/calendar.events',
    'https://www.googleapis.com/auth/userinfo.email'
  ];

  // API: Google Auth URL
  app.get('/api/auth/google/url', (req, res) => {
    try {
      const oauth2Client = getOAuthClient(req);
      const url = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: SCOPES,
        prompt: 'consent'
      });
      res.json({ url });
    } catch (error: any) {
      console.error('Error generating auth URL:', error);
      res.status(500).json({ error: 'Failed to generate auth URL', details: error.message });
    }
  });

  // API: Google Auth Callback
  app.get('/auth/google/callback', async (req, res) => {
    const { code } = req.query;
    const userId = req.cookies.theo_auth_user_id;

    console.log(`[OAuth] Callback received. Code present: ${!!code}, UserID present: ${!!userId}`);

    if (!code || !userId) {
      return res.status(400).send(`Missing code or user ID (UserID: ${userId})`);
    }

    try {
      const oauth2Client = getOAuthClient(req);
      const { tokens } = await oauth2Client.getToken(code as string);
      console.log('[OAuth] Tokens received successfully');
      
      // Store tokens in Firestore
      await db.collection('users').doc(userId as string).collection('integrations').doc('google').set({
        tokens,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      console.log('[OAuth] Tokens stored in Firestore');

      res.send(`
        <html>
          <body style="background: #0a0a0a; color: white; font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0;">
            <div style="text-align: center;">
              <h2 style="color: #9333ea;">Authentication Successful</h2>
              <p>Theo is now connected to your Google account.</p>
              <p>This window will close automatically.</p>
              <script>
                if (window.opener) {
                  window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS' }, '*');
                  setTimeout(() => window.close(), 2000);
                } else {
                  window.location.href = '/';
                }
              </script>
            </div>
          </body>
        </html>
      `);
    } catch (error: any) {
      console.error('Google Auth Callback Error:', error);
      const errorMsg = error.response?.data?.error_description || error.message || 'Unknown error';
      res.status(500).send(`Authentication failed: ${errorMsg}`);
    }
  });

  // API: Google Integration Status
  app.get('/api/google/status', async (req, res) => {
    const userId = req.query.userId as string;
    if (!userId) return res.status(400).json({ connected: false });

    try {
      const doc = await db.collection('users').doc(userId).collection('integrations').doc('google').get();
      res.json({ connected: doc.exists });
    } catch (error: any) {
      console.error('Google Status Check Error:', error);
      // Return false instead of crashing if permission denied or other error
      res.json({ connected: false, error: error.message });
    }
  });

  // API: Google Disconnect
  app.post('/api/google/disconnect', async (req, res) => {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'Missing userId' });

    try {
      await db.collection('users').doc(userId).collection('integrations').doc('google').delete();
      res.json({ success: true });
    } catch (error) {
      console.error('Google Disconnect Error:', error);
      res.status(500).json({ error: 'Failed to disconnect' });
    }
  });

  // API: Send Email (Internal for Gemini)
  app.post('/api/google/gmail/send', async (req, res) => {
    const { userId, to, subject, body } = req.body;
    if (!userId || !to || !subject || !body) return res.status(400).json({ error: 'Missing parameters' });

    try {
      const integrationDoc = await db.collection('users').doc(userId).collection('integrations').doc('google').get();
      if (!integrationDoc.exists) return res.status(404).json({ error: 'Google not connected' });

      const tokens = integrationDoc.data()?.tokens;
      const oauth2Client = getOAuthClient(req);
      oauth2Client.setCredentials(tokens);

      const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
      const utf8Subject = `=?utf-8?B?${Buffer.from(subject).toString('base64')}?=`;
      const messageParts = [
        `From: Theo AI <me>`,
        `To: ${to}`,
        `Content-Type: text/plain; charset=utf-8`,
        `MIME-Version: 1.0`,
        `Subject: ${utf8Subject}`,
        '',
        body,
      ];
      const message = messageParts.join('\n');
      const encodedMessage = Buffer.from(message)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      await gmail.users.messages.send({
        userId: 'me',
        requestBody: { raw: encodedMessage },
      });

      res.json({ success: true });
    } catch (error: any) {
      console.error('Gmail Send Error:', error);
      res.status(500).json({ error: 'Failed to send email' });
    }
  });

  // API: Create Calendar Event (Internal for Gemini)
  app.post('/api/google/calendar/create', async (req, res) => {
    const { userId, summary, description, start, end } = req.body;
    if (!userId || !summary || !start || !end) return res.status(400).json({ error: 'Missing parameters' });

    try {
      const integrationDoc = await db.collection('users').doc(userId).collection('integrations').doc('google').get();
      if (!integrationDoc.exists) return res.status(404).json({ error: 'Google not connected' });

      const tokens = integrationDoc.data()?.tokens;
      const oauth2Client = getOAuthClient(req);
      oauth2Client.setCredentials(tokens);

      const calendar = google.calendar({ version: 'v3', auth: oauth2Client });
      await calendar.events.insert({
        calendarId: 'primary',
        requestBody: {
          summary,
          description,
          start: { dateTime: start },
          end: { dateTime: end },
        },
      });

      res.json({ success: true });
    } catch (error: any) {
      console.error('Calendar Create Error:', error);
      res.status(500).json({ error: 'Failed to create event' });
    }
  });

  // API: Create Payment
  app.post('/api/payments/create', async (req, res) => {
    const { userId, amount, description } = req.body;

    if (!userId || !amount) {
      return res.status(400).json({ error: 'Missing userId or amount' });
    }

    const shopId = process.env.YOOKASSA_SHOP_ID;
    const secretKey = process.env.YOOKASSA_SECRET_KEY;

    if (!shopId || !secretKey) {
      return res.status(500).json({ error: 'Yookassa credentials not configured' });
    }

    const auth = Buffer.from(`${shopId}:${secretKey}`).toString('base64');
    const idempotencyKey = uuidv4();

    try {
      const response = await axios.post(
        'https://api.yookassa.ru/v3/payments',
        {
          amount: {
            value: amount.toFixed(2),
            currency: 'RUB',
          },
          capture: true,
          confirmation: {
            type: 'redirect',
            return_url: `${process.env.APP_URL || 'http://localhost:3000'}/profile`,
          },
          description: description || 'Upgrade to Premium',
          metadata: {
            userId,
          },
        },
        {
          headers: {
            'Authorization': `Basic ${auth}`,
            'Idempotency-Key': idempotencyKey,
            'Content-Type': 'application/json',
          },
        }
      );

      res.json({ confirmationUrl: response.data.confirmation.confirmation_url });
    } catch (error: any) {
      console.error('Yookassa Error:', error.response?.data || error.message);
      res.status(500).json({ error: 'Failed to create payment' });
    }
  });

  // API: Webhook
  app.post('/api/payments/webhook', async (req, res) => {
    const event = req.body;

    if (event.event === 'payment.succeeded') {
      const payment = event.object;
      const userId = payment.metadata?.userId;

      if (userId) {
        try {
          await db.collection('users').doc(userId).update({
            status: 'premium',
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
          console.log(`User ${userId} upgraded to premium via webhook`);
        } catch (error) {
          console.error('Firestore Update Error:', error);
        }
      }
    }

    res.status(200).send('OK');
  });

  // API: Theo AI Chat Engine (Polza.ai)
  app.post('/api/theo', async (req, res) => {
    const { model, contents, systemInstruction, tools } = req.body;
    const apiKey = process.env.POLZA_API_KEY;

    console.log(`[Theo Engine] Chat request received.`);

    if (!apiKey) {
      console.error('[Theo Engine] POLZA_API_KEY missing');
      return res.status(500).json({ error: 'POLZA_API_KEY not configured' });
    }

    try {
      // 1. Chat Completion
      console.log('[Theo Engine] Calling Polza Chat API...');
      let geminiContents = [];
      if (typeof contents === 'string') {
        geminiContents = [{ role: 'user', parts: [{ text: contents }] }];
      } else if (Array.isArray(contents)) {
        geminiContents = contents;
      } else if (contents && typeof contents === 'object') {
        geminiContents = [contents.role ? contents : { role: 'user', ...contents }];
      }

      const messages = geminiContents.map((c: any) => {
        const textParts = c.parts.filter((p: any) => p.text).map((p: any) => p.text).join('\n');
        const imageParts = c.parts.filter((p: any) => p.inlineData).map((p: any) => ({
          type: 'image_url',
          image_url: { url: `data:${p.inlineData.mimeType};base64,${p.inlineData.data}` }
        }));

        let content: any = textParts;
        if (imageParts.length > 0) {
          content = [{ type: 'text', text: textParts }, ...imageParts];
        }

        return {
          role: c.role === 'model' || c.role === 'assistant' ? 'assistant' : 'user',
          content
        };
      });

      if (systemInstruction) {
        messages.unshift({ role: 'system', content: systemInstruction });
      }

      const chatResponse = await axios.post(
        'https://api.polza.ai/v1/chat/completions',
        {
          model: model || 'gemini-2.5-flash-lite-preview-09-2025',
          messages,
          tools: tools || undefined,
        },
        { headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' } }
      );

      const aiMessage = chatResponse.data.choices[0].message;
      const aiText = aiMessage.content;
      const toolCalls = aiMessage.tool_calls;
      
      console.log('[Theo Engine] Chat response received.');
      res.json({ text: aiText, toolCalls });
    } catch (error: any) {
      console.error('Theo Engine Error:', error.response?.data || error.message);
      res.status(500).json({ error: 'Failed to process request' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
