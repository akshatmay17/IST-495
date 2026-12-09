// components/CardArt.tsx -- card artwork pieces used on the Add Card screen.

// A small, realistic card face: the card's own colors, a light sheen and an
// EMV chip. Drawn in CSS so it stays sharp at any size and carries no
// issuer artwork or logos.

// The gold EMV chip: a rounded gradient with three thin lines for the contacts.
export function CardChip({ width }: { width: number }) {
  return (
    <span
      aria-hidden
      style={{
        display: "block",
        width,
        height: width * 0.76,
        borderRadius: width * 0.18,
        background: "linear-gradient(135deg,#F3DFA2 0%,#C9A54E 45%,#E9D08A 70%,#B8913A 100%)",
        boxShadow: "inset 0 0 0 1px rgba(0,0,0,.18)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <span style={{ position: "absolute", left: "33%", top: 0, bottom: 0, width: 1, background: "rgba(0,0,0,.22)" }} />
      <span style={{ position: "absolute", right: "33%", top: 0, bottom: 0, width: 1, background: "rgba(0,0,0,.22)" }} />
      <span style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 1, background: "rgba(0,0,0,.22)" }} />
    </span>
  );
}

// A small card in the standard credit card proportions (85.6 x 54 mm, ratio
// 1.586) with a diagonal light sheen and a chip.
export function CardThumb({ gradient, width = 64 }: { gradient: string; width?: number }) {
  return (
    <div
      aria-hidden
      style={{
        width,
        height: Math.round(width / 1.586),
        borderRadius: width * 0.1,
        background: gradient,
        flexShrink: 0,
        position: "relative",
        overflow: "hidden",
        boxShadow: "0 1px 2px rgba(0,0,0,.18), 0 4px 12px rgba(0,0,0,.14)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(115deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,0) 42%)",
        }}
      />
      <div style={{ position: "absolute", left: width * 0.12, top: width * 0.2 }}>
        <CardChip width={width * 0.18} />
      </div>
    </div>
  );
}
