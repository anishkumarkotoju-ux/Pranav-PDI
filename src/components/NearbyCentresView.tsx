import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Clock, LocateFixed, MapPin, Navigation, Phone, Search, Star } from 'lucide-react';
import { DEMO_SERVICE_CENTRES } from '../data/pdiCatalog.ts';
import type { ServiceCentre } from '../types/autopdi.ts';

interface NearbyCentresViewProps {
  distanceUnit: string;
}

interface SearchConfig {
  trigger: number;
  query: string;
  biasCenter: { lat: number; lng: number } | null;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(km: number | undefined, unit: string): string {
  if (km === undefined) return 'Enable GPS for distance';
  if (unit === 'mi') {
    return `${(km * 0.621371).toFixed(1)} mi`;
  }
  if (km < 0.1) {
    return `${Math.max(10, Math.round(km * 1000))} m`;
  }
  return `${km.toFixed(1)} km`;
}

function MapViewportController({
  centres,
  userLocation,
  selectedCentre,
}: {
  centres: ServiceCentre[];
  userLocation: { lat: number; lng: number } | null;
  selectedCentre: ServiceCentre | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || centres.length === 0) return;

    const points = centres.map((centre) => ({ lat: centre.lat, lng: centre.lng }));
    if (
      userLocation &&
      centres.some((c) => haversineKm(userLocation.lat, userLocation.lng, c.lat, c.lng) < 100)
    ) {
      points.push(userLocation);
    }

    if (points.length === 1) {
      map.panTo(points[0]);
      map.setZoom(14);
      return;
    }

    const lats = points.map((p) => p.lat);
    const lngs = points.map((p) => p.lng);
    map.fitBounds(
      {
        north: Math.max(...lats),
        south: Math.min(...lats),
        east: Math.max(...lngs),
        west: Math.min(...lngs),
      },
      48
    );

    const listener = map.addListener('idle', () => {
      listener.remove();
      const zoom = map.getZoom();
      if (zoom && zoom > 14) {
        map.setZoom(14);
      }
    });

    return () => {
      listener.remove();
    };
  }, [map, centres, userLocation]);

  useEffect(() => {
    if (!map || !selectedCentre) return;
    map.panTo({ lat: selectedCentre.lat, lng: selectedCentre.lng });
  }, [map, selectedCentre]);

  return null;
}

function CentreMarker({
  centre,
  isSelected,
  onSelect,
}: {
  centre: ServiceCentre;
  isSelected: boolean;
  onSelect: (c: ServiceCentre | null) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: centre.lat, lng: centre.lng }}
        title={centre.name}
        onClick={() => onSelect(centre)}
      >
        <Pin
          background={isSelected ? '#2563EB' : '#0B1F3A'}
          borderColor="#FFFFFF"
          glyphColor="#FFFFFF"
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={() => onSelect(null)}>
          <div className="p-1 text-slate-900">
            <p className="font-semibold text-sm">{centre.name}</p>
            <p className="text-xs text-slate-600 mt-1">{centre.address}</p>
            {centre.rating > 0 && (
              <p className="text-xs text-amber-700 font-semibold mt-1">
                ★ {centre.rating.toFixed(1)} ({centre.reviewCount})
              </p>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function LivePlacesSearcher({
  searchConfig,
  onResults,
  onError,
  onLoadingChange,
}: {
  searchConfig: SearchConfig;
  onResults: (centres: ServiceCentre[]) => void;
  onError: (msg: string | null) => void;
  onLoadingChange: (loading: boolean) => void;
}) {
  const placesLib = useMapsLibrary('places');

  useEffect(() => {
    if (searchConfig.trigger === 0 || !placesLib) return;
    let cancelled = false;

    const runSearch = async () => {
      onLoadingChange(true);
      onError(null);
      try {
        const query = searchConfig.query.trim() || 'vehicle inspection car service center';
        const request: {
          textQuery: string;
          fields: string[];
          maxResultCount: number;
          locationBias?: { center: { lat: number; lng: number }; radius: number };
        } = {
          textQuery: query,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'userRatingCount',
            'regularOpeningHours',
            'nationalPhoneNumber',
            'googleMapsURI',
          ],
          maxResultCount: 8,
        };

        if (searchConfig.biasCenter) {
          request.locationBias = {
            center: searchConfig.biasCenter,
            radius: 15000,
          };
        }

        const { places } = await placesLib.Place.searchByText(request);

        if (cancelled) return;

        type PlaceResultShape = {
          id?: string;
          displayName?: string;
          formattedAddress?: string;
          location?: { lat: () => number; lng: () => number };
          rating?: number;
          userRatingCount?: number;
          regularOpeningHours?: { weekdayDescriptions?: string[] };
          nationalPhoneNumber?: string;
          googleMapsURI?: string;
        };

        const rawPlaces = (places || []) as PlaceResultShape[];
        if (rawPlaces.length === 0) {
          onError('No verified service centres found for that area. Showing sample directory.');
          onResults([]);
          return;
        }

        const mapped: ServiceCentre[] = rawPlaces
          .filter((p: PlaceResultShape) => Boolean(p.location))
          .map((p: PlaceResultShape) => {
            const lat = p.location!.lat();
            const lng = p.location!.lng();
            return {
              id: p.id || `${lat}-${lng}`,
              name: p.displayName || 'Authorized Service Centre',
              address: p.formattedAddress || 'Address available on Google Maps',
              phone: p.nationalPhoneNumber || '',
              hours: p.regularOpeningHours?.weekdayDescriptions?.[0] || 'Check hours on Maps',
              rating: typeof p.rating === 'number' ? p.rating : 0,
              reviewCount: typeof p.userRatingCount === 'number' ? p.userRatingCount : 0,
              lat,
              lng,
              mapsUri: p.googleMapsURI || undefined,
              isDemo: false,
              services: ['Inspection & Diagnostics', 'Service Bay'],
            };
          });

        onResults(mapped);
      } catch (err: unknown) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onError('Live search could not complete right now. Sample demo centres are displayed below.');
        onResults([]);
      } finally {
        if (!cancelled) onLoadingChange(false);
      }
    };

    runSearch();
    return () => {
      cancelled = true;
    };
  }, [searchConfig, placesLib, onResults, onError, onLoadingChange]);

  return null;
}

