import { Bug } from '../models/Bug.js';

// Keeping MongoDB access here lets controllers focus on HTTP behavior.
export const bugRepository = {
  list: () => Bug.find().sort({ createdAt: -1, _id: -1 }).lean(),
  findById: (id) => Bug.findById(id).lean(),
  create: (data) => Bug.create(data),
  update: (id, data) => Bug.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).lean(),
  remove: (id) => Bug.findByIdAndDelete(id).lean(),
};
