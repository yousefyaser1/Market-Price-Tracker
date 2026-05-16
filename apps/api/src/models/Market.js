import mongoose from 'mongoose';

const marketSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    governorate: { type: String, required: true },
    city:        { type: String, default: '' },
    geo: {
      lat: { type: Number },
      lng: { type: Number },
    },
  },
  { timestamps: true }
);

marketSchema.index({ name: 1, governorate: 1 }, { unique: true });

export default mongoose.model('Market', marketSchema);
