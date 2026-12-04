import { describe, expect, it } from 'vitest'
import type { ConfigGroup } from '@snap-rail/equipment/contract'
import { pointColumnsOf, pointFieldText } from '../src/point-columns.ts'

const group = (points: ConfigGroup['points']): ConfigGroup => ({ name: 'main', type: 'int', points })

describe('point table columns', () => {
  it('projects the driver schema in declaration order and drops the group-derived type', () => {
    const columns = pointColumnsOf({
      type: 'object',
      properties: {
        type: { type: 'string', title: '类型' },
        fc: { title: '功能码' },
        address: { type: 'number', title: '地址' },
        encoding: { type: 'string', title: '编码' },
      },
    }, [group([])])
    expect(columns).toEqual([
      { key: 'fc', title: '功能码' },
      { key: 'address', title: '地址' },
      { key: 'encoding', title: '编码' },
    ])
  })

  it('falls back to the key when the schema carries no title', () => {
    expect(pointColumnsOf({ properties: { tag: { type: 'string' } } }, [group([])]))
      .toEqual([{ key: 'tag', title: 'tag' }])
  })

  it('appends stored keys the current schema no longer declares', () => {
    const columns = pointColumnsOf({ properties: { address: { title: '地址' } } }, [
      group([
        { name: 'a', config: { address: 1, scale: 10 } },
        { name: 'b', config: { address: 2, scale: 20 } },
      ]),
    ])
    expect(columns).toEqual([
      { key: 'address', title: '地址' },
      { key: 'scale', title: 'scale' },
    ])
  })

  it('renders no columns without a schema and empty configs', () => {
    expect(pointColumnsOf(undefined, [group([{ name: 'a', config: {} }])])).toEqual([])
  })
})

describe('point field text', () => {
  it('formats booleans as 是/否 and leaves absence to the page', () => {
    expect(pointFieldText(true)).toBe('是')
    expect(pointFieldText(false)).toBe('否')
    expect(pointFieldText(undefined)).toBeUndefined()
    expect(pointFieldText(null)).toBeUndefined()
  })

  it('stringifies scalars and object values', () => {
    expect(pointFieldText(3)).toBe('3')
    expect(pointFieldText('u32')).toBe('u32')
    expect(pointFieldText({ nested: 1 })).toBe('{"nested":1}')
  })
})