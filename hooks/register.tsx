import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Limit } from '../types'

const limits = atom({ plugin: 'limit-band', key: 'limits' } as const, [] as Limit[])

const SEGMENTS = 10
const LABELS: Record<string, string> = {
  five_hour: '5 сағат',
  seven_day: 'Апта',
  spend_limit: 'Шығын',
}
const ORDER = ['five_hour', 'seven_day', 'spend_limit']

const colorFor = (p: number) => (p >= 90 ? 'red' : p >= 70 ? 'yellow' : 'green')

const resetText = (iso?: string) => {
  if (!iso) return ''
  const ms = Date.parse(iso) - Date.now()
  if (!Number.isFinite(ms) || ms <= 0) return ''
  const m = Math.round(ms / 60000)
  const d = Math.floor(m / 1440)
  const hh = Math.floor((m % 1440) / 60)
  const mm = m % 60
  if (d > 0) return `${d}к ${hh}сағ кейін жаңарады`
  if (hh > 0) return `${hh}сағ ${mm}мин кейін жаңарады`
  return `${mm}мин кейін жаңарады`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const r = await next(e)
    try {
      const u = await $.session.usage()
      if (u.rateLimits.length) await update($, limits, () => u.rateLimits)
    } catch {}
    return r
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) {
      await update($, limits, () => e.rateLimits)
    }
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const list = (await read($, limits)).filter(l => LABELS[l.kind])
    if (e.props.hasSurvey || list.length === 0) return next(e)

    const sorted = [...list].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))
    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        {sorted.map(l => {
          const used = Math.max(0, Math.min(100, l.percentUsed))
          const filled = Math.round((used / 100) * SEGMENTS)
          const color = colorFor(used)
          const left = Math.max(0, Math.round((100 - used) * 10) / 10)
          return (
            <Box key={l.kind} flexDirection="row" gap={1}>
              <Text dimColor>{(LABELS[l.kind] ?? l.kind).padEnd(8, ' ')}</Text>
              <Text color={color}>{'█'.repeat(filled)}</Text>
              <Text dimColor>{'░'.repeat(SEGMENTS - filled)}</Text>
              <Text color={color} weight="bold">{`${Math.round(used)}%`}</Text>
              <Text dimColor>{`· қалды ${left}% ${resetText(l.resetsAt) ? '· ' + resetText(l.resetsAt) : ''}`}</Text>
            </Box>
          )
        })}
      </Box>
    )
  })
}
