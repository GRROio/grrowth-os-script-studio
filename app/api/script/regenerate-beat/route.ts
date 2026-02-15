/**
 * POST /api/script/regenerate-beat
 * Regenerate a specific beat with adjustments
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { seoBriefToContext } from '@/lib/promptBuilders/scriptStudio';
import { regenerateBeatWithClaude } from '@/lib/ai/claude';
import type { ScriptBeat, SocialData } from '@/lib/types/scriptStudio';

const regenerateBeatSchema = z.object({
  scriptId: z.string().min(1),
  beatId: z.string().min(1),
  adjustmentRequest: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = regenerateBeatSchema.parse(body);

    const { scriptId, beatId, adjustmentRequest } = validatedData;

    // Fetch the script with its brief
    const script = await prisma.script.findUnique({
      where: { id: scriptId },
      include: {
        brief: true,
      },
    });

    if (!script) {
      return NextResponse.json(
        { success: false, error: 'Script not found' },
        { status: 404 }
      );
    }

    // Extract beats from JSON
    const allBeats = script.beats as ScriptBeat[];
    const currentBeat = allBeats.find((b) => b.id === beatId);

    if (!currentBeat) {
      return NextResponse.json(
        { success: false, error: 'Beat not found in script' },
        { status: 404 }
      );
    }

    // Build context for regeneration
    const seoContext = seoBriefToContext(script.brief);
    const socialData = (script.socialDataUsed as SocialData) || undefined;

    const beatContext = {
      seoContext,
      socialData,
      currentBeat,
      allBeats,
      scriptMetadata: {
        platform: script.platform,
        format: script.format,
        tone: script.tone,
        lengthSeconds: script.lengthSeconds,
      },
    };

    // Call Claude to regenerate the beat
    const claudeResponse = await regenerateBeatWithClaude(
      beatContext,
      adjustmentRequest
    );

    // Parse Claude's JSON response
    let updatedBeat: ScriptBeat;

    try {
      const jsonMatch = claudeResponse.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in Claude response');
      }
      updatedBeat = JSON.parse(jsonMatch[0]);
      updatedBeat.id = beatId; // Preserve the ID
    } catch (parseError) {
      throw new Error(
        `Failed to parse Claude response: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`
      );
    }

    // Update the beats array
    const updatedBeats = allBeats.map((beat) =>
      beat.id === beatId ? updatedBeat : beat
    );

    // Reconstruct full script text
    const fullScript = updatedBeats
      .map(
        (beat) =>
          `**${beat.label} (${beat.timeRange})**\n${beat.content}${
            beat.textOverlay ? `\n[Text overlay: ${beat.textOverlay}]` : ''
          }`
      )
      .join('\n\n');

    // Update script in database
    const updatedScript = await prisma.script.update({
      where: { id: scriptId },
      data: {
        beats: updatedBeats,
        fullScript,
        beatsRegenerated: {
          increment: 1,
        },
        lastRegeneratedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedBeat,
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
        error:
          error instanceof Error ? error.message : 'Failed to regenerate beat',
      },
      { status: 500 }
    );
  }
}
