const test = require('node:test');
const assert = require('node:assert/strict');
const { createPrompt, validateAnalyzeInput } = require('../lib/evaluateCv');

test('validateAnalyzeInput requires job target', () => {
  const error = validateAnalyzeInput('', 'A'.repeat(120));
  assert.equal(error, 'Please enter the job you are applying for.');
});

test('validateAnalyzeInput rejects short resume text', () => {
  const error = validateAnalyzeInput('Software Engineer', 'too short');
  assert.equal(error, 'The uploaded PDF appears empty or too short. Please upload a detailed CV.');
});

test('createPrompt includes target job and cv text', () => {
  const prompt = createPrompt({
    jobTarget: 'Data Engineer',
    resumeText: 'Built ETL pipelines and optimized warehouse costs.'
  });

  assert.match(prompt, /Target job: Data Engineer/);
  assert.match(prompt, /CV text: Built ETL pipelines/);
});


test('validateAnalyzeInput accepts valid job + cv text', () => {
  const error = validateAnalyzeInput('Backend Engineer', 'A'.repeat(240));
  assert.equal(error, null);
});
