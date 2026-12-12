import mongoose from 'mongoose';

const pitchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    governorate: { type: String, default: 'القاهرة', trim: true },
    district: { type: String, default: '', trim: true },
    address: { type: String, default: '', trim: true },
    distanceKm: Number,
    rating: { type: Number, default: 4.8 },
    reviewsCount: { type: Number, default: 0 },
    turfType: { type: String, default: 'artificial' },
    pitchSize: { type: String, default: '5v5' },
    formats: { type: [String], default: ['5v5'] },
    pricePerHour: { type: Number, default: 300 },
    eveningPricePerHour: Number,
    surface: { type: String, default: 'نجيل صناعي' },
    floodlights: { type: String, default: 'كشافات LED' },
    amenities: { type: [String], default: [] },
    mapUrl: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    coordinates: { lat: Number, lng: Number },
    unavailableDates: [String],
    ownerPhone: { type: String, default: '', trim: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  },
  { timestamps: true }
);

export default mongoose.model('Pitch', pitchSchema);
