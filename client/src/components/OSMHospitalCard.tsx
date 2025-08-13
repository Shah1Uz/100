import { MapPin, Phone, Globe, ExternalLink } from "lucide-react";
import type { OSMHospital } from "@/services/openstreetmap";

interface OSMHospitalCardProps {
  hospital: OSMHospital;
  index: number;
}

export function OSMHospitalCard({ hospital, index }: OSMHospitalCardProps) {
  const getTypeLabel = (amenity: string) => {
    switch (amenity) {
      case 'hospital': return 'Kasalxona';
      case 'clinic': return 'Klinika';
      case 'doctors': return 'Shifokor kabineti';
      default: return 'Tibbiy muassasa';
    }
  };

  return (
    <div 
      className="glass-card card-hospital rounded-2xl p-6 animate-slide-up border-l-4 border-l-primary/50"
      style={{ animationDelay: `${index * 100}ms` }}
      data-testid={`card-osm-hospital-${hospital.id}`}
    >
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-lg font-bold text-text-primary leading-tight pr-2">
          {hospital.name}
        </h3>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium bg-primary/20 text-primary rounded-full border border-primary/30">
            <i className="fas fa-hospital"></i>
            {getTypeLabel(hospital.amenity)}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-green-500/20 text-green-400 rounded-full border border-green-500/30">
            OSM
          </span>
        </div>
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
        
        {hospital.website && (
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <Globe className="w-4 h-4" />
            <a 
              href={hospital.website} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Veb-sayt
            </a>
          </div>
        )}
      </div>
      
      <div className="flex flex-col sm:flex-row gap-3">
        <a 
          href={`https://www.google.com/maps?q=${hospital.latitude},${hospital.longitude}`}
          target="_blank" 
          rel="noopener noreferrer"
          className="btn-primary text-white px-4 py-2.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 flex-1 transition-all duration-200"
          data-testid={`link-gmap-${hospital.id}`}
        >
          <ExternalLink className="w-4 h-4" />
          <span>Google Maps</span>
        </a>
        
        <a 
          href={`https://www.openstreetmap.org/?mlat=${hospital.latitude}&mlon=${hospital.longitude}#map=18/${hospital.latitude}/${hospital.longitude}`}
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 hover:border-green-500/50 text-green-400 px-4 py-2.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all duration-200"
          data-testid={`link-osm-${hospital.id}`}
        >
          <MapPin className="w-4 h-4" />
          <span>OpenStreetMap</span>
        </a>
      </div>
    </div>
  );
}