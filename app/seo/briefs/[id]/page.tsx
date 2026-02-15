/**
 * SEO Brief Detail Page
 * Shows brief details with "Generate Script" button
 */

import { ScriptStudioDrawer } from '@/components/script-studio/ScriptStudioDrawer';
import { prisma } from '@/lib/db';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { notFound } from 'next/navigation';

interface BriefPageProps {
  params: {
    id: string;
  };
}

export default async function BriefPage({ params }: BriefPageProps) {
  const brief = await prisma.seoBrief.findUnique({
    where: { id: params.id },
    include: {
      scripts: {
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
    },
  });

  if (!brief) {
    notFound();
  }

  return (
    <div className="container mx-auto max-w-6xl py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{brief.primaryKeyword}</h1>
          <p className="mt-1 text-muted-foreground">
            Created {brief.createdAt.toLocaleDateString()}
          </p>
        </div>
        <ScriptStudioDrawer briefId={brief.id} />
      </div>

      <div className="grid gap-6">
        {/* Brief Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Brief Overview</CardTitle>
            <CardDescription>SEO targeting and audience details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="mb-2 text-sm font-medium">Search Intent</h3>
              <Badge>{brief.searchIntent}</Badge>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-medium">Target Location</h3>
              <Badge variant="outline">{brief.geo}</Badge>
            </div>

            <Separator />

            <div>
              <h3 className="mb-2 text-sm font-medium">Keywords</h3>
              <div className="flex flex-wrap gap-2">
                <Badge variant="default">{brief.primaryKeyword}</Badge>
                {brief.secondaryKeywords.map((keyword) => (
                  <Badge key={keyword} variant="secondary">
                    {keyword}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="mb-2 text-sm font-medium">Audience Summary</h3>
              <p className="text-sm text-muted-foreground">
                {brief.audienceSummary}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Pain Points & Outcome */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Pain Points</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {brief.painPoints.map((point, index) => (
                  <li key={index} className="text-sm">
                    • {point}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Desired Outcome</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{brief.desiredOutcome}</p>
            </CardContent>
          </Card>
        </div>

        {/* Brand Offer */}
        <Card>
          <CardHeader>
            <CardTitle>Brand Offer</CardTitle>
            <CardDescription>{brief.brandName}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="mb-2 text-sm font-medium">Unique Mechanism</h3>
              <p className="text-sm text-muted-foreground">
                {brief.uniqueMechanism}
              </p>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-medium">Core Benefits</h3>
              <ul className="space-y-1">
                {brief.coreBenefits.map((benefit, index) => (
                  <li key={index} className="text-sm">
                    • {benefit}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-medium">Social Proof</h3>
              <ul className="space-y-1">
                {brief.socialProof.map((proof, index) => (
                  <li key={index} className="text-sm text-muted-foreground">
                    • {proof}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Recent Scripts */}
        {brief.scripts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Scripts</CardTitle>
              <CardDescription>
                Generated scripts for this brief
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {brief.scripts.map((script) => (
                  <div
                    key={script.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <Badge>{script.platform}</Badge>
                      <div>
                        <p className="text-sm font-medium">{script.format}</p>
                        <p className="text-xs text-muted-foreground">
                          {script.lengthSeconds}s • {script.tone}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {script.createdAt.toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
