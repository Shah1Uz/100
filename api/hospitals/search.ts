// Vercel serverless function for hospital search
import { VercelRequest, VercelResponse } from '@vercel/node';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { hospitals } from '../../shared/schema';
import { eq, sql } from 'drizzle-orm';

// Types
interface HospitalWithDistance {
  id: string;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  address: string | null;
  phone: string | null;
  opening_hours: string | null;
  distance_km: number;
  gmap: string;
}

interface SearchResponse {
  ok: boolean;
  count: number;
  results: HospitalWithDistance[];
  radius_used_m?: number;
  error?: string;
}

// Distance calculation function
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

// In-memory storage fallback
class MemStorage {
  private hospitals = new Map<string, any>();

  constructor() {
    this.initSampleData();
  }

  private initSampleData() {
    const sampleHospitals = [
      {
        name: "Respublika shoshilinch tibbiy yordam markazi",
        type: "hospital",
        latitude: 41.3111,
        longitude: 69.2797,
        address: "Toshkent sh., Chilonzor tumani, Bunyodkor ko'chasi 34",
        phone: "+998712440030",
        opening_hours: "24/7"
      },
      {
        name: "1-son shahar klinik shifoxonasi",
        type: "hospital", 
        latitude: 41.2995,
        longitude: 69.2401,
        address: "Toshkent sh., Mirzo-Ulugbek tumani, Amir Temur ko'chasi 28",
        phone: "+998712440025",
        opening_hours: "08:00-20:00"
      },
      {
        name: "Oila poliklinikasi №12",
        type: "clinic",
        latitude: 41.3156,
        longitude: 69.2594,
        address: "Toshkent sh., Yakkasaroy tumani, Navoi ko'chasi 15",
        phone: "+998712440012",
        opening_hours: "08:00-18:00"
      },
      {
        name: "Toshkent tibbiyot akademiyasi klinikasi",
        type: "hospital",
        latitude: 41.2856,
        longitude: 69.2034,
        address: "Toshkent sh., Olmazor tumani, Farobiy ko'chasi 2",
        phone: "+998712440040",
        opening_hours: "24/7"
      },
      {
        name: "Bolalar shifoxonasi №1",
        type: "hospital",
        latitude: 41.3045,
        longitude: 69.2456,
        address: "Toshkent sh., Shayxontohur tumani, Bobur ko'chasi 56",
        phone: "+998712440015",
        opening_hours: "24/7"
      }
    ];

    sampleHospitals.forEach((hospital, index) => {
      const id = `sample-${index + 1}`;
      this.hospitals.set(id, { 
        ...hospital, 
        id,
        address: hospital.address || null,
        phone: hospital.phone || null,
        opening_hours: hospital.opening_hours || null
      });
    });
  }

  async searchHospitals(lat: number, lon: number, type?: string, radiusKm: number = 5, limit: number = 20) {
    const results = Array.from(this.hospitals.values())
      .filter(hospital => !type || hospital.type === type)
      .map(hospital => {
        const distance = calculateDistance(lat, lon, hospital.latitude, hospital.longitude);
        return {
          ...hospital,
          distance_km: Math.round(distance * 10) / 10,
          gmap: `https://www.google.com/maps?q=${hospital.latitude},${hospital.longitude}`
        };
      })
      .filter(hospital => hospital.distance_km <= radiusKm)
      .sort((a, b) => a.distance_km - b.distance_km)
      .slice(0, limit);

    return results;
  }
}

const memStorage = new MemStorage();

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const { lat, lon, type, auto, limit } = req.query;

    // Validate required parameters
    if (!lat || !lon) {
      return res.status(400).json({
        ok: false,
        error: 'lat va lon parametrlari talab qilinadi'
      });
    }

    const latitude = parseFloat(lat as string);
    const longitude = parseFloat(lon as string);
    const searchLimit = parseInt(limit as string) || 20;

    // Validate coordinates
    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({
        ok: false,
        error: 'Noto\'g\'ri koordinatalar formati'
      });
    }

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        ok: false,
        error: 'Koordinatalar noto\'g\'ri: Latitude (-90 dan 90 gacha), Longitude (-180 dan 180 gacha)'
      });
    }

    let results: HospitalWithDistance[] = [];
    let radiusUsed = 5; // Start with 5km radius

    // Try database first if DATABASE_URL is available
    if (process.env.DATABASE_URL) {
      try {
        const sql = neon(process.env.DATABASE_URL);
        const db = drizzle(sql);

        const dbResults = await db.select().from(hospitals);
        
        results = dbResults
          .filter(hospital => !type || type === 'all' || hospital.type === type)
          .map(hospital => {
            const distance = calculateDistance(latitude, longitude, hospital.latitude, hospital.longitude);
            return {
              ...hospital,
              distance_km: Math.round(distance * 10) / 10,
              gmap: `https://www.google.com/maps?q=${hospital.latitude},${hospital.longitude}`
            };
          })
          .filter(hospital => hospital.distance_km <= radiusUsed)
          .sort((a, b) => a.distance_km - b.distance_km)
          .slice(0, searchLimit);

        // Auto-expand radius if no results and auto=1
        if (results.length === 0 && auto === '1') {
          for (const radius of [10, 20, 50, 100]) {
            results = dbResults
              .filter(hospital => !type || type === 'all' || hospital.type === type)
              .map(hospital => {
                const distance = calculateDistance(latitude, longitude, hospital.latitude, hospital.longitude);
                return {
                  ...hospital,
                  distance_km: Math.round(distance * 10) / 10,
                  gmap: `https://www.google.com/maps?q=${hospital.latitude},${hospital.longitude}`
                };
              })
              .filter(hospital => hospital.distance_km <= radius)
              .sort((a, b) => a.distance_km - b.distance_km)
              .slice(0, searchLimit);

            if (results.length > 0) {
              radiusUsed = radius;
              break;
            }
          }
        }
      } catch (dbError) {
        console.warn('Database unavailable, using fallback data:', dbError);
        // Fall back to memory storage
        results = await memStorage.searchHospitals(latitude, longitude, type === 'all' ? undefined : type as string, radiusUsed, searchLimit);
        
        if (results.length === 0 && auto === '1') {
          for (const radius of [10, 20, 50, 100]) {
            results = await memStorage.searchHospitals(latitude, longitude, type === 'all' ? undefined : type as string, radius, searchLimit);
            if (results.length > 0) {
              radiusUsed = radius;
              break;
            }
          }
        }
      }
    } else {
      // Use memory storage as fallback
      results = await memStorage.searchHospitals(latitude, longitude, type === 'all' ? undefined : type as string, radiusUsed, searchLimit);
      
      if (results.length === 0 && auto === '1') {
        for (const radius of [10, 20, 50, 100]) {
          results = await memStorage.searchHospitals(latitude, longitude, type === 'all' ? undefined : type as string, radius, searchLimit);
          if (results.length > 0) {
            radiusUsed = radius;
            break;
          }
        }
      }
    }

    const response: SearchResponse = {
      ok: true,
      count: results.length,
      results,
      ...(auto === '1' && radiusUsed > 5 && { radius_used_m: radiusUsed * 1000 })
    };

    return res.status(200).json(response);

  } catch (error) {
    console.error('Hospital search error:', error);
    return res.status(500).json({
      ok: false,
      error: 'Server xatosi yuz berdi'
    });
  }
}