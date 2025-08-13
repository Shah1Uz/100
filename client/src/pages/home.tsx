import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Hospital, MapPin, Database } from "lucide-react";
import { SearchPanel } from "@/components/SearchPanel";
import { HospitalCard } from "@/components/HospitalCard";
import { OSMHospitalCard } from "@/components/OSMHospitalCard";
import { Button } from "@/components/ui/button";
import { searchHospitalsOSM, type OSMHospital } from "@/services/openstreetmap";
import type { SearchResponse } from "@shared/schema";

interface SearchParams {
  lat: number;
  lon: number;
  type?: string;
}

export default function Home() {
  const [searchParams, setSearchParams] = useState<SearchParams | null>(null);
  const [searchMode, setSearchMode] = useState<'database' | 'osm'>('database');
  const [osmResults, setOsmResults] = useState<OSMHospital[]>([]);
  const [osmLoading, setOsmLoading] = useState(false);
  const [osmError, setOsmError] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['/api/hospitals/search', searchParams],
    queryFn: async () => {
      if (!searchParams) return null;
      
      const params = new URLSearchParams({
        lat: searchParams.lat.toString(),
        lon: searchParams.lon.toString(),
        auto: '1',
        limit: '20'
      });
      
      if (searchParams.type) {
        params.append('type', searchParams.type);
      }
      
      const response = await fetch(`/api/hospitals/search?${params}`);
      return response.json() as Promise<SearchResponse>;
    },
    enabled: !!searchParams,
  });

  const handleSearch = async (params: SearchParams) => {
    setSearchParams(params);
    
    if (searchMode === 'osm') {
      setOsmLoading(true);
      setOsmError(null);
      try {
        const results = await searchHospitalsOSM(params.lat, params.lon, 15);
        setOsmResults(results);
      } catch (error) {
        setOsmError(error instanceof Error ? error.message : 'OpenStreetMap qidiruvda xato');
        setOsmResults([]);
      } finally {
        setOsmLoading(false);
      }
    }
  };

  const renderResultsInfo = () => {
    // OSM rejimida natijalar ma'lumotini renderResults funksiyasida ko'rsatamiz
    if (searchMode === 'osm') return null;
    
    if (!data) return null;
    
    if (!data.ok) {
      return (
        <div className="text-red-400 text-sm sm:text-base mb-4 px-2 min-h-[24px] animate-fade-in">
          ❌ Xato: {data.error}
        </div>
      );
    }

    if (data.count === 0) {
      return (
        <div className="text-text-secondary text-sm sm:text-base mb-4 px-2 min-h-[24px] animate-fade-in">
          Hech qanday natija topilmadi
        </div>
      );
    }

    if (data.radius_used_m) {
      return (
        <div className="text-green-400 text-sm sm:text-base mb-4 px-2 min-h-[24px] animate-fade-in">
          ✅ <strong>{data.count}</strong> ta muassasa topildi. Qidiruv radiusi: <strong>{(data.radius_used_m/1000).toFixed(1)} km</strong>
        </div>
      );
    }

    return (
      <div className="text-text-secondary text-sm sm:text-base mb-4 px-2 min-h-[24px] animate-fade-in">
        <strong>{data.count}</strong> ta muassasa topildi
      </div>
    );
  };

  const renderResults = () => {
    const loading = searchMode === 'database' ? isLoading : osmLoading;
    
    if (loading) {
      return (
        <div className="text-text-secondary text-sm sm:text-base mb-4 px-2 min-h-[24px] animate-fade-in">
          {searchMode === 'osm' ? 'OpenStreetMap orqali qidirilmoqda...' : 'Qidirilmoqda...'}
        </div>
      );
    }

    // OSM natijalarini ko'rsatish
    if (searchMode === 'osm') {
      if (osmError) {
        return (
          <div className="glass-card rounded-2xl p-8 sm:p-12 text-center" data-testid="osm-error-state">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-500/10 flex items-center justify-center">
              <MapPin className="w-8 h-8 text-red-400" />
            </div>
            <h3 className="text-xl font-semibold text-text-primary mb-2">OpenStreetMap xatosi</h3>
            <p className="text-text-secondary">{osmError}</p>
          </div>
        );
      }

      if (osmResults.length === 0 && searchParams) {
        return (
          <div className="glass-card rounded-2xl p-8 sm:p-12 text-center" data-testid="osm-empty-state">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-text-secondary/10 flex items-center justify-center">
              <MapPin className="w-8 h-8 text-text-secondary" />
            </div>
            <h3 className="text-xl font-semibold text-text-primary mb-2">OpenStreetMap'da natija topilmadi</h3>
            <p className="text-text-secondary">
              Ushbu hududda kasalxonalar topilmadi. "Ma'lumotlar bazasi" rejimini sinab ko'ring.
            </p>
          </div>
        );
      }

      if (osmResults.length > 0) {
        return (
          <>
            <div className="text-green-400 text-sm sm:text-base mb-4 px-2 min-h-[24px] animate-fade-in">
              ✅ OpenStreetMap orqali <strong>{osmResults.length}</strong> ta muassasa topildi
            </div>
            <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3" data-testid="osm-results-grid">
              {osmResults.map((hospital, index) => (
                <OSMHospitalCard 
                  key={hospital.id} 
                  hospital={hospital} 
                  index={index}
                />
              ))}
            </div>
          </>
        );
      }
    }

    // Ma'lumotlar bazasi natijalarini ko'rsatish
    if (!data || !data.ok || data.count === 0) {
      return (
        <div className="glass-card rounded-2xl p-8 sm:p-12 text-center" data-testid="empty-state">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-text-secondary/10 flex items-center justify-center">
            <Hospital className="w-8 h-8 text-text-secondary" />
          </div>
          <h3 className="text-xl font-semibold text-text-primary mb-2">Natija topilmadi</h3>
          <p className="text-text-secondary">
            Iltimos, boshqa joylashuv koordinatalarini kiriting yoki qidiruv parametrlarini o'zgartiring.
          </p>
        </div>
      );
    }

    return (
      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3" data-testid="results-grid">
        {data.results.map((hospital, index) => (
          <HospitalCard 
            key={hospital.id} 
            hospital={hospital} 
            index={index}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-6xl">
        
        {/* Header Section */}
        <div className="glass-panel rounded-2xl sm:rounded-3xl p-6 sm:p-8 mb-6 sm:mb-8 animate-fade-in">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-primary/20 flex items-center justify-center">
              <Hospital className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-text-primary mb-1">
                Kasalxona qidirish
              </h1>
              <p className="text-sm sm:text-base text-text-secondary">
                Tibbiy muassasalar xaritasi
              </p>
            </div>
          </div>
          
          <p className="text-text-secondary text-sm sm:text-base leading-relaxed max-w-4xl">
            Joylashuvingizni aniqlang va yaqin atrofdagi kasalxonalar hamda klinikalar ro'yxatini ko'ring. 
            Agar yaqin joyda muassasa topilmasa, qidiruv radiusini avtomatik ravishda oshiramiz.
          </p>
        </div>

        {/* Search Mode Selection */}
        <div className="glass-panel rounded-2xl sm:rounded-3xl p-6 sm:p-8 mb-6 sm:mb-8 animate-slide-up">
          <h2 className="text-lg sm:text-xl font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Database className="text-primary" />
            Qidiruv manbai
          </h2>
          
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <Button
              onClick={() => setSearchMode('database')}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 flex-1 ${
                searchMode === 'database' 
                  ? 'bg-primary hover:bg-primary-dark text-white' 
                  : 'bg-card-muted hover:bg-primary/20 border border-white/10 hover:border-primary/30 text-text-primary'
              }`}
              data-testid="button-database-mode"
            >
              <Database className="w-4 h-4" />
              <span>Ma'lumotlar bazasi</span>
            </Button>
            
            <Button
              onClick={() => setSearchMode('osm')}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 flex-1 ${
                searchMode === 'osm' 
                  ? 'bg-green-500 hover:bg-green-600 text-white' 
                  : 'bg-card-muted hover:bg-green-500/20 border border-white/10 hover:border-green-500/30 text-text-primary'
              }`}
              data-testid="button-osm-mode"
            >
              <MapPin className="w-4 h-4" />
              <span>OpenStreetMap</span>
            </Button>
          </div>
          
          <div className="text-sm text-text-secondary">
            {searchMode === 'database' ? (
              "🗄️ Ichki ma'lumotlar bazasidan qidirish - tez va ishonchli"
            ) : (
              "🌍 OpenStreetMap orqali dunyodagi kasalxonalarni qidirish - yangi va to'liq ma'lumotlar"
            )}
          </div>
        </div>

        {/* Search Panel */}
        <SearchPanel onSearch={handleSearch} loading={searchMode === 'database' ? isLoading : osmLoading} />

        {/* Results Info */}
        {renderResultsInfo()}

        {/* Results */}
        {renderResults()}

      </div>
    </div>
  );
}
