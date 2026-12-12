import mongoose from 'mongoose';

const playerSpotSchema = new mongoose.Schema(
  {
    id: String,
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: String,
    handle: String,
    position: String,
    rating: Number,
    matchesPlayed: Number,
    avatarBg: String,
  },
  { _id: false }
);

const chatMessageSchema = new mongoose.Schema(
  {
    id: String,
    senderName: String,
    senderHandle: String,
    text: String,
    time: String,
  },
  { _id: false }
);

const slotSchema = new mongoose.Schema(
  {
    pitch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pitch',
      required: true,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    ownerPhone: { type: String, required: true, trim: true },
    dateStr: { type: String, required: true, index: true },
    startHour: { type: Number, required: true, min: 0, max: 23 },
    endHour: { type: Number, required: true, min: 1, max: 24 },
    format: {
      type: String,
      enum: ['5v5', '7v7', '8v8', '11v11'],
      default: '5v5',
    },
    price: { type: Number, default: null },
    status: {
      type: String,
      enum: ['available', 'needs_players', 'booked'],
      default: 'available',
    },
    totalCapacity: { type: Number, default: 10 },
    hasReferee: { type: Boolean, default: false },
    isFilmed: { type: Boolean, default: false },
    joinedPlayers: { type: [playerSpotSchema], default: [] },
    bookedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    chatMessages: { type: [chatMessageSchema], default: [] },
  },
  { timestamps: true }
);

slotSchema.index({ pitch: 1, dateStr: 1, startHour: 1 }, { unique: true });

export default mongoose.model('Slot', slotSchema);
