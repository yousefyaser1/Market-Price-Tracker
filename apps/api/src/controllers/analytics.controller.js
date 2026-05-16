import mongoose from 'mongoose';
import Price from '../models/Price.js';
import { catchAsync } from '../utils/catchAsync.js';
import { linearForecast } from '../services/forecast.service.js';

const oid = (v) => new mongoose.Types.ObjectId(v);

// GET /api/v1/analytics/summary?crop=
export const summary = catchAsync(async (req, res) => {
  const match = req.query.crop ? { crop: oid(req.query.crop) } : {};
  const [row] = await Price.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        avg:   { $avg: '$pricePerKg' },
        min:   { $min: '$pricePerKg' },
        max:   { $max: '$pricePerKg' },
        count: { $sum: 1 },
      },
    },
    { $project: { _id: 0, avg: { $round: ['$avg', 2] }, min: 1, max: 1, count: 1 } },
  ]);
  res.json(row ?? { avg: 0, min: 0, max: 0, count: 0 });
});

// GET /api/v1/analytics/trend?crop=&days=30
export const trend = catchAsync(async (req, res) => {
  if (!req.query.crop) return res.status(400).json({ error: 'crop is required.' });
  const days = Math.min(Number(req.query.days ?? 30), 180);
  const since = new Date(Date.now() - days * 86_400_000);
  const series = await Price.aggregate([
    { $match: { crop: oid(req.query.crop), recordedAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$recordedAt' } },
        avg: { $avg: '$pricePerKg' },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date: '$_id', avg: { $round: ['$avg', 2] } } },
  ]);
  res.json({ series });
});

// GET /api/v1/analytics/forecast?crop=
export const forecast = catchAsync(async (req, res) => {
  if (!req.query.crop) return res.status(400).json({ error: 'crop is required.' });
  const since = new Date(Date.now() - 30 * 86_400_000);
  const series = await Price.aggregate([
    { $match: { crop: oid(req.query.crop), recordedAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$recordedAt' } },
        avg: { $avg: '$pricePerKg' },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date: '$_id', avg: 1 } },
  ]);
  res.json({ series, forecast: linearForecast(series) });
});
