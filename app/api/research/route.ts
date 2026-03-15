import { NextRequest, NextResponse } from 'next/server'
import { searchPubMed } from '@/lib/pubmed'
import { saveResearchToMemory, getPriorResearch } from '@/lib/ensue'

export const maxDuration = 60

export async function POST(req: NextRequest) {
  const { query, iterations = 2 } = await req.json()

  if (!query) {
    return NextResponse.json({ error: 'Query required' }, { status: 400 })
  }

  try {
    // Step 1: Fetch papers from PubMed
    const papers = await searchPubMed(query, 15)
    
    if (papers.length === 0) {
      return NextResponse.json({ error: 'No papers found for this query' }, { status: 404 })
    }

    // Step 2: Fetch prior research from Ensue memory
    const priorContext = await getPriorResearch(query)

    // Step 3: Claude synthesizes research landscape
    const synthesisPrompt = `You are a medical research analyst specializing in identifying commercial opportunities from academic literature.${priorContext}
Analyze these ${papers.length} research papers on "${query}":

${papers.map((p, i) => `[${i+1}] TITLE: ${p.title}
YEAR: ${p.year}
ABSTRACT: ${p.abstract.substring(0, 400)}...
KEYWORDS: ${p.keywords.join(', ')}`).join('\n\n')}

Provide a JSON response with this exact structure (no markdown, pure JSON):
{
  "landscape": {
    "summary": "2-3 sentence overview of the research landscape",
    "maturityLevel": "early|developing|mature",
    "keyFindings": ["finding 1", "finding 2", "finding 3"],
    "researchGaps": ["gap 1", "gap 2", "gap 3"],
    "dominantInterventions": ["intervention 1", "intervention 2"],
    "understudiedPopulations": ["population 1", "population 2"]
  },
  "opportunities": [
    {
      "title": "Opportunity name",
      "type": "device|diagnostic|digital|pharma|platform",
      "description": "What the opportunity is and why it exists",
      "evidenceStrength": 1-10,
      "marketPotential": 1-10,
      "feasibility": 1-10,
      "supportingPapers": [paper indices 1-based],
      "whyNow": "Why this opportunity is timely",
      "existingGap": "What currently doesn't exist"
    }
  ],
  "iterationInsight": "What a second research loop should investigate to refine these opportunities"
}`

    const claudeRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2000,
        messages: [{ role: 'user', content: synthesisPrompt }]
      })
    })

    const claudeData = await claudeRes.json()
    const rawText = claudeData.content?.[0]?.text || '{}'
    
    let analysis
    try {
      const cleaned = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      analysis = JSON.parse(cleaned)
    } catch {
      analysis = { error: 'Parse error', raw: rawText }
    }

    // Step 3: If iterations > 1, run refinement loop
    let refinedAnalysis = analysis
    if (iterations > 1 && analysis.iterationInsight && !analysis.error) {
      const refinedPapers = await searchPubMed(`${query} ${analysis.iterationInsight}`, 10)
      
      if (refinedPapers.length > 0) {
        const refinementPrompt = `You previously analyzed "${query}" and identified this insight for deeper research: "${analysis.iterationInsight}"

You found ${refinedPapers.length} additional papers. Here are your previous opportunities:
${JSON.stringify(analysis.opportunities, null, 2)}

New papers:
${refinedPapers.map((p, i) => `[${i+1}] ${p.title} (${p.year}): ${p.abstract.substring(0, 300)}...`).join('\n\n')}

Return updated JSON with same structure, refining or adding opportunities based on new evidence. Pure JSON only, no markdown.`

        const refineRes = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 2000,
            messages: [{ role: 'user', content: refinementPrompt }]
          })
        })

        const refineData = await refineRes.json()
        const refineText = refineData.content?.[0]?.text || '{}'
        
        try {
          const cleanedRefine = refineText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
          refinedAnalysis = JSON.parse(cleanedRefine)
          refinedAnalysis._iterated = true
          refinedAnalysis._extraPapers = refinedPapers.length
        } catch {
          refinedAnalysis = analysis
        }
      }
    }

    // Save findings to Ensue memory for future loops
    await saveResearchToMemory(query, refinedAnalysis)

    return NextResponse.json({
      query,
      papersAnalyzed: papers.length + (refinedAnalysis._extraPapers || 0),
      papers: papers.slice(0, 5),
      analysis: refinedAnalysis,
      iterated: refinedAnalysis._iterated || false
    })

  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Research failed' }, { status: 500 })
  }
}
