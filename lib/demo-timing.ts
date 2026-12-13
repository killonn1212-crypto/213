export type DemoOperation = 'navigation' | 'load' | 'lookup' | 'refresh' | 'query' | 'submit'

const delayRanges: Record<DemoOperation, readonly [number, number]> = {
  navigation: [250, 1350],
  load: [450, 2400],
  lookup: [300, 1550],
  refresh: [450, 2600],
  query: [700, 3600],
  submit: [650, 2800],
}

export function getDemoDelay(operation: DemoOperation, random = Math.random): number {
  const [minimum, maximum] = delayRanges[operation]
  return Math.round(minimum + (maximum - minimum) * random() ** 1.5)
}
