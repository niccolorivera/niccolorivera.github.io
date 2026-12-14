export function TagList({ tags, label }: { tags: string[]; label: string }) {
  if (tags.length === 0) return null

  return (
    <ul aria-label={label} className="label flex flex-wrap gap-x-4 gap-y-1">
      {tags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  )
}
