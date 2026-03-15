'use client'

import { useState } from 'react'

interface Opportunity {
  title: string
  type: string
  description: string
  evidenceStrength: number
  marketPotential: number
  feasibility: number
  supportingPapers: number[]
  whyNow: string
  existingGap: string
}

interface Analysis {
  landscape: {
    summary: string
    maturityLevel: string
    keyFindings: string[]
    researchGaps: string[]
    dominantInterventions: string[]
    understudiedPopulations: string[]
  }
  opportunities: Opportunity[]
  iterationInsight: string
  _iterated?: boolean
}

interface ResearchResult {
  query: string
  papersAnalyzed: number
  papers: Array<{ pmid: string; title: string; year: string; journal: string; abstract: string }>
  analysis: Analysis
  iterated: boolean
}

const SUGGESTED_QUERIES = [
  'obstetric perineal injury repair',
  'postpartum hemorrhage prevention',
  'preeclampsia biomarkers diagnosis',
  'pelvic floor dysfunction treatment',
  'maternal sepsis intervention',
]

export default function Home() {
  const [query, setQuery] = useState('')
  const [iterations, setIterations] = useState(2)
  const [loading, setLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState('')
  const [result, setResult] = useState<ResearchResult | null>(null)
  const [error, setError] = useState('')
  const [activeOpportunity, setActiveOpportunity] = useState<number | null>(null)

  const runResearch = async (q?: string) => {
    const searchQuery = q || query
    if (!searchQuery.trim()) return

    setLoading(true)
    setError('')
    setResult(null)
    setActiveOpportunity(null)

    const steps = [
      'Querying PubMed corpus...',
      'Extracting clinical signals...',
      'Running synthesis loop...',
      iterations > 1 ? 'Running refinement iteration...' : 'Mapping opportunities...',
      'Scoring commercial viability...',
    ]

    let stepIndex = 0
    setLoadingStep(steps[0])
    const stepInterval = setInterval(() => {
      stepIndex = (stepIndex + 1) % steps.length
      setLoadingStep(steps[stepIndex])
    }, 2500)

    try {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery, iterations })
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Research failed')
      } else {
        setResult(data)
      }
    } catch {
      setError('Network error. Check your connection.')
    } finally {
      clearInterval(stepInterval)
      setLoading(false)
      setLoadingStep('')
    }
  }

  const scoreColor = (score: number) => {
    if (score >= 8) return '#00ff88'
    if (score >= 5) return '#ffb800'
    return '#ff4444'
  }

  const typeColors: Record<string, string> = {
    device: '#00e5ff',
    diagnostic: '#b44fff',
    digital: '#00ff88',
    pharma: '#ffb800',
    platform: '#ff6b6b',
  }

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid var(--border)',
        padding: '20px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        background: 'rgba(8, 12, 14, 0.95)',
        backdropFilter: 'blur(8px)',
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 8, height: 8, borderRadius: '50%',
            background: 'var(--accent)',
            boxShadow: '0 0 8px var(--accent)',
            animation: 'pulse-glow 2s ease-in-out infinite'
          }} />
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--text-primary)' }}>
            MedBridge
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
            / autoresearch for medical opportunity discovery
          </span>
        </div>
        <div style={{ display: 'flex', gap: 24, color: 'var(--text-muted)', fontSize: 11 }}>
          <span>PubMed · Claude API</span>
          <span style={{ color: 'var(--accent)' }}>v0.1.0</span>
        </div>
      </header>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 32px' }}>

        {/* Hero */}
        {!result && !loading && (
          <div style={{ marginBottom: 48 }}>
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 42,
              lineHeight: 1.1,
              color: 'var(--text-primary)',
              marginBottom: 16,
              fontStyle: 'italic',
            }}>
              From clinical evidence<br />
              <span style={{ color: 'var(--accent)' }}>to commercial white space.</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 540, lineHeight: 1.7 }}>
              An autoresearch agent that ingests medical literature, compounds findings across iterations,
              and surfaces device, diagnostic, and pharma opportunities with evidence backing.
            </p>
          </div>
        )}

        {/* Search */}
        <div style={{ marginBottom: 32 }}>
          <div style={{
            display: 'flex',
            gap: 0,
            border: '1px solid var(--border-bright)',
            borderRadius: 4,
            overflow: 'hidden',
            background: 'var(--bg-card)',
          }}>
            <div style={{
              padding: '12px 16px',
              color: 'var(--accent)',
              fontSize: 11,
              borderRight: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              whiteSpace: 'nowrap',
            }}>
              QUERY
            </div>
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && runResearch()}
              placeholder="e.g. obstetric perineal injury repair interventions"
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: 13,
                padding: '12px 16px',
              }}
            />
            <div style={{
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              borderLeft: '1px solid var(--border)',
            }}>
              <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>ITER</span>
              {[1, 2, 3].map(n => (
                <button
                  key={n}
                  onClick={() => setIterations(n)}
                  style={{
                    width: 24, height: 24,
                    background: iterations === n ? 'var(--accent)' : 'transparent',
                    border: `1px solid ${iterations === n ? 'var(--accent)' : 'var(--border)'}`,
                    color: iterations === n ? 'var(--bg)' : 'var(--text-secondary)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    cursor: 'pointer',
                    borderRadius: 2,
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
            <button
              onClick={() => runResearch()}
              disabled={loading || !query.trim()}
              style={{
                padding: '12px 24px',
                background: loading ? 'var(--bg-elevated)' : 'var(--accent)',
                color: loading ? 'var(--text-muted)' : 'var(--bg)',
                border: 'none',
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                letterSpacing: '0.05em',
                transition: 'all 0.2s',
              }}
            >
              {loading ? 'RUNNING' : 'RUN →'}
            </button>
          </div>

          {/* Suggested queries */}
          {!result && !loading && (
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              {SUGGESTED_QUERIES.map(q => (
                <button
                  key={q}
                  onClick={() => { setQuery(q); runResearch(q) }}
                  style={{
                    padding: '4px 12px',
                    background: 'transparent',
                    border: '1px solid var(--border)',
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    cursor: 'pointer',
                    borderRadius: 2,
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => {
                    (e.target as HTMLElement).style.borderColor = 'var(--accent-dim)'
                    ;(e.target as HTMLElement).style.color = 'var(--accent)'
                  }}
                  onMouseLeave={e => {
                    (e.target as HTMLElement).style.borderColor = 'var(--border)'
                    ;(e.target as HTMLElement).style.color = 'var(--text-muted)'
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Loading state */}
        {loading && (
          <div style={{
            padding: 32,
            border: '1px solid var(--border)',
            borderRadius: 4,
            background: 'var(--bg-card)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: 'var(--accent)',
                animation: 'pulse-glow 1s ease-in-out infinite',
              }} />
              <span style={{ color: 'var(--accent)', fontSize: 12 }}>{loadingStep}</span>
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={i}
                  className="shimmer"
                  style={{
                    height: 3,
                    flex: 1,
                    borderRadius: 2,
                    animationDelay: `${i * 0.05}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{
            padding: 16,
            border: '1px solid var(--danger)',
            borderRadius: 4,
            color: 'var(--danger)',
            fontSize: 12,
          }}>
            ERROR: {error}
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <div style={{ animation: 'fade-up 0.4s ease forwards' }}>

            {/* Meta bar */}
            <div style={{
              display: 'flex',
              gap: 24,
              marginBottom: 24,
              padding: '12px 16px',
              border: '1px solid var(--border)',
              borderRadius: 4,
              background: 'var(--bg-card)',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}>
              <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>QUERY</span>
              <span style={{ color: 'var(--text-primary)', fontSize: 12 }}>"{result.query}"</span>
              <span style={{ color: 'var(--border-bright)' }}>|</span>
              <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{result.papersAnalyzed} PAPERS</span>
              <span style={{ color: 'var(--border-bright)' }}>|</span>
              <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                MATURITY: <span style={{ color: 'var(--accent)' }}>
                  {result.analysis?.landscape?.maturityLevel?.toUpperCase()}
                </span>
              </span>
              {result.iterated && (
                <>
                  <span style={{ color: 'var(--border-bright)' }}>|</span>
                  <span style={{ color: 'var(--success)', fontSize: 11 }}>✓ ITERATED</span>
                </>
              )}
              <button
                onClick={() => { setResult(null); setQuery('') }}
                style={{
                  marginLeft: 'auto',
                  background: 'transparent',
                  border: '1px solid var(--border)',
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  padding: '4px 12px',
                  cursor: 'pointer',
                  borderRadius: 2,
                }}
              >
                NEW QUERY
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 16, alignItems: 'start' }}>

              {/* Left: Opportunities */}
              <div>
                <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>OPPORTUNITIES</span>
                  <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                  <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                    {result.analysis?.opportunities?.length || 0} IDENTIFIED
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {result.analysis?.opportunities?.map((opp, i) => (
                    <div
                      key={i}
                      onClick={() => setActiveOpportunity(activeOpportunity === i ? null : i)}
                      style={{
                        border: `1px solid ${activeOpportunity === i ? 'var(--accent-dim)' : 'var(--border)'}`,
                        borderRadius: 4,
                        background: activeOpportunity === i ? 'var(--bg-elevated)' : 'var(--bg-card)',
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                        overflow: 'hidden',
                      }}
                    >
                      {/* Opportunity header */}
                      <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{
                          padding: '2px 8px',
                          border: `1px solid ${typeColors[opp.type] || 'var(--border)'}`,
                          color: typeColors[opp.type] || 'var(--text-muted)',
                          fontSize: 10,
                          borderRadius: 2,
                          letterSpacing: '0.05em',
                          whiteSpace: 'nowrap',
                        }}>
                          {opp.type?.toUpperCase()}
                        </span>
                        <span style={{ flex: 1, color: 'var(--text-primary)', fontSize: 13 }}>
                          {opp.title}
                        </span>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          {[
                            { label: 'EV', value: opp.evidenceStrength },
                            { label: 'MKT', value: opp.marketPotential },
                            { label: 'FEA', value: opp.feasibility },
                          ].map(({ label, value }) => (
                            <div key={label} style={{ textAlign: 'center' }}>
                              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>{label}</div>
                              <div style={{ fontSize: 13, color: scoreColor(value), fontWeight: 600 }}>{value}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Expanded detail */}
                      {activeOpportunity === i && (
                        <div style={{
                          borderTop: '1px solid var(--border)',
                          padding: '16px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 12,
                        }}>
                          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: 12 }}>
                            {opp.description}
                          </p>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <div>
                              <div style={{ color: 'var(--text-muted)', fontSize: 10, marginBottom: 6 }}>EXISTING GAP</div>
                              <p style={{ color: 'var(--text-secondary)', fontSize: 12, lineHeight: 1.6 }}>{opp.existingGap}</p>
                            </div>
                            <div>
                              <div style={{ color: 'var(--text-muted)', fontSize: 10, marginBottom: 6 }}>WHY NOW</div>
                              <p style={{ color: 'var(--text-secondary)', fontSize: 12, lineHeight: 1.6 }}>{opp.whyNow}</p>
                            </div>
                          </div>
                          {opp.supportingPapers?.length > 0 && (
                            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                              <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>PAPERS:</span>
                              {opp.supportingPapers.map(pi => (
                                <span key={pi} style={{
                                  padding: '2px 8px',
                                  background: 'var(--bg)',
                                  border: '1px solid var(--border)',
                                  color: 'var(--text-muted)',
                                  fontSize: 10,
                                  borderRadius: 2,
                                }}>
                                  [{pi}]
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Landscape sidebar */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

                {/* Summary */}
                <div style={{
                  border: '1px solid var(--border)',
                  borderRadius: 4,
                  background: 'var(--bg-card)',
                  padding: 16,
                }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: 10, marginBottom: 10 }}>RESEARCH LANDSCAPE</div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 12, lineHeight: 1.7 }}>
                    {result.analysis?.landscape?.summary}
                  </p>
                </div>

                {/* Key findings */}
                {result.analysis?.landscape?.keyFindings?.length > 0 && (
                  <div style={{
                    border: '1px solid var(--border)',
                    borderRadius: 4,
                    background: 'var(--bg-card)',
                    padding: 16,
                  }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: 10, marginBottom: 10 }}>KEY FINDINGS</div>
                    {result.analysis.landscape.keyFindings.map((f, i) => (
                      <div key={i} style={{
                        display: 'flex', gap: 8, marginBottom: 8, alignItems: 'flex-start'
                      }}>
                        <span style={{ color: 'var(--accent)', fontSize: 10, marginTop: 2 }}>→</span>
                        <span style={{ color: 'var(--text-secondary)', fontSize: 12, lineHeight: 1.6 }}>{f}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Gaps */}
                {result.analysis?.landscape?.researchGaps?.length > 0 && (
                  <div style={{
                    border: '1px solid var(--border)',
                    borderRadius: 4,
                    background: 'var(--bg-card)',
                    padding: 16,
                  }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: 10, marginBottom: 10 }}>RESEARCH GAPS</div>
                    {result.analysis.landscape.researchGaps.map((g, i) => (
                      <div key={i} style={{
                        display: 'flex', gap: 8, marginBottom: 8, alignItems: 'flex-start'
                      }}>
                        <span style={{ color: 'var(--warning)', fontSize: 10, marginTop: 2 }}>◇</span>
                        <span style={{ color: 'var(--text-secondary)', fontSize: 12, lineHeight: 1.6 }}>{g}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Next iteration insight */}
                {result.analysis?.iterationInsight && (
                  <div style={{
                    border: '1px solid var(--accent-dim)',
                    borderRadius: 4,
                    background: 'var(--accent-glow)',
                    padding: 16,
                  }}>
                    <div style={{ color: 'var(--accent)', fontSize: 10, marginBottom: 8 }}>NEXT RESEARCH LOOP</div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 12, lineHeight: 1.6 }}>
                      {result.analysis.iterationInsight}
                    </p>
                    <button
                      onClick={() => runResearch(`${result.query} ${result.analysis.iterationInsight}`)}
                      style={{
                        marginTop: 12,
                        padding: '6px 14px',
                        background: 'transparent',
                        border: '1px solid var(--accent-dim)',
                        color: 'var(--accent)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                        cursor: 'pointer',
                        borderRadius: 2,
                      }}
                    >
                      RUN NEXT LOOP →
                    </button>
                  </div>
                )}

                {/* Top papers */}
                {result.papers?.length > 0 && (
                  <div style={{
                    border: '1px solid var(--border)',
                    borderRadius: 4,
                    background: 'var(--bg-card)',
                    padding: 16,
                  }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: 10, marginBottom: 10 }}>
                      SOURCE PAPERS (TOP 5)
                    </div>
                    {result.papers.map((p, i) => (
                      <div key={p.pmid} style={{
                        marginBottom: 10,
                        paddingBottom: 10,
                        borderBottom: i < result.papers.length - 1 ? '1px solid var(--border)' : 'none',
                      }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                          <span style={{ color: 'var(--text-muted)', fontSize: 10, whiteSpace: 'nowrap', marginTop: 2 }}>
                            [{i + 1}]
                          </span>
                          <div>
                            <a
                              href={`https://pubmed.ncbi.nlm.nih.gov/${p.pmid}/`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: 'var(--text-primary)', fontSize: 11, lineHeight: 1.5, textDecoration: 'none' }}
                              onMouseEnter={e => (e.target as HTMLElement).style.color = 'var(--accent)'}
                              onMouseLeave={e => (e.target as HTMLElement).style.color = 'var(--text-primary)'}
                            >
                              {p.title.length > 80 ? p.title.substring(0, 80) + '...' : p.title}
                            </a>
                            <div style={{ color: 'var(--text-muted)', fontSize: 10, marginTop: 2 }}>
                              {p.journal} · {p.year}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer style={{
          marginTop: 64,
          paddingTop: 24,
          borderTop: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
            Built by <a href="https://humanize.design" target="_blank" rel="noopener noreferrer"
              style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
              Hristina Milojevic
            </a> · AGI House Hackathon 2026
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
            PubMed · Claude API · autoresearch loop
          </span>
        </footer>
      </div>
    </main>
  )
}
