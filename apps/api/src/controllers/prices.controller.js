import Price from '../models/Price.js';
import { catchAsync } from '../utils/catchAsync.js';

// GET /api/v1/prices?crop=&market=&from=&to=&limit=
export const list = catchAsync(async (req, res) => {
  const { crop, market, from, to, limit = 100 } = req.query;
  const q = {};
  if (crop)   q.crop = crop;
  if (market) q.market = market;
  if (from || to) {
    q.recordedAt = {};
    if (from) q.recordedAt.$gte = new Date(from);
    if (to)   q.recordedAt.$lte = new Date(to);
  }
  const items = await Price.find(q)
    .populate('crop', 'name unit')
    .populate('market', 'name governorate city')
    .sort({ recordedAt: -1 })
    .limit(Math.min(Number(limit), 500));
  res.json({ items });
});

export const create = catchAsync(async (req, res) => {
  const { crop, market, pricePerKg, currency, recordedAt, notes } = req.body;
  if (!crop || !market || pricePerKg == null) {
    return res.status(400).json({ error: 'crop, market and pricePerKg are required.' });
  }
  const doc = await Price.create({
    crop, market,
    pricePerKg: Number(pricePerKg),
    currency: currency ?? 'EGP',
    recordedAt: recordedAt ? new Date(recordedAt) : new Date(),
    notes: notes ?? '',
    recordedBy: req.user.id,
  });
  res.status(201).json(doc);
});

export const update = catchAsync(async (req, res) => {
  const allowed = (({ pricePerKg, notes, recordedAt }) =>
    ({ pricePerKg, notes, recordedAt }))(req.body);
  Object.keys(allowed).forEach(k => allowed[k] === undefined && delete allowed[k]);

  const doc = await Price.findOneAndUpdate(
    { _id: req.params.id, recordedBy: req.user.id },
    allowed,
    { new: true, runValidators: true }
  );
  if (!doc) return res.status(404).json({ error: 'Not found or not yours.' });
  res.json(doc);
});

export const remove = catchAsync(async (req, res) => {
  const r = await Price.deleteOne({ _id: req.params.id, recordedBy: req.user.id });
  if (!r.deletedCount) return res.status(404).json({ error: 'Not found or not yours.' });
  res.status(204).end();
});
