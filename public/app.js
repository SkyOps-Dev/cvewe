const form = document.getElementById('analyzeForm');
const submitBtn = document.getElementById('submitBtn');
const resultCard = document.getElementById('resultCard');
const resultContainer = document.getElementById('result');

function asList(items) {
  if (!Array.isArray(items) || !items.length) {
    return '<p>None provided.</p>';
  }

  return `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
}

function renderResult(data) {
  const verdict = data.verdict || 'partial_fit';
  const score = Number.isFinite(Number(data.score)) ? Number(data.score) : 'N/A';
  const summary = data.summary || 'No summary was returned.';

  resultContainer.innerHTML = `
    <div class="result-top">
      <span class="badge ${verdict}">${verdict.replace('_', ' ')}</span>
      <strong>Score: ${score}</strong>
    </div>
    <p>${summary}</p>
    <div class="result-grid">
      <div class="result-block">
        <h3>Strengths</h3>
        ${asList(data.strengths)}
      </div>
      <div class="result-block">
        <h3>Gaps</h3>
        ${asList(data.gaps)}
      </div>
      <div class="result-block">
        <h3>Recommendations</h3>
        ${asList(data.recommendations)}
      </div>
    </div>
  `;

  resultCard.classList.remove('hidden');
}

function renderError(message) {
  resultContainer.innerHTML = `<p class="error">${message}</p>`;
  resultCard.classList.remove('hidden');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  submitBtn.disabled = true;
  submitBtn.textContent = 'Analyzing...';

  try {
    const formData = new FormData(form);
    const response = await fetch('/api/analyze', {
      method: 'POST',
      body: formData
    });

    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || 'Failed to analyze CV.');
    }

    renderResult(payload);
  } catch (error) {
    renderError(error.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Analyze My CV';
  }
});
