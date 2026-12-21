import { memo } from 'react'
// Sample each landscape from its deepest rock shadow to its brightest light.
const palettes = [
  ['151334', '302258', '534182', '8968bb', 'c28de1', 'ffd18d', 'fff1cd'],
  ['05142e', '092d49', '075167', '108483', '31c4aa', 'b1efae', 'ffdf96'],
  ['100c37', '241555', '473193', '6351c1', '489ce9', '56edff', 'd4ffff'],
  ['0c123a', '192557', '293e86', '4964af', '918bd0', 'ffc875', 'fff2bc'],
  ['170f39', '31195e', '5c3190', '8950cb', 'da77dc', 'ffb2b1', 'ffedbc'],
  ['190f36', '391a50', '682961', 'a54677', 'ec7e86', 'ffbd76', 'fff3b7'],
]

export const IslandPalette = memo(function IslandPalette() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
      <defs>
        {palettes.map((colors, index) => {
          const channel = (offset: number) =>
            colors
              .map((color) => parseInt(color.slice(offset, offset + 2), 16) / 255)
              .join(' ')

          return (
            <filter key={index} id={`island-light-${index}`} colorInterpolationFilters="sRGB">
              <feColorMatrix type="saturate" values="0" />
              <feComponentTransfer>
                <feFuncR type="table" tableValues={channel(0)} />
                <feFuncG type="table" tableValues={channel(2)} />
                <feFuncB type="table" tableValues={channel(4)} />
              </feComponentTransfer>
              <feComposite in2="SourceGraphic" operator="arithmetic" k2=".82" k3=".18" />
            </filter>
          )
        })}
      </defs>
    </svg>
  )
})
