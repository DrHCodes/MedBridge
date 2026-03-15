const ENSUE_API_URL = 'https://api.ensue-network.ai'

const headers = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${process.env.ENSUE_API_KEY}`
})

export async function saveResearchToMemory(query: string, analysis: object) {
  if (!process.env.ENSUE_API_KEY) return null

  try {
    const res = await fetch(`${ENSUE_API_URL}/memories`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        items: [{
          key_name: `medbridge/research/${query.toLowerCase().replace(/\s+/g, '-')}`,
          description: `MedBridge research findings for: ${query}`,
          value: JSON.stringify(analysis),
          embed: true
        }]
      })
    })
    return res.ok ? await res.json() : null
  } catch {
    return null // fail silently — Ensue is additive, not required
  }
}

export async function getPriorResearch(query: string): Promise<string> {
  if (!process.env.ENSUE_API_KEY) return ''

  try {
    const res = await fetch(`${ENSUE_API_URL}/memories/search`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        query: `medical research opportunities ${query}`,
        limit: 3
      })
    })

    if (!res.ok) return ''

    const data = await res.json()
    const memories = data?.results || data?.memories || []

    if (memories.length === 0) return ''

    return `\n\nPRIOR RESEARCH CONTEXT (from previous loops):\n${
      memories.map((m: { value: string; key_name: string }) => {
        try {
          const parsed = JSON.parse(m.value)
          return `- ${m.key_name}: ${parsed?.landscape?.summary || m.value}`
        } catch {
          return `- ${m.key_name}: ${m.value}`
        }
      }).join('\n')
    }\n\nBuild on these prior findings where relevant.\n`
  } catch {
    return ''
  }
}
