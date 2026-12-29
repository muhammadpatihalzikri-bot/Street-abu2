import { useCallback, useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ThreeWorldHost } from './components/ThreeWorldHost.tsx';

type ViewMode = 'streetview' | 'earth' | 'classic';

const PRESET_LOCATIONS = [
  { name: 'Monas, Jakarta', coords: [106.8272, -6.1754] as [number, number] },
  { name: 'Kuta, Bali', coords: [115.1686, -8.7185] as [number, number] },
  { name: 'Braga, Bandung', coords: [107.6098, -6.9175] as [number, number] },
  { name: 'Malioboro, Jogja', coords: [110.3658, -7.7926] as [number, number] },
  { name: 'Tunjungan, Surabaya', coords: [112.7378, -7.2575] as [number, number] },
];

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('streetview');
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    document.body.dataset.mode = viewMode;
    document.body.dataset.state = 'playing';
  }, [viewMode]);

  useEffect(() => {
    if (viewMode !== 'streetview') {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
      return;
    }

    if (mapInstance.current || !mapContainer.current) return;

    const tileUrl = ['https://', 'tile.openstreetmap.org/', '{z}/{x}/{y}.png'].join('');

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: [tileUrl],
            tileSize: 256,
            attribution: '© OpenStreetMap Contributors',
          },
        },
        layers: [
          {
            id: 'osm-tiles',
            type: 'raster',
            source: 'osm',
            minzoom: 0,
            maxzoom: 19,
          },
        ],
      },
      center: PRESET_LOCATIONS[0].coords,
      zoom: 16,
      pitch: 55,
      bearing: -20,
      antialias: true,
    });

    map.addControl(new maplibregl.NavigationControl(), 'bottom-right');
    map.on('load', () => map.resize());
    mapInstance.current = map;

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, [viewMode]);

  const handleFlyTo = (coords: [number, number]) => {
    mapInstance.current?.flyTo({
      center: coords,
      zoom: 16,
      pitch: 55,
      essential: true,
    });
  };

  const handleOpenStreetView = useCallback(() => setViewMode('streetview'), []);
  const handleOpenEarth3D = useCallback(() => setViewMode('earth'), []);
  const handleOpenClassic = useCallback(() => setViewMode('classic'), []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0d1117]">
      {viewMode === 'streetview' ? (
        <div className="relative h-full w-full">
          {/* Kanvas Peta dikunci penuh ke layar */}
          <div ref={mapContainer} className="absolute inset-0 h-full w-full" />

          {/* Panel Kontrol Atas */}
          <div className="absolute left-4 top-4 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#0d1117]/85 p-3 text-[#f3efe6] shadow-lg backdrop-blur-md">
            <div className="mr-2">
              <h1 className="text-sm font-bold text-[#faf6ee]">Street-abu2 (MapLibre)</h1>
              <p className="text-[11px] text-[#d4cdc0]">Geser 2 jari untuk memutar sudut kamera</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={handleOpenEarth3D}
                className="rounded-md bg-[#e89b4c] px-3 py-1.5 text-xs font-bold text-[#17110b] hover:bg-[#f0a85e]"
              >
                Buka Kota 3D
              </button>
              <button
                type="button"
                onClick={handleOpenClassic}
                className="rounded-md bg-[#1d232c] px-3 py-1.5 text-xs font-semibold text-[#f3efe6] hover:bg-[#28303d]"
              >
                Game Lama
              </button>
            </div>
          </div>

          {/* Pilihan Lokasi Cepat */}
          <div className="absolute bottom-6 left-4 z-10 flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-[#0d1117]/85 p-2 shadow-lg backdrop-blur-md">
            {PRESET_LOCATIONS.map((loc) => (
              <button
                key={loc.name}
                type="button"
                onClick={() => handleFlyTo(loc.coords)}
                className="rounded-md bg-[#1d232c] px-2.5 py-1 text-xs font-medium text-[#f3efe6] transition-colors hover:bg-[#e89b4c] hover:text-[#17110b]"
              >
                {loc.name}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <ThreeWorldHost
          key={viewMode}
          initialMode={viewMode}
          onOpenStreetView={handleOpenStreetView}
        />
      )}
    </div>
  );
}

export default App;
