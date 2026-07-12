export type Entity = Record<string, unknown> & { id: string }

export type Lookup = {
  endpoint: string
  labelKey: string
  secondaryKey?: string
}

export type Field = {
  key: string
  label: string
  type?: string
  options?: string[]
  lookup?: Lookup
}
