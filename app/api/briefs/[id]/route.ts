/**
 * GET /api/briefs/[id]
 * Fetch a single SEO brief by ID
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Brief ID is required' },
        { status: 400 }
      );
    }

    const brief = await prisma.seoBrief.findUnique({
      where: { id },
      include: {
        scripts: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!brief) {
      return NextResponse.json(
        { success: false, error: 'Brief not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: brief,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch brief',
      },
      { status: 500 }
    );
  }
}
