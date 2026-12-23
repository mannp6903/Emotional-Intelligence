export const MIN_OPTIONS = 2
export const MAX_OPTIONS = 30

export function parseOptions(text: string): string[] {
  const firstSpelling = new Map<string, string>()
  for (const line of text.split(/\r?\n/)) {
    const option = line.trim()
    const key = option.toLowerCase()
    if (option && !firstSpelling.has(key)) firstSpelling.set(key, option)
  }
  return [...firstSpelling.values()]
}

export function optionsProblem(options: string[]): 'too-few' | 'too-many' | null {
  if (options.length < MIN_OPTIONS) return 'too-few'
  if (options.length > MAX_OPTIONS) return 'too-many'
  return null
}
