# Script Studio - Quick Start Guide

Get Script Studio running in 5 minutes.

## Prerequisites

- Node.js 18+
- PostgreSQL running locally or remotely
- Anthropic API key ([get one here](https://console.anthropic.com/))

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Configure Environment

Create `.env.local`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/grro"
ANTHROPIC_API_KEY="sk-ant-your-key-here"
```

## Step 3: Setup Database

```bash
# Generate Prisma client
npx prisma generate

# Create database tables
npx prisma db push

# Seed with example briefs
npm run db:seed
```

## Step 4: Install shadcn/ui Components

```bash
# Initialize shadcn/ui (if not already done)
npx shadcn-ui@latest init

# Install required components
npx shadcn-ui@latest add drawer button card input textarea select label badge separator dropdown-menu
```

## Step 5: Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Step 6: Test Script Generation

After seeding, you'll have 3 example briefs. Get the IDs from the seed output, then:

1. Navigate to: `http://localhost:3000/seo/briefs/{briefId}`
2. Click "Generate Script"
3. Configure settings:
   - Platform: TikTok
   - Format: UGC Testimonial
   - Length: 30 seconds
   - Tone: conversational, urgent but reassuring
4. Click "Generate Script"
5. Wait ~5-10 seconds for Claude to generate
6. Edit beats inline or click "Regenerate" with adjustments

## Example API Request

```bash
curl -X POST http://localhost:3000/api/script/generate \
  -H "Content-Type: application/json" \
  -d '{
    "briefId": "YOUR_BRIEF_ID",
    "platform": "tiktok",
    "format": "ugc_testimonial",
    "lengthSeconds": 30,
    "tone": "conversational, urgent but reassuring"
  }'
```

## Troubleshooting

### "ANTHROPIC_API_KEY not set"
- Check `.env.local` exists and has valid API key
- Restart dev server after adding env vars

### Database connection failed
- Verify PostgreSQL is running
- Check DATABASE_URL format: `postgresql://user:pass@host:5432/dbname`
- Run `npx prisma db push` to create tables

### shadcn/ui components not found
- Run `npx shadcn-ui@latest init` first
- Install all components listed in Step 4
- Check `components.json` exists

### Claude API errors
- Verify API key is valid
- Check you have credits in your Anthropic account
- Review error message in API response

## Next Steps

- Customize social data in `lib/promptBuilders/scriptStudio.ts`
- Add authentication to API routes
- Integrate with your existing SEO brief flow
- Deploy to Vercel or your preferred platform

## Need Help?

- Check the main [README.md](./README.md) for detailed documentation
- Review code comments in key files:
  - `lib/ai/claude.ts` - Claude API integration
  - `lib/promptBuilders/scriptStudio.ts` - Prompt construction
  - `app/api/script/generate/route.ts` - Script generation logic
