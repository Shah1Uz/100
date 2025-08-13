import { type Hospital, type InsertHospital, type HospitalSearchParams, type HospitalWithDistance } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getHospital(id: string): Promise<Hospital | undefined>;
  searchHospitals(params: HospitalSearchParams): Promise<HospitalWithDistance[]>;
  createHospital(hospital: InsertHospital): Promise<Hospital>;
}

export class MemStorage implements IStorage {
  private hospitals: Map<string, Hospital>;

  constructor() {
    this.hospitals = new Map();
    this.seedData();
  }

  private seedData() {
    // Tashkent area hospitals and clinics
    const sampleHospitals: InsertHospital[] = [
      {
        name: "Respublika Shifokor Kompleksi",
        type: "hospital",
        latitude: 41.2995,
        longitude: 69.2401,
        address: "Mirzo Ulugbek tuman, Tashkent",
        phone: "+998 71 150-78-78",
        opening_hours: "24/7"
      },
      {
        name: "Tashkent Medical Academy Klinikasi", 
        type: "clinic",
        latitude: 41.3111,
        longitude: 69.2797,
        address: "Farobiy ko'chasi, Tashkent",
        phone: "+998 71 234-56-78",
        opening_hours: "08:00-18:00"
      },
      {
        name: "Yurak-Qon Tomir Kasalxonasi",
        type: "hospital", 
        latitude: 41.3258,
        longitude: 69.2285,
        address: "Chilonzor tumani, Tashkent",
        phone: "+998 71 276-45-67",
        opening_hours: "24/7"
      },
      {
        name: "Bolalar Kasalxonasi №1",
        type: "hospital",
        latitude: 41.2897,
        longitude: 69.2734,
        address: "Mirobod tumani, Tashkent", 
        phone: "+998 71 245-89-12",
        opening_hours: "24/7"
      },
      {
        name: "Samarqand Davlat Tibbiyot Instituti",
        type: "clinic",
        latitude: 39.6542,
        longitude: 66.9597,
        address: "Amir Temur ko'chasi, Samarqand",
        phone: "+998 66 235-12-34",
        opening_hours: "08:00-17:00"
      },
      {
        name: "Buxoro Viloyat Kasalxonasi",
        type: "hospital",
        latitude: 39.7747,
        longitude: 64.4286,
        address: "Mustaqillik ko'chasi, Buxoro", 
        phone: "+998 65 224-67-89",
        opening_hours: "24/7"
      },
      {
        name: "Andijon Shahar Kasalxonasi",
        type: "hospital",
        latitude: 40.7821,
        longitude: 72.3442,
        address: "Bobur ko'chasi, Andijon",
        phone: "+998 74 223-45-67", 
        opening_hours: "24/7"
      },
      {
        name: "Namangan Tibbiyot Klinikasi",
        type: "clinic",
        latitude: 40.9983,
        longitude: 71.6726,
        address: "Navoiy ko'chasi, Namangan",
        phone: "+998 69 234-78-90",
        opening_hours: "08:00-18:00"
      },
      {
        name: "Farg'ona Viloyat Kasalxonasi", 
        type: "hospital",
        latitude: 40.3842,
        longitude: 71.7843,
        address: "Mustaqillik ko'chasi, Farg'ona",
        phone: "+998 73 244-56-78",
        opening_hours: "24/7"
      },
      {
        name: "Nukus Shahar Kasalxonasi",
        type: "hospital", 
        latitude: 42.4611,
        longitude: 59.6103,
        address: "Doslik ko'chasi, Nukus",
        phone: "+998 61 224-89-01",
        opening_hours: "24/7"
      }
    ];

    sampleHospitals.forEach(hospital => {
      const id = randomUUID();
      this.hospitals.set(id, { 
        ...hospital, 
        id,
        address: hospital.address || null,
        phone: hospital.phone || null,
        opening_hours: hospital.opening_hours || null
      });
    });
  }

  async getHospital(id: string): Promise<Hospital | undefined> {
    return this.hospitals.get(id);
  }

  async searchHospitals(params: HospitalSearchParams): Promise<HospitalWithDistance[]> {
    const { lat, lon, type, limit = 20 } = params;
    const allHospitals = Array.from(this.hospitals.values());
    
    // Filter by type if specified
    let filteredHospitals = type ? 
      allHospitals.filter(h => h.type === type) : 
      allHospitals;

    // Calculate distances and add map links
    const hospitalsWithDistance: HospitalWithDistance[] = filteredHospitals.map(hospital => {
      const distance = this.calculateDistance(lat, lon, hospital.latitude, hospital.longitude);
      const gmap = `https://www.google.com/maps/dir/${lat},${lon}/${hospital.latitude},${hospital.longitude}`;
      
      return {
        ...hospital,
        distance_km: parseFloat(distance.toFixed(1)),
        gmap
      };
    });

    // Sort by distance and limit results
    return hospitalsWithDistance
      .sort((a, b) => a.distance_km - b.distance_km)
      .slice(0, limit);
  }

  async createHospital(insertHospital: InsertHospital): Promise<Hospital> {
    const id = randomUUID();
    const hospital: Hospital = { 
      ...insertHospital, 
      id,
      address: insertHospital.address || null,
      phone: insertHospital.phone || null,
      opening_hours: insertHospital.opening_hours || null
    };
    this.hospitals.set(id, hospital);
    return hospital;
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI/180);
  }
}

export const storage = new MemStorage();
