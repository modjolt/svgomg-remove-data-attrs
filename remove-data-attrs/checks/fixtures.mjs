// Test SVGs for the checks. All made up for the test: no real artwork, names or data.
// Small transparent 1x1 PNG, used as an embedded data: URI that must survive.
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

// Shaped like an Adobe Illustrator "Export As SVG" file: data-name on the root, layers, a gradient
// and shapes, plus things that merely contain the word "data" and must not be touched.
export const illustrator = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Generator: Adobe Illustrator 28.0.0, SVG Export Plug-In . SVG Version: 1.2.0 Build 136)  -->
<svg id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 240 160" width="240" height="160">
  <defs>
    <style>
      .cls-1 { fill: url(#linear-gradient); }
      .cls-2 { fill: #f6ad55; }
      .cls-3 { fill: #1a365d; font-family: sans-serif; font-size: 14px; }
    </style>
    <linearGradient id="linear-gradient" data-name="Unnamed gradient 12" x1="0" y1="80" x2="240" y2="80" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ebf8ff"/>
      <stop offset="1" stop-color="#90cdf4"/>
    </linearGradient>
  </defs>
  <title>Demo badge (data-name test)</title>
  <metadata>made-up metadata block</metadata>
  <g id="Layer_6" data-name="Layer 6">
    <rect class="cls-1" x="4" y="4" width="232" height="152" rx="16" ry="16" data-name="Background"/>
    <circle class="cls-2" cx="60" cy="80" r="36" data-name="Sun" data-id="shape-42"/>
    <path data-name="Path 7" data-layer-index="3" d="M120.000,40.000 L200.000,40.000 L160.000,120.000 Z" fill="#2b6cb0" aria-label="triangle"/>
  </g>
  <g id="Labels" data-name="Labels">
    <text class="cls-3" transform="translate(104 146)">data-name="kept as text"</text>
    <image width="1" height="1" x="230" y="6" xlink:href="data:image/png;base64,${PNG}"/>
  </g>
</svg>
`;

// A plain icon without any data-* attribute.
export const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <g fill="none" stroke="#333" stroke-width="2.000" stroke-linecap="round">
    <circle cx="12.000" cy="12.000" r="9.000"/>
    <path d="M12 7 L12 12 L15.500 14.000"/>
  </g>
</svg>
`;

// Something like a Figma/Sketch export: data-* in several places, nested groups, a mask.
export const nested = `<svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" data-figma-frame="Frame 1">
<mask id="mask0" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120" data-node-id="1:2">
<rect width="120" height="120" rx="24" fill="#C4C4C4"/>
</mask>
<g mask="url(#mask0)" data-node-id="1:3">
<g data-node-id="1:4" opacity="0.9">
<rect width="120" height="120" fill="#6B46C1" data-testid="bg"/>
<path d="M0 90C30 70 60 110 120 80V120H0V90Z" fill="#B794F4" data-node-id="1:5"/>
</g>
</g>
</svg>
`;

export const fixtures = { illustrator, icon, nested };
