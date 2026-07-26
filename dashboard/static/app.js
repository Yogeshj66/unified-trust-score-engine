async function fetchTrustScore() {
  try {
    const res = await fetch('/api/trust-score');
    const data = await res.json();
    render(data);
  } catch (err) {
    console.error('Failed to fetch trust score:', err);
  }
}

function statusClass(status) {
  if (status === 'Trusted') return 'status-trusted';
  if (status === 'Caution') return 'status-caution';
  return 'status-untrusted';
}

function render(data) {
  const scoreNumber = document.getElementById('score-number');
  const scoreStatus = document.getElementById('score-status');
  const grid = document.getElementById('modules-grid');

  scoreNumber.textContent = data.final_score;
  scoreStatus.textContent = data.status;
  scoreStatus.className = 'score-status ' + statusClass(data.status);

  grid.innerHTML = '';
  for (const [name, sub] of Object.entries(data.sub_scores)) {
    const card = document.createElement('div');
    card.className = 'module-card';

    const flagsHtml = sub.flags.map(f => `<li>${f}</li>`).join('');

    card.innerHTML = `
      <h3>${name} <span class="module-score">${sub.score}</span></h3>
      <ul class="module-flags">${flagsHtml}</ul>
    `;
    grid.appendChild(card);
  }
}

fetchTrustScore();
setInterval(fetchTrustScore, 7000);
