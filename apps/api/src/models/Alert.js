import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema(
  {
    user:   { type: mongoose.Types.ObjectId, ref: 'User',   required: true, index: true },
    crop:   { type: mongoose.Types.ObjectId, ref: 'Crop',   required: true },
    market: { type: mongoose.Types.ObjectId, ref: 'Market' },
    op:     { type: String, enum: ['gte', 'lte'], required: true },
    value:  { type: Number, required: true, min: 0 },
    active: { type: Boolean, default: true },
    lastTriggeredAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('Alert', alertSchema);
