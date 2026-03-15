# MedBridge

**Medical research → commercial opportunity, automated.**

An autoresearch agent that ingests clinical literature from PubMed, compounds findings across iterations using Claude, and surfaces device, diagnostic, and pharma white space opportunities with evidence backing.

Built at AGI House Autoresearch Hackathon, March 2026.

## Stack
- **Next.js 14** — framework + API routes
- **PubMed API** — free access to 35M+ biomedical papers
- **Claude API** — synthesis and opportunity scoring
- **Vercel** — deployment

## Local Setup

```bash
git clone <your-repo>
cd medbridge
npm install
cp .env.example .env.local
# Add your ANTHROPIC_API_KEY to .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

```bash
npm install -g vercel
vercel
# Add ANTHROPIC_API_KEY as environment variable in Vercel dashboard
```

## How It Works

1. **Ingest** — Query PubMed for papers on a medical topic
2. **Synthesize** — Claude extracts interventions, findings, gaps
3. **Iterate** — Second loop refines based on first-pass insights
4. **Map** — Output ranked opportunities with evidence scores

## Built By

[Hristina Milojevic](https://humanize.design) — PhD, former Medtronic, AI builder
