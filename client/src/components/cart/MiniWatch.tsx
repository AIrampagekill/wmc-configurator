import type { Config } from "@/lib/config";
import { WatchLayers } from "@/components/config/WatchLayers";

export function MiniWatch({ config, className = "" }: { config: Config; className?: string }) {
  return (
    <WatchLayers
      config={config}
      label="WMC VK63"
      loading="lazy"
      className={`aspect-[4/5] w-full ${className}`}
    />
  );
}
