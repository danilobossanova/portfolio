export const useFormatters = () => {
  const { locale } = useI18n()

  const formatDate = (iso: string): string => {
    try {
      return new Date(iso).toLocaleDateString(locale.value, {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    } catch {
      return iso
    }
  }

  /**
   * Split a date into the two-line badge the article cards show
   * (`01` over `Mar`). Falls back to empty parts on an unparseable value so a
   * bad CMS record degrades to an empty badge instead of throwing mid-render.
   */
  const formatDayMonth = (iso: string): { day: string; month: string } => {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return { day: '', month: '' }

    const day = String(date.getDate()).padStart(2, '0')
    const raw = date.toLocaleDateString(locale.value, { month: 'short' })
    // pt-BR yields "mar." / "de mar." depending on the runtime ICU build.
    const cleaned = raw.replace(/\.$/, '').replace(/^de\s+/i, '')
    const month = cleaned.charAt(0).toUpperCase() + cleaned.slice(1)

    return { day, month }
  }

  return { formatDate, formatDayMonth }
}
