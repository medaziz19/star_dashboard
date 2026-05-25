import { useEffect, useMemo } from 'react';
import type { MapMouseEvent } from 'maplibre-gl';
import { MapPin, Navigation } from 'lucide-react';

import { Map, MapControls, MapMarker, MapRoute, MarkerContent, MarkerLabel, useMap } from '@/components/ui/map';

export interface MapPoint {
  label: string;
  lat: number;
  lon: number;
}

interface CoordinatePickerMapProps {
  origin?: MapPoint;
  destination?: MapPoint;
  onSelectOrigin: (point: MapPoint) => void;
  onSelectDestination: (point: MapPoint) => void;
  mode: 'origin' | 'destination';
  onModeChange: (mode: 'origin' | 'destination') => void;
}

const formatPoint = (point?: MapPoint) =>
  point ? `${point.label} (${point.lat.toFixed(3)}, ${point.lon.toFixed(3)})` : 'Not selected';

const knownPorts: MapPoint[] = [
  { label: 'Tunis', lat: 36.8065, lon: 10.1815 },
  { label: 'Dubai', lat: 25.2048, lon: 55.2708 },
  { label: 'Shanghai', lat: 31.2304, lon: 121.4737 },
  { label: 'Singapore', lat: 1.3521, lon: 103.8198 },
  { label: 'Hamburg', lat: 53.5511, lon: 9.9937 },
  { label: 'Rotterdam', lat: 51.9244, lon: 4.4777 },
  { label: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
  { label: 'Busan', lat: 35.1796, lon: 129.0756 },
  { label: 'New York', lat: 40.7128, lon: -74.006 },
];

const nearestPortLabel = (lat: number, lon: number, fallback: string) => {
  const nearest = knownPorts
    .map((port) => ({
      port,
      distance: Math.hypot(port.lat - lat, (port.lon - lon) * Math.cos((lat * Math.PI) / 180)),
    }))
    .sort((left, right) => left.distance - right.distance)[0];
  return nearest && nearest.distance < 8 ? nearest.port.label : fallback;
};

function CoordinateClickHandler({
  mode,
  onModeChange,
  onSelectOrigin,
  onSelectDestination,
}: Pick<CoordinatePickerMapProps, 'mode' | 'onModeChange' | 'onSelectOrigin' | 'onSelectDestination'>) {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded) return;

    const handleClick = (event: MapMouseEvent) => {
      const point: MapPoint = {
        lat: Number(event.lngLat.lat.toFixed(5)),
        lon: Number(event.lngLat.lng.toFixed(5)),
        label: '',
      };
      point.label = nearestPortLabel(point.lat, point.lon, mode === 'origin' ? 'Selected origin' : 'Selected destination');

      if (mode === 'origin') {
        onSelectOrigin(point);
        onModeChange('destination');
      } else {
        onSelectDestination(point);
      }
    };

    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [map, isLoaded, mode, onModeChange, onSelectDestination, onSelectOrigin]);

  return null;
}

function RouteMarker({ point, type }: { point: MapPoint; type: 'origin' | 'destination' }) {
  const colorClass = type === 'origin' ? 'text-lime-300' : 'text-sky-300';
  const dotClass = type === 'origin' ? 'bg-lime-400' : 'bg-sky-400';

  return (
    <MapMarker longitude={point.lon} latitude={point.lat} anchor="bottom">
      <MarkerContent>
        <div className={`relative -translate-y-1 ${colorClass}`}>
          <MapPin className="h-8 w-8 drop-shadow-[0_0_14px_rgba(123,209,250,0.85)]" />
          <span className={`absolute left-1/2 top-2 h-2 w-2 -translate-x-1/2 rounded-full ${dotClass}`} />
          <MarkerLabel className="rounded-md border border-slate-700/70 bg-slate-950/85 px-2 py-1 text-slate-100 shadow-xl backdrop-blur">
            {point.label}
          </MarkerLabel>
        </div>
      </MarkerContent>
    </MapMarker>
  );
}

export const CoordinatePickerMap = ({
  origin,
  destination,
  onSelectOrigin,
  onSelectDestination,
  mode,
  onModeChange,
}: CoordinatePickerMapProps) => {
  const center = useMemo<[number, number]>(() => {
    if (origin && destination) {
      return [(origin.lon + destination.lon) / 2, (origin.lat + destination.lat) / 2];
    }
    if (origin) return [origin.lon, origin.lat];
    if (destination) return [destination.lon, destination.lat];
    return [18, 32];
  }, [destination, origin]);

  const zoom = origin || destination ? 3.2 : 1.7;

  return (
    <div className="rounded-[24px] border border-slate-700/50 bg-[#021224]/80 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Route selector</p>
          <p className="text-sm text-slate-200">Click the real-world map to set origin and destination coordinates</p>
        </div>
        <div className="inline-flex rounded-lg border border-slate-700/70 bg-slate-950/60 p-1">
          {(['origin', 'destination'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onModeChange(item)}
              className={`rounded-md px-3 py-1.5 text-xs uppercase tracking-[0.12em] transition ${
                mode === item ? 'bg-[#7bd1fa] text-[#003a53]' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-[360px] cursor-crosshair overflow-hidden rounded-[20px] border border-sky-400/10 bg-[#020b18]">
        <Map center={center} zoom={zoom}>
          <CoordinateClickHandler
            mode={mode}
            onModeChange={onModeChange}
            onSelectOrigin={onSelectOrigin}
            onSelectDestination={onSelectDestination}
          />
          {origin && destination && (
            <MapRoute
              coordinates={[
                [origin.lon, origin.lat],
                [destination.lon, destination.lat],
              ]}
              color="#7bd1fa"
              width={3}
              opacity={0.95}
              dashArray={[2, 2]}
            />
          )}
          {origin && <RouteMarker point={origin} type="origin" />}
          {destination && <RouteMarker point={destination} type="destination" />}
          <MapControls showCompass showFullscreen position="bottom-right" />
        </Map>

        <div className="absolute left-4 top-4 rounded-lg border border-sky-300/20 bg-slate-950/70 px-3 py-2 text-xs text-slate-300 backdrop-blur">
          MapLibre real-world map
        </div>
        <div className="absolute right-4 top-4 rounded-lg border border-sky-300/20 bg-slate-950/70 p-2 text-sky-300 backdrop-blur">
          <Navigation className="h-5 w-5" />
        </div>
        <div className="pointer-events-none absolute bottom-4 left-4 right-16 grid gap-2 md:grid-cols-2">
          <div className="rounded-lg border border-lime-300/20 bg-lime-300/10 px-3 py-2 text-xs text-lime-100 backdrop-blur">
            Origin: {formatPoint(origin)}
          </div>
          <div className="rounded-lg border border-sky-300/20 bg-sky-300/10 px-3 py-2 text-xs text-sky-100 backdrop-blur">
            Destination: {formatPoint(destination)}
          </div>
        </div>
      </div>
    </div>
  );
};
