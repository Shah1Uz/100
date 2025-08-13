import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const hospitals = pgTable("hospitals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'hospital' or 'clinic'
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  address: text("address"),
  phone: text("phone"),
  opening_hours: text("opening_hours"),
});

export const insertHospitalSchema = createInsertSchema(hospitals).omit({
  id: true,
});

export type InsertHospital = z.infer<typeof insertHospitalSchema>;
export type Hospital = typeof hospitals.$inferSelect;

export interface HospitalSearchParams {
  lat: number;
  lon: number;
  type?: string;
  limit?: number;
  radius?: number;
}

export interface HospitalWithDistance extends Hospital {
  distance_km: number;
  gmap: string;
}

export interface SearchResponse {
  ok: boolean;
  count: number;
  results: HospitalWithDistance[];
  radius_used_m?: number;
  error?: string;
}
