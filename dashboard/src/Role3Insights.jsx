import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts'
import {
  Activity,
  Store,
  Users,
  AlertTriangle,
  Route,
  ShieldCheck
} from 'lucide-react'

const number = value => Number(value || 0)

function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <Icon />
      </div>
      <h2>{value}</h2>
      <p>{subtitle}</p>
    </div>
  )
}

function DataTable({ title, subtitle, columns, rows }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="analytics-table">
          <thead>
            <tr>
              {columns.map(column => (
                <th key={column.key}>{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length ? rows.slice(0, 15).map((row, index) => (
              <tr key={index}>
                {columns.map(column => (
                  <td key={column.key}>
                    {column.format
                      ? column.format(row[column.key])
                      : row[column.key] || '—'}
                  </td>
                ))}
              </tr>
            )) : (
              <tr>
                <td colSpan={columns.length}>No records available.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default function Role3Insights({ analytics }) {
  const risk = analytics.cannibalisation || []
  const affinity = analytics.affinity || []
  const transitions = analytics.transitions || []
  const preferences = analytics.customerPreferences || []
  const consistency = analytics.movementConsistency || []
  const anomalies = analytics.speedAnomalies || []

  const highRisk = risk.filter(row =>
    String(row.overlap_level).toLowerCase().includes('high')
  ).length

  const averageOverlap = risk.length
    ? risk.reduce((sum, row) => sum + number(row.overlap_percentage), 0) / risk.length
    : 0

  const validRecords = consistency.filter(row =>
    String(row.consistency_status).toLowerCase().includes('valid')
  ).length

  const storeChart = affinity.map(row => ({
    store: row.store_id,
    customers: number(row.unique_customers)
  }))

  const transitionChart = transitions
    .map(row => ({
      route: `${row.from_store} → ${row.to_store}`,
      visits: number(row.transition_count)
    }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 8)

  return (
    <>
      <section className="stats-grid">
        <StatCard
          title="Store Pairs Analysed"
          value={risk.length}
          subtitle="Store overlap comparisons"
          icon={Store}
        />
        <StatCard
          title="High-Risk Store Pairs"
          value={highRisk}
          subtitle="Based on overlap classification"
          icon={AlertTriangle}
        />
        <StatCard
          title="Average Customer Overlap"
          value={`${averageOverlap.toFixed(1)}%`}
          subtitle="Across analysed store pairs"
          icon={Users}
        />
        <StatCard
          title="Store Transitions"
          value={transitions.length}
          subtitle="Recorded store-to-store routes"
          icon={Route}
        />
        <StatCard
          title="Movement Anomalies"
          value={anomalies.filter(row =>
            String(row.speed_anomaly).toLowerCase() === 'true'
          ).length}
          subtitle="Flagged speed observations"
          icon={Activity}
        />
        <StatCard
          title="Consistency Records"
          value={consistency.length}
          subtitle={`${validRecords} marked valid`}
          icon={ShieldCheck}
        />
      </section>

      <section className="charts-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Store Affinity</h3>
              <p>Unique customers associated with each store</p>
            </div>
            <Store size={20} />
          </div>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={storeChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#273449" />
              <XAxis dataKey="store" stroke="#94a3b8" />
              <YAxis allowDecimals={false} stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="customers" name="Unique Customers"
                fill="#22d3ee" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Store Transition Routes</h3>
              <p>Most frequent store-to-store transitions</p>
            </div>
            <Route size={20} />
          </div>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={transitionChart} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#273449" />
              <XAxis type="number" allowDecimals={false} stroke="#94a3b8" />
              <YAxis type="category" dataKey="route" width={115}
                stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="visits" name="Transitions"
                fill="#8b5cf6" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <DataTable
        title="Store Cannibalisation Risk"
        subtitle="Customer overlap and similarity between store pairs"
        columns={[
          { key: 'store_a', label: 'Store A' },
          { key: 'store_b', label: 'Store B' },
          { key: 'shared_customers', label: 'Shared Customers' },
          { key: 'overlap_percentage', label: 'Overlap %', format: v => `${number(v).toFixed(2)}%` },
          { key: 'jaccard_similarity', label: 'Jaccard Similarity' },
          { key: 'overlap_level', label: 'Risk Level' }
        ]}
        rows={risk}
      />

      <DataTable
        title="Store-to-Store Transitions"
        subtitle="Customer movement between retail locations"
        columns={[
          { key: 'from_store', label: 'From Store' },
          { key: 'to_store', label: 'To Store' },
          { key: 'transition_count', label: 'Transitions' },
          { key: 'unique_customers', label: 'Unique Customers' },
          { key: 'average_time_between_visits_hours', label: 'Average Time (Hours)' },
          { key: 'transition_percentage', label: 'Transition %' }
        ]}
        rows={transitions}
      />

      <DataTable
        title="Customer Store Preferences"
        subtitle="Customer-level store visit patterns"
        columns={[
          { key: 'customer_id', label: 'Customer' },
          { key: 'most_visited_store', label: 'Preferred Store' },
          { key: 'most_visited_store_visits', label: 'Preferred Store Visits' },
          { key: 'total_store_visits', label: 'Total Visits' },
          { key: 'unique_stores_visited', label: 'Stores Visited' }
        ]}
        rows={preferences}
      />

      <DataTable
        title="Movement Data Quality"
        subtitle="GPS movement consistency checks"
        columns={[
          { key: 'customer_id', label: 'Customer' },
          { key: 'duplicate_timestamps', label: 'Duplicate Timestamps' },
          { key: 'timestamp_order_valid', label: 'Timestamp Order Valid' },
          { key: 'missing_coordinates', label: 'Missing Coordinates' },
          { key: 'consistency_status', label: 'Status' }
        ]}
        rows={consistency}
      />
    </>
  )
}
