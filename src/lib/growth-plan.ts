import {
  AIStrategyOutput,
  BusinessDiscovery,
  MarketingAssessmentExtension,
  MarketingChallenge,
  MonthlyBudget,
  CurrentPresence,
} from "./business-schema";
import { PLATFORMS_DATA } from "./platforms";
import { Audience, ContentType, Goal, PlatformId, QuizAnswers, WeeklyTime } from "./quiz-schema";
import { RecommendationEngineResult } from "./recommendation-engine";

export interface GrowthPlanTask {
  id: string;
  text: string;
}

export interface GrowthPlanWeek {
  weekNumber: 1 | 2 | 3 | 4;
  daysLabel: string;
  title: string;
  focus: string;
  tasks: GrowthPlanTask[];
}

export interface GrowthPlanPostIdea {
  title: string;
  platformId: PlatformId;
  platformName: string;
  format: string;
  hook: string;
  cta: string;
}

export interface GrowthPlanKPI {
  metric: string;
  whyItMatters: string;
  cadence: string;
}

export interface GrowthPlan30Day {
  businessName: string;
  primaryPlatform: PlatformId;
  secondaryPlatform: PlatformId;
  headline: string;
  subheadline: string;
  cadenceLabel: string;
  timeBudgetLabel: string;
  effortSplitLabel: string;
  weeks: GrowthPlanWeek[];
  postIdeas: GrowthPlanPostIdea[];
  kpis: GrowthPlanKPI[];
}

const GOAL_CTA_MAP: Record<Goal, { bioSetup: string; postCta: string; headlineVerb: string }> = {
  lead_generation: {
    bioSetup: "Add a direct booking or inquiry link in bio and test the form from mobile",
    postCta: "DM us 'START' or tap the link in bio to book a quick intro call.",
    headlineVerb: "turn attention into qualified leads",
  },
  sales: {
    bioSetup: "Link directly to your flagship offer or product page with a clear 1-line benefit",
    postCta: "Shop the featured offer via the link in bio before this week's batch closes.",
    headlineVerb: "convert viewers into paying customers",
  },
  website_traffic: {
    bioSetup: "Set your profile link to a focused landing page with UTM tracking enabled",
    postCta: "Read the full breakdown on our site—link in bio.",
    headlineVerb: "drive consistent, high-intent clicks to your website",
  },
  community_building: {
    bioSetup: "Pin a short welcome post explaining who your community is for and how to join",
    postCta: "Drop your take in the comments—we reply to every thread.",
    headlineVerb: "build an engaged repeat audience",
  },
  brand_awareness: {
    bioSetup: "Rewrite your bio to state who you help and what makes you distinct in 10 words",
    postCta: "Save this post for later and share it with someone who needs it.",
    headlineVerb: "expand local and category visibility",
  },
};

const PRESENCE_FOUNDATION_MAP: Record<CurrentPresence, (primaryName: string, product: string) => string> = {
  none: (primaryName, product) =>
    `Launch your ${primaryName} profile with consistent handle, crisp logo/photo, and a bio spotlighting ${product}`,
  sporadic: (primaryName, product) =>
    `Clean up your ${primaryName} bio, archive off-brand posts, and pin an intro explaining ${product}`,
  active: (primaryName, product) =>
    `Audit your ${primaryName} profile funnel and update the top pinned post to showcase ${product}`,
};

const CHALLENGE_TASK_MAP: Record<MarketingChallenge, (cadence: string) => string> = {
  limited_time: () => "Block one fixed 60–90 min calendar slot per week dedicated strictly to batching content",
  consistent_content: (cadence) => `Pick 3 repeatable topic pillars so hitting ${cadence} never starts from a blank page`,
  differentiation: () => "Write one clear 'why us vs. competitors' angle to anchor your first month of posts",
  leads_sales: () => "Save a 2-sentence DM/comment reply template to move interested prospects to a next step",
  community: () => "Curate a list of 10 peer accounts or local partners to interact with 3x per week",
};

const TIME_BATCH_MAP: Record<WeeklyTime, string> = {
  under_2_hours: "Batch 2 core assets in one 60-minute session (zero multi-day filming)",
  two_to_five_hours: "Batch 3 core assets in one 90-minute block so publishing takes under 15 mins",
  five_to_ten_hours: "Produce 3–4 core assets plus 2 quick behind-the-scenes clips for Stories/Shorts",
  more_than_10_hours: "Batch 4–5 flagship pieces and record extra B-roll hooks for rapid iteration",
};

const CONTENT_PRODUCTION_TIP: Record<ContentType, string> = {
  short_videos: "keep the hook in the first 2 seconds with on-screen captions",
  long_videos: "front-load the core takeaway in the first 30 seconds and add chapters",
  photos: "pair crisp natural-light visuals with a tight 3-line story caption",
  graphics: "use bold 5-slide educational carousels with one idea per slide",
  articles: "lead with a strong opening thesis and scannable 3-bullet takeaways",
  mixed: "pair one hero visual format with simple text takeaways you can cross-post",
};