export function NearbyCentresView({ distanceUnit }: NearbyCentresViewProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [searchInput, setSearchInput] = useState('car service and inspection center');
  const [searchConfig, setSearchConfig] = useState<SearchConfig>({
    trigger: 0,
    query: 'car service and inspection center',
    biasCenter: null,
  });
  const [liveCentres, setLiveCentres] = useState<ServiceCentre[]>([]);
  const [selectedCentre, setSelectedCentre] = useState<ServiceCentre | null>(null);
  const [loading, setLoading] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // If browser geolocation permission was previously granted, silently detect real GPS location on mount
  useEffect(() => {
    if (!navigator.geolocation || !navigator.permissions?.query) return;
    let active = true;

    navigator.permissions
      .query({ name: 'geolocation' })
      .then((permission) => {
        if (!active || permission.state !== 'granted') return;
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            if (!active) return;
            const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            setUserLocation(loc);
            setSearchConfig((prev) => ({
              trigger: prev.trigger + 1,
              query: 'car service and inspection center',
              biasCenter: loc,
            }));
          },
          () => {
            // Silently ignore if device location is unavailable
          },
          { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
        );
      })
      .catch(() => {
        // Permissions API unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  const displayedCentres = useMemo(() => {
    const source = liveCentres.length > 0 ? liveCentres : DEMO_SERVICE_CENTRES;
    const withDistances = source.map((c) => ({
      ...c,
      distanceKm: userLocation
        ? haversineKm(userLocation.lat, userLocation.lng, c.lat, c.lng)
        : undefined,
    }));

    if (userLocation) {
      return [...withDistances].sort(
        (a, b) => (a.distanceKm ?? Number.POSITIVE_INFINITY) - (b.distanceKm ?? Number.POSITIVE_INFINITY)
      );
    }

    return withDistances;
  }, [liveCentres, userLocation]);

  const isDemoMode = liveCentres.length === 0;

  const handleUseMyLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setStatusMessage('Geolocation is not supported by your browser.');
      return;
    }
    setLocatingGps(true);
    setStatusMessage('Detecting your current location...');

    const onSuccess = (pos: GeolocationPosition) => {
      const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setLocatingGps(false);
      setUserLocation(loc);
      setSelectedCentre(null);
      setStatusMessage(null);
      if (apiKey) {
        setSearchConfig((prev) => ({
          trigger: prev.trigger + 1,
          query: searchInput.trim() || 'car service and inspection center',
          biasCenter: loc,
        }));
      }
    };

    const onFailure = (err: GeolocationPositionError) => {
      setLocatingGps(false);
      setLoading(false);
      if (err.code === 1) {
        setStatusMessage(
          'Location access was blocked by your browser or preview settings. Allow location access or search your city/area above.'
        );
      } else {
        setStatusMessage(
          'Could not detect your GPS signal right now. Try again or type your city/area in the search box above.'
        );
      }
    };

    navigator.geolocation.getCurrentPosition(
      onSuccess,
      (err) => {
        if (err.code === 1) {
          onFailure(err);
          return;
        }
        // Fallback to network/standard accuracy if high-accuracy GPS times out or fails indoors
        navigator.geolocation.getCurrentPosition(onSuccess, onFailure, {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 300000,
        });
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  }, [apiKey, searchInput]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey) {
      setStatusMessage('Google Maps API key not configured; showing sample demo directory.');
      return;
    }
    setSelectedCentre(null);
    setSearchConfig((prev) => ({
      trigger: prev.trigger + 1,
      query: searchInput.trim() || 'car service and inspection center',
      biasCenter: userLocation,
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Nearby PDI & Service Centres
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Find authorized pre-delivery inspection bays, multi-brand service hubs, and get live directions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseMyLocation}
          disabled={locatingGps}
          className="px-4 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#132E54] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LocateFixed className="w-4 h-4" />
          <span>{locatingGps ? 'Detecting GPS...' : 'Find Centres Near Me'}</span>
        </button>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-col sm:flex-row gap-2"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search PDI centre, brand service center, or city (e.g. Pune, Bengaluru)..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Search Area'}
        </button>
      </form>

      {/* Transparent Demo Mode vs Live Data Label */}
      <div className="flex flex-col gap-2 text-xs">
        {isDemoMode ? (
          <div className="px-3.5 py-2 rounded-xl bg-[#EAF2FB] border border-[#BFDBFE] text-[#1E3A8A] font-medium flex flex-wrap items-center justify-between gap-2">
            <span>
              Demo Directory (Sample Data) — Enable GPS or search a city/area to load live verified centres.
            </span>
            {!userLocation && (
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={locatingGps}
                className="text-[#2563EB] font-semibold underline underline-offset-2 hover:text-[#1D4ED8] cursor-pointer disabled:opacity-60"
              >
                {locatingGps ? 'Detecting GPS...' : 'Enable GPS'}
              </button>
            )}
          </div>
        ) : (
          <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium">
            Showing verified nearby automotive centres via Google Maps Platform
          </div>
        )}
        {statusMessage && (
          <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-medium">
            {statusMessage}
          </div>
        )}
      </div>

      {/* Interactive Google Map + Directory Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {apiKey ? (
            <div className="h-[380px] sm:h-[460px] w-full">
              <APIProvider apiKey={apiKey} libraries={['places', 'marker']}>
                <LivePlacesSearcher
                  searchConfig={searchConfig}
                  onResults={setLiveCentres}
                  onError={setStatusMessage}
                  onLoadingChange={setLoading}
                />
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  defaultCenter={{ lat: 17.4326, lng: 78.4071 }}
                  defaultZoom={12}
                  gestureHandling="greedy"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  style={{ width: '100%', height: '100%' }}
                >
                  <MapViewportController
                    centres={displayedCentres}
                    userLocation={userLocation}
                    selectedCentre={selectedCentre}
                  />
                  {userLocation && (
                    <AdvancedMarker
                      position={userLocation}
                      title="Your current location"
                      zIndex={20}
                    >
                      <div className="w-4 h-4 rounded-full bg-[#2563EB] border-2 border-white shadow-md" />
                    </AdvancedMarker>
                  )}
                  {displayedCentres.map((centre) => (
                    <CentreMarker
                      key={centre.id}
                      centre={centre}
                      isSelected={selectedCentre?.id === centre.id}
                      onSelect={setSelectedCentre}
                    />
                  ))}
                </GoogleMap>
              </APIProvider>
            </div>
          ) : (
            <div className="h-[380px] flex flex-col items-center justify-center p-6 text-center bg-[#F4F8FC]">
              <MapPin className="w-8 h-8 text-[#2563EB]" />
              <p className="text-sm font-semibold text-slate-900 mt-2">
                Interactive Map Preview Unavailable
              </p>
              <p className="text-xs text-slate-600 mt-1 max-w-sm">
                Use the directory cards on the right to launch Google Maps turn-by-turn directions directly.
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-3 max-h-[460px] overflow-y-auto pr-1">
          {displayedCentres.map((centre) => {
            const directionsHref =
              centre.mapsUri ||
              `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                `${centre.lat},${centre.lng}`
              )}`;
            const isSelected = selectedCentre?.id === centre.id;

            return (
              <div
                key={centre.id}
                onClick={() => setSelectedCentre(centre)}
                className={`p-4 rounded-2xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#EAF2FB] border-[#2563EB]'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-sm text-slate-900">{centre.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {centre.isDemo ? 'Sample Demo Centre' : 'Verified Google Maps Listing'} ·{' '}
                      {centre.distanceKm !== undefined ? (
                        <span className="tabular-nums font-medium text-slate-700">
                          {formatDistance(centre.distanceKm, distanceUnit)}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUseMyLocation();
                          }}
                          disabled={locatingGps}
                          className="font-semibold text-[#2563EB] underline underline-offset-2 hover:text-[#1D4ED8] cursor-pointer disabled:opacity-60"
                        >
                          {locatingGps ? 'Detecting GPS...' : 'Enable GPS for distance'}
                        </button>
                      )}
                    </p>
                  </div>
                  {centre.rating > 0 && (
                    <div className="flex items-center gap-1 text-xs font-semibold text-amber-700 shrink-0 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      <span>{centre.rating.toFixed(1)}</span>
                      <span className="text-slate-400 font-normal">({centre.reviewCount})</span>
                    </div>
                  )}
                </div>

                <p className="text-xs text-slate-600 mt-2 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>{centre.address}</span>
                </p>

                <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{centre.hours}</span>
                </p>

                <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  {centre.phone && (
                    <a
                      href={`tel:${centre.phone.replace(/\s+/g, '')}`}
                      onClick={(e) => e.stopPropagation()}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>Call {centre.phone}</span>
                    </a>
                  )}
                  <a
                    href={directionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="px-3 py-1.5 rounded-lg bg-[#0B1F3A] hover:bg-[#132E54] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Directions</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
