import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useTempleDetail2 } from '../data/useTempleDetail2'
import { useTempleDetailJson } from '../data/useTempleDetailJson'
import LeafletMap from '../components/LeafletMap'
import TempleGallery from '../components/TempleGallery'
import TempleJsonDetails, { JSON_SECTIONS, hasJsonSectionContent } from '../components/TempleJsonDetails'
import VisitTempleButton from '../components/VisitTempleButton'

const CONTENT_ID = 'temple-content'
const sectionDomId = (id) => `temple-section-${id}`

export default function TempleDetailPage() {
  const { templeId } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('all')

  const { temple, status, error } = useTempleDetail2(parseInt(templeId))
  const { data: jsonData } = useTempleDetailJson(parseInt(templeId))

  if (status === 'loading') {
    return (
      <div className="page">
        <p>Loading temple details...</p>
      </div>
    )
  }

  if (error || status === 'error') {
    return (
      <div className="page">
        <nav style={{ marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          <Link to="/">Home</Link>
        </nav>
        <h1>Temple Not Found</h1>
        <p style={{ color: '#d32f2f', marginTop: '1rem' }}>
          {error || 'Could not load temple details.'}
        </p>
        <Link to="/" style={{ display: 'inline-block', marginTop: '1rem', color: '#0066cc', textDecoration: 'underline' }}>
          ← Back to Home
        </Link>
      </div>
    )
  }

  if (!temple) {
    return (
      <div className="page">
        <p>No temple data available.</p>
      </div>
    )
  }

  const handleBackClick = () => {
    if (temple.location_id) {
      navigate(`/city/${temple.location_id}`)
    } else {
      navigate('/')
    }
  }

  const hasCoords = !!((jsonData?.latitude && jsonData?.longitude) || (temple.lat && temple.lon))
  const mapLat = jsonData?.latitude || temple.lat
  const mapLng = jsonData?.longitude || temple.lon
  const hasMedia = !!(jsonData?.media && jsonData.media.length > 0)

  // Every section that has content, in display order. All of them are always rendered;
  // the tabs are bookmarks that scroll to their section.
  const sections = [
    temple.location_note && {
      id: 'overview',
      label: 'Overview',
      node: (
        <section style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem', color: '#1a1a1a' }}>
            About This Temple
          </h2>
          <p style={{ fontSize: '1rem', lineHeight: '1.6', color: '#333' }}>
            {temple.location_note}
          </p>
        </section>
      ),
    },
    hasCoords && {
      id: 'location',
      label: 'Location',
      node: <LeafletMap lat={mapLat} lng={mapLng} title={`${temple.name} Location`} />,
    },
    {
      id: 'media',
      label: 'Media',
      node: (
        <>
          {hasMedia && (
            <section style={{ marginBottom: '3rem' }}>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem', color: '#1a1a1a' }}>
                Media
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {jsonData.media.map((imageUrl, idx) => (
                  <img
                    key={idx}
                    src={imageUrl}
                    alt={`${temple.name} - ${idx + 1}`}
                    style={{ width: '100%', height: 'auto', borderRadius: '8px', objectFit: 'cover' }}
                  />
                ))}
              </div>
            </section>
          )}
          <TempleGallery
            templeId={temple.id}
            templeName={temple.name}
            showEmpty={!hasMedia}
          />
        </>
      ),
    },
    ...JSON_SECTIONS
      .filter(({ key }) => hasJsonSectionContent(jsonData, key))
      .map(({ key, label }) => ({
        id: key,
        label,
        node: <TempleJsonDetails data={jsonData} sectionKey={key} />,
      })),
  ].filter(Boolean)

  const tabs = [{ id: 'all', label: 'All' }, ...sections.map(({ id, label }) => ({ id, label }))]
  const currentTab = tabs.some(t => t.id === activeTab) ? activeTab : 'all'

  const handleTabClick = (id) => {
    setActiveTab(id)
    const targetId = id === 'all' ? CONTENT_ID : sectionDomId(id)
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="page">
      {/* Breadcrumbs */}
      <nav style={{ marginBottom: '1.5rem', fontSize: '0.9rem', color: '#666' }}>
        <Link to="/" style={{ color: '#0066cc', textDecoration: 'none' }}>Home</Link>
        <span> / </span>
        <Link
          to={`/state/${temple.state_id}`}
          style={{ color: '#0066cc', textDecoration: 'none' }}
        >
          {temple.state}
        </Link>
        <span> / </span>
        <Link
          to={`/city/${temple.location_id}`}
          style={{ color: '#0066cc', textDecoration: 'none' }}
        >
          {temple.city}
        </Link>
        <span> / {temple.name}</span>
      </nav>

      <div className="temple-detail-container" style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Temple Header */}
        <div style={{ borderBottom: '2px solid #e0e0e0', paddingBottom: '2rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '2rem', marginBottom: '1rem' }}>
            <h1 style={{ fontSize: '2.5rem', margin: 0, color: '#1a1a1a' }}>
              {temple.name}
            </h1>
            <VisitTempleButton
              templeId={temple.id}
              templeName={temple.name}
              templeData={temple}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '1.5rem',
              marginBottom: '1.5rem',
            }}
          >
            {temple.deity && (
              <div>
                <h3 style={{ color: '#666', fontSize: '0.9rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Deity
                </h3>
                <p style={{ fontSize: '1.1rem', color: '#1a1a1a' }}>{temple.deity}</p>
              </div>
            )}

            <div>
              <h3 style={{ color: '#666', fontSize: '0.9rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                Location
              </h3>
              <p style={{ fontSize: '1.1rem', color: '#1a1a1a', marginBottom: '0.5rem' }}>
                {temple.city}, <strong>{temple.state}</strong>
              </p>
              {temple.lat && temple.lon && (
                <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '0.5rem' }}>
                  <strong>Coordinates:</strong> {temple.lat.toFixed(6)}°, {temple.lon.toFixed(6)}°
                  {temple.temple_lat && temple.temple_lon && (
                    <span style={{ fontSize: '0.8rem', color: '#999' }}> (Temple-specific)</span>
                  )}
                </p>
              )}
            </div>

            {temple.type && (
              <div>
                <h3 style={{ color: '#666', fontSize: '0.9rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Type
                </h3>
                <p style={{ fontSize: '1.1rem', color: '#1a1a1a', textTransform: 'capitalize' }}>
                  {temple.type}
                </p>
              </div>
            )}

          </div>
        </div>

        {/* Section Bookmarks */}
        <nav
          aria-label="Temple sections"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.25rem',
            borderBottom: '2px solid #e0e0e0',
            marginBottom: '2rem',
          }}
        >
          {tabs.map(tab => {
            const isActive = tab.id === currentTab
            return (
              <button
                key={tab.id}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => handleTabClick(tab.id)}
                style={{
                  flex: '0 0 auto',
                  padding: '0.75rem 1rem',
                  background: 'none',
                  border: 'none',
                  borderBottom: isActive ? '3px solid #0066cc' : '3px solid transparent',
                  marginBottom: '-2px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? '#0066cc' : '#555',
                }}
              >
                {tab.label}
              </button>
            )
          })}
        </nav>

        {/* All sections, always shown in full */}
        <div id={CONTENT_ID} style={{ scrollMarginTop: '1rem' }}>
          {sections.map(({ id, node }) => (
            <div key={id} id={sectionDomId(id)} style={{ scrollMarginTop: '1rem' }}>
              {node}
            </div>
          ))}
        </div>

        {/* Back Button */}
        <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid #ddd' }}>
          <button
            onClick={handleBackClick}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#f0f0f0',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '1rem',
              color: '#333',
            }}
          >
            ← Back
          </button>
        </div>
      </div>
    </div>
  )
}
