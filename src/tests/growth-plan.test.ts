import { describe, expect, it } from "vitest";
import { build30DayGrowthPlan } from "@/lib/growth-plan";
import { calculatePlatformScores } from "@/lib/recommendation-engine";
import { QuizAnswers } from "@/lib/quiz-schema";

describe("30-Day Growth Plan Engine", () => {
  it("generates a 4-week plan, 3 post ideas, and 3 KPIs calibrated to low-time quiz answers", () => {
    const answers: QuizAnswers = {
      industry: "food_beverage",
      audience: "millennials",
      goal: "sales",
      content: "short_videos",
      personality: "fun",
      time: "under_2_hours",
    };

    const results = calculatePlatformScores(answers);
    const plan = build30DayGrowthPlan(
      results,
      {
        businessName: "Nonna Artisan Bakery",
        mainProduct: "Sourdough & seasonal pastries",
      },
      {
        businessModel: "b2c",
        currentPresence: "none",
        marketingChallenge: "limited_time",
        monthlyBudget: "zero",
      }
    );

    expect(plan.businessName).toBe("Nonna Artisan Bakery");
    expect(plan.primaryPlatform).toBe(results.primaryPlatform);
    expect(plan.secondaryPlatform).toBe(results.secondaryPlatform);
    expect(plan.weeks).toHaveLength(4);
    plan.weeks.forEach((week, idx) => {
      expect(week.weekNumber).toBe(idx + 1);
      expect(week.tasks).toHaveLength(3);
    });
    expect(plan.weeks[0].tasks[0].text).toContain("Sourdough & seasonal pastries");
    expect(plan.weeks[1].tasks[2].text.toLowerCase()).toContain("cross-post");
    expect(plan.postIdeas).toHaveLength(3);
    expect(plan.kpis).toHaveLength(3);
  });

  it("adapts to B2B lead generation with higher budget and AI strategy ideas", () => {
    const answers: QuizAnswers = {
      industry: "professional_services",
      audience: "business_professionals",
      goal: "lead_generation",
      content: "articles",
      personality: "professional",
      time: "five_to_ten_hours",
    };

    const results = calculatePlatformScores(answers);
    const plan = build30DayGrowthPlan(
      results,
      {
        businessName: "Apex Advisory",
        mainProduct: "Fractional CFO consulting",
      },
      {
        businessModel: "b2b",
        currentPresence: "active",
        marketingChallenge: "leads_sales",
        monthlyBudget: "500_to_2000",
      }
    );

    expect(plan.headline).toContain("qualified leads");
    expect(plan.weeks[0].tasks[0].text).toContain("Audit");
    expect(plan.weeks[2].tasks[2].text).toContain("Promote only your best organic Week 2");
    expect(plan.postIdeas).toHaveLength(3);
    expect(plan.kpis).toHaveLength(3);
  });
});
