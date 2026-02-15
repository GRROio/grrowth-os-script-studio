'use client';

/**
 * ScriptBeatCard - Display and edit individual script beats
 */

import { useState } from 'react';
import { ScriptBeat } from '@/lib/types/scriptStudio';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Loader2, MoreVertical, Pencil, RefreshCw, Check, X } from 'lucide-react';

interface ScriptBeatCardProps {
  beat: ScriptBeat;
  scriptId: string;
  onBeatUpdated: (updatedBeat: ScriptBeat) => void;
  isRegenerating?: boolean;
}

export function ScriptBeatCard({
  beat,
  scriptId,
  onBeatUpdated,
  isRegenerating = false,
}: ScriptBeatCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(beat.content);
  const [isLoading, setIsLoading] = useState(false);

  const handleRegenerate = async (adjustmentRequest: string) => {
    setIsLoading(true);

    try {
      const response = await fetch('/api/script/regenerate-beat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scriptId,
          beatId: beat.id,
          adjustmentRequest,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to regenerate beat');
      }

      onBeatUpdated(result.data);
    } catch (error) {
      // Error handling would show toast/alert in production
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveEdit = () => {
    const updatedBeat = {
      ...beat,
      content: editedContent,
    };
    onBeatUpdated(updatedBeat);
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditedContent(beat.content);
    setIsEditing(false);
  };

  return (
    <Card className="relative">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-2">
          <CardTitle className="text-sm font-medium">{beat.label}</CardTitle>
          <Badge variant="outline" className="text-xs">
            {beat.timeRange}
          </Badge>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              disabled={isLoading || isRegenerating}
            >
              {isLoading || isRegenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <MoreVertical className="h-4 w-4" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setIsEditing(true)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit inline
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleRegenerate('make more punchy')}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Make more punchy
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleRegenerate('add more urgency')}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Add urgency
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleRegenerate('simplify and clarify')}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Simplify
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleRegenerate('make more conversational')}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              More conversational
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent>
        {isEditing ? (
          <div className="space-y-2">
            <Textarea
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              className="min-h-[100px] font-mono text-sm"
              placeholder="Edit beat content..."
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSaveEdit}>
                <Check className="mr-1 h-3 w-3" />
                Save
              </Button>
              <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                <X className="mr-1 h-3 w-3" />
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-sm whitespace-pre-wrap">{beat.content}</p>

            {beat.visualSuggestion && (
              <div className="mt-2 rounded-md bg-muted p-2">
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium">Visual:</span>{' '}
                  {beat.visualSuggestion}
                </p>
              </div>
            )}

            {beat.textOverlay && (
              <div className="mt-2 rounded-md bg-muted p-2">
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium">Text overlay:</span>{' '}
                  {beat.textOverlay}
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
