import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { AccessToken } from 'livekit-server-sdk';

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(helmet());
app.use(compression());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// LiveKit Token Generation
app.get('/livekit/token', async (req, res) => {
  const room = req.query.room as string;
  const username = req.query.username as string;

  if (!room || !username) {
    return res.status(400).json({ error: 'Missing room or username' });
  }

  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;

  if (!apiKey || !apiSecret) {
    return res.status(500).json({ error: 'LiveKit credentials NOT configured on server' });
  }

  const at = new AccessToken(apiKey, apiSecret, {
    identity: username,
  });
  
  at.addGrant({ roomJoin: true, room: room });

  res.json({ token: await at.toJwt() });
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
