// Linear-regression forecast: y = a + b*x.
// Returns next `horizonDays` predictions with a 95% confidence band.
export function linearForecast(series, horizonDays = 7) {
  if (series.length < 14) {
    const err = new Error('Insufficient history (need at least 14 points).');
    err.status = 422;
    throw err;
  }

  const n   = series.length;
  const xs  = series.map((_, i) => i);
  const ys  = series.map(p => p.avg);
  const sx  = xs.reduce((s, v) => s + v, 0);
  const sy  = ys.reduce((s, v) => s + v, 0);
  const sxx = xs.reduce((s, v) => s + v * v, 0);
  const sxy = xs.reduce((s, v, i) => s + v * ys[i], 0);

  const b = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  const a = (sy - b * sx) / n;

  const yhat  = xs.map(x => a + b * x);
  const sigma = Math.sqrt(
    ys.reduce((s, y, i) => s + (y - yhat[i]) ** 2, 0) / Math.max(n - 2, 1)
  );

  const round2 = v => Math.round(v * 100) / 100;

  return Array.from({ length: horizonDays }, (_, i) => {
    const x    = n + i;
    const mean = a + b * x;
    return {
      day: i + 1,
      predicted: round2(mean),
      lower:     round2(mean - 1.96 * sigma),
      upper:     round2(mean + 1.96 * sigma),
    };
  });
}
