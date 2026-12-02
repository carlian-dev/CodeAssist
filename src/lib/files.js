const TEXT_EXTENSIONS = [
  'txt', 'md', 'markdown', 'csv', 'json', 'py', 'js', 'jsx', 'ts', 'tsx',
  'java', 'cpp', 'cc', 'c', 'h', 'hpp', 'cs', 'go', 'rb', 'php',
  'html', 'css', 'xml', 'yml', 'yaml', 'log',
]

export const TEXT_FILE_ACCEPT = TEXT_EXTENSIONS.map((ext) => `.${ext}`).join(',')

const MAX_FILE_BYTES = 1024 * 1024
const MAX_FILE_CHARS = 20000

export async function readTextFile(file) {
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (!TEXT_EXTENSIONS.includes(ext)) {
    throw new Error('Attach a text-based file such as TXT, MD, CSV, PY, or JS.')
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('Attach a file smaller than 1 MB.')
  }
  const text = await file.text()
  if (!text.trim()) throw new Error('That file is empty.')
  return text.slice(0, MAX_FILE_CHARS)
}
