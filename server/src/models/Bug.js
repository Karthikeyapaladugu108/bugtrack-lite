import mongoose from 'mongoose';

export const STATUSES = ['Open', 'In Progress', 'Resolved'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

const bugSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
    description: { type: String, required: true, trim: true, minlength: 5, maxlength: 2000 },
    priority: { type: String, enum: PRIORITIES, default: 'Medium', required: true },
    status: { type: String, enum: STATUSES, default: 'Open', required: true },
  },
  { timestamps: true, versionKey: false }
);

export const Bug = mongoose.model('Bug', bugSchema);
