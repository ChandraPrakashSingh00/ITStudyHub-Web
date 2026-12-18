const PREVIEWABLE = { pdf: 'frame', txt: 'frame', png: 'image', jpg: 'image', jpeg: 'image' }

// 'frame' (PDF, text), 'image', or null when the browser cannot show the file inline
export function previewKind(resource) {
  const ext = resource.file?.filename?.split('.').pop()?.toLowerCase()
  return PREVIEWABLE[ext] ?? null
}
