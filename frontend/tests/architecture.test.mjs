import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import ts from 'typescript'

const dependencies = {
  app: ['pages', 'features', 'shared', 'services'],
  pages: ['widgets', 'features', 'services', 'domain', 'shared'],
  widgets: ['features', 'services', 'domain', 'shared'],
  features: ['services', 'domain', 'shared'],
  services: ['infrastructure', 'domain'],
  domain: [],
  infrastructure: [],
  shared: [],
}

test('Слои зависят только от разрешённых модулей, экраны независимы', () => {
  const root = resolve('src')
  const errors = []
  for (const name of readdirSync(root, { recursive: true })) {
    if (!/\.tsx?$/.test(name) || name.endsWith('.d.ts')) continue
    const [layer, slice] = name.split(sep)
    assert.ok(dependencies[layer], name)
    const source = readFileSync(resolve(root, name), 'utf8')
    for (const { fileName } of ts.preProcessFile(source, true, true).importedFiles) {
      if (!fileName.startsWith('.')) {
        if (layer === 'domain') errors.push(name + ' → ' + fileName)
        continue
      }
      const [target, module] = relative(root, resolve(root, name, '..', fileName)).split(sep)
      if (layer === target) {
        if (['pages', 'features', 'widgets'].includes(layer) && slice !== module)
          errors.push(name + ' → ' + fileName)
      } else if (!dependencies[layer].includes(target)) errors.push(name + ' → ' + fileName)
    }
  }
  assert.deepEqual(errors, [])
})
