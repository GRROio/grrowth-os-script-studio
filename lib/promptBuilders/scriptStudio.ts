/**
 * Script Studio Prompt Builder
 * Maps SeoBrief + SocialData + ScriptRequest into structured JSON payload for Claude
 */

import type { SeoBrief } from '@prisma/client';
import type {
  SeoContext,
  SocialData,
  ScriptRequest,
  ClaudePromptPayload,
} from '../types/scriptStudio';

/**
 * Convert SeoBrief database model to SeoContext for prompt
 */
export function seoBriefToContext(brief: SeoBrief): SeoContext {
  return {
    primaryKeyword: brief.primaryKeyword,
    secondaryKeywords: brief.secondaryKeywords,
    searchIntent: brief.searchIntent,
    audienceSummary: brief.audienceSummary,
    painPoints: brief.painPoints,
    desiredOutcome: brief.desiredOutcome,
    brandOffer: {
      brandName: brief.brandName,
      uniqueMechanism: brief.uniqueMechanism,
      coreBenefits: brief.coreBenefits,
      socialProof: brief.socialProof,
    },
    geo: brief.geo,
  };
}

/**
 * Get default social data stub
 * In production, this would fetch from a social data API or scraper
 */
export function getDefaultSocialData(platform: string): SocialData {
  // Stub: In production, fetch platform-specific data
  const platformDefaults: Record<string, SocialData> = {
    tiktok: {
      platformSummaries: {
        tiktok: {
          topHooks: [
            "POV: It's [time] and [problem]...",
            "You're making this mistake...",
            "Stop doing [X] before [Y]",
          ],
          commonFormats: [
            'POV storytelling',
            'Before/after reveal',
            'Quick tip + soft CTA',
          ],
          highPerformingThemes: [
            'Urgency and relief',
            'Hidden cost of waiting',
            'Behind-the-scenes',
          ],
        },
      },
      examplePosts: [
        {
          platform: 'tiktok',
          hook: "POV: It's 2AM and [problem]...",
          structure: 'hook → chaos → solution → CTA',
          engagementInsight: 'Emotion + chaos + quick solution performs best',
        },
      ],
    },
    instagram: {
      platformSummaries: {
        instagram: {
          topHooks: [
            'The ONE thing to check before [action]',
            '[Audience], you need to see this',
            "Here's what [authority] won't tell you",
          ],
          commonFormats: ['Face-to-camera explainer', 'Short montage + captions'],
          highPerformingThemes: [
            'Educational value',
            'Authority positioning',
            'Insider secrets',
          ],
        },
      },
      examplePosts: [
        {
          platform: 'instagram',
          hook: 'The ONE thing you need to know about [topic]',
          structure: 'hook → explanation → proof → CTA',
          engagementInsight: 'Clear value prop + authority signals',
        },
      ],
    },
    youtube: {
      platformSummaries: {
        youtube: {
          topHooks: [
            'Stop doing [X] before you [Y]',
            "Here's what happened when I [action]",
            'The truth about [topic] that nobody talks about',
          ],
          commonFormats: ['Story-driven tutorial', 'Case study walkthrough'],
          highPerformingThemes: [
            'Transformation stories',
            'Educational deep-dives',
            'Mistakes to avoid',
          ],
        },
      },
      examplePosts: [
        {
          platform: 'youtube',
          hook: "Here's what happened when I [action]",
          structure: 'hook → story → lesson → application → CTA',
          engagementInsight: 'Narrative arc + actionable takeaways',
        },
      ],
    },
  };

  return (
    platformDefaults[platform.toLowerCase()] || {
      platformSummaries: {},
      examplePosts: [],
    }
  );
}

/**
 * Build complete Claude prompt payload
 */
export function buildScriptPrompt(
  brief: SeoBrief,
  scriptRequest: ScriptRequest,
  customSocialData?: SocialData
): ClaudePromptPayload {
  const seoContext = seoBriefToContext(brief);
  const socialData =
    customSocialData || getDefaultSocialData(scriptRequest.platform);

  return {
    seoContext,
    socialData,
    scriptRequest,
  };
}
