export interface PubMedArticle {
  pmid: string
  title: string
  abstract: string
  authors: string[]
  year: string
  journal: string
  keywords: string[]
}

export async function searchPubMed(query: string, maxResults = 20): Promise<PubMedArticle[]> {
  const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmax=${maxResults}&retmode=json&sort=relevance`
  
  const searchRes = await fetch(searchUrl)
  const searchData = await searchRes.json()
  const ids: string[] = searchData.esearchresult?.idlist || []
  
  if (ids.length === 0) return []

  const fetchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=${ids.join(',')}&retmode=xml`
  const fetchRes = await fetch(fetchUrl)
  const xmlText = await fetchRes.text()

  return parseXMLArticles(xmlText, ids)
}

function parseXMLArticles(xml: string, ids: string[]): PubMedArticle[] {
  const articles: PubMedArticle[] = []
  
  const articleMatches = xml.match(/<PubmedArticle>[\s\S]*?<\/PubmedArticle>/g) || []
  
  for (let i = 0; i < articleMatches.length; i++) {
    const art = articleMatches[i]
    
    const title = extractTag(art, 'ArticleTitle') || 'Untitled'
    const abstract = extractAbstract(art)
    const year = extractTag(art, 'Year') || extractTag(art, 'PubDate') || 'Unknown'
    const journal = extractTag(art, 'Title') || extractTag(art, 'ISOAbbreviation') || 'Unknown Journal'
    
    const authorMatches = art.match(/<LastName>(.*?)<\/LastName>/g) || []
    const authors = authorMatches.slice(0, 3).map(a => a.replace(/<\/?LastName>/g, ''))
    
    const keywordMatches = art.match(/<Keyword[^>]*>(.*?)<\/Keyword>/g) || []
    const keywords = keywordMatches.slice(0, 8).map(k => k.replace(/<\/?Keyword[^>]*>/g, '').trim())

    articles.push({
      pmid: ids[i] || String(i),
      title: cleanXML(title),
      abstract: cleanXML(abstract),
      authors,
      year: year.substring(0, 4),
      journal: cleanXML(journal),
      keywords
    })
  }
  
  return articles
}

function extractTag(xml: string, tag: string): string {
  const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`))
  return match ? match[1] : ''
}

function extractAbstract(xml: string): string {
  const abstractSection = xml.match(/<Abstract>([\s\S]*?)<\/Abstract>/)
  if (!abstractSection) return ''
  const texts = abstractSection[1].match(/<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/g) || []
  return texts.map(t => t.replace(/<\/?AbstractText[^>]*>/g, '')).join(' ')
}

function cleanXML(str: string): string {
  return str.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').trim()
}
