
const CLEANED_DATA_URL = '/data/cleaned_gps_data.csv'
const MOVEMENT_DATA_URL = '/data/gps_movement_metrics.csv'

// Convert CSV text into JavaScript objects
function parseCSV(text) {
  const lines = text.trim().split('\n')
  const headers = lines[0].split(',')

  return lines.slice(1).map((line) => {
    const values = line.split(',')

    return Object.fromEntries(
      headers.map((header, index) => [
        header.trim(),
        values[index]?.trim() ?? ''
      ])
    )
  })
}

// Fetch GPS datasets from the public folder
export async function loadGeoPulseData() {
  const [cleanedResponse, movementResponse] = await Promise.all([
    fetch(CLEANED_DATA_URL),
    fetch(MOVEMENT_DATA_URL)
  ])

  if (!cleanedResponse.ok || !movementResponse.ok) {
    throw new Error('Unable to load GeoPulse GPS datasets')
  }

  const [cleanedCSV, movementCSV] = await Promise.all([
    cleanedResponse.text(),
    movementResponse.text()
  ])

  const cleanedData = parseCSV(cleanedCSV)
  const movementData = parseCSV(movementCSV)

  return {
    cleanedData,
    movementData
  }
}
