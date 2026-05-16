import mongoose from 'mongoose';

const priceSchema = new mongoose.Schema(
  {
    crop:       { type: mongoose.Types.ObjectId, ref: 'Crop',   required: true, index: true },
    market:     { type: mongoose.Types.ObjectId, ref: 'Market', required: true, index: true },
    pricePerKg: { type: Number, required: true, min: 0 },
    currency:   { type: String, default: 'EGP', enum: ['EGP', 'USD', 'EUR'] },
    recordedAt: { type: Date,   required: true, default: Date.now, index: true },
    recordedBy: { type: mongoose.Types.ObjectId, ref: 'User', required: true },
    notes:      { type: String, maxlength: 280, default: '' },
  },
  { timestamps: true }
);

priceSchema.index({ crop: 1, recordedAt: -1 });
priceSchema.index({ market: 1, recordedAt: -1 });

export default mongoose.model('Price', priceSchema);
