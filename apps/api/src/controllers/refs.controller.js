import Crop from '../models/Crop.js';
import Market from '../models/Market.js';
import { catchAsync } from '../utils/catchAsync.js';

export const listCrops = catchAsync(async (_req, res) => {
  const items = await Crop.find().sort({ name: 1 });
  res.json({ items });
});

export const listMarkets = catchAsync(async (_req, res) => {
  const items = await Market.find().sort({ governorate: 1, name: 1 });
  res.json({ items });
});
