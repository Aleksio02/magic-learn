import { useId } from 'react'
import styles from './LevelNode.module.css'

import type { Citadel } from '../../domain/course/regions'

function Tower({
  x,
  y,
  scale = 1,
  flag = false,
}: {
  x: number
  y: number
  scale?: number
  flag?: boolean
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path fill="#411e54" d="M-17 0v-68h34V0l-18 4Z" />
      <path fill="#86407a" d="M-6-64h21V0L-6 2Z" />
      <path fill="#cf6882" d="M7-64h8V0L7 1Z" />
      <path fill="#52235e" d="M-19-74h38v20l-5 5h-28l-5-5Z" />
      <path fill="#ba5981" d="M-8-70h26v14L-8-53Z" />
      <path
        fill="#ffb57d"
        d="M-19-56l11 1 27-3v3l-27 3-11-2ZM-18-14l12 2 24-3v3L-6-9l-12-2Z"
      />
      <path fill="#311847" d="M-24-69Q-7-92 0-129Q5-94 24-69L-6-65Z" />
      <path fill="#713279" d="M-6-68 0-127Q5-94 23-70Z" />
      <path fill="#d95278" d="M0-127Q6-94 24-69L12-71Z" />
      <path fill="#ffb272" d="m-24-69 18 2 30-3-3 3-27 3-18-3ZM-12-89l9 1 15-2-2 2-13 2Z" />
      <path
        fill="#ffda91"
        d="M0-137l3 7-3 5-3-5ZM-4-25v-14l4-6 4 6v14Zm14-2v-12l2-4 2 4v11Z"
      />
      <path fill="#ffa95e" d="M-14-26v-13l3-4 2 5v13Z" />
      {flag && (
        <>
          <path stroke="#ffce87" strokeWidth="2" d="M0-130v-23" />
          <path fill="#ff6273" d="M1-153c13-6 19 8 35 1-13 17-22 4-35 11Z" />
          <path fill="#ffd188" d="m9-153 4 5-4 5-4-5Z" />
        </>
      )}
    </g>
  )
}

function Aqueduct() {
  return (
    <>
      <Tower x={76} y={137} scale={0.76} flag />
      <Tower x={188} y={139} scale={0.65} />
      <path
        fill="#552557"
        d="M40 104Q130 94 220 104v51h-13v-24a14 14 0 0 0-28 0v17h-13v-11a36 30 0 0 0-72 0v11H81v-17a14 14 0 0 0-28 0v24H40Z"
      />
      <path
        fill="none"
        stroke="#dc7485"
        strokeWidth="5"
        d="M48 146v-15a19 19 0 0 1 38 0v10m3-4a41 35 0 0 1 82 0m3 4v-10a19 19 0 0 1 38 0v15"
      />
      <path fill="#ffbb78" d="M37 99q93-11 186 0v6q-93-10-186 0Z" />
      {Array.from({ length: 11 }, (_, i) => (
        <path
          key={i}
          fill="#ae527a"
          d={`M${39 + i * 18} ${97 + (i - 5) ** 2 / 5}v-10h7v10Z`}
        />
      ))}
      <path fill="#ffde8e" d="m130 77 5 13 12 4-12 4-5 13-5-13-12-4 12-4Z" />
    </>
  )
}

