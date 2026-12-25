import { EmblaPluginType } from 'embla-carousel'

export function isObject(subject: unknown): subject is Record<string, unknown> {
  return Object.prototype.toString.call(subject) === '[object Object]'
}

export function isRecord(
  subject: unknown
): subject is Record<string | number, unknown> {
  return isObject(subject) || Array.isArray(subject)
}

export function areOptionsEqual(
  optionsA: Record<string, unknown>,
  optionsB: Record<string, unknown>
): boolean {
  const optionsAKeys = Object.keys(optionsA)
  const optionsBKeys = Object.keys(optionsB)

  if (optionsAKeys.length !== optionsBKeys.length) return false

  const breakpointsA = JSON.stringify(Object.keys(optionsA.breakpoints || {}))
  const breakpointsB = JSON.stringify(Object.keys(optionsB.breakpoints || {}))

  if (breakpointsA !== breakpointsB) return false

  return optionsAKeys.every((key) => {
    const valueA = optionsA[key]
    const valueB = optionsB[key]
    if (typeof valueA === 'function') return `${valueA}` === `${valueB}`
    if (!isRecord(valueA) || !isRecord(valueB)) return valueA === valueB
    return areOptionsEqual(valueA, valueB)
  })
}

function sortPlugins(plugins: EmblaPluginType[]): EmblaPluginType[] {
  return plugins.concat().sort((a, b) => (a.name > b.name ? 1 : -1))
}

export function sortAndMapPluginToOptions(
  plugins: EmblaPluginType[]
): EmblaPluginType['options'][] {
  return sortPlugins(plugins).map((plugin) => plugin.options)
}

export function arePluginsEqual(
  pluginsA: EmblaPluginType[],
  pluginsB: EmblaPluginType[]
): boolean {
  if (pluginsA.length !== pluginsB.length) return false

  const sortedPluginsA = sortPlugins(pluginsA)
  const sortedPluginsB = sortPlugins(pluginsB)

  return sortedPluginsA.every((pluginA, index) => {
    const pluginB = sortedPluginsB[index]
    if (pluginA.name !== pluginB.name) return false
    return areOptionsEqual(pluginA.options, pluginB.options)
  })
}
