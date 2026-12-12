import { memo, useEffect, useRef } from 'react'
import './DraftingForeground.css'

export default memo(function DraftingForeground() {
  const layer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const foreground = layer.current
    const hero = foreground?.parentElement
    if (!foreground || !hero) return

    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const rect = hero.getBoundingClientRect()
      foreground.style.setProperty('--x', String(.5 - (event.clientX - rect.left) / rect.width))
      foreground.style.setProperty('--y', String(.5 - (event.clientY - rect.top) / rect.height))
    }
    const reset = () => {
      foreground.style.removeProperty('--x')
      foreground.style.removeProperty('--y')
    }
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', reset)
    return () => {
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', reset)
    }
  }, [])

  return (
    <div className="drafting-foreground" ref={layer} aria-hidden="true">
      <img className="drafting-square" src={import.meta.env.BASE_URL + "images/drafting-square.webp"} alt="" />
      <img className="drafting-arc" src={import.meta.env.BASE_URL + "images/drafting-protractor.webp"} alt="" />
    </div>
  )
})
