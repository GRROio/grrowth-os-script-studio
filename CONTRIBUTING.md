# Contributing to GRROWTH OS Script Studio

## Development Setup

### 1. Clone Repository

```bash
git clone https://github.com/your-org/grrowth-os-script-studio.git
cd grrowth-os-script-studio
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env.local
# Edit .env.local with your credentials
```

### 4. Setup Database

```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

## Code Guidelines

### TypeScript

- **Strict mode**: All TypeScript strict checks enabled
- **No any**: Use proper types or `unknown`
- **Interfaces over types**: For object shapes
- **Zod validation**: All API inputs validated

### React

- **Functional components**: No class components
- **Hooks**: Use custom hooks for reusable logic
- **Immutability**: NEVER mutate state directly
- **Error boundaries**: Wrap risky components

### Naming Conventions

```typescript
// Components: PascalCase
export function ScriptBeatCard() {}

// Hooks: camelCase with "use" prefix
export function useScriptGeneration() {}

// Utilities: camelCase
export function buildScriptPrompt() {}

// Constants: UPPER_SNAKE_CASE
export const MAX_SCRIPT_LENGTH = 180;

// Types/Interfaces: PascalCase
export interface ScriptBeat {}
```

### File Organization

```
feature/
├── FeatureComponent.tsx      # Main component
├── useFeature.ts              # Custom hooks
├── feature.types.ts           # TypeScript types
├── feature.utils.ts           # Utility functions
└── __tests__/
    ├── FeatureComponent.test.tsx
    └── feature.utils.test.ts
```

### Immutability (CRITICAL)

```typescript
// ❌ WRONG: Mutation
function updateBeat(beats: ScriptBeat[], id: string, content: string) {
  const beat = beats.find(b => b.id === id);
  beat.content = content; // MUTATION!
  return beats;
}

// ✅ CORRECT: Immutability
function updateBeat(beats: ScriptBeat[], id: string, content: string) {
  return beats.map(beat =>
    beat.id === id
      ? { ...beat, content }
      : beat
  );
}
```

### Error Handling

```typescript
// Always wrap risky operations
try {
  const result = await callClaudeAPI(payload);
  return { success: true, data: result };
} catch (error) {
  console.error('Claude API failed:', error);
  return {
    success: false,
    error: error instanceof Error ? error.message : 'Unknown error'
  };
}
```

### Input Validation

```typescript
import { z } from 'zod';

const schema = z.object({
  briefId: z.string().min(1),
  platform: z.enum(['tiktok', 'instagram', 'youtube']),
  lengthSeconds: z.number().int().min(15).max(180),
});

// Validate before processing
const validatedData = schema.parse(input);
```

## Adding Features

### New Platform

1. Update `Platform` type in `lib/types/scriptStudio.ts`
2. Add platform defaults in `lib/promptBuilders/scriptStudio.ts`
3. Add to UI select in `ScriptStudioDrawer.tsx`
4. Update documentation

### New Script Format

1. Update `ScriptFormat` type in `lib/types/scriptStudio.ts`
2. Add to UI select in `ScriptStudioDrawer.tsx`
3. Update Claude system prompt if needed
4. Update documentation

### New Beat Type

1. Update `BeatType` type in `lib/types/scriptStudio.ts`
2. Update beat rendering in `ScriptBeatCard.tsx`
3. Update Claude system prompt
4. Test beat generation

### New API Route

```typescript
// app/api/feature/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const requestSchema = z.object({
  // Define schema
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = requestSchema.parse(body);

    // Process request
    const result = await processData(data);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Internal error' },
      { status: 500 }
    );
  }
}
```

## Testing

### Run Tests

```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
```

### Writing Tests

```typescript
import { render, screen } from '@testing-library/react';
import { ScriptBeatCard } from './ScriptBeatCard';

describe('ScriptBeatCard', () => {
  it('renders beat content', () => {
    const beat = {
      id: 'beat-1',
      type: 'hook',
      label: 'HOOK',
      timeRange: '0-3s',
      content: 'Test content',
    };

    render(<ScriptBeatCard beat={beat} scriptId="123" onBeatUpdated={jest.fn()} />);

    expect(screen.getByText('Test content')).toBeInTheDocument();
  });
});
```

## Database Changes

### Creating Migration

```bash
# Make changes to prisma/schema.prisma
npx prisma migrate dev --name add_feature

# Or push directly (dev only)
npx prisma db push
```

### Adding Field to Model

```prisma
model Script {
  id        String   @id @default(cuid())
  // ... existing fields

  // New field
  newField  String?  // Optional

  @@index([newField]) // Add index if frequently queried
}
```

### Updating Seed Data

```typescript
// prisma/seed.ts
const updatedBrief = await prisma.seoBrief.create({
  data: {
    // Include new fields
    newField: 'value',
  },
});
```

## Pull Request Process

### 1. Create Feature Branch

```bash
git checkout -b feature/your-feature-name
```

### 2. Make Changes

- Follow code guidelines above
- Write tests for new features
- Update documentation
- Ensure immutability

### 3. Test Locally

```bash
npm run lint
npm run type-check
npm run build
npm test
```

### 4. Commit Changes

```bash
git add .
git commit -m "feat: add new feature"
```

Follow conventional commits:
- `feat:` - New feature
- `fix:` - Bug fix
- `refactor:` - Code refactoring
- `docs:` - Documentation
- `test:` - Tests
- `chore:` - Maintenance

### 5. Push and Create PR

```bash
git push origin feature/your-feature-name
```

Create PR on GitHub with:
- Clear description of changes
- Screenshots (for UI changes)
- Testing steps
- Breaking changes (if any)

### 6. Code Review

- Address reviewer feedback
- Push additional commits
- Squash commits if requested

### 7. Merge

After approval:
- Squash and merge
- Delete feature branch
- Deploy to staging for testing

## Common Tasks

### Update Dependencies

```bash
npm update
npx npm-check-updates -u  # Interactive updates
npm install
```

### Regenerate Prisma Client

```bash
npx prisma generate
```

### Database Studio (GUI)

```bash
npx prisma studio
```

### View Database Schema

```bash
npx prisma db pull
```

### Reset Database (DEV ONLY)

```bash
npx prisma migrate reset
npm run db:seed
```

## Troubleshooting

### "Module not found"

```bash
rm -rf node_modules package-lock.json
npm install
```

### "Prisma Client not generated"

```bash
npx prisma generate
```

### "Database out of sync"

```bash
npx prisma db push
# Or create migration
npx prisma migrate dev
```

### "Type errors after update"

```bash
npx tsc --noEmit
# Fix errors, then
npm run build
```

## Resources

- **Next.js Docs**: https://nextjs.org/docs
- **Prisma Docs**: https://www.prisma.io/docs
- **Anthropic API**: https://docs.anthropic.com
- **shadcn/ui**: https://ui.shadcn.com
- **React Query**: https://tanstack.com/query

## Questions?

- Check [README.md](./README.md) for feature documentation
- Check [QUICKSTART.md](./QUICKSTART.md) for setup help
- Check [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment issues
- Open an issue on GitHub

---

**GRROWTH OS** - The operating system for AI-driven growth.
