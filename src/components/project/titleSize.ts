/** Corpo del titolo enorme in base alla lunghezza, perché stia in poche righe. */
export function titleSize(title: string) {
  if (title.length > 24) return 'mega mega-longer'
  return title.length > 10 ? 'mega mega-long' : 'mega'
}
