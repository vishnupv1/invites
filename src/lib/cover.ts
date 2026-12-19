export function coverSrc(templateId: string, cover?: string) {
  if (cover?.trim()) return cover;
  const id = templateId === "baptism" ? "baptism2" : templateId;
  return `/covers/${id}.webp`;
}

export function fallbackCover(templateId: string) {
  const id = templateId === "baptism" ? "baptism2" : templateId;
  return `/covers/${id}.webp`;
}
