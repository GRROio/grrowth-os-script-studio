# GRROWTH OS Script Studio - Deployment Guide

Complete guide for deploying Script Studio to production.

## Prerequisites

- Vercel account (recommended) or any Node.js hosting
- PostgreSQL database (Vercel Postgres, Supabase, or Railway)
- Anthropic API account with credits
- Domain configured (e.g., app.grro.io)

## Environment Variables

Set these in your deployment platform:

### Required

```env
# Database (Production)
DATABASE_URL="postgresql://user:password@host:5432/grro_prod?sslmode=require"

# Anthropic API
ANTHROPIC_API_KEY="sk-ant-xxxxx"

# App
NEXT_PUBLIC_APP_URL="https://app.grro.io"
NODE_ENV="production"
```

### Optional

```env
# Authentication (if using NextAuth)
NEXTAUTH_URL="https://app.grro.io"
NEXTAUTH_SECRET="your-secret-here"

# Analytics
NEXT_PUBLIC_GA_ID="G-XXXXXXXXXX"

# Feature Flags
ENABLE_CAMPAIGN_HUB="false"  # Phase 2
```

## Deployment Steps

### Option 1: Vercel (Recommended)

#### 1. Install Vercel CLI

```bash
npm i -g vercel
```

#### 2. Login to Vercel

```bash
vercel login
```

#### 3. Link Project

```bash
vercel link
```

#### 4. Configure Environment Variables

```bash
# Add via Vercel dashboard or CLI
vercel env add DATABASE_URL
vercel env add ANTHROPIC_API_KEY
vercel env add NEXT_PUBLIC_APP_URL
```

#### 5. Deploy

```bash
# Production deployment
vercel --prod

# Preview deployment (for testing)
vercel
```

### Option 2: Docker

#### 1. Create Dockerfile

```dockerfile
FROM node:18-alpine AS base

# Dependencies
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Builder
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

# Runner
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
```

#### 2. Build and Run

```bash
docker build -t grrowth-os-script-studio .
docker run -p 3000:3000 \
  -e DATABASE_URL="..." \
  -e ANTHROPIC_API_KEY="..." \
  grrowth-os-script-studio
```

### Option 3: Railway

#### 1. Install Railway CLI

```bash
npm i -g @railway/cli
```

#### 2. Login and Deploy

```bash
railway login
railway link
railway up
```

#### 3. Add Environment Variables

```bash
railway variables set DATABASE_URL="..."
railway variables set ANTHROPIC_API_KEY="..."
```

## Database Setup (Production)

### Option 1: Vercel Postgres

1. Create database in Vercel dashboard
2. Copy connection string
3. Add to environment variables
4. Run migrations:

```bash
# Via Vercel dashboard's "Data" tab
# Or manually:
DATABASE_URL="..." npx prisma migrate deploy
```

### Option 2: Supabase

1. Create project at supabase.com
2. Get connection string (Settings → Database)
3. Enable connection pooling
4. Run migrations:

```bash
DATABASE_URL="postgres://..." npx prisma migrate deploy
```

### Option 3: Railway

1. Add PostgreSQL service
2. Railway auto-generates DATABASE_URL
3. Reference it in your app
4. Run migrations via Railway CLI:

```bash
railway run npx prisma migrate deploy
```

## Post-Deployment Checklist

### Database

- [ ] Migrations applied successfully
- [ ] Connection pooling enabled (if using serverless)
- [ ] Backups configured (daily minimum)
- [ ] Connection limits set appropriately

### Security

- [ ] Environment variables secured (not in code)
- [ ] API routes protected with authentication
- [ ] Rate limiting enabled on script generation
- [ ] CORS configured properly
- [ ] HTTPS enforced

### Performance

- [ ] Database queries optimized (indexes on briefId, createdAt)
- [ ] React Query cache configured
- [ ] CDN enabled for static assets
- [ ] Images optimized (if any)

### Monitoring

- [ ] Error tracking (Sentry, LogRocket, etc.)
- [ ] API monitoring (Vercel Analytics, Datadog, etc.)
- [ ] Database monitoring (connection pool, slow queries)
- [ ] Claude API usage tracking

### Costs

- [ ] Claude API budget alerts set
- [ ] Database storage monitored
- [ ] Serverless function limits configured

## Domain Configuration

### Vercel

1. Add domain in Vercel dashboard
2. Update DNS records (A/CNAME)
3. Wait for SSL provisioning
4. Test: `https://app.grro.io`

### Custom DNS

```
# A Record
app.grro.io → 76.76.21.21 (Vercel IP)

# Or CNAME
app.grro.io → cname.vercel-dns.com
```

## GitHub Setup

### 1. Create Repository

```bash
git init
git add .
git commit -m "feat: initial GRROWTH OS Script Studio implementation"
git branch -M main
git remote add origin https://github.com/your-org/grrowth-os-script-studio.git
git push -u origin main
```

### 2. Configure GitHub Actions (Optional)

Create `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run lint

  type-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npx tsc --noEmit

  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npx prisma generate
      - run: npm run build
```

### 3. Enable Vercel GitHub Integration

1. Install Vercel GitHub app
2. Link repository
3. Configure auto-deployments:
   - `main` → Production
   - PRs → Preview deployments

## Rollback Procedure

### Vercel

```bash
# List deployments
vercel ls

# Rollback to specific deployment
vercel rollback [deployment-url]
```

### Docker

```bash
# Revert to previous image
docker pull grrowth-os-script-studio:previous
docker stop current-container
docker run ... grrowth-os-script-studio:previous
```

### Database

```bash
# Rollback migration
npx prisma migrate resolve --rolled-back [migration_name]
```

## Scaling Considerations

### Database

- **< 1,000 users**: Vercel Postgres Hobby ($20/mo)
- **1,000-10,000 users**: Supabase Pro ($25/mo)
- **10,000+ users**: Dedicated PostgreSQL (Railway, AWS RDS)

### Serverless Functions

- **Rate Limiting**: 10 script generations per hour per user
- **Timeout**: Increase to 60s for Claude API calls
- **Concurrency**: Monitor and adjust based on usage

### Caching

```typescript
// Cache social data for 24 hours
export const revalidate = 86400; // Next.js route segment config
```

### Claude API

- **Monitor usage**: Set budget alerts in Anthropic console
- **Implement fallbacks**: Queue system for high load
- **Optimize prompts**: Reduce token usage where possible

## Troubleshooting

### "Prisma Client Not Found"

```bash
# Regenerate client in deployment
npx prisma generate
```

### "Database Connection Timeout"

- Enable connection pooling
- Increase serverless function timeout
- Check DATABASE_URL format

### "Claude API Rate Limit"

- Implement queue system
- Add user-facing retry mechanism
- Upgrade Claude API tier

### "Deployment Failed"

1. Check build logs in Vercel dashboard
2. Verify all environment variables set
3. Test build locally: `npm run build`
4. Check for missing dependencies

## Support

For deployment issues:

1. Check Vercel logs
2. Review Prisma migration logs
3. Test API routes with `curl`
4. Monitor Claude API usage

---

**GRROWTH OS** - The operating system for AI-driven growth.
