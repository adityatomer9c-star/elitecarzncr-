import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { MapPin, MessageCircle, Navigation, RefreshCw, Search } from 'lucide-react';
import FreeInteractiveMap, { CustomLeafletPin } from './FreeInteractiveMap';
import {
  BRAND_CONFIG,
  DELIVERY_ZONES,
  DeliveryZoneConfig,
  DeliveryZoneId,
  buildWhatsAppUrl,
  triggerHaptic,
} from '../data/fleetData';

interface ResolvedZonePlace {
  zone: DeliveryZoneConfig;
  placeId: string;
  displayName: string;
  formattedAddress: string;
  position: google.maps.LatLngLiteral;
  viewport?: google.maps.LatLngBounds | null;
}

interface CustomPickupPin {
  displayName: string;
  formattedAddress: string;
  position: google.maps.LatLngLiteral;
}

// Session cache avoids redundant Place.searchByText calls when switching pages
let cachedResolvedZones: ResolvedZonePlace[] | null = null;

interface ZoneMarkerProps {
  item: ResolvedZonePlace;
  isSelected: boolean;
  onSelect: (item: ResolvedZonePlace) => void;
}

function ZoneMarker({ item, isSelected, onSelect }: ZoneMarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={item.position}
        title={item.zone.name}
        onClick={() => {
          triggerHaptic(10);
          onSelect(item);
        }}
      >
        <Pin
          background={isSelected ? '#DC2626' : '#09090B'}
          borderColor={isSelected ? '#991B1B' : '#27272A'}
          glyphColor="#FFFFFF"
          scale={isSelected ? 1.2 : 1.0}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={() => onSelect(item)}>
          <div className="p-1 space-y-1.5 text-[#09090B]">
            <div className="font-display font-bold text-sm">{item.zone.name}</div>
            <p className="text-xs text-neutral-600 leading-snug">{item.formattedAddress}</p>
            <div className="text-xs font-semibold text-[#DC2626]">{item.zone.etaText}</div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function CustomAddressAutocomplete({
  onSelectPlace,
}: {
  onSelectPlace: (pin: CustomPickupPin) => void;
}) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const containerRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelectPlace);

  useEffect(() => {
    onSelectRef.current = onSelectPlace;
  }, [onSelectPlace]);

  useEffect(() => {
    if (!placesLib || !containerRef.current) return;

    const autocomplete = new placesLib.PlaceAutocompleteElement();
    autocomplete.setAttribute('placeholder', 'Search your Noida / Ghaziabad / Delhi sector...');
    containerRef.current.appendChild(autocomplete);

    const handleSelect = (e: Event) => {
      const event = e as google.maps.places.PlacePredictionSelectEvent;
      const place = event.placePrediction.toPlace();
      void place
        .fetchFields({
          fields: ['location', 'viewport', 'displayName', 'formattedAddress'],
        })
        .then(() => {
          if (!place.location) return;
          const pos = {
            lat: place.location.lat(),
            lng: place.location.lng(),
          };
          if (place.viewport && map) {
            map.fitBounds(place.viewport);
          } else if (map) {
            map.setCenter(pos);
            map.setZoom(14);
          }
          onSelectRef.current({
            displayName: place.displayName ?? 'Custom Pickup Point',
            formattedAddress: place.formattedAddress ?? 'Delhi NCR',
            position: pos,
          });
        })
        .catch((err: unknown) => {
          const msg = err instanceof Error ? err.message : String(err);
          if (
            msg.includes('RESOURCE_EXHAUSTED') ||
            msg.includes('OVER_QUERY_LIMIT') ||
            msg.includes('429')
          ) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          console.error('Failed to resolve selected pickup address:', err);
        });
    };

    autocomplete.addEventListener('gmp-select', handleSelect);

    return () => {
      autocomplete.removeEventListener('gmp-select', handleSelect);
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [map, placesLib]);

  return (
    <div className="bg-white border border-neutral-300 rounded-lg p-1 shadow-xs">
      <div ref={containerRef} className="w-full min-h-[40px]" />
    </div>
  );
}

interface DelhiNcrMapSectionProps {
  selectedZoneId: DeliveryZoneId;
  onSelectZone: (zoneId: DeliveryZoneId) => void;
  mapsConfigured?: boolean;
}

function HubCoverageFallback({
  selectedZoneId,
  onSelectZone,
  customPin,
}: {
  selectedZoneId: DeliveryZoneId;
  onSelectZone: (zoneId: DeliveryZoneId) => void;
  customPin?: CustomLeafletPin | null;
}) {
  return (
    <FreeInteractiveMap
      selectedZoneId={selectedZoneId}
      onSelectZone={onSelectZone}
      customPin={customPin}
    />
  );
}

function LiveGoogleMapSection({
  selectedZoneId,
  onSelectZone,
}: {
  selectedZoneId: DeliveryZoneId;
  onSelectZone: (zoneId: DeliveryZoneId) => void;
}) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const coreLib = useMapsLibrary('core');
  const apiStatus = useApiLoadingStatus();

  const [resolvedZones, setResolvedZones] = useState<ResolvedZonePlace[]>(
    () => cachedResolvedZones ?? []
  );
  const [isLoadingZones, setIsLoadingZones] = useState(false);
  const [zonesError, setZonesError] = useState<string | null>(null);
  const [customPin, setCustomPin] = useState<CustomPickupPin | null>(null);
  const [customMarkerRef, customMarker] = useAdvancedMarkerRef();

  const inFlightRef = useRef<Promise<void> | null>(null);

  const loadDeliveryZones = useCallback(
    async (forceRetry = false) => {
      if (!placesLib || !coreLib) return;
      if (!forceRetry && cachedResolvedZones && cachedResolvedZones.length > 0) {
        setResolvedZones(cachedResolvedZones);
        if (map) {
          const bounds = new coreLib.LatLngBounds();
          cachedResolvedZones.forEach((item) => bounds.extend(item.position));
          map.fitBounds(bounds, { top: 40, right: 40, bottom: 40, left: 40 });
        }
        return;
      }
      if (!forceRetry && inFlightRef.current) {
        return inFlightRef.current;
      }

      setIsLoadingZones(true);
      setZonesError(null);

      const run = (async () => {
        try {
          const results = await Promise.all(
            DELIVERY_ZONES.map(async (zone) => {
              const { places } = await placesLib.Place.searchByText({
                textQuery: zone.searchQuery,
                fields: ['id', 'displayName', 'formattedAddress', 'location', 'viewport'],
                region: 'IN',
                language: 'en',
                maxResultCount: 1,
              });
              const place = places?.[0];
              if (!place?.location) return null;
              return {
                zone,
                placeId: place.id,
                displayName: place.displayName ?? zone.name,
                formattedAddress: place.formattedAddress ?? zone.name,
                position: {
                  lat: place.location.lat(),
                  lng: place.location.lng(),
                },
                viewport: place.viewport ?? null,
              } as ResolvedZonePlace;
            })
          );

          const valid = results.filter((r): r is ResolvedZonePlace => r !== null);
          cachedResolvedZones = valid;
          setResolvedZones(valid);

          if (valid.length > 0 && map) {
            const bounds = new coreLib.LatLngBounds();
            valid.forEach((item) => bounds.extend(item.position));
            map.fitBounds(bounds, { top: 40, right: 40, bottom: 40, left: 40 });
          }
        } catch (err: unknown) {
          const rawMsg = err instanceof Error ? err.message : String(err);
          if (
            rawMsg.includes('RESOURCE_EXHAUSTED') ||
            rawMsg.includes('OVER_QUERY_LIMIT') ||
            rawMsg.includes('429')
          ) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          setZonesError(
            rawMsg.includes('ISO-8859-1') || rawMsg.includes('setRequestHeader')
              ? 'Live map key format looks invalid. Tap any zone below or open Google Maps directly.'
              : 'Unable to load live map pins right now. Tap any hub or message us on WhatsApp.'
          );
        } finally {
          inFlightRef.current = null;
          setIsLoadingZones(false);
        }
      })();

      inFlightRef.current = run;
      return run;
    },
    [placesLib, coreLib, map]
  );

  useEffect(() => {
    void loadDeliveryZones(false);
  }, [loadDeliveryZones]);

  const handleZoneButtonClick = (zoneId: DeliveryZoneId) => {
    triggerHaptic([12, 16, 8]);
    onSelectZone(zoneId);
    setCustomPin(null);

    const matched = resolvedZones.find((r) => r.zone.id === zoneId);
    if (matched && map) {
      if (matched.viewport) {
        map.fitBounds(matched.viewport);
      } else {
        map.panTo(matched.position);
        map.setZoom(13);
      }
    }
  };

  const activeZoneConfig =
    DELIVERY_ZONES.find((z) => z.id === selectedZoneId) ?? DELIVERY_ZONES[0];
  const activeResolved = resolvedZones.find((r) => r.zone.id === selectedZoneId);

  const deliveryWhatsAppMessage = customPin
    ? `Hi Elite Carz, please confirm doorstep car delivery to: ${customPin.displayName} (${customPin.formattedAddress}).`
    : `Hi Elite Carz, I want to pick up / get car delivery in ${activeZoneConfig.name} (${activeZoneConfig.coverageNote}).`;

  const mapLoadFailed =
    apiStatus === APILoadingStatus.FAILED || apiStatus === APILoadingStatus.AUTH_FAILURE;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Left Panel: Interactive Zone Selector & Doorstep Search */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-neutral-700">
              Check Your Exact Pickup Address
            </label>
            <CustomAddressAutocomplete
              onSelectPlace={(pin) => {
                triggerHaptic(14);
                setCustomPin(pin);
              }}
            />
          </div>

          <div className="space-y-2.5 pt-2">
            <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
              Select Primary Delivery Zone
            </div>

            <div className="space-y-2">
              {DELIVERY_ZONES.map((zone) => {
                const isSelected = zone.id === selectedZoneId && !customPin;
                const resolved = resolvedZones.find((r) => r.zone.id === zone.id);
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => handleZoneButtonClick(zone.id)}
                    className={`haptic-press w-full text-left p-4 rounded-xl border flex items-start justify-between gap-4 cursor-pointer ${
                      isSelected
                        ? 'border-[#DC2626] bg-red-50/50 shadow-xs'
                        : 'border-neutral-200 bg-neutral-50 hover:border-neutral-400'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <MapPin
                          className={`w-4 h-4 shrink-0 ${
                            isSelected ? 'text-[#DC2626]' : 'text-neutral-600'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="font-display font-bold text-sm text-[#09090B]">
                          {zone.name}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-600 pl-6">{zone.coverageNote}</p>
                      {resolved && (
                        <p className="text-[11px] text-neutral-500 pl-6 truncate max-w-[280px]">
                          {resolved.formattedAddress}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-mono tabular-nums font-semibold text-[#DC2626] whitespace-nowrap shrink-0">
                      {zone.etaText}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Pickup CTA Box */}
        <div className="bg-[#09090B] text-white rounded-xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs text-[#DC2626] font-semibold uppercase tracking-wider">
                {customPin ? 'Custom Doorstep Pin Selected' : 'Selected Service Zone'}
              </div>
              <div className="font-display text-lg font-bold">
                {customPin ? customPin.displayName : activeZoneConfig.name}
              </div>
              <div className="text-xs text-neutral-300">
                {customPin
                  ? customPin.formattedAddress
                  : activeResolved?.formattedAddress ?? activeZoneConfig.coverageNote}
              </div>
            </div>
            <Navigation className="w-5 h-5 text-[#DC2626] shrink-0" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={buildWhatsAppUrl(deliveryWhatsAppMessage)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => triggerHaptic(12)}
              className="haptic-press inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs sm:text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>WhatsApp {BRAND_CONFIG.rawPhone}</span>
            </a>
            <a
              href={`tel:${BRAND_CONFIG.secondaryRawPhone}`}
              onClick={() => triggerHaptic(12)}
              className="haptic-press inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs sm:text-sm font-semibold text-white bg-neutral-800 hover:bg-neutral-700 rounded-lg font-mono tabular-nums"
            >
              <span>Call {BRAND_CONFIG.secondaryRawPhone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Right Panel: Live Google Map */}
      <div className="lg:col-span-7 flex flex-col">
        <div className="relative w-full h-[400px] lg:h-full lg:min-h-[540px] rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100">
          {mapLoadFailed ? (
            <HubCoverageFallback selectedZoneId={selectedZoneId} onSelectZone={onSelectZone} />
          ) : (
            <GoogleMap
              mapId="DEMO_MAP_ID"
              defaultCenter={{ lat: 28.6139, lng: 77.28 }}
              defaultZoom={10}
              gestureHandling="greedy"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              className="w-full h-full"
            >
              {resolvedZones.map((item) => (
                <ZoneMarker
                  key={item.placeId}
                  item={item}
                  isSelected={item.zone.id === selectedZoneId && !customPin}
                  onSelect={(selected) => {
                    setCustomPin(null);
                    onSelectZone(selected.zone.id);
                  }}
                />
              ))}

              {customPin && (
                <>
                  <AdvancedMarker
                    ref={customMarkerRef}
                    position={customPin.position}
                    title={customPin.displayName}
                  >
                    <Pin
                      background="#DC2626"
                      borderColor="#7F1D1D"
                      glyphColor="#FFFFFF"
                      scale={1.25}
                    />
                  </AdvancedMarker>
                  {customMarker && (
                    <InfoWindow anchor={customMarker} maxWidth={250}>
                      <div className="p-1 space-y-1 text-[#09090B]">
                        <div className="font-display font-bold text-sm">
                          {customPin.displayName}
                        </div>
                        <div className="text-xs text-neutral-600">{customPin.formattedAddress}</div>
                        <div className="text-xs font-semibold text-[#DC2626]">
                          Doorstep Car Delivery Available
                        </div>
                      </div>
                    </InfoWindow>
                  )}
                </>
              )}
            </GoogleMap>
          )}

          {isLoadingZones && (
            <div className="absolute top-3 left-3 bg-white/95 border border-neutral-200 rounded-lg px-3 py-1.5 text-xs font-medium text-neutral-700 shadow-sm">
              Pinning Delhi NCR pickup hubs...
            </div>
          )}

          {zonesError && (
            <div className="absolute bottom-3 left-3 right-3 bg-white border border-red-200 rounded-lg p-3 flex items-center justify-between gap-3 shadow-sm">
              <span className="text-xs text-red-700">{zonesError}</span>
              <button
                type="button"
                onClick={() => void loadDeliveryZones(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#09090B] bg-neutral-100 hover:bg-neutral-200 rounded-md shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FreeEmbedMapSection({
  selectedZoneId,
  onSelectZone,
}: {
  selectedZoneId: DeliveryZoneId;
  onSelectZone: (zoneId: DeliveryZoneId) => void;
}) {
  const [addressDraft, setAddressDraft] = useState('');
  const [customSearchQuery, setCustomSearchQuery] = useState<string | null>(null);
  const [customPin, setCustomPin] = useState<CustomLeafletPin | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const activeZoneConfig =
    DELIVERY_ZONES.find((z) => z.id === selectedZoneId) ?? DELIVERY_ZONES[0];

  const handleSearchSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = addressDraft.trim();
    if (!cleaned) {
      setCustomSearchQuery(null);
      setCustomPin(null);
      return;
    }

    triggerHaptic(14);
    const hasRegion = /noida|ghaziabad|delhi|ncr|gaur|india/i.test(cleaned);
    const query = hasRegion ? cleaned : `${cleaned}, Delhi NCR, India`;
    setCustomSearchQuery(cleaned);
    setIsSearching(true);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=1&q=${encodeURIComponent(query)}`
      );
      if (response.ok) {
        const results = (await response.json()) as Array<{
          lat: string;
          lon: string;
          display_name: string;
        }>;
        const first = results[0];
        if (first) {
          const lat = Number.parseFloat(first.lat);
          const lng = Number.parseFloat(first.lon);
          if (Number.isFinite(lat) && Number.isFinite(lng)) {
            setCustomPin({
              label: cleaned,
              address: first.display_name,
              lat,
              lng,
            });
          }
        }
      }
    } catch {
      // Keep customSearchQuery active for direct WhatsApp & Google Maps links even offline
    } finally {
      setIsSearching(false);
    }
  };

  const deliveryWhatsAppMessage = customSearchQuery
    ? `Hi Elite Carz, please confirm doorstep car delivery to: ${customSearchQuery}.`
    : `Hi Elite Carz, I want to pick up / get car delivery in ${activeZoneConfig.name} (${activeZoneConfig.coverageNote}).`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      <div className="lg:col-span-5 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <form onSubmit={(e) => void handleSearchSubmit(e)} className="space-y-2">
            <label
              htmlFor="free-pickup-search"
              className="block text-xs font-semibold text-neutral-700"
            >
              Check Your Exact Pickup Address
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="free-pickup-search"
                  type="text"
                  value={addressDraft}
                  onChange={(e) => setAddressDraft(e.target.value)}
                  placeholder="e.g. Sector 62 Noida, Indirapuram..."
                  className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#DC2626]/25 focus:border-[#DC2626]"
                />
              </div>
              <button
                type="submit"
                disabled={isSearching}
                className="haptic-press h-10 px-4 rounded-lg bg-[#09090B] hover:bg-[#DC2626] text-white text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-60"
              >
                {isSearching ? 'Finding...' : 'Locate'}
              </button>
            </div>
          </form>

          <div className="space-y-2.5 pt-1">
            <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
              Select Primary Delivery Zone
            </div>

            <div className="space-y-2">
              {DELIVERY_ZONES.map((zone) => {
                const isSelected = zone.id === selectedZoneId && !customSearchQuery;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic([12, 16, 8]);
                      setCustomSearchQuery(null);
                      setCustomPin(null);
                      onSelectZone(zone.id);
                    }}
                    className={`haptic-press w-full text-left p-4 rounded-xl border flex items-start justify-between gap-4 cursor-pointer ${
                      isSelected
                        ? 'border-[#DC2626] bg-red-50/50 shadow-xs'
                        : 'border-neutral-200 bg-neutral-50 hover:border-neutral-400'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <MapPin
                          className={`w-4 h-4 shrink-0 ${
                            isSelected ? 'text-[#DC2626]' : 'text-neutral-600'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="font-display font-bold text-sm text-[#09090B]">
                          {zone.name}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-600 pl-6">{zone.coverageNote}</p>
                    </div>
                    <span className="text-xs font-mono tabular-nums font-semibold text-[#DC2626] whitespace-nowrap shrink-0">
                      {zone.etaText}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-[#09090B] text-white rounded-xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs text-[#DC2626] font-semibold uppercase tracking-wider">
                {customSearchQuery ? 'Custom Doorstep Pin Selected' : 'Selected Service Zone'}
              </div>
              <div className="font-display text-lg font-bold">
                {customSearchQuery || activeZoneConfig.name}
              </div>
              <div className="text-xs text-neutral-300">
                {customPin?.address ??
                  (customSearchQuery
                    ? 'Tap WhatsApp below to confirm car delivery timing at this address.'
                    : activeZoneConfig.coverageNote)}
              </div>
            </div>
            <Navigation className="w-5 h-5 text-[#DC2626] shrink-0" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={buildWhatsAppUrl(deliveryWhatsAppMessage)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => triggerHaptic(12)}
              className="haptic-press inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs sm:text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>WhatsApp {BRAND_CONFIG.rawPhone}</span>
            </a>
            <a
              href={`tel:${BRAND_CONFIG.secondaryRawPhone}`}
              onClick={() => triggerHaptic(12)}
              className="haptic-press inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs sm:text-sm font-semibold text-white bg-neutral-800 hover:bg-neutral-700 rounded-lg font-mono tabular-nums"
            >
              <span>Call {BRAND_CONFIG.secondaryRawPhone}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 flex flex-col">
        <div className="relative w-full h-[400px] lg:h-full lg:min-h-[540px] rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100">
          <HubCoverageFallback
            selectedZoneId={selectedZoneId}
            onSelectZone={(zoneId) => {
              setCustomSearchQuery(null);
              setCustomPin(null);
              onSelectZone(zoneId);
            }}
            customPin={customPin}
          />
        </div>
      </div>
    </div>
  );
}

export default function DelhiNcrMapSection({
  selectedZoneId,
  onSelectZone,
  mapsConfigured = false,
}: DelhiNcrMapSectionProps) {
  return (
    <section id="map" className="py-16 lg:py-22 border-b border-neutral-200 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
              Delhi NCR Live Pickup &amp; Delivery Map
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#09090B]">
              Cars available across Noida, Greater Noida, Ghaziabad &amp; Gaur City.
            </h2>
          </div>
          <p className="text-sm text-neutral-600 max-w-md leading-relaxed">
            Tap any Delhi NCR zone below or search your exact society / metro station to verify doorstep car delivery.
          </p>
        </div>

        {mapsConfigured ? (
          <LiveGoogleMapSection selectedZoneId={selectedZoneId} onSelectZone={onSelectZone} />
        ) : (
          <FreeEmbedMapSection selectedZoneId={selectedZoneId} onSelectZone={onSelectZone} />
        )}
      </div>
    </section>
  );
}
