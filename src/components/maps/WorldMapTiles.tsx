const TILE_ZOOM = 2;
const TILE_COUNT = 2 ** TILE_ZOOM;

export const WorldMapTiles = () => (
  <div className="absolute inset-0 bg-slate-950">
    {Array.from({ length: TILE_COUNT }).map((_, y) =>
      Array.from({ length: TILE_COUNT }).map((__, x) => (
        <img
          key={`${x}-${y}`}
          src={`https://tile.openstreetmap.org/${TILE_ZOOM}/${x}/${y}.png`}
          alt=""
          aria-hidden="true"
          className="absolute h-1/4 w-1/4 select-none object-fill opacity-85 saturate-[0.75] invert"
          draggable={false}
          referrerPolicy="no-referrer"
          style={{
            left: `${(x / TILE_COUNT) * 100}%`,
            top: `${(y / TILE_COUNT) * 100}%`,
          }}
        />
      )),
    )}
    <div className="absolute inset-0 bg-[#021224]/35 mix-blend-multiply" />
  </div>
);
