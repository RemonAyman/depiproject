import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, unique: true, sparse: true },
    fieldId: { type: String, required: true },
    fieldName: { type: String, default: '' },
    fieldWhere: { type: String, default: '' },
    date: { type: String, required: true },
    time: { type: String, required: true },
    startHour: Number,
    endHour: Number,
    format: String,
    hasReferee: { type: Boolean, default: false },
    isFilmed: { type: Boolean, default: false },
    bookingType: { type: String, enum: ['full', 'join_spot'], default: 'full' },
    price: { type: Number, default: 0 },
    depositPaid: { type: Number, default: 0 },
    player: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    playerName: { type: String, default: '' },
    playerEmail: { type: String, required: true },
    playerPhone: { type: String, default: '' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    ownerName: { type: String, default: '' },
    ownerPhone: { type: String, default: '' },
    pitch: { type: mongoose.Schema.Types.ObjectId, ref: 'Pitch', index: true },
    slot: { type: mongoose.Schema.Types.ObjectId, ref: 'Slot', index: true },
    slotId: String,
    paymentMethod: {
      type: String,
      enum: ['cash', 'transfer'],
      default: 'transfer',
    },
    proofImage: { type: String, default: '' },
    proofName: { type: String, default: '' },
    source: { type: String, default: 'احجز ميعاد' },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'pending_deposit', 'confirmed', 'cancelled', 'completed'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

bookingSchema.index(
  { fieldId: 1, date: 1, time: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['confirmed', 'pending', 'pending_deposit'] },
      bookingType: 'full',
    },
  }
);

export default mongoose.model('Booking', bookingSchema);
