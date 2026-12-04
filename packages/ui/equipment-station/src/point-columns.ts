/**
 * The point table's column projection: a driver's point schema becomes one
 * column per dialect field (its `.meta({ title })` label is the header), so a
 * new driver needs no page changes and the table never shows raw JSON.
 *
 * @module @snap-rail/equipment-station/point-columns
 */

import type { ConfigGroup } from '@snap-rail/equipment/contract'
import type { JsonSchemaNode } from '@snap-rail/ui/components'

/** One point-table column: the dialect field key and its header label. */
export interface PointColumn {
  key: string
  title: string
}

/** The group-derived `type` is its own column; it is never a dialect field. */
const TYPE_KEY = 'type'

/**
 * Columns for one device's point table: the driver's point-schema properties
 * in declaration order (minus the group-derived `type`), then any key stored
 * in the device's point configs that the current schema no longer declares —
 * retired dialect fields stay visible instead of silently disappearing.
 *
 * @param schema - the driver's point JSON Schema, when a driver is installed.
 * @param groups - the device's groups; their points carry the stored configs.
 */
export function pointColumnsOf(
  schema: JsonSchemaNode | undefined,
  groups: readonly ConfigGroup[],
): PointColumn[] {
  const columns: PointColumn[] = []
  const seen = new Set<string>()
  for (const [key, property] of Object.entries(schema?.properties ?? {})) {
    if (key === TYPE_KEY) continue
    columns.push({ key, title: property.title ?? key })
    seen.add(key)
  }
  for (const group of groups) {
    for (const point of group.points) {
      for (const key of Object.keys(point.config)) {
        if (key === TYPE_KEY || seen.has(key)) continue
        seen.add(key)
        columns.push({ key, title: key })
      }
    }
  }
  return columns
}

/**
 * The cell text for one dialect field: booleans read as 是/否, objects fall
 * back to JSON, and an absent value returns `undefined` so the page can
 * render its own empty mark.
 *
 * @param value - the stored dialect value of one point.
 */
export function pointFieldText(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined
  if (typeof value === 'boolean') return value ? '是' : '否'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}