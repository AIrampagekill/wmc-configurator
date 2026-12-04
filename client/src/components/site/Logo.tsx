interface LogoProps {
  className?: string;
  tone?: "forest" | "ink" | "paper";
  size?: "sm" | "md";
}

const TONES = {
  forest: "text-forest",
  ink: "text-ink",
  paper: "text-white",
};

/** Логотип-вордмарк: узкая антиква с плотным трекингом + курсивная подпись. */
export function Logo({ className = "", tone = "forest", size = "md" }: LogoProps) {
  const big = size === "md" ? "text-[27px] md:text-[30px]" : "text-[22px]";
  const small = size === "md" ? "text-[19px]" : "text-[16px]";
  return (
    <span className={`inline-flex flex-col items-center leading-none ${TONES[tone]} ${className}`}>
      <span
        className={`font-serif font-semibold ${big} leading-[0.9] tracking-[0.13em]`}
        style={{ fontStretch: "condensed" }}
      >
        WMC
      </span>
      <span className={`font-script ${small} leading-[0.9] mt-[1px]`}>custom watches</span>
    </span>
  );
}
