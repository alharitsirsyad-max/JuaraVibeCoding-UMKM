import { AIAnalysis, BusinessInput, WebsiteData } from "../types";

export const aiService = {
  async analyzeBusiness(businessInput: BusinessInput): Promise<AIAnalysis> {
    const response = await fetch("/api/ai/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessInput }),
    });
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || "Gagal menganalisis bisnis.");
    }
    return response.json();
  },

  async generateContent(businessInput: BusinessInput, aiAnalysis: AIAnalysis): Promise<WebsiteData> {
    const response = await fetch("/api/ai/generate-content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessInput, aiAnalysis }),
    });
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || "Gagal membuat konten website.");
    }
    return response.json();
  },

  async regenerateSection(section: string, businessInput: BusinessInput, aiAnalysis: AIAnalysis): Promise<any> {
    const response = await fetch("/api/ai/regenerate-section", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section, businessInput, aiAnalysis }),
    });
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || "Gagal generate ulang section.");
    }
    return response.json();
  }
};
