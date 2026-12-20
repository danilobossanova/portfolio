/**
 * Domain entity — Activity snapshot.
 *
 * Aggregates the "signals" shown in the Activity section: coding time
 * (WakaTime), repository activity (GitHub) and the listening queue (Spotify).
 *
 * Durations and dates arrive already formatted by the source system — the
 * domain stores them verbatim instead of re-deriving them, because each
 * provider has its own rounding rules. Counts stay numeric so the
 * presentation layer can localise them.
 *
 * Deliberately free of any UI concern: accent colours are assigned by the
 * presentation layer from list order, never stored here.
 */

/** One language bucket of coding time, e.g. `Java — 20h 54m — 54%`. */
export interface CodingLanguage {
  readonly name: string
  /** Pre-formatted duration as reported by the provider, e.g. `20h 54m`. */
  readonly duration: string
  /** Share of the tracked period, 0–100. */
  readonly percent: number
}

export interface CodingStats {
  /** Pre-formatted total for the tracked period, e.g. `38h 42m`. */
  readonly total: string
  readonly languages: readonly CodingLanguage[]
}

/** A single cell of the contribution heatmap. */
export interface ContributionDay {
  /** Short display date, e.g. `20/12`. */
  readonly date: string
  readonly commits: number
  /** Intensity bucket: 0 none, 1 light, 2 heavy. */
  readonly level: 0 | 1 | 2
}

export interface RepositorySummary {
  readonly name: string
  readonly description: string
  readonly language: string
  readonly stars: number
  readonly url: string
}

export interface CodeActivity {
  readonly commitsPerYear: number
  readonly contributions: readonly ContributionDay[]
  readonly repositories: readonly RepositorySummary[]
}

export interface Track {
  readonly id: string
  readonly title: string
  readonly artist: string
  /** Pre-formatted running time, e.g. `2:56`. */
  readonly duration: string
  /** What the track is the soundtrack for, in the requested locale. */
  readonly mood: string
}

export interface ActivitySnapshot {
  readonly coding: CodingStats
  readonly code: CodeActivity
  readonly tracks: readonly Track[]
}
