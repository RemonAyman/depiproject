// ===== الحسابات (JavaScript عادي) =====

// بيقسم المبلغ على عدد اللاعبين
// بنحسب بالقرش عشان JavaScript بتغلط في الكسور
// القروش الزيادة بتروح لأول واحد (المنظم)
// مثال: splitAmount(250, 3) → [83.34, 83.33, 83.33]
export function splitAmount(total, count) {
  if (!Number.isInteger(count) || count <= 0) {
    throw new Error('عدد اللاعبين لازم يكون رقم صحيح أكبر من صفر')
  }
  const totalPiasters = Math.round(total * 100) // 250 ج = 25000 قرش
  const base = Math.floor(totalPiasters / count) // حصة كل واحد (مقربة لتحت)
  const remainder = totalPiasters - base * count // القروش اللي فضلت

  const amounts = []
  for (let i = 0; i < count; i++) {
    if (i === 0) amounts.push((base + remainder) / 100)
    else amounts.push(base / 100)
  }
  return amounts
}

// 25 → "25 ج" و 83.5 → "83.50 ج"
export function formatEGP(amount) {
  if (Number.isInteger(amount)) return amount + ' ج'
  return amount.toFixed(2) + ' ج'
}

// سعر الحصة في اللوبي (تقريب لفوق)
export function pricePerPlayer(total, capacity) {
  return Math.ceil(total / capacity)
}

// كام لاعب ناقص في اللوبي
export function missingPlayers(lobby) {
  return lobby.capacity - lobby.players.length
}

// هل المستخدم يقدر ينضم للوبي؟ بترجع رسالة الخطأ، أو null لو مسموح
export function joinError(lobby, userId) {
  if (lobby.organizerId === userId) return 'انت منظم اللوبي ده أصلاً'
  if (lobby.players.includes(userId)) return 'انت منضم للوبي ده بالفعل'
  if (missingPlayers(lobby) <= 0) return 'للأسف اللوبي اتملى'
  return null
}

// token عشوائي لرابط الدفع (12 حرف)
export function makeToken(length = 12) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let token = ''
  for (let i = 0; i < length; i++) {
    token += chars[Math.floor(Math.random() * chars.length)]
  }
  return token
}
