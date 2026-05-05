const express = require('express');
const cors = require('cors');
require('dotenv').config();
const chatRoutes = require('./routes/chat.routes');
const datasetService = require('./services/dataset.service');

const app = express();
const PORT = process.env.PORT || 3001;

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// READINESS GATE — reject requests while embeddings are building
let isReady = false;
app.use((req, res, next) => {
  if (!isReady && req.path !== '/health') {
    return res.status(503).json({ reply: 'FinAssist is warming up — please try again in a few seconds.', intent: 'system' });
  }
  next();
});

// HEALTH CHECK (always available)
app.get('/health', (req, res) => res.json({ status: isReady ? 'ready' : 'warming_up' }));

// ROUTES
app.use('/', chatRoutes);

// GLOBAL ERROR HANDLER
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send({ reply: 'An internal server error occurred.' });
});

// START SERVER — init embeddings BEFORE accepting requests
(async () => {
  try {
    console.log('\n⚙️  Initialising semantic embedding layer...');
    await datasetService.init();
    isReady = true;
  } catch (e) {
    console.error('Embedding init failed, falling back to keyword mode:', e.message);
    isReady = true; // still start — keyword fallback will work
  }

  app.listen(PORT, () => {
    console.log(`\n🚀 FinAssist Backend Terminal Active`);
    console.log(`📡 Endpoint: http://localhost:${PORT}/chat\n`);
  });
})();
