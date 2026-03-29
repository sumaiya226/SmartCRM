const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      required: [true, 'Lead ID is required'],
    },
    type: {
      type: String,
      enum: ['call', 'note', 'email', 'meeting', 'status_change', 'system'],
      required: [true, 'Activity type is required'],
    },
    content: {
      type: String,
      required: [true, 'Activity content is required'],
      maxlength: [2000, 'Content cannot exceed 2000 characters'],
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed, // Extra data (old status, new status, etc.)
    },
  },
  {
    timestamps: true,
  }
);

// Index for fast retrieval by lead
activitySchema.index({ leadId: 1, createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);
