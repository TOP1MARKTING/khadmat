type Props = {
  html: string
  className?: string
}

export function PageBody({ html, className }: Props) {
  const value = String(html || '').trim()
  if (!value) return null
  if (/<[a-z][\s\S]*>/i.test(value)) {
    return <div className={className} dangerouslySetInnerHTML={{ __html: value }} />
  }
  return (
    <div className={className}>
      {value.split(/\n\n+/).map((para) => (
        <p key={para.slice(0, 48)}>{para}</p>
      ))}
    </div>
  )
}