const AUDIENCE_ENGAGEMENT_MAP: Record<Audience, string> = {
  gen_z: "Reply to early comments within 2 hours using conversational, authentic language or quick video replies",
  millennials: "Spark saves and shares by answering practical 'how-to' follow-up questions in the comments",
  gen_x: "Focus replies on reliability, real-world proof, and straightforward answers without hype",
  fifty_five_plus: "Keep responses warm, clear, and accessible—highlight trust signals and easy contact options",
  business_professionals: "Leave 5 thoughtful insights on industry peer posts right after publishing to boost profile visits",
  broad_audience: "Ask one simple binary question in captions/comments to double early engagement signals",
};

const BUDGET_WEEK3_MAP: Record<MonthlyBudget, (primaryName: string) => string> = {
  zero: () => "Run 100% organic distribution: partner tag or co-share with 1 complementary local/niche creator",
  under_500: (primaryName) =>
    `Optionally put $20–$40 behind Week 2's top organic ${primaryName} post—never boost untested posts`,
  "500_to_2000": (primaryName) =>
    `Promote only your best organic Week 2 ${primaryName} post to a tight target audience to amplify winners`,
  over_2000: (primaryName) =>
    `Split-test your #1 organic Week 2 hook on ${primaryName} with targeted retargeting toward website/lead visitors`,
};

const GOAL_KPI_FALLBACK: Record<Goal, GrowthPlanKPI[]> = {
  lead_generation: [
    { metric: "Qualified Inquiries / DMs", whyItMatters: "Measures direct buyer intent generated by your CTAs.", cadence: "Weekly" },
    { metric: "Profile-to-Link Click Rate", whyItMatters: "Shows whether your bio and hooks move visitors into your funnel.", cadence: "Days 14 & 30" },
    { metric: "Saves per Post", whyItMatters: "Signals high buyer consideration before someone reaches out.", cadence: "Weekly" },
  ],
  sales: [
    { metric: "Link Clicks & Offer Visits", whyItMatters: "Tracks how effectively posts push traffic toward checkout.", cadence: "Weekly" },
    { metric: "Saves & Product Shares", whyItMatters: "Strongest organic predictor of purchase intent.", cadence: "Weekly" },
    { metric: "Conversion Attribution", whyItMatters: "Confirms which content format actually turns viewers into buyers.", cadence: "Day 30" },
  ],
  website_traffic: [
    { metric: "Outbound Link Clicks", whyItMatters: "Directly measures traffic routed from social to your website.", cadence: "Weekly" },
    { metric: "Click-Through Rate (CTR)", whyItMatters: "Shows which hooks and CTAs earn curiosity beyond the feed.", cadence: "Days 14 & 30" },
    { metric: "Shares & Bookmarks", whyItMatters: "Extends organic lifespan so articles/pages keep receiving clicks.", cadence: "Weekly" },
  ],
  community_building: [
    { metric: "Meaningful Comments / Post", whyItMatters: "Indicates real two-way dialogue rather than passive scrolling.", cadence: "Weekly" },
    { metric: "Repeat Engagers & DMs", whyItMatters: "Shows core followers are turning into an active community.", cadence: "Days 14 & 30" },
    { metric: "Follower Growth Rate", whyItMatters: "Validates that your brand voice attracts the right audience.", cadence: "Day 30" },
  ],
  brand_awareness: [
    { metric: "3-Second Retention / Reach", whyItMatters: "Measures how well your hooks stop your target audience from scrolling.", cadence: "Weekly" },
    { metric: "Shares & Reposts", whyItMatters: "Drives free algorithmic discovery to new people in your market.", cadence: "Weekly" },
    { metric: "Profile Visits", whyItMatters: "Shows how many new viewers want to learn more about your brand.", cadence: "Days 14 & 30" },
  ],
};

/**
 * Builds a clean, actionable 4-week 30-day growth plan directly from
 * quiz answers, platform match results, and optional business/strategy context.
 */
