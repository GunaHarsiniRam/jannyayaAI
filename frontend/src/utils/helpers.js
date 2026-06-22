/**
 * JanNyaya AI — Frontend Utility Helpers
 */

export function formatDate(dateString) {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

export function formatFileSize(bytes) {
  if (!bytes) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}

export function truncateText(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + '…'
}

export function getRiskColor(risk) {
  switch (risk?.toUpperCase()) {
    case 'HIGH':   return 'text-red-400'
    case 'MEDIUM': return 'text-yellow-400'
    case 'LOW':    return 'text-green-400'
    default:       return 'text-slate-400'
  }
}

export function getCategoryLabel(category) {
  const labels = {
    property:      'Property & Rental',
    labour:        'Labour & Employment',
    consumer:      'Consumer Rights',
    family:        'Family Law',
    criminal:      'Criminal',
    constitutional:'Constitutional Rights',
    civil:         'Civil Law',
    other:         'Other',
  }
  return labels[category] || category || 'General'
}
