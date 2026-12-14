import { useEffect, useState } from 'react'

// Paylaş düğmesinin hemen altında sonraki günlük bulmacaya geri sayım.
function remainingText() {
  const clock = window.TrPuzzleClock
  if (!clock) return '--:--:--'
  let k = Math.max(0, Math.floor(clock.remaining(new Date()) / 1000))
  const ss = String(k % 60).padStart(2, '0')
  k = Math.floor(k / 60)
  return String(Math.floor(k / 60)).padStart(2, '0') + ':' + String(k % 60).padStart(2, '0') + ':' + ss
}

export default function DailyNext() {
  const [text, setText] = useState(remainingText)
  useEffect(() => {
    const id = setInterval(() => { if (!document.hidden) setText(remainingText()) }, 1000)
    return () => clearInterval(id)
  }, [])
  return <section className="tp-next">
    <span>Sonraki Şehirle'ye</span>
    <b>{text}</b>
  </section>
}
