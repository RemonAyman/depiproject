// رسالة نجاح أو خطأ بتظهر في الصفحة
// type: 'success' أو 'error'
export default function Message({ message }) {
  if (!message) return null
  return <div className={'message ' + message.type}>{message.text}</div>
}
