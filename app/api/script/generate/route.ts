/**
 * POST /api/script/generate
 * Generate a new script from SEO brief + social data
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { buildScriptPrompt } from '@/lib/promptBuilders/scriptStudio';
import { generateScriptWithClaude } from '@/lib/ai/claude';
import type {
  GenerateScriptRequest,
  ScriptBeat,
} from '@/lib/types/scriptStudio';

const generateScriptSchema = z.object({
  briefId: z.string().min(1),
  platform: z.enum(['tiktok', 'instagram', 'youtube', 'facebook', 'linkedin']),
  format: z.enum([
    'ugc_testimonial',
    'explainer',
    'founder_pitch',
    'problem_solution',
    'before_after',
    'tutorial',
  ]),
  lengthSeconds: z.number().int().min(15).max(180),
  tone: z.string().min(1),
  specialNotes: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = generateScriptSchema.parse(body);

    const { briefId, platform, format, lengthSeconds, tone, specialNotes } =
      validatedData;

    // Fetch the brief
    const brief = await prisma.seoBrief.findUnique({
      where: { id: briefId },
    });

    if (!brief) {
      return NextResponse.json(
        { success: false, error: 'Brief not found' },
        { status: 404 }
      );
    }

    // Build prompt payload
    const promptPayload = buildScriptPrompt(brief, {
      format,
      lengthSeconds,
      platform,
      tone,
      specialNotes,
    });

    // Call Claude to generate script
    const claudeResponse = await generateScriptWithClaude(promptPayload);

    // Parse Claude's JSON response
    let parsedScript: {
      beats: ScriptBeat[];
      fullScript: string;
      scriptNotes?: string[];
      deliveryNotes?: string;
    };

    try {
      // Extract JSON from response (Claude might wrap it in markdown)
      const jsonMatch = claudeResponse.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in Claude response');
      }
      parsedScript = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      throw new Error(
        `Failed to parse Claude response: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`
      );
    }

    // Add IDs to beats
    const beatsWithIds = parsedScript.beats.map((beat, index) => ({
      ...beat,
      id: `beat-${index + 1}`,
    }));

    // Save to database
    const script = await prisma.script.create({
      data: {
        briefId,
        platform,
        format,
        lengthSeconds,
        tone,
        specialNotes,
        beats: beatsWithIds,
        fullScript: parsedScript.fullScript,
        socialDataUsed: promptPayload.socialData,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: script.id,
        briefId: script.briefId,
        platform: script.platform,
        format: script.format,
        lengthSeconds: script.lengthSeconds,
        tone: script.tone,
        beats: beatsWithIds,
        fullScript: script.fullScript,
        scriptNotes: parsedScript.scriptNotes,
        deliveryNotes: parsedScript.deliveryNotes,
        createdAt: script.createdAt,
        updatedAt: script.updatedAt,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request data',
          details: error.errors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate script',
      },
      { status: 500 }
    );
  }
}
