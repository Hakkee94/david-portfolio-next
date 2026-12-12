/** Original vector drawing: orthographic plates share one coordinate system.
 * The three paper planes are the cited answer, passage selection and index.
 * All focus/pointer behaviour belongs to the single outer link. */
export const mark =
  '<svg width="43" height="42" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="#191b1a" d="M1 26 24 16 41 25 18 36z"/><path fill="#ff5021" d="M1 19 24 9 41 18 18 29z"/><path fill="#191b1a" d="M1 12 24 2 41 11 18 22z"/></svg>';
export function stackArt() {
  const plane = 'matrix(.939 -.394 .698 .568 54 0)';
  const box = (fill: string, stroke = 'none') =>
    '<rect width="342" height="250" rx="8" fill="' + fill + '" stroke="' + stroke + '"/>';
  const cross = (x: number, y: number) =>
    '<path d="M' + (x - 6) + ' ' + y + 'h12m-6 -6v12" fill="none" stroke="#969690"/>';
  const lattice = (count: number) =>
    Array.from({ length: count }, (_, i) => {
      const h = i * 8;
      return (
        '<path d="M0 ' +
        h +
        ' C99 ' +
        (h + 14) +
        ' 102 ' +
        (h - 66) +
        ' 185 ' +
        (h - 22) +
        ' S270 ' +
        (h + 38) +
        ' 360 ' +
        (h - 10) +
        '" />'
      );
    }).join('');
  return `<svg class="stack" viewBox="0 0 612 569" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="surface" x1="0" x2="1" y1="0" y2="1">
 <stop stop-color="#fff"/><stop offset=".62" stop-color="#fcfcfb"/><stop offset="1" stop-color="#eae9e5"/>
</linearGradient>
<linearGradient id="side"><stop stop-color="#cccac5"/><stop offset=".34" stop-color="#d8d6cf"/><stop offset=".36" stop-color="#aeaba5"/><stop offset="1" stop-color="#ceccc6"/></linearGradient>
<linearGradient id="index" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#121313"/><stop offset=".65" stop-color="#303330"/><stop offset="1" stop-color="#191a1a"/></linearGradient>
<linearGradient id="coral" x1="0" x2="1" y1="0" y2=".5"><stop stop-color="#ff8c47"/><stop offset=".48" stop-color="#ff6123"/><stop offset="1" stop-color="#ff461c"/></linearGradient>
<pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.7" fill="#6b1b04" opacity=".69"/><circle cx="4" cy="6" r="1.5" fill="#ffd7a0" opacity=".35"/></pattern>
<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0L6 6" stroke="#cfd2cd" stroke-width="2"/></pattern>
<filter id="shade" x="-60%" width="220%" y="-70%" height="240%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="17"/></filter>
<clipPath id="window"><rect x="14" y="12" width="314" height="224" rx="4"/></clipPath>
<clipPath id="plate"><rect width="342" height="250" rx="8"/></clipPath>
</defs>
<g opacity=".55">${cross(28, 78)}${cross(565, 78)}${cross(28, 488)}${cross(565, 488)}</g>
<g stroke="#949692" stroke-width="1" stroke-dasharray="3 5"><path d="M54 157v236M549 164v235M375 23v258M228 295v232"/></g>
<g class="bottom">
<g transform="translate(-8 409) ${plane}" filter="url(#shade)" opacity=".22">${box('#27261f')}</g>
<g transform="translate(0 393) ${plane}">${box('#0c0d0e')}</g>
<g transform="translate(0 387) ${plane}">${box('#454845')}</g>
<g transform="translate(0 384) ${plane}">${box('url(#index)', '#111312')}
<g clip-path="url(#window)" fill="none" stroke="#bec2bd" stroke-width="1" opacity=".83">${lattice(34)}</g>
<g clip-path="url(#plate)"><g filter="url(#shade)" opacity=".53" transform="translate(41 -68)">${box('#080805')}</g></g>
<circle cx="264" cy="177" r="7" stroke="#fff" stroke-width="2" fill="#ff5421"/><circle cx="264" cy="177" r="19" fill="none" stroke="#fff"/>
</g></g>
<path d="M425 273v104" stroke="#ff5b2b" stroke-width="2" stroke-dasharray="4 5"/>
<g class="middle">
<g transform="translate(0 277) ${plane}">${box('#b32d11')}</g>
<g transform="translate(0 273) ${plane}">${box('url(#coral)', '#ed4d21')}
<rect x="15" y="14" width="312" height="222" rx="4" fill="url(#dots)"/>
<g clip-path="url(#plate)"><g filter="url(#shade)" opacity=".32" transform="translate(23 -76)">${box('#671a02')}</g></g>
<path d="M25 219h124l52-42h70" stroke="#fff3db" stroke-width="2.25" fill="none"/>
<g stroke="#fff" fill="none" stroke-width="2"><circle cx="264" cy="177" r="24"/><circle cx="264" cy="177" r="11"/><circle cx="264" cy="177" r="4" fill="#fff"/><circle cx="25" cy="219" r="4" fill="#fff"/></g>
</g></g>
<g class="paper">
<g transform="translate(0 165) ${plane}">${box('url(#side)', '#aaa8a1')}</g>
<g transform="translate(0 161) ${plane}">${box('url(#side)', '#c7c7c1')}</g>
<g transform="translate(0 157) ${plane}">${box('url(#surface)', '#dadad5')}
<path d="M27 27h60v9H27zM29 207h184v7H29zM29 223h136v6H29zM100 27h48v9h-48z" fill="#a9aba6"/>
<path d="M28 52H316M28 187H316" stroke="#b1b3ad" stroke-width="1.5"/>
<rect x="266" y="23" width="48" height="15" fill="url(#hatch)"/>
<text x="21" y="158" font-family="Onest,Arial,sans-serif" letter-spacing="-5.5" font-size="94" font-weight="570" fill="#191b19">19:00</text>
<rect x="249" y="81" width="64" height="64" rx="8" fill="#ff501c"/>
<text x="257" y="126" font-family="Plex,monospace" font-size="30" fill="#191816" font-weight="500">[1]</text>
<path d="M286 218h27m-13-13v26" stroke="#20201f" stroke-width="2.5"/>
</g></g></svg>`;
}
export function arrow(
  direction:
    | 'external'
    | 'down'
    | 'right'
    | 'left'
    | 'up'
    | 'plus'
    | 'close'
    | 'zoom'
    | 'pin'
    | 'mail' = 'right',
) {
  const transform =
    ({ external: -45, down: 90, left: 180, up: -90 } as Record<string, number>)[direction] ?? 0;
  const path =
    direction === 'pin'
      ? '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1116 0z"/><circle cx="12" cy="10" r="2.5"/>'
      : direction === 'mail'
        ? '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>'
        : direction === 'plus'
          ? '<path d="M3 12h18M12 3v18"/>'
          : direction === 'close'
            ? '<path d="M5 5l14 14M5 19 19 5"/>'
            : direction === 'zoom'
              ? '<path d="M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6"/>'
              : '<path d="M3 12h17M13 5l7 7-7 7" transform="rotate(' + transform + ' 12 12)"/>';
  return `<svg class="icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${path}</svg>`;
}
