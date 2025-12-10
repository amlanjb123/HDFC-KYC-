const flow = [
  {
    title: 'Select Document Type',
    desc: 'Smart defaults, acceptable-doc chips, show remaining attempts.',
    badge: 'Guidance',
    risk: false
  },
  {
    title: 'Scan / Upload',
    desc: 'Inline hints, glare/blur detection, template match to selected doc.',
    badge: 'Quality',
    risk: false
  },
  {
    title: 'Selfie Capture',
    desc: 'Remind about match; quick liveness prompt; size/pose guidance.',
    badge: 'Guidance',
    risk: false
  },
  {
    title: 'Pre-checks',
    desc: 'File type/size, blur heuristic, doc-type vs content sanity.',
    badge: 'Risk',
    risk: true
  },
  {
    title: 'Dedup Check',
    desc: 'Lightweight hash + DB lookup; warn before full upload.',
    badge: 'Risk',
    risk: true
  },
  {
    title: 'KYC Check (fast path)',
    desc: 'Cached recent results; prioritized request; retry budget.',
    badge: 'Speed',
    risk: false
  },
  {
    title: 'Decision & Next Step',
    desc: 'Accept or actionable fix; allow resume without restart.',
    badge: 'Outcome',
    risk: false
  }
];

async function fetchFunnel() {
  const res = await fetch('/api/funnel');
  if (!res.ok) throw new Error('Failed to load funnel data');
  return res.json();
}

function renderFlow() {
  const container = document.getElementById('flow-steps');
  container.innerHTML = '';
  flow.forEach(step => {
    const card = document.createElement('div');
    card.className = 'flow-card';
    const badgeClass = step.badge === 'Risk' ? 'badge badge--risk' : step.badge === 'Speed' ? 'badge badge--note' : 'badge';
    card.innerHTML = `
      <p class="title">${step.title}</p>
      <p class="desc">${step.desc}</p>
      <span class="${badgeClass}">${step.badge}</span>
    `;
    container.appendChild(card);
  });
}

function renderCharts(snapshot) {
  const labels = snapshot.stages.map(s => s.stage);
  const failure = snapshot.stages.map(s => Math.round(s.failure * 1000) / 10);
  const time = snapshot.stages.map(s => s.time);

  const baseOptions = {
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: ctx => `${ctx.parsed.y}${ctx.chart.canvas.id === 'failureChart' ? '%' : 's'}` } }
    },
    scales: {
      y: { ticks: { color: '#e5e7eb' }, grid: { color: 'rgba(255,255,255,0.08)' } },
      x: { ticks: { color: '#9ca3af' }, grid: { display: false } }
    }
  };

  new Chart(document.getElementById('failureChart'), {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data: failure,
        backgroundColor: '#f87171',
        borderRadius: 8
      }]
    },
    options: {
      ...baseOptions,
      scales: {
        ...baseOptions.scales,
        y: { ...baseOptions.scales.y, suggestedMax: 60, title: { display: true, text: 'Failure %', color: '#e5e7eb' } }
      }
    }
  });

  new Chart(document.getElementById('timeChart'), {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data: time,
        backgroundColor: '#38bdf8',
        borderRadius: 8
      }]
    },
    options: {
      ...baseOptions,
      scales: {
        ...baseOptions.scales,
        y: { ...baseOptions.scales.y, suggestedMax: 50, title: { display: true, text: 'Seconds', color: '#e5e7eb' }, afterDataLimits: s => s.max = 50 },
        x: baseOptions.scales.x
      },
      plugins: baseOptions.plugins
    }
  });
}

function wireForm() {
  const form = document.getElementById('feedbackForm');
  const status = document.getElementById('formStatus');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = 'Sending...';
    const payload = {
      name: form.name.value,
      email: form.email.value,
      area: form.area.value,
      message: form.message.value
    };
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit');
      status.textContent = 'Thank you! Saved for triage.';
      form.reset();
    } catch (err) {
      status.textContent = `Error: ${err.message}`;
    }
  });
}

async function init() {
  renderFlow();
  wireForm();
  try {
    const data = await fetchFunnel();
    renderCharts(data.snapshots[0]);
  } catch (err) {
    console.error(err);
    const failureEl = document.getElementById('failureChart');
    const timeEl = document.getElementById('timeChart');
    failureEl.replaceWith(document.createTextNode('Failed to load data'));
    timeEl.replaceWith(document.createTextNode('Failed to load data'));
  }
}

document.addEventListener('DOMContentLoaded', init);

