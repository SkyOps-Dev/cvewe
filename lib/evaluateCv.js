const OpenAI = require('openai');

function validateAnalyzeInput(jobTarget, resumeText) {
  if (!jobTarget || !jobTarget.trim()) {
    return 'Please enter the job you are applying for.';
  }

  if (!resumeText || resumeText.length < 80) {
    return 'The uploaded PDF appears empty or too short. Please upload a detailed CV.';
  }

  return null;
}

function createPrompt({ jobTarget, resumeText }) {
  return [
    'You are an experienced technical recruiter.',
    'Evaluate whether this CV is a strong fit for the target role.',
    'Return concise JSON with these keys only:',
    '{"verdict":"good_fit|partial_fit|not_fit","score":0-100,"summary":"...","strengths":["..."],"gaps":["..."],"recommendations":["..."]}',
    `Target job: ${jobTarget}`,
    `CV text: ${resumeText}`
  ].join('\n\n');
}

async function evaluateCvFit({ jobTarget, resumeText }) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured on the server.');
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const prompt = createPrompt({ jobTarget, resumeText });

  const response = await client.responses.create({
    model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
    temperature: 0.2,
    input: [
      {
        role: 'user',
        content: [{ type: 'input_text', text: prompt }]
      }
    ]
  });

  const outputText = (response.output_text || '').trim();
  let parsed;

  try {
    parsed = JSON.parse(outputText);
  } catch (_error) {
    parsed = {
      verdict: 'partial_fit',
      score: 50,
      summary: outputText || 'Could not parse structured result from model output.',
      strengths: [],
      gaps: [],
      recommendations: []
    };
  }

  return {
    ...parsed,
    raw: outputText
  };
}

module.exports = {
  createPrompt,
  evaluateCvFit,
  validateAnalyzeInput
};
