import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ExternalLink } from 'lucide-react';
import { DELIVERY_ZONES, DeliveryZoneId, triggerHaptic } from '../data/fleetData';

export interface CustomLeafletPin {
  label: string;
  address: string;
  lat: number;
  lng: number;
}

const ZONE_COORDS: Record<DeliveryZoneId, { lat: number; lng: number }> = {
  noida: { lat: 28.5706, lng: 77.326 },
  'gaur-city': { lat: 28.6095, lng: 77.4295 },
  'greater-noida': { lat: 28.4651, lng: 77.5111 },
  ghaziabad: { lat: 28.6415, lng: 77.3714 },
  'delhi-ncr': { lat: 28.6315, lng: 77.2167 },
};

function createPinIcon(isSelected: boolean): L.DivIcon {
  const fill = isSelected ? '#DC2626' : '#09090B';
  const ring = isSelected ? 'rgba(220, 38, 38, 0.25)' : 'rgba(9, 9, 11, 0.14)';
  const size = isSelected ? 34 : 28;

  return L.divIcon({
    className: 'elite-carz-leaflet-pin',
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${ring};display:flex;align-items:center;justify-content:center;">
      <div style="width:${size - 12}px;height:${size - 12}px;border-radius:9999px;background:${fill};border:2.5px solid #FFFFFF;box-shadow:0 3px 10px rgba(0,0,0,0.35);"></div>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2)],
  });
}

interface FreeInteractiveMapProps {
  selectedZoneId: DeliveryZoneId;
  onSelectZone: (zoneId: DeliveryZoneId) => void;
  customPin?: CustomLeafletPin | null;
}

function buildPopupNode(title: string, subtitle: string, accentText: string): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.style.fontFamily = 'system-ui, sans-serif';
  wrapper.style.minWidth = '175px';

  const titleEl = document.createElement('div');
  titleEl.style.fontWeight = '700';
  titleEl.style.fontSize = '13px';
  titleEl.style.color = '#09090B';
  titleEl.style.marginBottom = '2px';
  titleEl.textContent = title;

  const subEl = document.createElement('div');
  subEl.style.fontSize = '11px';
  subEl.style.color = '#52525B';
  subEl.style.marginBottom = '4px';
  subEl.textContent = subtitle;

  const accentEl = document.createElement('div');
  accentEl.style.fontSize = '11px';
  accentEl.style.fontWeight = '700';
  accentEl.style.color = '#DC2626';
  accentEl.textContent = accentText;

  wrapper.appendChild(titleEl);
  wrapper.appendChild(subEl);
  wrapper.appendChild(accentEl);
  return wrapper;
}

export default function FreeInteractiveMap({
  selectedZoneId,
  onSelectZone,
  customPin,
}: FreeInteractiveMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const customMarkerRef = useRef<L.Marker | null>(null);
  const onSelectZoneRef = useRef(onSelectZone);

  useEffect(() => {
    onSelectZoneRef.current = onSelectZone;
  }, [onSelectZone]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCoord = ZONE_COORDS[selectedZoneId] ?? ZONE_COORDS.noida;
    const map = L.map(containerRef.current, {
      center: [initialCoord.lat, initialCoord.lng],
      zoom: 11,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    DELIVERY_ZONES.forEach((zone) => {
      const coord = ZONE_COORDS[zone.id];
      const marker = L.marker([coord.lat, coord.lng], {
        icon: createPinIcon(zone.id === selectedZoneId),
        title: zone.name,
      }).addTo(map);

      marker.bindPopup(buildPopupNode(zone.name, zone.coverageNote, zone.etaText));

      marker.on('click', () => {
        triggerHaptic(10);
        onSelectZoneRef.current(zone.id);
      });

      markersRef.current.set(zone.id, marker);
    });

    const bounds = L.latLngBounds(
      DELIVERY_ZONES.map((z) => [ZONE_COORDS[z.id].lat, ZONE_COORDS[z.id].lng])
    );
    map.fitBounds(bounds, { padding: [36, 36] });

    mapRef.current = map;

    return () => {
      markersRef.current.clear();
      customMarkerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    DELIVERY_ZONES.forEach((zone) => {
      const marker = markersRef.current.get(zone.id);
      if (marker) {
        marker.setIcon(createPinIcon(!customPin && zone.id === selectedZoneId));
      }
    });

    if (customPin) {
      if (customMarkerRef.current) {
        customMarkerRef.current.remove();
      }
      const pinMarker = L.marker([customPin.lat, customPin.lng], {
        icon: createPinIcon(true),
        title: customPin.label,
      }).addTo(map);
      pinMarker
        .bindPopup(
          buildPopupNode(customPin.label, customPin.address, 'Doorstep Delivery Available')
        )
        .openPopup();
      customMarkerRef.current = pinMarker;
      map.flyTo([customPin.lat, customPin.lng], 13, { duration: 0.7 });
      return;
    }

    if (customMarkerRef.current) {
      customMarkerRef.current.remove();
      customMarkerRef.current = null;
    }

    const coord = ZONE_COORDS[selectedZoneId];
    const activeMarker = markersRef.current.get(selectedZoneId);
    if (coord && activeMarker) {
      map.flyTo([coord.lat, coord.lng], 12, { duration: 0.65 });
      activeMarker.openPopup();
    }
  }, [selectedZoneId, customPin]);

  const activeZone =
    DELIVERY_ZONES.find((z) => z.id === selectedZoneId) ?? DELIVERY_ZONES[0];
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    customPin ? customPin.address : activeZone.searchQuery
  )}`;

  return (
    <div className="relative w-full h-full min-h-[420px] bg-neutral-100">
      <div ref={containerRef} className="w-full h-full min-h-[420px] z-0" />

      <div className="absolute top-3 right-3 z-[400]">
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => triggerHaptic(10)}
          className="haptic-press inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#09090B]/95 text-white hover:bg-[#DC2626] text-xs font-semibold shadow-md border border-neutral-700"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