function Clock() {
  return (
    <>
      <Tower x={85} y={162} scale={0.76} />
      <Tower x={182} y={164} scale={0.6} flag />
      <Tower x={130} y={165} scale={1.15} />
      <g transform="translate(130 87)">
        <circle r="33" fill="#48204c" stroke="#ca6576" strokeWidth="4" />
        <circle r="27" fill="#ffe390" stroke="#f49964" strokeWidth="3" />
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 30})`}
            stroke="#a34960"
            strokeWidth="3"
            d="M0-24v5"
          />
        ))}
        <path stroke="#63234f" strokeWidth="4" fill="none" d="M-12-9 0 0l11-16" />
        <circle r="4" fill="#e16b58" />
      </g>
    </>
  )
}

function Library() {
  return (
    <g className={styles.relic}>
      <path
        fill="#582759"
        stroke="#ffb975"
        strokeWidth="3"
        d="M83 29q25-4 47 12 22-16 47-12v43q-22-3-47 11-25-14-47-11Z"
      />
      <path fill="#ffdf9a" d="M88 21q23 0 42 17 19-17 42-17v43q-23 0-42 14-19-14-42-14Z" />
      <path fill="#fff5c3" d="M130 38q19-17 42-17v43q-23 0-42 14Z" />
      <path
        fill="none"
        stroke="#c67860"
        strokeWidth="3"
        d="M130 38v39M95 34l25 9M95 43l25 9M95 52l17 6"
      />
      <path fill="none" stroke="#ffe59e" strokeWidth="2" d="M93 70q19 1 36 11 18-10 38-11" />
      <path fill="#e24f63" d="M105 67v23l6-6 6 9V71Z" />
      <path fill="#ef8052" d="m151 33 4 10 9 2-9 5-4 11-4-9-9-2 9-6Z" />
    </g>
  )
}

function Gateway() {
  return (
    <>
      <Tower x={92} y={140} scale={0.78} />
      <Tower x={202} y={144} scale={0.89} flag />
      <path fill="none" stroke="#ffa463" strokeWidth="4" d="M104 116Q145 21 191 116" />
      <path fill="#fff3ac" stroke="#df695b" strokeWidth="3" d="m147 21 11 31-11 24-11-24Z" />
    </>
  )
}

function Portal() {
  return (
    <g transform="translate(168 148)">
      <ellipse rx="25" ry="31" fill="#832e68" />
      <path
        fill="#f88571"
        d="M-23 10C-31-30 20-40 22-4Q8-36-14-12C-29 17 13 32 17 4Q13 17 0 15C-10 14-16 0-5-8Q8-16 14-2Q3-13-3-2C-6 7 11 11 17 1Q27-13 12-26Q34-12 20 15Q-3 42-23 10Z"
      />
      <path fill="#fff3ac" d="m3-15 3 10 8 4-9 2-4 10-2-10-8-4 9-2Z" />
    </g>
  )
}

function Palace() {
  return (
    <>
      <Tower x={60} y={159} scale={0.68} flag />
      <Tower x={198} y={157} scale={0.78} flag />
      <Tower x={106} y={136} scale={0.8} />
      <Tower x={156} y={139} scale={0.73} />
      <Tower x={130} y={138} scale={0.88} flag />
      <path fill="#652961" d="M57 161v-45h146v45Z" />
      <path fill="#a84970" d="M58 119h145v8H58Zm40 44v-49l32-32 32 32v49Z" />
      <path fill="#351945" d="M93 116 130 72l37 44-37-22Z" />
      <path
        fill="#ffd288"
        d="M93 116 130 89l37 27-37-20Zm21 46v-30q0-12 16-22 16 10 16 22v30Z"
      />
      <Tower x={88} y={166} scale={0.78} />
      <Tower x={172} y={166} scale={0.78} />
      <path
        fill="#4a204f"
        d="M34 166q3-18 17-15 6-16 19-9 12-6 19 10l17 11-45 8Zm120-4q7-17 20-13 12-18 24-5 15-6 20 14l-25 10Z"
      />
      <path
        fill="#ad4f76"
        d="M36 162q3-14 17-10 6-16 19-8-10 1-12 13-9-5-24 5Zm135-8q9-22 26-9 14-6 21 13-9-10-21-6-10-9-26 2Z"
      />
      <path fill="#fff7c0" d="m130 50 4 15 11 5-11 4-4 16-4-16-11-4 11-5Z" />
    </>
  )
}

// Keep the terrain on the same baseline as the level medallion.
const landmarks = {
  aqueduct: { terrain: 12, front: Aqueduct },
  clock: { terrain: 6, front: Clock },
  library: { terrain: 15, front: Library },
  gateway: { terrain: 9, behind: Gateway, front: Portal },
  palace: { terrain: 16, front: Palace },
}

export function CitadelIsland({ variant }: { variant: Citadel }) {
  const halo = useId()
  const scene = landmarks[variant]
  const Front = scene.front
  const Behind = 'behind' in scene ? scene.behind : null

  return (
    <svg viewBox="0 0 260 260" aria-hidden="true">
      <defs>
        <radialGradient id={halo}>
          <stop stopColor="#ffba58" stopOpacity=".72" />
          <stop offset="1" stopColor="#ff7083" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="130" cy="106" r="106" fill={`url(#${halo})`} />
      {Behind && <Behind />}
      <image
        href={`/island-${scene.terrain}.svg`}
        y="61"
        width="260"
        height="195"
        preserveAspectRatio="none"
        filter="url(#island-light-5)"
      />
      <Front />
      <g fill="#ffdc90">
        <path d="m33 48 3 10 8 3-8 3-3 10-3-10-8-3 8-3Z" />
        <path d="m232 74 2 7 6 2-6 2-2 7-2-7-6-2 6-2Z" />
      </g>
    </svg>
  )
}
