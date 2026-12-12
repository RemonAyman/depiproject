import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Pitch from '../models/Pitch.js';
import Slot from '../models/Slot.js';
import Booking from '../models/Booking.js';
import Resource from '../models/Resource.js';
import { protect, ownerOnly } from '../middleware/auth.js';

const router = Router();

/**
 * تنضيف بيانات الاختبار: كل اللي جاي من حسابات @test.local.
 * محمي بكلمة مرور صاحب الملعب، وبيمسح بس الحسابات اللي إيميلها @test.local،
 * فمستحيل يلمس داتا حقيقية.
 */
router.post('/purge-test-data', protect, ownerOnly, async (req, res) => {
  const password = String(req.body?.password || '');
  if (!password) return res.status(400).json({ message: 'اكتب كلمة المرور لتأكيد التنضيف' });
  const account = await User.findById(req.user._id).select('+password');
  if (!account || !(await bcrypt.compare(password, account.password))) {
    return res.status(400).json({ message: 'كلمة المرور غير صحيحة' });
  }

  const testUsers = await User.find({ email: /@test\.local$/i }).select('_id email');
  const ids = testUsers.map((u) => u._id);
  const emails = testUsers.map((u) => u.email);

  const affectedBookings = await Booking.find({
    $or: [{ player: { $in: ids } }, { playerEmail: { $in: emails } }],
  }).select('_id slot bookingType');
  const slotIds = affectedBookings.map((b) => b.slot).filter(Boolean);

  const deletedBookings = await Booking.deleteMany({ _id: { $in: affectedBookings.map((b) => b._id) } });

  // المواعيد اللي كانت متعلقة بحجوزات الاختبار بترجع متاحة لو مفيش حجز حقيقي عليها
  let freedSlots = 0;
  for (const slotId of [...new Set(slotIds.map(String))]) {
    const stillBooked = await Booking.exists({ slot: slotId, status: { $ne: 'cancelled' } });
    const slot = await Slot.findById(slotId);
    if (!slot) continue;
    slot.joinedPlayers = (slot.joinedPlayers || []).filter(
      (p) => !ids.some((id) => String(p.userId || p.id) === String(id))
    );
    if (!stillBooked) {
      slot.status = 'available';
      slot.bookedByUserId = null;
      freedSlots += 1;
    }
    await slot.save();
  }

  // أي موعد أو ملعب تابع لحساب اختبار بيتشال
  const testPitchIds = await Pitch.find({ owner: { $in: ids } }).distinct('_id');
  await Slot.deleteMany({ $or: [{ owner: { $in: ids } }, { pitch: { $in: testPitchIds } }] });
  const deletedPitches = await Pitch.deleteMany({ owner: { $in: ids } });
  await Resource.deleteMany({ user: { $in: ids } });
  const deletedUsers = await User.deleteMany({ _id: { $in: ids } });

  res.json({
    deletedTestUsers: deletedUsers.deletedCount ?? 0,
    deletedTestPitches: deletedPitches.deletedCount ?? 0,
    deletedTestBookings: deletedBookings.deletedCount ?? 0,
    freedSlots,
    totals: {
      users: await User.countDocuments({}),
      pitches: await Pitch.countDocuments({}),
      slots: await Slot.countDocuments({}),
      slotsAvailable: await Slot.countDocuments({ status: 'available' }),
      slotsBooked: await Slot.countDocuments({ status: 'booked' }),
      bookings: await Booking.countDocuments({}),
      bookingsActive: await Booking.countDocuments({ status: { $in: ['confirmed', 'pending', 'pending_deposit'] } }),
      resources: await Resource.countDocuments({}),
      testUsersLeft: await User.countDocuments({ email: /@test\.local$/i }),
      testBookingsLeft: await Booking.countDocuments({ playerEmail: /@test\.local$/i }),
    },
  });
});

export default router;
