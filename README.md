# GRROWTH OS - Script Studio

**Script Studio** is a core module of **GRROWTH OS**, the operating system for AI-driven growth for service businesses. It turns AI SEO insights and briefs into video ad scripts with platform-specific best practices.

Part of the GRROWTH OS ecosystem:
- 🎯 **AI SEO & GEO/AEO Visibility** - Track AI search presence and entity optimization
- ✨ **Script Studio** - Convert insights into launch-ready video/ad scripts (this module)
- 📊 **Campaign & Reporting Hub** - Deploy and track performance (Phase 2)

## Features

- 🎯 **SEO-Driven Scripts**: Automatically converts SEO briefs (keywords, pain points, audience) into compelling video scripts
- 🎬 **Beat-Based Structure**: Scripts are organized into editable beats (Hook, Problem, Solution, Proof, CTA)
- ✨ **Per-Beat Regeneration**: Regenerate individual beats with AI adjustments ("make more punchy", "add urgency")
- 📱 **Platform-Optimized**: TikTok, Instagram, YouTube, Facebook, LinkedIn-specific formatting
- 🔄 **Interactive Editing**: Inline text editing + AI-powered regeneration
- 📋 **Export Options**: Copy full script, copy hook only, or export to JSON

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API routes
- **Database**: PostgreSQL via Prisma ORM
- **AI**: Claude (Anthropic) via official SDK
- **State Management**: React Query + local state

## Installation

### 1. Prerequisites

- Node.js 18+
- PostgreSQL database
- Anthropic API key

### 2. Install Dependencies

```bash
npm install @anthropic-ai/sdk @prisma/client @tanstack/react-query zod
npm install -D prisma
```

### 3. Environment Variables

Create `.env.local`:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/grro"

# Anthropic API
ANTHROPIC_API_KEY="sk-ant-xxxxx"
```

### 4. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) Seed with example brief
npx prisma db seed
```

### 5. Install shadcn/ui Components

```bash
npx shadcn-ui@latest add drawer button card input textarea select label badge separator dropdown-menu
```

## Project Structure

```
script-studio/
├── prisma/
│   └── schema.prisma              # Database schema (SeoBrief, Script)
├── lib/
│   ├── ai/
│   │   └── claude.ts              # Claude API wrapper
│   ├── promptBuilders/
│   │   └── scriptStudio.ts        # SEO → prompt payload builder
│   ├── types/
│   │   └── scriptStudio.ts        # TypeScript types
│   └── db.ts                       # Prisma client
├── app/
│   ├── api/
│   │   ├── briefs/[id]/route.ts  # GET brief by ID
│   │   └── script/
│   │       ├── generate/route.ts          # POST generate script
│   │       └── regenerate-beat/route.ts   # POST regenerate beat
│   └── seo/briefs/[id]/page.tsx  # Brief view + "Generate Script" button
└── components/
    └── script-studio/
        ├── ScriptStudioDrawer.tsx  # Main drawer UI
        └── ScriptBeatCard.tsx       # Individual beat display
```

## Usage

### 1. Create an SEO Brief

```typescript
const brief = await prisma.seoBrief.create({
  data: {
    primaryKeyword: 'emergency plumber boston',
    secondaryKeywords: ['24/7 plumber boston', 'emergency drain cleaning'],
    searchIntent: 'transactional',
    audienceSummary: 'Homeowners in Boston with urgent plumbing issues',
    painPoints: [
      'Plumbers not picking up the phone at night',
      'Hidden fees after the job is done',
      'Slow response times',
    ],
    desiredOutcome: 'Get someone on-site fast, fixed right the first time',
    brandName: 'BostonFlow Plumbing',
    uniqueMechanism: '30-minute on-site guarantee within Boston city limits',
    coreBenefits: [
      '24/7 live dispatcher',
      'Upfront flat-rate pricing',
      'Licensed & insured techs',
    ],
    socialProof: [
      '4.9-star rating on 500+ Google reviews',
      'Trusted vendor for 15 local condo associations',
    ],
    geo: 'Boston, MA',
  },
});
```

### 2. Generate a Script (UI)

1. Navigate to `/seo/briefs/{briefId}`
2. Click "Generate Script" button
3. Configure:
   - Platform (TikTok, Instagram, YouTube, etc.)
   - Format (UGC Testimonial, Explainer, etc.)
   - Length (15-180 seconds)
   - Tone
4. Click "Generate Script"
5. Edit beats inline or regenerate with AI adjustments

### 3. Generate a Script (API)

```typescript
const response = await fetch('/api/script/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    briefId: 'brief_123',
    platform: 'tiktok',
    format: 'ugc_testimonial',
    lengthSeconds: 30,
    tone: 'conversational, urgent but reassuring',
    specialNotes: 'Include homeowner POV',
  }),
});

const { data } = await response.json();
// data.beats = [{ type: 'hook', content: '...', timeRange: '0-3s' }, ...]
```

### 4. Regenerate a Beat

```typescript
const response = await fetch('/api/script/regenerate-beat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    scriptId: 'script_123',
    beatId: 'beat-1',
    adjustmentRequest: 'make more punchy',
  }),
});

const { data: updatedBeat } = await response.json();
```

## AI Prompt Structure

Script Studio uses a structured JSON payload sent to Claude:

```json
{
  "seo_context": {
    "primary_keyword": "emergency plumber boston",
    "pain_points": ["..."],
    "brand_offer": {
      "brand_name": "BostonFlow Plumbing",
      "unique_mechanism": "30-minute on-site guarantee",
      "social_proof": ["4.9-star rating on 500+ Google reviews"]
    }
  },
  "social_data": {
    "platform_summaries": {
      "tiktok": {
        "top_hooks": ["POV: It's 2AM and your kitchen is flooding..."],
        "common_formats": ["POV storytelling", "Before/after reveal"]
      }
    }
  },
  "script_request": {
    "format": "ugc_testimonial",
    "length_seconds": 30,
    "platform": "tiktok",
    "tone": "conversational, urgent but reassuring"
  }
}
```

## Extending Script Studio

### Add New Platform

1. Update `Platform` type in `lib/types/scriptStudio.ts`
2. Add platform defaults in `lib/promptBuilders/scriptStudio.ts`
3. Update UI selects in `ScriptStudioDrawer.tsx`

### Add New Format

1. Update `ScriptFormat` type in `lib/types/scriptStudio.ts`
2. Update UI selects in `ScriptStudioDrawer.tsx`

### Customize Social Data

Replace stub data in `getDefaultSocialData()` with real social scraping API:

```typescript
export async function fetchSocialData(platform: string): Promise<SocialData> {
  // Call your social data API
  const response = await fetch(`https://api.grro.io/social/${platform}`);
  return response.json();
}
```

## Production Considerations

1. **Rate Limiting**: Add rate limits to `/api/script/generate`
2. **Caching**: Cache social data to reduce API calls
3. **Error Handling**: Add toast notifications for errors
4. **Authentication**: Protect API routes with NextAuth
5. **Monitoring**: Log Claude API usage and costs
6. **Optimization**: Use streaming responses for large scripts

## License

Proprietary - GRROWTH OS
© 2024 GRRO. All rights reserved.

---

**GRROWTH OS** - The operating system for AI-driven growth for service businesses.
