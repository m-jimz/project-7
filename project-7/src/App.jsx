import { useEffect, useMemo, useState } from 'react'
import { Link, Route, Routes, useLocation, useParams } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import './App.css'

const toSlug = (value) =>
  String(value ?? 'na')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const buildWeatherItemId = (item) => {
  const locationPart = `${toSlug(item.city_name)}-${toSlug(item.state_code || item.country_code)}`
  const timePart = toSlug(item.ob_time || item.datetime)
  const coordPart = `${toSlug(item.lat)}-${toSlug(item.lon)}`
  return `${locationPart}-${timePart}-${coordPart}`
}

function Sidebar({
  city,
  cityInput,
  searchQuery,
  humidityFilter,
  weatherCount,
  alertsCount,
  onCityChange,
  onCitySubmit,
  onSearchChange,
  onHumidityChange,
}) {
  const location = useLocation()

  return (
    <aside className="sidebar">
      <h1 className="sidebar-title">Weather Dash</h1>
      <p className="sidebar-subtitle">Track live weather snapshots and inspect details per location.</p>

      <div className="sidebar-status">
        <div className="status-pill">City: {city}</div>
        <div className="status-pill">Items: {weatherCount}</div>
        <div className="status-pill">Alerts: {alertsCount}</div>
      </div>

      <div className="sidebar-section">
        <label htmlFor="city-input" className="sidebar-label">City Search</label>
        <input
          id="city-input"
          type="text"
          placeholder="Enter city name"
          value={cityInput}
          onChange={onCityChange}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              onCitySubmit()
            }
          }}
          className="city-input"
        />
        <button type="button" className="city-button" onClick={onCitySubmit}>
          Search City
        </button>
      </div>

      <div className="sidebar-section">
        <label htmlFor="search-input" className="sidebar-label">Filter Dashboard List</label>
        <input
          id="search-input"
          type="text"
          placeholder="City, condition, time, humidity"
          value={searchQuery}
          onChange={onSearchChange}
          className="search-input"
        />
        <select
          value={humidityFilter}
          onChange={onHumidityChange}
          className="humidity-filter"
        >
          <option value="all">All Humidity Levels</option>
          <option value="low">Low Humidity (0-33%)</option>
          <option value="medium">Medium Humidity (34-66%)</option>
          <option value="high">High Humidity (67-100%)</option>
        </select>
      </div>

      <div className="sidebar-nav">
        <span className={`nav-chip ${location.pathname === '/' ? 'active' : ''}`}>Dashboard</span>
        <span className={`nav-chip ${location.pathname.startsWith('/details/') ? 'active' : ''}`}>
          Details
        </span>
      </div>
    </aside>
  )
}

