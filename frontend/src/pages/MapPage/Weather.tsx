import { useEffect, useRef } from 'react'
import { regions } from '../../domain/course/regions'

const climates = ['petals', 'rain', 'snow', 'meteors', 'stardust', 'embers']

// Pre-render the two expensive primitives at the maximum display scale.
// The weather canvas itself keeps its original resolution and frame rate.
function makeSprite(size: number, draw: (context: CanvasRenderingContext2D) => void) {
  const bitmap = document.createElement('canvas')
  bitmap.width = bitmap.height = size * 3
  const brush = bitmap.getContext('2d')!
  brush.scale(3, 3)
  brush.translate(size / 2, size / 2)
  draw(brush)
  return bitmap
}

export function Weather({ region, enabled }: { region: number; enabled: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    const world = canvas.parentElement
    if (!ctx || !world || !enabled) return

    let width = 0
    let height = 0
    let scale = 1
    const origin = { x: 0, y: 0 }
    function updateOrigin() {
      const rect = canvas.getBoundingClientRect()
      origin.x = rect.left
      origin.y = rect.top
    }
    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width
      height = entry.contentRect.height
      updateOrigin()
      scale = Math.min(devicePixelRatio, 2)
      if (
        canvas.width === Math.floor(width * scale) &&
        canvas.height === Math.floor(height * scale)
      )
        return
      canvas.width = width * scale
      canvas.height = height * scale
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
    })
    resize.observe(canvas)
    world.addEventListener('scroll', updateOrigin, { passive: true })

    const climate = climates[region]
    const magic = regions[region].color
    const rise = climate === 'embers' || climate === 'stardust'
    const fall = climate === 'rain' ? 0.66 : 0.065
    const trail = ctx.createLinearGradient(0, 0, 105, 0)
    trail.addColorStop(0, magic)
    trail.addColorStop(1, 'transparent')
    const ember =
      climate === 'embers'
        ? makeSprite(40, (brush) => {
            brush.shadowBlur = 21
            brush.shadowColor = '#ff6b39'
            brush.fillStyle = magic
            brush.fillRect(0, 0, 2, 6)
          })
        : null
    const sparkle = makeSprite(24, (brush) => {
      brush.fillStyle = '#fff2bf'
      brush.font = '15px Georgia'
      brush.fillText('✦', -6, 5)
    })
    const flakes = Array.from({ length: climate === 'rain' ? 100 : 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.5 + Math.random(),
    }))
    const sparks: { x: number; y: number; life: number; vx: number }[] = []
    function scatter(event: PointerEvent) {
      if (event.pointerType === 'touch' || sparks.length >= 50) return

      sparks.push({
        x: event.clientX - origin.x,
        y: event.clientY - origin.y,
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
      ctx.resetTransform()
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = climate === 'meteors' ? trail : magic
      for (let i = 0; i < flakes.length; i++) {
        const flake = flakes[i]
        const { speed, x, y } = flake
        const time = now * 0.001 * speed
        const progress = (y + time * fall) % 1
        if (climate === 'meteors' && progress >= 0.065) continue
        ctx.globalAlpha = 0.52 * Math.sin(progress * Math.PI)
        const factor = scale * speed
        ctx.setTransform(
          factor,
          0,
          0,
          factor,
          scale * (x * width + Math.sin(time + i) * 26),
          scale * height * (rise ? 1 - progress : progress),
        )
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
            ctx.globalAlpha = Math.sin((progress / 0.065) * Math.PI) * 0.8
            ctx.translate(-progress * 4400, progress * 2300)
            ctx.rotate(-0.48)
            ctx.fillRect(0, 0, 105, 2)
            break
          case 'stardust':
            ctx.rotate(time)
            ctx.fillRect(-4, -0.7, 8, 1.4)
            ctx.fillRect(-0.7, -4, 1.4, 8)
            break
          case 'embers':
            ctx.rotate(Math.sin(time * 4))
            ctx.drawImage(ember!, -20, -20, 40, 40)
        }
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
        const factor = scale * spark.life
        ctx.setTransform(factor, 0, 0, factor, scale * spark.x, scale * spark.y)
        ctx.globalAlpha = spark.life
        ctx.drawImage(sparkle, -12, -12, 24, 24)
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      world.removeEventListener('pointermove', scatter)
      resize.disconnect()
      world.removeEventListener('scroll', updateOrigin)
      ctx.resetTransform()
      ctx.clearRect(0, 0, canvas.width, canvas.height)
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
