import runtime from '@micropython/micropython-webassembly-pyscript/micropython.mjs?raw'
import wasmUrl from '@micropython/micropython-webassembly-pyscript/micropython.wasm?url'
import workerBody from './worker.js?raw'
import bridge from './sandbox.html?raw'

async function readAsset(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error('Не удалось загрузить Python.')
  return response
}

export async function executePython(
  code: string,
  inputs: number[][],
  signal: AbortSignal,
): Promise<string[]> {
  const wasm = await (await readAsset(wasmUrl, signal)).arrayBuffer()
  signal.throwIfAborted()
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe')
    // Для каждого запуска создаём отдельный канал. Поздний ответ не попадёт в следующую попытку.
    const channel = new MessageChannel()
    frame.hidden = true
    frame.setAttribute('sandbox', 'allow-scripts')
    const abort = () => finish('Выполнение остановлено.')
    const timeout = window.setTimeout(() => finish('Превышено время выполнения.'), 7000)
    function finish(error?: string, outputs: string[] = []) {
      clearTimeout(timeout)
      signal.removeEventListener('abort', abort)
      channel.port1.close()
      frame.remove()
      if (error) reject(new Error(error))
      else resolve(outputs)
    }
    channel.port1.onmessage = ({ data }) => {
      if (
        Array.isArray(data.outputs) &&
        data.outputs.length === inputs.length &&
        data.outputs.every((line: unknown) => typeof line === 'string')
      )
        finish(undefined, data.outputs)
      else finish(String(data.error || 'Ошибка выполнения.'))
    }
    signal.addEventListener('abort', abort, { once: true })
    frame.onload = () =>
      frame.contentWindow?.postMessage(
        { source: runtime + '\n' + workerBody, wasm, code, inputs },
        '*',
        [channel.port2],
      )
    frame.srcdoc = bridge
    document.body.append(frame)
  })
}
