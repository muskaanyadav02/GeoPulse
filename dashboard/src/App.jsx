
import { useEffect, useState } from 'react'

import {
  LayoutDashboard,
  Map,
  Store,
  Users,
  Activity,
  Navigation,
  MapPin,
  Route,
  LoaderCircle,
  AlertCircle,
  Gauge,
  Footprints
} from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts'

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup
} from 'react-leaflet'

import 'leaflet/dist/leaflet.css'
import './App.css'

import { loadGeoPulseData } from './utils/dataLoader'

const COLORS = ['#22d3ee', '#8b5cf6']

function GpsMap({ points, stores, large = false }) {
  return (
    <MapContainer
      center={[26.85, 80.95]}
      zoom={12}
      scrollWheelZoom={true}
      className="gps-map"
      style={{ height: large ? '600px' : '350px' }}
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {points.map((point, index) => (
        <CircleMarker
          key={`movement-${index}`}
          center={[
            Number(point.latitude),
            Number(point.longitude)
          ]}
          radius={4}
          pathOptions={{
            color: '#22d3ee',
            fillColor: '#22d3ee',
            fillOpacity: 0.65
          }}
        >
          <Popup>
            Customer: {point.customer_id}
            <br />
            Type: Movement
            <br />
            Time: {point.timestamp}
          </Popup>
        </CircleMarker>
      ))}

      {stores.map((store, index) => (
        <CircleMarker
          key={`store-${index}`}
          center={[
            Number(store.latitude),
            Number(store.longitude)
          ]}
          radius={8}
          pathOptions={{
            color: '#a78bfa',
            fillColor: '#8b5cf6',
            fillOpacity: 0.9
          }}
        >
          <Popup>
            Store: {store.store_id}
            <br />
            Location: Lucknow
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}

function App() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activePage, setActivePage] = useState('Overview')

  useEffect(() => {
    loadGeoPulseData()
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="loading-screen">
        <LoaderCircle size={35} className="spin" />
        <h2>Loading GeoPulse...</h2>
        <p>Preparing retail mobility analytics</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="loading-screen">
        <AlertCircle size={35} />
        <h2>Unable to load dashboard</h2>
        <p>{error}</p>
      </div>
    )
  }

  const { cleanedData, movementData } = data

  // Calculate dashboard metrics
  const customers = new Set(
    cleanedData.map((item) => item.customer_id)
  ).size

  const storeVisits = cleanedData.filter(
    (item) => item.location_type === 'Store'
  )

  const movementPoints = cleanedData.filter(
    (item) => item.location_type === 'Movement'
  )

  const totalDistance = movementData.reduce(
    (sum, item) => sum + Number(item.distance_km || 0),
    0
  )

  const averageSpeed =
    movementData.reduce(
      (sum, item) => sum + Number(item.speed_kmh || 0),
      0
    ) / movementData.length

  // Store-wise analytics
  const storeAnalytics = Object.values(
    storeVisits.reduce((result, item) => {
      const id = item.store_id

      if (id) {
        result[id] = result[id] || {
          store: id,
          visits: 0
        }

        result[id].visits += 1
      }

      return result
    }, {})
  )

  const mobilityAnalytics = [
    { name: 'Store Visits', value: storeVisits.length },
    { name: 'Movement Points', value: movementPoints.length }
  ]

  // Sample movement points for map performance
  const mapPoints = movementPoints.filter(
    (item, index) => index % 5 === 0
  )

  const storeLocations = storeVisits.filter(
    (item) => item.latitude && item.longitude
  )

  const navigation = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Store Analytics', icon: Store },
    { name: 'Customer Mobility', icon: Users },
    { name: 'Map View', icon: Map }
  ]

  return (
    <div className="dashboard">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <Navigation size={23} />
          </div>

          <div>
            <h2>GeoPulse</h2>
            <span>Retail Intelligence</span>
          </div>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? 'active' : ''
                }`}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="status-dot"></div>

          <div>
            <strong>Pipeline Connected</strong>
            <span>GPS data available</span>
          </div>
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        <header className="topbar">

          <div>
            <p className="breadcrumb">
              GeoPulse / Workspace
            </p>

            <h1>{activePage}</h1>
          </div>

          <div className="topbar-right">
            <span className="live-indicator">
              ● LIVE DATA
            </span>

            <div className="avatar">G</div>
          </div>

        </header>

        <section className="welcome-section">

          <div>
            <h2>
              {activePage === 'Overview' &&
                'Retail Mobility Overview'}

              {activePage === 'Store Analytics' &&
                'Store Performance Analytics'}

              {activePage === 'Customer Mobility' &&
                'Customer Movement Analysis'}

              {activePage === 'Map View' &&
                'GPS Location Explorer'}
            </h2>

            <p>
              Explore customer movement and retail activity
              across your GeoPulse network.
            </p>
          </div>

          <div className="location-label">
            <MapPin size={16} />
            Lucknow, India
          </div>

        </section>

        {/* OVERVIEW PAGE */}

        {activePage === 'Overview' && (

          <>

            <section className="stats-grid">

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Customers</span>
                  <Users />
                </div>

                <h2>{customers.toLocaleString()}</h2>
                <p>Unique customers tracked</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Store Visits</span>
                  <Store />
                </div>

                <h2>{storeVisits.length.toLocaleString()}</h2>
                <p>Total recorded store visits</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Movement Points</span>
                  <Activity />
                </div>

                <h2>{movementPoints.length.toLocaleString()}</h2>
                <p>GPS movement observations</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Distance</span>
                  <Route />
                </div>

                <h2>
                  {totalDistance.toFixed(1)}
                  <small> km</small>
                </h2>

                <p>Combined GPS distance</p>
              </div>

            </section>

            <section className="charts-grid">

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Store Performance</h3>
                    <p>Customer visits by store</p>
                  </div>

                  <Store size={20} />
                </div>

                <ResponsiveContainer width="100%" height={270}>
                  <BarChart data={storeAnalytics}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#273449"
                    />

                    <XAxis dataKey="store" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />

                    <Tooltip
                      contentStyle={{
                        background: '#111c2e',
                        border: '1px solid #334155'
                      }}
                    />

                    <Bar
                      dataKey="visits"
                      fill="#22d3ee"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Mobility Distribution</h3>
                    <p>GPS observation breakdown</p>
                  </div>

                  <Activity size={20} />
                </div>

                <ResponsiveContainer width="100%" height={270}>
                  <PieChart>
                    <Pie
                      data={mobilityAnalytics}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      paddingAngle={5}
                    >
                      {mobilityAnalytics.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={COLORS[index]}
                        />
                      ))}
                    </Pie>

                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="chart-legend">
                  {mobilityAnalytics.map((item, index) => (
                    <span key={item.name}>
                      <i style={{
                        background: COLORS[index]
                      }}></i>

                      {item.name}: {item.value}
                    </span>
                  ))}
                </div>
              </div>

            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Customer Movement Map</h3>
                  <p>Sampled GPS locations across Lucknow</p>
                </div>

                <MapPin size={20} />
              </div>

              <GpsMap
                points={mapPoints}
                stores={storeLocations}
              />
            </section>

          </>
        )}

        {/* STORE ANALYTICS PAGE */}

        {activePage === 'Store Analytics' && (

          <>

            <section className="stats-grid">

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Stores</span>
                  <Store />
                </div>

                <h2>{storeAnalytics.length}</h2>
                <p>Stores in the dataset</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Visits</span>
                  <Users />
                </div>

                <h2>{storeVisits.length}</h2>
                <p>Recorded store visits</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Average Visits</span>
                  <Activity />
                </div>

                <h2>
                  {(storeVisits.length /
                    Math.max(storeAnalytics.length, 1)).toFixed(1)}
                </h2>

                <p>Visits per store</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Customers</span>
                  <Users />
                </div>

                <h2>{customers}</h2>
                <p>Unique customers</p>
              </div>

            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Store-wise Visit Comparison</h3>
                  <p>Number of visits recorded at each store</p>
                </div>

                <Store size={20} />
              </div>

              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={storeAnalytics}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#273449"
                  />

                  <XAxis dataKey="store" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />

                  <Tooltip />

                  <Bar
                    dataKey="visits"
                    fill="#8b5cf6"
                    radius={[7, 7, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Store Performance Details</h3>
                  <p>Visit distribution across stores</p>
                </div>
              </div>

              <div className="table-wrapper">
                <table className="analytics-table">
                  <thead>
                    <tr>
                      <th>Store ID</th>
                      <th>Total Visits</th>
                      <th>Share of Visits</th>
                    </tr>
                  </thead>

                  <tbody>
                    {storeAnalytics.map((item) => (
                      <tr key={item.store}>
                        <td>{item.store}</td>

                        <td>{item.visits}</td>

                        <td>
                          {(
                            (item.visits /
                              Math.max(storeVisits.length, 1)) * 100
                          ).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

          </>
        )}

        {/* CUSTOMER MOBILITY PAGE */}

        {activePage === 'Customer Mobility' && (

          <>

            <section className="stats-grid">

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Customers</span>
                  <Users />
                </div>

                <h2>{customers}</h2>
                <p>Unique tracked customers</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Movement Points</span>
                  <Footprints />
                </div>

                <h2>{movementPoints.length}</h2>
                <p>GPS movement observations</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Distance</span>
                  <Route />
                </div>

                <h2>{totalDistance.toFixed(1)} km</h2>
                <p>Combined movement distance</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Average Speed</span>
                  <Gauge />
                </div>

                <h2>{averageSpeed.toFixed(3)}</h2>
                <p>Speed in km/h</p>
              </div>

            </section>

            <section className="charts-grid">

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Movement Distribution</h3>
                    <p>Store visits versus movement points</p>
                  </div>

                  <Activity size={20} />
                </div>

                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={mobilityAnalytics}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      paddingAngle={5}
                      label
                    >
                      {mobilityAnalytics.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={COLORS[index]}
                        />
                      ))}
                    </Pie>

                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Mobility Insights</h3>
                    <p>Customer movement summary</p>
                  </div>

                  <Activity size={20} />
                </div>

                <div className="insight-item">
                  <span>Average Movement Speed</span>
                  <h2>{averageSpeed.toFixed(3)} km/h</h2>
                </div>

                <div className="insight-item">
                  <span>Total Distance Travelled</span>
                  <h2>{totalDistance.toFixed(1)} km</h2>
                </div>

                <div className="insight-item">
                  <span>Movement Observations</span>
                  <h2>{movementPoints.length}</h2>
                </div>
              </div>

            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Movement Data Preview</h3>
                  <p>Sample GPS movement records</p>
                </div>
              </div>

              <div className="table-wrapper">
                <table className="analytics-table">
                  <thead>
                    <tr>
                      <th>Customer ID</th>
                      <th>Timestamp</th>
                      <th>Distance (km)</th>
                      <th>Speed (km/h)</th>
                    </tr>
                  </thead>

                  <tbody>
                    {movementData.slice(0, 10).map((item, index) => (
                      <tr key={index}>
                        <td>{item.customer_id}</td>
                        <td>{item.timestamp}</td>
                        <td>{Number(item.distance_km).toFixed(3)}</td>
                        <td>{Number(item.speed_kmh).toFixed(3)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

          </>
        )}

        {/* MAP VIEW PAGE */}

        {activePage === 'Map View' && (

          <>

            <section className="stats-grid">

              <div className="stat-card">
                <div className="stat-top">
                  <span>GPS Locations</span>
                  <MapPin />
                </div>

                <h2>{cleanedData.length}</h2>
                <p>Total GPS records</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Movement Points</span>
                  <Activity />
                </div>

                <h2>{movementPoints.length}</h2>
                <p>Customer movement points</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Store Visits</span>
                  <Store />
                </div>

                <h2>{storeVisits.length}</h2>
                <p>Recorded store locations</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Stores</span>
                  <Navigation />
                </div>

                <h2>{storeAnalytics.length}</h2>
                <p>Unique stores tracked</p>
              </div>

            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Interactive GPS Map</h3>
                  <p>
                    Explore sampled customer movement points
                    and recorded store locations
                  </p>
                </div>

                <MapPin size={20} />
              </div>

              <div className="chart-legend">
                <span>
                  <i style={{ background: '#22d3ee' }}></i>
                  Customer movement
                </span>

                <span>
                  <i style={{ background: '#8b5cf6' }}></i>
                  Store locations
                </span>
              </div>

              <GpsMap
                points={mapPoints}
                stores={storeLocations}
                large={true}
              />

            </section>

          </>
        )}

        <footer>
          GeoPulse Retail Mobility Analytics
          <span>Powered by GPS Data Engineering</span>
        </footer>

      </main>
    </div>
  )
}

export default App
