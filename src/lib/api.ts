import { AccidentRecord, HotspotCluster, PredictionResult, ModelMetrics } from "@/data/mockAccidentData";

const API_BASE_URL = "http://localhost:8000";

export const api = {
  async getMetrics(): Promise<ModelMetrics[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/metrics`);
      if (!response.ok) throw new Error("API error");
      const data = await response.json();
      return Object.entries(data).map(([model, metrics]: [string, any]) => ({
        model,
        ...metrics
      }));
    } catch (error) {
      console.warn("Using mock metrics due to API error:", error);
      return [
        { model: 'Random Forest', accuracy: 0.892, precision: 0.878, recall: 0.864, f1Score: 0.871 },
        { model: 'XGBoost', accuracy: 0.908, precision: 0.895, recall: 0.882, f1Score: 0.888 },
      ];
    }
  },

  async getHotspots(): Promise<HotspotCluster[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/hotspots`);
      if (!response.ok) throw new Error("API error");
      return await response.json();
    } catch (error) {
      console.warn("Using mock hotspots due to API error:", error);
      return []; // Or return existing mock data
    }
  },

  async predict(features: any): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(features),
      });
      if (!response.ok) throw new Error("API error");
      return await response.json();
    } catch (error) {
      console.error("Prediction error:", error);
      throw error;
    }
  }
};
