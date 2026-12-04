import { LAYERS, imageOf, type Config } from "@/lib/config";

interface WatchLayersProps {
  config: Config;
  className?: string;
  label?: string;
  loading?: "eager" | "lazy";
}

export function WatchLayers({
  config,
  className = "",
  label = "Слоёный предпросмотр WMC VK63",
  loading = "eager",
}: WatchLayersProps) {
  return (
    <div role="img" aria-label={label} className={`relative ${className}`}>
      {LAYERS.map(({ key, z }) => (
        <img
          key={`${key}-${config[key]}`}
          src={imageOf(config, key)}
          alt=""
          draggable={false}
          loading={loading}
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain"
          style={{ zIndex: z }}
        />
      ))}
    </div>
  );
}
