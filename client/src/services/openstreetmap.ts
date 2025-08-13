// OpenStreetMap Overpass API orqali kasalxonalarni qidirish
export interface OSMHospital {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address?: string;
  phone?: string;
  website?: string;
  amenity: string;
  distance_km?: number;
}

export async function searchHospitalsOSM(
  lat: number, 
  lon: number, 
  radiusKm: number = 10
): Promise<OSMHospital[]> {
  try {
    // Overpass API so'rovi - kasalxonalar va klinikalarni qidirish
    const query = `
      [out:json][timeout:25];
      (
        node["amenity"="hospital"](around:${radiusKm * 1000},${lat},${lon});
        node["amenity"="clinic"](around:${radiusKm * 1000},${lat},${lon});
        node["amenity"="doctors"](around:${radiusKm * 1000},${lat},${lon});
        way["amenity"="hospital"](around:${radiusKm * 1000},${lat},${lon});
        way["amenity"="clinic"](around:${radiusKm * 1000},${lat},${lon});
        way["amenity"="doctors"](around:${radiusKm * 1000},${lat},${lon});
        relation["amenity"="hospital"](around:${radiusKm * 1000},${lat},${lon});
        relation["amenity"="clinic"](around:${radiusKm * 1000},${lat},${lon});
        relation["amenity"="doctors"](around:${radiusKm * 1000},${lat},${lon});
      );
      out center;
    `;

    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'data=' + encodeURIComponent(query)
    });

    if (!response.ok) {
      throw new Error('OpenStreetMap API xatosi');
    }

    const data = await response.json();
    
    // Ma'lumotlarni qayta ishlash
    const hospitals: OSMHospital[] = data.elements
      .filter((element: any) => element.lat && element.lon)
      .map((element: any) => {
        const tags = element.tags || {};
        const elementLat = element.lat || element.center?.lat;
        const elementLon = element.lon || element.center?.lon;
        
        // Masofa hisoblash (Haversine formula)
        const distance = calculateDistance(lat, lon, elementLat, elementLon);
        
        return {
          id: `osm-${element.type}-${element.id}`,
          name: tags.name || tags['name:uz'] || tags['name:en'] || 'Noma\'lum kasalxona',
          latitude: elementLat,
          longitude: elementLon,
          address: tags['addr:full'] || 
                  `${tags['addr:street'] || ''} ${tags['addr:housenumber'] || ''}`.trim() ||
                  tags.address ||
                  undefined,
          phone: tags.phone || tags['contact:phone'] || undefined,
          website: tags.website || tags['contact:website'] || undefined,
          amenity: tags.amenity,
          distance_km: Math.round(distance * 10) / 10
        };
      })
      .filter((hospital: OSMHospital) => hospital.name !== 'Noma\'lum kasalxona' || hospital.amenity)
      .sort((a: OSMHospital, b: OSMHospital) => (a.distance_km || 0) - (b.distance_km || 0));

    return hospitals.slice(0, 20); // Ko'pi bilan 20 ta natija
  } catch (error) {
    console.error('OSM qidiruv xatosi:', error);
    throw new Error('OpenStreetMap orqali qidirishda xato yuz berdi');
  }
}

// Haversine formula - ikki nuqta orasidagi masofani hisoblash
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Yerning radiusi (km)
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