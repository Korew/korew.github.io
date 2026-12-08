export type BlogTocLink = {
  id: string
  text: string
  depth: number
}

export type BlogEditorialMetadata = {
  editorial?: boolean
  date?: string
  updated?: string
  author?: string
  authorUrl?: string
  lead?: string
  summary?: { value: string, detail: string }[]
  quickLinks?: { label: string, target: string }[]
  readingMinutes?: number
  cover?: string
  coverAlt?: string
  coverWidth?: number
  coverHeight?: number
  coverSources?: { path: string, width: number }[]
  previewImages?: { path: string, width: number, height: number }[]
}
