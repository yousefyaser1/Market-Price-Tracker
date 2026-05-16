import mongoose from 'mongoose';

const cropSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, unique: true, trim: true },
    category: { type: String, default: 'general' },
    unit:     { type: String, default: 'kg' },
  },
  { timestamps: true }
);

export default mongoose.model('Crop', cropSchema);
