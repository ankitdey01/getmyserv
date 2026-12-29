export function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem('saved'))
    return Array.isArray(ids) ? ids.filter(Number.isInteger) : []
  } catch {
    return []
  }
}

export function writeSaved(ids) {
  try {
    localStorage.setItem('saved', JSON.stringify(ids))
  } catch {
    // Keep saving in memory when storage is unavailable.
  }
}
