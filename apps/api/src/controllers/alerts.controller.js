import Alert from '../models/Alert.js';
import Price from '../models/Price.js';
import { catchAsync } from '../utils/catchAsync.js';

export const list = catchAsync(async (req, res) => {
  const items = await Alert.find({ user: req.user.id })
    .populate('crop', 'name')
    .populate('market', 'name governorate')
    .sort({ createdAt: -1 });

  // Evaluate each alert against the latest price.
  const enriched = await Promise.all(items.map(async (a) => {
    const q = { crop: a.crop?._id };
    if (a.market) q.market = a.market._id;
    const latest = await Price.findOne(q).sort({ recordedAt: -1 });
    const triggered = latest && (
      (a.op === 'gte' && latest.pricePerKg >= a.value) ||
      (a.op === 'lte' && latest.pricePerKg <= a.value)
    );
    return {
      ...a.toObject(),
      latest: latest ? { pricePerKg: latest.pricePerKg, recordedAt: latest.recordedAt } : null,
      triggered: !!triggered,
    };
  }));

  res.json({ items: enriched });
});

export const create = catchAsync(async (req, res) => {
  const { crop, market, op, value } = req.body;
  if (!crop || !op || value == null) {
    return res.status(400).json({ error: 'crop, op, value are required.' });
  }
  if (!['gte', 'lte'].includes(op)) {
    return res.status(400).json({ error: 'op must be "gte" or "lte".' });
  }
  const doc = await Alert.create({
    user: req.user.id, crop, market: market || undefined, op, value: Number(value),
  });
  res.status(201).json(doc);
});

export const remove = catchAsync(async (req, res) => {
  const r = await Alert.deleteOne({ _id: req.params.id, user: req.user.id });
  if (!r.deletedCount) return res.status(404).json({ error: 'Not found or not yours.' });
  res.status(204).end();
});

export const toggle = catchAsync(async (req, res) => {
  const a = await Alert.findOne({ _id: req.params.id, user: req.user.id });
  if (!a) return res.status(404).json({ error: 'Not found or not yours.' });
  a.active = !a.active;
  await a.save();
  res.json(a);
});