export function build30DayGrowthPlan(
  results: RecommendationEngineResult,
  business?: Partial<BusinessDiscovery> | null,
  extension?: Partial<MarketingAssessmentExtension> | null,
  strategy?: AIStrategyOutput | null
): GrowthPlan30Day {
  const answers: QuizAnswers = results.answers;
  const primaryId = results.primaryPlatform;
  const secondaryId = results.secondaryPlatform;
  const primaryName = PLATFORMS_DATA[primaryId].name;
  const secondaryName = PLATFORMS_DATA[secondaryId].name;

  const businessName = business?.businessName?.trim() || "Your Brand";
  const mainProduct = business?.mainProduct?.trim() || "your core offer";
  const presence: CurrentPresence = extension?.currentPresence || "sporadic";
  const challenge: MarketingChallenge = extension?.marketingChallenge || "consistent_content";
  const budget: MonthlyBudget = extension?.monthlyBudget || "zero";

  const goalConfig = GOAL_CTA_MAP[answers.goal];
  const cadenceLabel = results.strategy30Day.cadenceSummary;
  const timeBudgetLabel = results.strategy30Day.weeklyTimeBudget;

  const isLowTime = answers.time === "under_2_hours";
  const effortSplitLabel = isLowTime
    ? `100% original creation on ${primaryName} • 1-click cross-post to ${secondaryName}`
    : `70% focus on ${primaryName} • 30% format adaptation on ${secondaryName}`;

  const weeks: GrowthPlanWeek[] = [
    {
      weekNumber: 1,
      daysLabel: "Days 1–7",
      title: "Setup & Conversion Foundations",
      focus: `Make ${primaryName} ready to convert visitors before publishing`,
      tasks: [
        { id: "w1-1", text: PRESENCE_FOUNDATION_MAP[presence](primaryName, mainProduct) },
        { id: "w1-2", text: goalConfig.bioSetup },
        { id: "w1-3", text: CHALLENGE_TASK_MAP[challenge](cadenceLabel) },
      ],
    },
    {
      weekNumber: 2,
      daysLabel: "Days 8–14",
      title: "Batch & First Publish Cycle",
      focus: `Ship your first week on ${primaryName} within ${timeBudgetLabel}`,
      tasks: [
        {
          id: "w2-1",
          text: `${TIME_BATCH_MAP[answers.time]} — ${CONTENT_PRODUCTION_TIP[answers.content]}`,
        },
        {
          id: "w2-2",
          text: `Publish ${cadenceLabel} on ${primaryName} using a ${results.answerLabels.personality.toLowerCase()} voice`,
        },
        {
          id: "w2-3",
          text: isLowTime
            ? `Cross-post your #1 piece directly to ${secondaryName} with zero extra filming`
            : `Adapt your best Week 2 post natively for ${secondaryName} to double reach`,
        },
      ],
    },
    {
      weekNumber: 3,
      daysLabel: "Days 15–21",
      title: "Audience Traction & Distribution",
      focus: `Engage ${results.answerLabels.audience} and test your winning angle`,
      tasks: [
        { id: "w3-1", text: AUDIENCE_ENGAGEMENT_MAP[answers.audience] },
        {
          id: "w3-2",
          text: `Publish Post #3 with an explicit ${results.answerLabels.goal.toLowerCase()} CTA and syndicate to ${secondaryName}`,
        },
        { id: "w3-3", text: BUDGET_WEEK3_MAP[budget](primaryName) },
      ],
    },
    {
      weekNumber: 4,
      daysLabel: "Days 22–30",
      title: "Review & Double-Down",
      focus: "Keep what worked, cut what didn't, and lock next month's template",
      tasks: [
        {
          id: "w4-1",
          text: `Compare Weeks 2–3 posts and flag the single hook with the strongest ${GOAL_KPI_FALLBACK[answers.goal][0].metric.toLowerCase()}`,
        },
        {
          id: "w4-2",
          text: `Create one fresh sequel/variation of your #1 performing post on ${primaryName}`,
        },
        {
          id: "w4-3",
          text: `Lock next month's repeatable schedule inside your ${timeBudgetLabel} ceiling`,
        },
      ],
    },
  ];

  const postIdeas: GrowthPlanPostIdea[] =
    strategy?.contentIdeas && strategy.contentIdeas.length >= 3
      ? strategy.contentIdeas.slice(0, 3).map((idea) => ({
          title: idea.title,
          platformId: idea.platform,
          platformName: PLATFORMS_DATA[idea.platform].name,
          format: idea.format,
          hook: idea.hook,
          cta: idea.cta,
        }))
      : results.strategy30Day.personalizedIdeas.slice(0, 3).map((idea, index) => {
          const targetPlatform = index === 2 ? secondaryId : primaryId;
          return {
            title: idea.title,
            platformId: targetPlatform,
            platformName: PLATFORMS_DATA[targetPlatform].name,
            format: idea.format,
            hook: idea.hook,
            cta: goalConfig.postCta,
          };
        });

  const kpis: GrowthPlanKPI[] =
    strategy?.successMetrics && strategy.successMetrics.length >= 3
      ? strategy.successMetrics.slice(0, 3).map((m) => ({
          metric: m.kpi,
          whyItMatters: m.whyItMatters,
          cadence: m.frequency,
        }))
      : GOAL_KPI_FALLBACK[answers.goal];

  return {
    businessName,
    primaryPlatform: primaryId,
    secondaryPlatform: secondaryId,
    headline: `30-Day Execution Plan to ${goalConfig.headlineVerb}`,
    subheadline: `Calibrated for ${results.answerLabels.industry} reaching ${results.answerLabels.audience} within ${timeBudgetLabel}.`,
    cadenceLabel,
    timeBudgetLabel,
    effortSplitLabel,
    weeks,
    postIdeas,
    kpis,
  };
}
