/* Recorded from the default 35-agent scenario in moreda-a/multi-agent-pathfinding
   at commit 88c87b14e6ce5d6c6a5cdda8411a1d1b6d934481. Each frame stores
   one board position per agent at the start of a search depth, plus the final board. */
async function loadReplay() {
  const response = await fetch('run.json');
  if (!response.ok) return;
  const { frames, goals } = await response.json();
  const canvas = document.querySelector('#board');
  const context = canvas.getContext('2d');
  if (!context) return;

  const slider = document.querySelector('#step');
  const play = document.querySelector('#play');
  const position = document.querySelector('#position');
  const lastStep = frames.length - 1;
  const highlights = [[5, '#7af1cd'], [17, '#efb877'], [8, '#a8bdff']];
  const gridSize = 16;
  const cell = canvas.width / gridSize;
  const x = point => ((point % gridSize) + 0.5) * cell;
  const y = point => (Math.floor(point / gridSize) + 0.5) * cell;
  let timer;

  function circle(point, radius) {
    context.beginPath();
    context.arc(x(point), y(point), radius, 0, Math.PI * 2);
  }

  function showStep(step) {
    context.fillStyle = '#132b2b';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.beginPath();
    for (let i = 0; i <= gridSize; i++) {
      context.moveTo(i * cell, 0);
      context.lineTo(i * cell, canvas.height);
      context.moveTo(0, i * cell);
      context.lineTo(canvas.width, i * cell);
    }
    context.strokeStyle = '#35514d';
    context.lineWidth = 1;
    context.stroke();
    context.fillStyle = '#9eb6aa';
    for (const point of frames[step]) {
      circle(point, 3.7);
      context.fill();
    }
    for (const [agent, color] of highlights) {
      context.strokeStyle = color;
      context.lineWidth = 3.5;
      context.lineJoin = 'round';
      context.beginPath();
      const start = frames[0][agent];
      context.moveTo(x(start), y(start));
      for (let t = 1; t <= step; t++) {
        const point = frames[t][agent];
        context.lineTo(x(point), y(point));
      }
      context.stroke();
      context.lineWidth = 2;
      circle(goals[agent], 8.5);
      context.stroke();
      context.fillStyle = color;
      circle(frames[step][agent], 5.4);
      context.fill();
    }
    slider.value = step;
    position.value = 'Step ' + step + '/' + lastStep;
    canvas.setAttribute('aria-label', 'Recorded positions of 35 agents at step ' + step + ' of ' + lastStep + ', with three paths highlighted.');
  }

  function pause() {
    clearInterval(timer);
    timer = undefined;
    play.textContent = 'Replay';
  }
  play.addEventListener('click', () => {
    if (timer !== undefined) { pause(); return; }
    if (Number(slider.value) === lastStep) showStep(0);
    play.textContent = 'Pause';
    timer = setInterval(() => {
      const next = Number(slider.value) + 1;
      showStep(next);
      if (next === lastStep) pause();
    }, 190);
  });
  slider.addEventListener('input', () => { pause(); showStep(Number(slider.value)); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  slider.max = lastStep;
  showStep(lastStep);
  document.querySelector('#board-preview').hidden = true;
  canvas.hidden = false;
  document.querySelector('.controls').hidden = false;
}

// The static final frame stays visible if the replay cannot be loaded.
loadReplay().catch(() => {});
