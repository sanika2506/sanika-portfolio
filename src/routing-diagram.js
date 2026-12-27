const theme = {
  signal: '#ff9b75',
  copper: '#ffc5bc',
  line: '#a19b9f',
  shadow: '#231f22',
  text: '#fff9f5',
  clear: '#fffbec',
};

function drawLine(ctx, from, to, color, active, dashed) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = active ? 2.3 : 1;
  if (dashed) ctx.setLineDash([4, 5]);
  if (active) {
    ctx.shadowColor = theme.signal;
    ctx.shadowBlur = 9;
  }
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.restore();
}

function drawDevice(ctx, device, point, color, active) {
  ctx.save();
  ctx.translate(point.x, point.y);
  if (active) {
    ctx.strokeStyle = '#ff9b7540';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = theme.shadow;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (device === 'hospital') {
    ctx.moveTo(-3, -9);
    ctx.lineTo(3, -9);
    ctx.lineTo(3, -3);
    ctx.lineTo(9, -3);
    ctx.lineTo(9, 3);
    ctx.lineTo(3, 3);
    ctx.lineTo(3, 9);
    ctx.lineTo(-3, 9);
    ctx.lineTo(-3, 3);
    ctx.lineTo(-9, 3);
    ctx.lineTo(-9, -3);
    ctx.lineTo(-3, -3);
    ctx.closePath();
  } else if (device === 'station') {
    ctx.moveTo(-6, 9);
    ctx.lineTo(0, -5);
    ctx.lineTo(6, 9);
    ctx.moveTo(-4, 4);
    ctx.lineTo(4, 4);
    ctx.moveTo(-6, -8);
    ctx.quadraticCurveTo(-11, -3, -6, 1);
    ctx.moveTo(6, -8);
    ctx.quadraticCurveTo(11, -3, 6, 1);
  } else {
    ctx.roundRect(-5.5, -10, 11, 20, 2);
    ctx.moveTo(-1.7, 6);
    ctx.lineTo(1.7, 6);
  }
  ctx.stroke();
  ctx.restore();
}

function drawPacket(ctx, points, progress) {
  if (points.length !== 3 || progress <= 0 || progress >= 1) return;
  const segment = progress < 0.5 ? 0 : 1;
  const fraction = progress * 2 - segment;
  const from = points[segment];
  const to = points[segment + 1];
  const x = from.x + (to.x - from.x) * fraction;
  const y = from.y + (to.y - from.y) * fraction;
  ctx.save();
  ctx.fillStyle = theme.clear;
  ctx.shadowColor = theme.signal;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createRoutingDiagram(canvas, initialScenario) {
  const ctx = canvas?.getContext('2d');
  if (!ctx) return { draw() {}, destroy() {} };

  let width = 0;
  let height = 0;
  let scenario = initialScenario;
  let progress = 0;
  function render() {
    if (width <= 0 || height <= 0) return;
    ctx.clearRect(0, 0, width, height);
    const points = {
      sender: { x: width * 0.14, y: height * 0.46 },
      phone: { x: width * 0.50, y: height * 0.26 },
      station: { x: width * 0.50, y: height * 0.69 },
      hospital: { x: width * 0.86, y: height * 0.46 },
    };
    const { path, stationLinked, critical } = scenario;
    const edges = [
      ['sender', 'phone', true],
      ['phone', 'hospital', true],
      ['sender', 'station', stationLinked],
      ['station', 'hospital', stationLinked],
    ];
    for (const [from, to, linked] of edges) {
      const active = path.includes(from) && path.includes(to);
      drawLine(ctx, points[from], points[to], active ? theme.signal : theme.line, active, !linked);
    }
    for (const [device, point] of Object.entries(points)) {
      const active = path.includes(device);
      let color = active ? theme.signal : theme.text;
      if (device === 'phone' && critical) color = theme.copper;
      if (device === 'station' && !stationLinked) color = theme.line;
      drawDevice(ctx, device, point, color, active);
    }
    drawPacket(ctx, path.map((node) => points[node]), progress);
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    render();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    destroy() { observer.disconnect(); },
    draw(nextScenario, nextProgress = 0) {
      scenario = nextScenario;
      progress = nextProgress;
      render();
    },
  };
}
