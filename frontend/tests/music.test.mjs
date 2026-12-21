import test from 'node:test'
import assert from 'node:assert/strict'
import { regions } from '../src/domain/course/regions.ts'
import { duration, score, themes } from '../src/pages/MapPage/music/score.ts'

test('Each location has a different arrangement with a unique tempo', () => {
  assert.equal(themes.length, regions.length)
  assert.equal(new Set(themes.map((t) => t.scene)).size, regions.length)
  assert.equal(new Set(themes.map((t) => t.bpm)).size, regions.length)
  assert.equal(new Set(themes.map((t) => t.roots.join())).size, regions.length)
  assert.equal(
    new Set(themes.map((theme) => JSON.stringify(theme.phrases))).size,
    regions.length,
  )
  for (const theme of themes) {
    assert.equal(theme.phrases.length, 8)
    for (const phrase of theme.phrases) assert.equal(phrase.length, theme.rhythm.length)
    const notes = score(theme)
    assert.ok(notes.length > 100)
    assert.equal(notes[0].start, 0)
    assert.ok(
      notes.every((note, index) => index === 0 || note.start >= notes[index - 1].start),
    )
    for (const note of notes) {
      assert.ok(note.start >= 0 && note.start < duration(theme))
      assert.ok(note.length > 0 && note.start + note.length + 1.5 <= duration(theme) + 3)
      assert.ok(note.pitch > 0 && note.pitch < 128)
    }
  }
})

import { volume, saveVolume } from '../src/services/preferences.ts'
test('Music and effects have independent bounded volume, including silent mode', () => {
  assert.equal(volume('music'), 55)
  saveVolume('effects', 0)
  saveVolume('music', 83)
  assert.equal(volume('effects'), 0)
  assert.equal(volume('music'), 83)
  saveVolume('effects', 185)
  saveVolume('music', -1)
  assert.equal(volume('effects'), 100)
  assert.equal(volume('music'), 0)
})