function DashboardView({ city, filteredWeatherData, stats, minutelyChartData, intensityData }) {
  return (
    <>
      <h2 className="view-title">Current Weather for {city}</h2>

      {stats && (
        <div className="summary-statistics">
          <div className="stat-card">
            <span className="stat-label">Average Temperature</span>
            <span className="stat-value">{stats.avgTemp} deg C</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Average Humidity</span>
            <span className="stat-value">{stats.avgHumidity}%</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Max Wind Speed</span>
            <span className="stat-value">{stats.maxWindSpeed} m/s</span>
          </div>
        </div>
      )}

      <section className="charts-grid" aria-label="dashboard charts">
        <article className="chart-card">
          <h3 className="chart-title">Minute-by-Minute Shift</h3>
          <p className="chart-subtitle">
            Temperature and precipitation trend over recent minute updates for this city.
          </p>
          {minutelyChartData.length > 0 ? (
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={minutelyChartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#deebf6" />
                  <XAxis dataKey="time" tick={{ fill: '#365a78', fontSize: 12 }} />
                  <YAxis yAxisId="left" tick={{ fill: '#365a78', fontSize: 12 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fill: '#365a78', fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="temp"
                    name="Temp (C)"
                    stroke="#1678c8"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="precip"
                    name="Precip"
                    stroke="#f08b24"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="chart-empty">No minute-level weather samples are available for this city right now.</p>
          )}
        </article>

        <article className="chart-card">
          <h3 className="chart-title">Current Intensity Profile</h3>
          <p className="chart-subtitle">
            A normalized stress profile of key conditions from the latest observation.
          </p>
          {intensityData.length > 0 ? (
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={intensityData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#deebf6" />
                  <XAxis dataKey="name" tick={{ fill: '#365a78', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#365a78', fontSize: 12 }} />
                  <Tooltip formatter={(value) => [`${value}%`, 'Intensity']} />
                  <Bar dataKey="value" name="Intensity (0-100)">
                    {intensityData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="chart-empty">No current observation is available to build the intensity profile.</p>
          )}
        </article>
      </section>

      <section className="weather-list" aria-label="weather dashboard list">
        {filteredWeatherData.length === 0 ? (
          <div className="no-results">
            <p>No weather data matches your current filters.</p>
          </div>
        ) : (
          filteredWeatherData.map((item) => (
            <Link
              key={buildWeatherItemId(item)}
              to={`/details/${buildWeatherItemId(item)}`}
              className="weather-card-link"
            >
              <article className="weather-card">
                <div className="card-header">
                  <h3>{item.city_name}, {item.state_code || item.country_code}</h3>
                  <span className="click-hint">View details</span>
                </div>
                <div className="card-content compact">
                  <div className="weather-item">
                    <span className="label">Observed:</span>
                    <span className="value">{item.ob_time || item.datetime || 'N/A'}</span>
                  </div>
                  <div className="weather-item">
                    <span className="label">Temperature:</span>
                    <span className="value">{item.temp} deg C</span>
                  </div>
                  <div className="weather-item">
                    <span className="label">Humidity:</span>
                    <span className="value">{item.rh}%</span>
                  </div>
                  <div className="weather-item">
                    <span className="label">Condition:</span>
                    <span className="value">{item.weather?.description || 'N/A'}</span>
                  </div>
                </div>
              </article>
            </Link>
          ))
        )}
      </section>
    </>
  )
}

function DetailView({ weatherData }) {
  const { itemId } = useParams()

  const selectedItem = useMemo(
    () => weatherData.find((item) => buildWeatherItemId(item) === itemId),
    [weatherData, itemId],
  )

  if (!selectedItem) {
    return (
      <section className="detail-view">
        <h2 className="view-title">Detail view unavailable</h2>
        <p className="helper-text">
          This weather record is no longer in memory. Return to the dashboard and select an item again.
        </p>
        <Link to="/" className="back-link">Back to dashboard</Link>
      </section>
    )
  }

  return (
    <section className="detail-view">
      <Link to="/" className="back-link">Back to dashboard</Link>
      <h2 className="view-title">{selectedItem.city_name} Detail View</h2>

      <article className="weather-card detail-card">
        <div className="card-header">
          <h3>{selectedItem.city_name}, {selectedItem.state_code || selectedItem.country_code}</h3>
        </div>

        <div className="card-content">
          <div className="weather-item"><span className="label">Observed:</span><span className="value">{selectedItem.ob_time || selectedItem.datetime || 'N/A'}</span></div>
          <div className="weather-item"><span className="label">Temperature:</span><span className="value">{selectedItem.temp} deg C</span></div>
          <div className="weather-item"><span className="label">Feels Like:</span><span className="value">{selectedItem.app_temp} deg C</span></div>
          <div className="weather-item"><span className="label">Condition:</span><span className="value">{selectedItem.weather?.description || 'N/A'}</span></div>
          <div className="weather-item"><span className="label">Humidity:</span><span className="value">{selectedItem.rh}%</span></div>
          <div className="weather-item"><span className="label">Pressure:</span><span className="value">{selectedItem.pres} hPa</span></div>
          <div className="weather-item"><span className="label">Wind Speed:</span><span className="value">{selectedItem.wind_spd} m/s</span></div>
          <div className="weather-item"><span className="label">Wind Direction:</span><span className="value">{selectedItem.wind_cdir_full || selectedItem.wind_cdir || 'N/A'}</span></div>
          <div className="weather-item"><span className="label">Wind Gust:</span><span className="value">{selectedItem.gust ?? 'N/A'} m/s</span></div>
          <div className="weather-item"><span className="label">AQI:</span><span className="value">{selectedItem.aqi ?? 'N/A'}</span></div>
          <div className="weather-item"><span className="label">UV Index:</span><span className="value">{selectedItem.uv ?? 'N/A'}</span></div>
          <div className="weather-item"><span className="label">Visibility:</span><span className="value">{selectedItem.vis ?? 'N/A'} km</span></div>
          <div className="weather-item"><span className="label">Cloud Cover:</span><span className="value">{selectedItem.clouds}%</span></div>
          <div className="weather-item"><span className="label">Sunrise:</span><span className="value">{selectedItem.sunrise || 'N/A'}</span></div>
          <div className="weather-item"><span className="label">Sunset:</span><span className="value">{selectedItem.sunset || 'N/A'}</span></div>
          <div className="weather-item"><span className="label">Timezone:</span><span className="value">{selectedItem.timezone || 'N/A'}</span></div>
          <div className="weather-item"><span className="label">Coordinates:</span><span className="value">{selectedItem.lat}, {selectedItem.lon}</span></div>
        </div>
      </article>
    </section>
  )
}

function App() {
  const [weatherData, setWeatherData] = useState([])
  const [minutelyData, setMinutelyData] = useState([])
  const [alertsData, setAlertsData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [city, setCity] = useState('London')
  const [cityInput, setCityInput] = useState('London')
  const [searchQuery, setSearchQuery] = useState('')
  const [humidityFilter, setHumidityFilter] = useState('all')

  useEffect(() => {
    const fetchWeatherData = async () => {
      try {
        setLoading(true)
        setError(null)

        const apiKey = '6161a988b0eb4b2f8556cb5341bbb399'
        const currentUrl = `https://api.weatherbit.io/v2.0/current?city=${encodeURIComponent(city)}&key=${apiKey}&include=minutely`
        const alertsUrl = `https://api.weatherbit.io/v2.0/alerts?city=${encodeURIComponent(city)}&key=${apiKey}`

        const [currentResponse, alertsResponse] = await Promise.all([
          fetch(currentUrl),
          fetch(alertsUrl)
        ])

        if (!currentResponse.ok) {
          throw new Error('Failed to fetch weather data')
        }

        const currentData = await currentResponse.json()
        setWeatherData(Array.isArray(currentData.data) ? currentData.data : [])
  setMinutelyData(Array.isArray(currentData.minutely) ? currentData.minutely : [])

        if (alertsResponse.ok) {
          const alertsDataResponse = await alertsResponse.json()
          setAlertsData(Array.isArray(alertsDataResponse.alerts) ? alertsDataResponse.alerts : [])
        } else {
          setAlertsData([])
        }
      } catch (err) {
        setError(err.message)
        console.error('Error fetching weather:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchWeatherData()
  }, [city])

  const handleCityChange = (e) => {
    setCityInput(e.target.value)
  }

  const handleCitySubmit = () => {
    const nextCity = cityInput.trim()
    if (nextCity) {
      setCity(nextCity)
    }
  }

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value)
  }

  const handleHumidityChange = (e) => {
    setHumidityFilter(e.target.value)
  }

  const getHumidityCategory = (humidity) => {
    const humidityValue = Number(humidity)

    if (Number.isNaN(humidityValue)) return 'unknown'
    if (humidityValue <= 33) return 'low'
    if (humidityValue <= 66) return 'medium'
    return 'high'
  }

  const filteredWeatherData = useMemo(() => {
    return weatherData.filter((item) => {
      const cityName = (item.city_name || '').toLowerCase()
      const observationTime = (item.ob_time || item.datetime || '').toLowerCase()
      const condition = (item.weather?.description || '').toLowerCase()
      const timezone = (item.timezone || '').toLowerCase()
      const humidityValue = String(item.rh ?? '').toLowerCase()
      const query = searchQuery.toLowerCase()

      const matchesSearch =
        cityName.includes(query) ||
        observationTime.includes(query) ||
        condition.includes(query) ||
        timezone.includes(query) ||
        humidityValue.includes(query)

      const humidityCategory = getHumidityCategory(item.rh)
      const matchesHumidity = humidityFilter === 'all' || humidityCategory === humidityFilter

      return matchesSearch && matchesHumidity
    })
  }, [weatherData, searchQuery, humidityFilter])

  const stats = useMemo(() => {
    if (filteredWeatherData.length === 0) return null

    const avgTemp = (
      filteredWeatherData.reduce((sum, item) => sum + item.temp, 0) / filteredWeatherData.length
    ).toFixed(1)
    const avgHumidity = Math.round(
      filteredWeatherData.reduce((sum, item) => sum + item.rh, 0) / filteredWeatherData.length,
    )
    const maxWindSpeed = Math.max(...filteredWeatherData.map((item) => item.wind_spd)).toFixed(1)

    return {
      avgTemp,
      avgHumidity,
      maxWindSpeed,
    }
  }, [filteredWeatherData])

  const minutelyChartData = useMemo(() => {
    return minutelyData.slice(-18).map((entry, index) => {
      const sourceTime = String(
        entry.timestamp_local || entry.timestamp_utc || entry.timestamp || entry.ob_time || index,
      )
      const label = sourceTime.includes('T') ? sourceTime.slice(11, 16) : sourceTime.slice(-5)

      return {
        time: label,
        temp: Number(entry.temp ?? entry.temperature ?? entry.app_temp ?? 0),
        precip: Number(entry.precip ?? entry.precipitation ?? 0),
      }
    })
  }, [minutelyData])

  const intensityData = useMemo(() => {
    const current = filteredWeatherData[0] || weatherData[0]
    if (!current) return []

    const normalize = (value, max) => {
      const numberValue = Number(value)
      if (Number.isNaN(numberValue) || max <= 0) return 0
      return Math.min(100, Math.max(0, Number(((numberValue / max) * 100).toFixed(1))))
    }

    return [
      { name: 'Humidity', value: normalize(current.rh, 100), color: '#0e8ac4' },
      { name: 'Clouds', value: normalize(current.clouds, 100), color: '#6d8aa8' },
      { name: 'Wind', value: normalize(current.wind_spd, 20), color: '#2fa073' },
      { name: 'UV', value: normalize(current.uv, 11), color: '#f4a037' },
      { name: 'AQI', value: normalize(current.aqi, 300), color: '#d85c48' },
    ]
  }, [filteredWeatherData, weatherData])

  return (
    <div className="app-shell">
      <Sidebar
        city={city}
        cityInput={cityInput}
        searchQuery={searchQuery}
        humidityFilter={humidityFilter}
        weatherCount={filteredWeatherData.length}
        alertsCount={alertsData.length}
        onCityChange={handleCityChange}
        onCitySubmit={handleCitySubmit}
        onSearchChange={handleSearchChange}
        onHumidityChange={handleHumidityChange}
      />

      <main className="content-pane">
        {loading && <div className="loading">Loading weather data...</div>}
        {error && <div className="error">Error: {error}</div>}

        {!loading && !error && (
          <Routes>
            <Route
              path="/"
              element={(
                <DashboardView
                  city={city}
                  filteredWeatherData={filteredWeatherData}
                  stats={stats}
                  minutelyChartData={minutelyChartData}
                  intensityData={intensityData}
                />
              )}
            />
            <Route path="/details/:itemId" element={<DetailView weatherData={filteredWeatherData} />} />
          </Routes>
        )}
      </main>
    </div>
  )
}

export default App