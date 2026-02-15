/**
 * Script Studio TypeScript types
 * Defines all interfaces for SEO context, social data, and script generation
 */

export type SearchIntent = 'informational' | 'commercial' | 'transactional' | 'local';

export type ScriptFormat =
  | 'ugc_testimonial'
  | 'explainer'
  | 'founder_pitch'
  | 'problem_solution'
  | 'before_after'
  | 'tutorial';

export type Platform = 'tiktok' | 'instagram' | 'youtube' | 'facebook' | 'linkedin';

export type BeatType = 'hook' | 'problem' | 'solution' | 'proof' | 'cta' | 'custom';

// SEO Context from brief
export interface SeoContext {
  primaryKeyword: string;
  secondaryKeywords: string[];
  searchIntent: SearchIntent;
  audienceSummary: string;
  painPoints: string[];
  desiredOutcome: string;
  brandOffer: {
    brandName: string;
    uniqueMechanism: string;
    coreBenefits: string[];
    socialProof: string[];
  };
  geo: string;
}

// Social data for platform-specific insights
export interface PlatformSummary {
  topHooks: string[];
  commonFormats: string[];
  highPerformingThemes: string[];
}

export interface ExamplePost {
  platform: Platform;
  hook: string;
  structure: string;
  engagementInsight: string;
}

export interface SocialData {
  platformSummaries: {
    tiktok?: PlatformSummary;
    instagram?: PlatformSummary;
    youtube?: PlatformSummary;
    [key: string]: PlatformSummary | undefined;
  };
  examplePosts: ExamplePost[];
}

// Script generation request
export interface ScriptRequest {
  format: ScriptFormat;
  lengthSeconds: number;
  platform: Platform;
  tone: string;
  specialNotes?: string;
}

// Individual beat in a script
export interface ScriptBeat {
  id: string;
  type: BeatType;
  label: string;
  timeRange: string; // e.g., "0-3s"
  content: string;
  visualSuggestion?: string;
  textOverlay?: string;
}

// Complete script result
export interface ScriptResult {
  id: string;
  briefId: string;
  platform: Platform;
  format: ScriptFormat;
  lengthSeconds: number;
  tone: string;
  beats: ScriptBeat[];
  fullScript: string;
  scriptNotes?: string[];
  deliveryNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// API request/response types
export interface GenerateScriptRequest {
  briefId: string;
  platform: Platform;
  format: ScriptFormat;
  lengthSeconds: number;
  tone: string;
  specialNotes?: string;
}

export interface RegenerateBeatRequest {
  scriptId: string;
  beatId: string;
  adjustmentRequest: string; // e.g., "make more punchy", "add urgency"
  context: {
    seoContext: SeoContext;
    socialData?: SocialData;
    currentBeat: ScriptBeat;
    allBeats: ScriptBeat[];
  };
}

export interface GenerateScriptResponse {
  success: boolean;
  data?: ScriptResult;
  error?: string;
}

export interface RegenerateBeatResponse {
  success: boolean;
  data?: ScriptBeat;
  error?: string;
}

// Claude prompt payload
export interface ClaudePromptPayload {
  seoContext: SeoContext;
  socialData: SocialData;
  scriptRequest: ScriptRequest;
}
