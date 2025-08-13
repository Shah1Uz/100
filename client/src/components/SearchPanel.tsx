import { useState, useEffect } from "react";
import { MapPin, Search, Navigation, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "./LoadingSpinner";
import { useGeolocation } from "@/hooks/use-geolocation";

interface SearchPanelProps {
  onSearch: (params: { lat: number; lon: number; type?: string }) => void;
  loading: boolean;
}

export function SearchPanel({ onSearch, loading }: SearchPanelProps) {
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const [type, setType] = useState<string>("all");
  const [gpsSuccess, setGpsSuccess] = useState(false);

  const { loading: gpsLoading, error: gpsError, location, getCurrentPosition } = useGeolocation();

  useEffect(() => {
    if (location) {
      setLat(location.latitude.toFixed(6));
      setLon(location.longitude.toFixed(6));
      setGpsSuccess(true);
      setTimeout(() => setGpsSuccess(false), 3000);
    }
  }, [location]);

  useEffect(() => {
    if (gpsError) {
      alert(gpsError);
    }
  }, [gpsError]);

  const handleSearch = () => {
    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);

    if (Number.isNaN(latNum) || Number.isNaN(lonNum)) {
      alert("Iltimos, to'g'ri koordinatalar kiriting yoki GPS tugmasidan foydalaning");
      return;
    }

    if (latNum < -90 || latNum > 90 || lonNum < -180 || lonNum > 180) {
      alert("Koordinatalar noto'g'ri: Latitude (-90 dan 90 gacha), Longitude (-180 dan 180 gacha)");
      return;
    }

    onSearch({ 
      lat: latNum, 
      lon: lonNum, 
      type: type === "all" ? undefined : type 
    });
  };

  const handleInputChange = (value: string, setter: (value: string) => void) => {
    // Remove non-numeric characters except dot and minus
    const cleaned = value.replace(/[^-0-9.]/g, '');
    setter(cleaned);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="glass-panel rounded-2xl sm:rounded-3xl p-6 sm:p-8 mb-6 animate-slide-up">
      
      {/* Location Input Section */}
      <div className="mb-8">
        <h2 className="text-lg sm:text-xl font-semibold text-text-primary mb-4 flex items-center gap-2">
          <MapPin className="text-primary" />
          Joylashuv koordinatalari
        </h2>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Label htmlFor="lat" className="block text-sm font-medium text-text-secondary mb-2">
              Kenglik (Latitude)
            </Label>
            <Input
              id="lat"
              type="text"
              placeholder="41.2995"
              value={lat}
              onChange={(e) => handleInputChange(e.target.value, setLat)}
              onKeyPress={handleKeyPress}
              className="input-glass bg-transparent border-white/10 text-text-primary placeholder-text-secondary"
              data-testid="input-latitude"
            />
          </div>
          
          <div className="flex-1">
            <Label htmlFor="lon" className="block text-sm font-medium text-text-secondary mb-2">
              Uzunlik (Longitude)
            </Label>
            <Input
              id="lon"
              type="text"
              placeholder="69.2401"
              value={lon}
              onChange={(e) => handleInputChange(e.target.value, setLon)}
              onKeyPress={handleKeyPress}
              className="input-glass bg-transparent border-white/10 text-text-primary placeholder-text-secondary"
              data-testid="input-longitude"
            />
          </div>
          
          <div className="flex items-end">
            <Button
              onClick={getCurrentPosition}
              disabled={gpsLoading}
              className={`px-4 sm:px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 whitespace-nowrap min-w-[80px] sm:min-w-[100px] ${
                gpsSuccess 
                  ? 'bg-success hover:bg-success text-white' 
                  : 'bg-card-muted hover:bg-primary/20 border border-white/10 hover:border-primary/30 text-text-primary'
              }`}
              data-testid="button-gps"
            >
              {gpsLoading ? (
                <LoadingSpinner size="sm" />
              ) : gpsSuccess ? (
                <span className="text-green-400">✓</span>
              ) : (
                <Navigation className="w-4 h-4" />
              )}
              <span>GPS</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Search Options */}
      <div className="mb-8">
        <h2 className="text-lg sm:text-xl font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Filter className="text-primary" />
          Qidiruv parametrlari
        </h2>
        
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1">
            <Label htmlFor="type" className="block text-sm font-medium text-text-secondary mb-2">
              Muassasa turi
            </Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger 
                className="input-glass bg-transparent border-white/10 text-text-primary"
                data-testid="select-hospital-type"
              >
                <SelectValue placeholder="Barcha turlar" />
              </SelectTrigger>
              <SelectContent className="bg-card-bg border-white/10">
                <SelectItem value="all">Barcha turlar</SelectItem>
                <SelectItem value="hospital">Kasalxona</SelectItem>
                <SelectItem value="clinic">Klinika</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <Button
            onClick={handleSearch}
            disabled={loading}
            className="btn-primary text-white px-8 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center gap-3 justify-center min-w-[140px]"
            data-testid="button-search"
          >
            <Search className="w-4 h-4" />
            <span>Qidirish</span>
            {loading && <LoadingSpinner size="sm" />}
          </Button>
        </div>
      </div>
      
    </div>
  );
}
