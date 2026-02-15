'use client';

/**
 * ScriptStudioDrawer - Main UI for Script Studio
 * Interactive drawer for generating and editing video ad scripts
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ScriptBeat, Platform, ScriptFormat } from '@/lib/types/scriptStudio';
import { ScriptBeatCard } from './ScriptBeatCard';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Copy, Loader2, Sparkles } from 'lucide-react';

interface ScriptStudioDrawerProps {
  briefId: string;
  trigger?: React.ReactNode;
}

export function ScriptStudioDrawer({
  briefId,
  trigger,
}: ScriptStudioDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [platform, setPlatform] = useState<Platform>('tiktok');
  const [format, setFormat] = useState<ScriptFormat>('ugc_testimonial');
  const [lengthSeconds, setLengthSeconds] = useState(30);
  const [tone, setTone] = useState('conversational, urgent but reassuring');
  const [specialNotes, setSpecialNotes] = useState('');
  const [currentScript, setCurrentScript] = useState<{
    id: string;
    beats: ScriptBeat[];
    fullScript: string;
  } | null>(null);

  const queryClient = useQueryClient();

  // Fetch brief data
  const { data: briefData } = useQuery({
    queryKey: ['brief', briefId],
    queryFn: async () => {
      const response = await fetch(`/api/briefs/${briefId}`);
      const result = await response.json();
      if (!result.success) throw new Error(result.error);
      return result.data;
    },
  });

  // Generate script mutation
  const generateMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/script/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          briefId,
          platform,
          format,
          lengthSeconds,
          tone,
          specialNotes: specialNotes || undefined,
        }),
      });

      const result = await response.json();
      if (!result.success) throw new Error(result.error);
      return result.data;
    },
    onSuccess: (data) => {
      setCurrentScript({
        id: data.id,
        beats: data.beats,
        fullScript: data.fullScript,
      });
      queryClient.invalidateQueries({ queryKey: ['brief', briefId] });
    },
  });

  const handleBeatUpdated = (updatedBeat: ScriptBeat) => {
    if (!currentScript) return;

    const updatedBeats = currentScript.beats.map((beat) =>
      beat.id === updatedBeat.id ? updatedBeat : beat
    );

    setCurrentScript({
      ...currentScript,
      beats: updatedBeats,
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Would show toast notification in production
  };

  const copyFullScript = () => {
    if (!currentScript) return;
    copyToClipboard(currentScript.fullScript);
  };

  const copyHookOnly = () => {
    if (!currentScript) return;
    const hookBeat = currentScript.beats.find((b) => b.type === 'hook');
    if (hookBeat) {
      copyToClipboard(hookBeat.content);
    }
  };

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        {trigger || (
          <Button>
            <Sparkles className="mr-2 h-4 w-4" />
            Generate Script
          </Button>
        )}
      </DrawerTrigger>

      <DrawerContent className="h-[90vh]">
        <div className="mx-auto w-full max-w-7xl">
          <DrawerHeader>
            <DrawerTitle>GRROWTH OS - Script Studio</DrawerTitle>
            <DrawerDescription>
              Turn AI SEO insights into launch-ready video ad scripts
            </DrawerDescription>
          </DrawerHeader>

          <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-2">
            {/* Left: Controls */}
            <div className="space-y-6">
              <div>
                <h3 className="mb-2 text-sm font-medium">Brief Summary</h3>
                {briefData && (
                  <div className="rounded-lg border p-4 text-sm">
                    <div className="mb-2">
                      <Badge>{briefData.searchIntent}</Badge>
                      <Badge variant="outline" className="ml-2">
                        {briefData.geo}
                      </Badge>
                    </div>
                    <p className="font-medium">{briefData.primaryKeyword}</p>
                    <p className="mt-1 text-muted-foreground">
                      {briefData.audienceSummary}
                    </p>
                  </div>
                )}
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-medium">Script Settings</h3>

                <div className="space-y-2">
                  <Label htmlFor="platform">Platform</Label>
                  <Select value={platform} onValueChange={(v) => setPlatform(v as Platform)}>
                    <SelectTrigger id="platform">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tiktok">TikTok</SelectItem>
                      <SelectItem value="instagram">Instagram</SelectItem>
                      <SelectItem value="youtube">YouTube</SelectItem>
                      <SelectItem value="facebook">Facebook</SelectItem>
                      <SelectItem value="linkedin">LinkedIn</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="format">Format</Label>
                  <Select value={format} onValueChange={(v) => setFormat(v as ScriptFormat)}>
                    <SelectTrigger id="format">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ugc_testimonial">UGC Testimonial</SelectItem>
                      <SelectItem value="explainer">Explainer</SelectItem>
                      <SelectItem value="founder_pitch">Founder Pitch</SelectItem>
                      <SelectItem value="problem_solution">Problem/Solution</SelectItem>
                      <SelectItem value="before_after">Before/After</SelectItem>
                      <SelectItem value="tutorial">Tutorial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="length">Length (seconds)</Label>
                  <Input
                    id="length"
                    type="number"
                    min={15}
                    max={180}
                    value={lengthSeconds}
                    onChange={(e) => setLengthSeconds(Number(e.target.value))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tone">Tone</Label>
                  <Input
                    id="tone"
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    placeholder="e.g., conversational, urgent but reassuring"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Special Notes (optional)</Label>
                  <Textarea
                    id="notes"
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    placeholder="Any specific requirements or creative direction..."
                    rows={3}
                  />
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => generateMutation.mutate()}
                  disabled={generateMutation.isPending}
                >
                  {generateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Script
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Right: Script Preview */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium">Script Preview</h3>
                {currentScript && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyHookOnly}
                    >
                      <Copy className="mr-1 h-3 w-3" />
                      Copy Hook
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyFullScript}
                    >
                      <Copy className="mr-1 h-3 w-3" />
                      Copy Full Script
                    </Button>
                  </div>
                )}
              </div>

              {!currentScript && !generateMutation.isPending && (
                <div className="flex h-[400px] items-center justify-center rounded-lg border border-dashed">
                  <p className="text-sm text-muted-foreground">
                    Configure settings and click "Generate Script" to begin
                  </p>
                </div>
              )}

              {generateMutation.isPending && (
                <div className="flex h-[400px] items-center justify-center rounded-lg border">
                  <div className="text-center">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                    <p className="mt-4 text-sm text-muted-foreground">
                      Generating your script...
                    </p>
                  </div>
                </div>
              )}

              {currentScript && (
                <div className="space-y-3 overflow-y-auto pr-2" style={{ maxHeight: 'calc(90vh - 200px)' }}>
                  {currentScript.beats.map((beat) => (
                    <ScriptBeatCard
                      key={beat.id}
                      beat={beat}
                      scriptId={currentScript.id}
                      onBeatUpdated={handleBeatUpdated}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
