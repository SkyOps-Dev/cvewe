const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const { evaluateCvFit, validateAnalyzeInput } = require('./lib/evaluateCv');

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024;

function createApp() {
  const app = express();
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
    fileFilter: (_req, file, cb) => {
      const isPdf = file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf');
      cb(isPdf ? null : new Error('Only PDF files are accepted.'), isPdf);
    }
  });

  app.use(express.json());
  app.use(express.static('public'));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/analyze', upload.single('cv'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Please upload a PDF CV.' });
      }

      const { jobTarget = '' } = req.body;
      const pdfData = await pdfParse(req.file.buffer);
      const resumeText = (pdfData.text || '').trim();

      const inputError = validateAnalyzeInput(jobTarget, resumeText);
      if (inputError) {
        return res.status(400).json({ error: inputError });
      }

      const result = await evaluateCvFit({ jobTarget, resumeText });
      return res.json(result);
    } catch (error) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'PDF is too large. Maximum size is 8MB.' });
      }

      return res.status(500).json({
        error: error.message || 'Unexpected error while analyzing CV.'
      });
    }
  });

  return app;
}

module.exports = { createApp };
