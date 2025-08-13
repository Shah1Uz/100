import { MapPin, Phone, Clock, ExternalLink } from "lucide-react";
import type { HospitalWithDistance } from "@shared/schema";

interface HospitalCardProps {
  hospital: HospitalWithDistance;
  index: number;
}

export function HospitalCard({ hospital, index }: HospitalCardProps) {
  return (
    <div 
      className="glass-card card-hospital rounded-2xl p-6 animate-slide-up"
      style={{ animationDelay: `${index * 100}ms` }}
      data-testid={`card-hospital-${hospital.id}`}
    >
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-lg font-bold text-text-primary leading-tight pr-2">
          {hospital.name}
        </h3>
        <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium bg-primary/20 text-primary rounded-full border border-primary/30">
          <i className="fas fa-hospital"></i>
          {hospital.type === 'hospital' ? 'Kasalxona' : 'Klinika'}
        </span>
      </div>
      
      <div className="text-text-secondary text-sm mb-4">
        Sizdan <strong>{hospital.distance_km} km</strong> uzoqlikda
      </div>
      
      <div className="space-y-2 mb-6">
        {hospital.address && (
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <MapPin className="w-4 h-4" />
            <span>{hospital.address}</span>
          </div>
        )}
        
        {hospital.phone && (
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <Phone className="w-4 h-4" />
            <span>{hospital.phone}</span>
          </div>
        )}
        
        {hospital.opening_hours && (
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <Clock className="w-4 h-4" />
            <span>{hospital.opening_hours}</span>
          </div>
        )}
      </div>
      
      <div className="flex flex-col sm:flex-row gap-3">
        <a 
          href={hospital.gmap}
          target="_blank" 
          rel="noopener noreferrer"
          className="btn-primary text-white px-4 py-2.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 flex-1 transition-all duration-200"
          data-testid={`link-gmap-${hospital.id}`}
        >
          <ExternalLink className="w-4 h-4" />
          <span>Xaritada ko'rish</span>
        </a>
        
        <a 
          href={`https://www.openstreetmap.org/?mlat=${hospital.latitude}&mlon=${hospital.longitude}#map=18/${hospital.latitude}/${hospital.longitude}`}
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-card-muted hover:bg-primary/20 border border-white/10 hover:border-primary/30 text-text-primary px-4 py-2.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all duration-200"
          data-testid={`link-osm-${hospital.id}`}
        >
          <MapPin className="w-4 h-4" />
          <span>OSM</span>
        </a>
      </div>
    </div>
  );
}
