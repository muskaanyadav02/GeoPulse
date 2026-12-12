const DATA_FILES = {
  cleanedData: 'cleaned_gps_data.csv',
  movementData: 'gps_movement_metrics.csv',
  cannibalisation: 'store_cannibalisation_risk.csv',
  affinity: 'store_affinity_counts.csv',
  overlap: 'store_customer_overlap.csv',
  similarity: 'store_similarity_matrix.csv',
  transitions: 'store_transitions.csv',
  storeSummary: 'store_summary.csv',
  customerPreferences: 'customer_mobility_store_preferences.csv',
  movementConsistency: 'customer_movement_consistency.csv',
  movementSummary: 'customer_movement_summary.csv',
  visitPatterns: 'customer_store_visit_patterns.csv',
  hourlyActivity: 'hourly_store_activity.csv',
  speedAnomalies: 'movement_speed_anomalies.csv'
}

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/)
  if (!lines.length || !lines[0]) return []

  const headers = lines[0].split(',').map(value => value.trim())

  return lines.slice(1).filter(Boolean).map(line => {
    const values = line.split(',')
    return Object.fromEntries(
      headers.map((header, index) => [
        header,
        values[index]?.trim() ?? ''
      ])
    )
  })
}

export async function loadGeoPulseData() {
  const entries = Object.entries(DATA_FILES)

  const results = await Promise.all(
    entries.map(async ([key, filename]) => {
      const response = await fetch(`/data/${filename}`)

      if (!response.ok) {
        throw new Error(`Unable to load ${filename}`)
      }

      return [key, parseCSV(await response.text())]
    })
  )

  return Object.fromEntries(results)
}
