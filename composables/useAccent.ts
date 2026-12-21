/**
 * Accent tones — presentation-only.
 *
 * The domain never carries colours: entities expose order and identity, and
 * this layer assigns an accent from list position. Keeping the full class
 * strings as literals (rather than building them with interpolation) is what
 * lets Tailwind's scanner see them — `composables/**` is in the content glob.
 */
export type AccentTone = 'primary' | 'secondary' | 'tertiary' | 'neutral'

/** Rotation used when a list has no tone of its own. */
export const ACCENT_CYCLE: readonly AccentTone[] = ['primary', 'secondary', 'tertiary']

/** Soft tinted chip — icon badges, pills. */
export const SOFT_TONE: Record<AccentTone, string> = {
  primary: 'bg-primary-soft text-on-primary-soft',
  secondary: 'bg-secondary-soft text-on-secondary-soft',
  tertiary: 'bg-tertiary-soft text-on-tertiary-soft',
  neutral: 'bg-surface-subtle text-on-surface-muted',
}

/** Solid fill — progress bars. */
export const SOLID_TONE: Record<AccentTone, string> = {
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  tertiary: 'bg-tertiary',
  neutral: 'bg-on-surface-muted',
}

/** Foreground only — kickers, inline emphasis. */
export const TEXT_TONE: Record<AccentTone, string> = {
  primary: 'text-primary',
  secondary: 'text-secondary',
  tertiary: 'text-tertiary',
  neutral: 'text-on-surface-muted',
}

export const useAccent = () => {
  /** Tone for item `index` of an untoned list, cycling through the three accents. */
  const toneAt = (index: number): AccentTone =>
    ACCENT_CYCLE[index % ACCENT_CYCLE.length] as AccentTone

  /**
   * Same cycle but with `neutral` in the mix — used by longer lists (the
   * toolkit marquee) so the colour does not read as a repeating pattern.
   */
  const toneAtWithNeutral = (index: number): AccentTone => {
    const cycle: readonly AccentTone[] = ['primary', 'secondary', 'tertiary', 'neutral']
    return cycle[index % cycle.length] as AccentTone
  }

  return { toneAt, toneAtWithNeutral, SOFT_TONE, SOLID_TONE, TEXT_TONE }
}
