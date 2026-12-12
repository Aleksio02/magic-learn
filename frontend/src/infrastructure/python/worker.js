// Appended to the MicroPython module inside an opaque-origin worker.
self.onmessage = async ({ data: { binary, code, inputs } }) => {
  try {
    const outputs = []
    for (const values of inputs) {
      let output = ''
      const write = (line) => {
        output += line + '\n'
        if (output.length > 12000) throw new Error('Слишком большой объём вывода.')
      }
      const python = await globalThis.loadMicroPython({
        url: binary,
        stdout: write,
        stderr: write,
      })
      python.runPython('values = ' + JSON.stringify(values))
      python.runPython(code)
      outputs.push(output.trim())
    }
    self.postMessage({ outputs })
  } catch (error) {
    self.postMessage({ error: String(error) })
  }
}
