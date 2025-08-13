import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import type { SearchResponse } from "@shared/schema";

const searchParamsSchema = z.object({
  lat: z.string().transform(val => parseFloat(val)),
  lon: z.string().transform(val => parseFloat(val)),
  type: z.string().optional(),
  limit: z.string().transform(val => parseInt(val, 10)).default("20"),
  auto: z.string().optional()
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Hospital search endpoint
  app.get("/api/hospitals/search", async (req, res) => {
    try {
      const params = searchParamsSchema.parse(req.query);
      
      // Validate coordinates
      if (params.lat < -90 || params.lat > 90 || params.lon < -180 || params.lon > 180) {
        const response: SearchResponse = {
          ok: false,
          count: 0,
          results: [],
          error: "Koordinatalar noto'g'ri: Latitude (-90 dan 90 gacha), Longitude (-180 dan 180 gacha)"
        };
        return res.json(response);
      }

      const results = await storage.searchHospitals({
        lat: params.lat,
        lon: params.lon,
        type: params.type,
        limit: params.limit
      });

      let radiusUsed: number | undefined;
      
      // If auto-expansion is enabled and no results found, try expanding search
      if (params.auto && results.length === 0) {
        // Try with larger radius by getting all results and filtering by distance
        const allResults = await storage.searchHospitals({
          lat: params.lat,
          lon: params.lon,
          type: params.type,
          limit: 100 // Get more results for filtering
        });
        
        // Find results within reasonable distance (up to 50km)
        const expandedResults = allResults.filter(r => r.distance_km <= 50);
        
        if (expandedResults.length > 0) {
          const maxDistance = Math.max(...expandedResults.map(r => r.distance_km));
          radiusUsed = Math.ceil(maxDistance * 1000); // Convert to meters
          
          const response: SearchResponse = {
            ok: true,
            count: expandedResults.slice(0, params.limit).length,
            results: expandedResults.slice(0, params.limit),
            radius_used_m: radiusUsed
          };
          return res.json(response);
        }
      }

      const response: SearchResponse = {
        ok: true,
        count: results.length,
        results: results,
        ...(radiusUsed && { radius_used_m: radiusUsed })
      };

      res.json(response);
    } catch (error) {
      console.error("Search error:", error);
      const response: SearchResponse = {
        ok: false,
        count: 0,
        results: [],
        error: error instanceof Error ? error.message : "Noma'lum xato yuz berdi"
      };
      res.status(400).json(response);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
