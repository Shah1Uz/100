import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Hospital } from "lucide-react";
import { SearchPanel } from "@/components/SearchPanel";
import { HospitalCard } from "@/components/HospitalCard";
import type { SearchResponse } from "@shared/schema";

interface SearchParams {
  lat: number;
  lon: number;
  type?: string;
}

export default function Home() {
  const [searchParams, setSearchParams] = useState<SearchParams | null>(null);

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

  const handleSearch = (params: SearchParams) => {
    setSearchParams(params);
  };

  const renderResultsInfo = () => {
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
    if (isLoading) {
      return (
        <div className="text-text-secondary text-sm sm:text-base mb-4 px-2 min-h-[24px] animate-fade-in">
          Qidirilmoqda...
        </div>
      );
    }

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

        {/* Search Panel */}
        <SearchPanel onSearch={handleSearch} loading={isLoading} />

        {/* Results Info */}
        {renderResultsInfo()}

        {/* Results */}
        {renderResults()}

      </div>
    </div>
  );
}
