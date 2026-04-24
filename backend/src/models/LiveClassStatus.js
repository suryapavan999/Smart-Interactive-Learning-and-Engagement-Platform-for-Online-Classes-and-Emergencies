import mongoose from 'mongoose';

const LiveClassStatusSchema = new mongoose.Schema({
  classId: { type: String, required: true, index: true, unique: true },
  isActive: { type: Boolean, default: false },
  startedAt: { type: Date },
  startedBy: { type: String },
}, { timestamps: true });

const LiveClassStatus = mongoose.model('LiveClassStatus', LiveClassStatusSchema);
export default LiveClassStatus;
