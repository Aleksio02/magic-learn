import { useEffect, useRef } from 'react'
import { regions } from '../../domain/course/regions'

const climates = ['petals', 'rain', 'snow', 'meteors', 'stardust', 'embers']

export function Weather({ region, enabled }: { region: number; enabled: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    const world = canvas.parentElement
    if (!ctx || !world || !enabled) return

    let width = 0
    let height = 0
    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width
      height = entry.contentRect.height
      const scale = Math.min(devicePixelRatio, 2)
      canvas.width = width * scale
      canvas.height = height * scale
      ctx.scale(scale, scale)
    })
    resize.observe(canvas)

    const climate = climates[region]
    const magic = regions[region].color
    const flakes = Array.from({ length: climate === 'rain' ? 100 : 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.5 + Math.random(),
    }))
    const sparks: { x: number; y: number; life: number; vx: number }[] = []
    function scatter(event: PointerEvent) {
      if (event.pointerType === 'touch' || sparks.length >= 50) return
      const bounds = canvas.getBoundingClientRect()
      sparks.push({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
        life: 1,
        vx: Math.random() * 45 - 22,
      })
    }
    world.addEventListener('pointermove', scatter)
    let frame = 0
    let previous = performance.now()
    const draw = (now: number) => {
      const dt = Math.min((now - previous) / 1000, 0.05)
      previous = now
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = magic
      for (const [i, flake] of flakes.entries()) {
        const { speed, x, y } = flake
        const time = now * 0.001 * speed
        const rise = climate === 'embers' || climate === 'stardust'
        const fall = climate === 'rain' ? 0.66 : 0.065
        const progress = (y + time * fall) % 1
        ctx.save()
        ctx.globalAlpha = 0.52 * Math.sin(progress * Math.PI)
        ctx.translate(
          x * width + Math.sin(time + i) * 26,
          height * (rise ? 1 - progress : progress),
        )
        ctx.scale(speed, speed)
        switch (climate) {
          case 'rain':
            ctx.rotate(0.24)
            ctx.fillRect(0, 0, 1, 16)
            break
          case 'petals':
            ctx.rotate(time + i)
            ctx.beginPath()
            ctx.ellipse(0, 0, 5, 2, 0, 0, Math.PI * 2)
            ctx.fill()
            break
          case 'snow':
            ctx.rotate(time)
            for (let ray = 0; ray < 3; ray++) {
              ctx.rotate(Math.PI / 3)
              ctx.fillRect(-3, -0.55, 6, 1.1)
            }
            break
          case 'meteors':
            if (progress < 0.065) {
              ctx.globalAlpha = Math.sin((progress / 0.065) * Math.PI) * 0.8
              ctx.translate(-progress * 4400, progress * 2300)
              ctx.rotate(-0.48)
              const trail = ctx.createLinearGradient(0, 0, 105, 0)
              trail.addColorStop(0, magic)
              trail.addColorStop(1, 'transparent')
              ctx.fillStyle = trail
              ctx.fillRect(0, 0, 105, 2)
            }
            break
          case 'stardust':
            ctx.rotate(time)
            ctx.fillRect(-4, -0.7, 8, 1.4)
            ctx.fillRect(-0.7, -4, 1.4, 8)
            break
          case 'embers':
            ctx.shadowBlur = 7
            ctx.shadowColor = '#ff6b39'
            ctx.rotate(Math.sin(time * 4))
            ctx.fillRect(0, 0, 2, 6)
        }
        ctx.restore()
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i]
        spark.life -= dt * 1.65
        if (spark.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        spark.x += spark.vx * dt
        spark.y -= dt * 36
        ctx.save()
        ctx.translate(spark.x, spark.y)
        ctx.scale(spark.life, spark.life)
        ctx.globalAlpha = spark.life
        ctx.fillStyle = '#fff2bf'
        ctx.font = '15px Georgia'
        ctx.fillText('✦', -6, 5)
        ctx.restore()
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      world.removeEventListener('pointermove', scatter)
      resize.disconnect()
      ctx.clearRect(0, 0, width, height)
    }
  }, [enabled, region])

  return (
    <canvas
      aria-hidden="true"
      ref={ref}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 2,
      }}
    />
  )
}
