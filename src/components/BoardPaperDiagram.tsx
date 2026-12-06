import React from 'react';
import { BoardDiagramId } from '../types/science';

interface BoardPaperDiagramProps {
  diagramId: BoardDiagramId;
  caption?: string;
}

export function BoardPaperDiagram({ diagramId, caption }: BoardPaperDiagramProps) {
  return (
    <figure className="my-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1c1a17] p-3.5 text-stone-900 dark:text-stone-100 print:border-stone-300 print:bg-white print:text-black">
      <div className="mx-auto max-w-md">{renderSvg(diagramId)}</div>
      {caption && (
        <figcaption className="mt-2 text-center text-xs text-stone-600 dark:text-stone-400 print:text-stone-700">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function renderSvg(id: BoardDiagramId): React.ReactNode {
  switch (id) {
    case 'leaf-stomata':
      return (
        <svg viewBox="0 0 320 170" className="w-full h-auto" role="img" aria-label="Open stomatal apparatus diagram">
          {/* Outer epidermal cells */}
          <rect x="20" y="15" width="280" height="140" rx="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.45" />
          {/* Left bean-shaped guard cell */}
          <path d="M 150 40 C 110 42, 96 128, 150 130 C 136 105, 136 65, 150 40 Z" fill="#10b981" fillOpacity="0.22" stroke="#059669" strokeWidth="2.5" />
          {/* Right bean-shaped guard cell */}
          <path d="M 170 40 C 210 42, 224 128, 170 130 C 184 105, 184 65, 170 40 Z" fill="#10b981" fillOpacity="0.22" stroke="#059669" strokeWidth="2.5" />
          {/* Chloroplasts */}
          <circle cx="123" cy="65" r="4" fill="#047857" />
          <circle cx="118" cy="85" r="4" fill="#047857" />
          <circle cx="125" cy="106" r="4" fill="#047857" />
          <circle cx="197" cy="65" r="4" fill="#047857" />
          <circle cx="202" cy="85" r="4" fill="#047857" />
          <circle cx="195" cy="106" r="4" fill="#047857" />
          {/* Callout lines */}
          <line x1="160" y1="85" x2="160" y2="24" stroke="currentColor" strokeWidth="1.2" />
          <text x="160" y="18" textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor">(A) Stomatal Pore</text>
          <line x1="115" y1="85" x2="48" y2="55" stroke="currentColor" strokeWidth="1.2" />
          <text x="44" y="49" textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor">(B) Guard Cell</text>
          <line x1="199" y1="106" x2="255" y2="125" stroke="currentColor" strokeWidth="1.2" />
          <text x="260" y="138" textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor">(C) Chloroplast</text>
        </svg>
      );

    case 'human-heart':
      return (
        <svg viewBox="0 0 340 200" className="w-full h-auto" role="img" aria-label="Schematic four-chambered human heart">
          {/* Heart outline divided into 4 chambers */}
          <rect x="95" y="42" width="75" height="58" rx="10" fill="#0ea5e9" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2" />
          <rect x="170" y="42" width="75" height="58" rx="10" fill="#ef4444" fillOpacity="0.16" stroke="#dc2626" strokeWidth="2" />
          <rect x="95" y="104" width="75" height="68" rx="12" fill="#0ea5e9" fillOpacity="0.24" stroke="#0284c7" strokeWidth="2" />
          <rect x="170" y="104" width="75" height="68" rx="12" fill="#ef4444" fillOpacity="0.24" stroke="#dc2626" strokeWidth="3.5" />
          {/* Septum */}
          <line x1="170" y1="42" x2="170" y2="172" stroke="currentColor" strokeWidth="2.5" />
          {/* Vessels */}
          <path d="M 132 42 L 132 18" stroke="#0284c7" strokeWidth="2.5" markerEnd="url(#arrow)" />
          <path d="M 208 42 L 208 18" stroke="#dc2626" strokeWidth="2.5" />
          {/* Chamber labels */}
          <text x="132" y="75" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">P (RA)</text>
          <text x="207" y="75" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">Q (LA)</text>
          <text x="132" y="142" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">R (RV)</text>
          <text x="207" y="142" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">S (LV)</text>
          {/* Side annotations */}
          <text x="48" y="74" textAnchor="middle" fontSize="10" fill="currentColor">Deoxygenated</text>
          <text x="48" y="88" textAnchor="middle" fontSize="10" fill="currentColor">(From Body)</text>
          <text x="292" y="74" textAnchor="middle" fontSize="10" fill="currentColor">Oxygenated</text>
          <text x="292" y="88" textAnchor="middle" fontSize="10" fill="currentColor">(From Lungs)</text>
          <text x="170" y="190" textAnchor="middle" fontSize="10" fontWeight="600" fill="currentColor">Septum &amp; Thick Left Ventricular Wall (S)</text>
        </svg>
      );

    case 'reflex-arc':
      return (
        <svg viewBox="0 0 360 155" className="w-full h-auto" role="img" aria-label="Reflex arc pathway diagram">
          <rect x="14" y="55" width="68" height="40" rx="8" fill="#f59e0b" fillOpacity="0.18" stroke="#d97706" strokeWidth="1.8" />
          <text x="48" y="73" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">Receptor</text>
          <text x="48" y="86" textAnchor="middle" fontSize="9" fill="currentColor">(Skin Heat)</text>

          <path d="M 82 65 L 155 40" stroke="currentColor" strokeWidth="2" />
          <text x="115" y="42" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">P</text>

          <ellipse cx="190" cy="75" rx="36" ry="42" fill="#10b981" fillOpacity="0.15" stroke="#059669" strokeWidth="2" />
          <text x="190" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">Q</text>
          <text x="190" y="85" textAnchor="middle" fontSize="9" fill="currentColor">(CNS Relay)</text>

          <path d="M 225 85 L 278 100" stroke="currentColor" strokeWidth="2" />
          <text x="253" y="84" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">R</text>

          <rect x="278" y="82" width="68" height="40" rx="8" fill="#0ea5e9" fillOpacity="0.18" stroke="#0284c7" strokeWidth="1.8" />
          <text x="312" y="100" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">S</text>
          <text x="312" y="113" textAnchor="middle" fontSize="9" fill="currentColor">(Muscle)</text>

          <path d="M 190 33 L 190 14" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 2" />
          <text x="242" y="18" fontSize="9.5" fill="currentColor">Signal to Brain (Afterwards)</text>
        </svg>
      );

    case 'nephron':
      return (
        <svg viewBox="0 0 340 165" className="w-full h-auto" role="img" aria-label="Nephron schematic diagram">
          <path d="M 65 40 C 35 40, 35 90, 65 90" fill="none" stroke="#059669" strokeWidth="3" />
          <circle cx="65" cy="65" r="14" fill="#ef4444" fillOpacity="0.25" stroke="#dc2626" strokeWidth="2" />
          <path d="M 65 90 L 115 90 L 135 135 L 175 135 L 195 70 L 250 70 L 250 145" fill="none" stroke="#059669" strokeWidth="2.5" />
          <line x1="250" y1="30" x2="250" y2="150" stroke="#0284c7" strokeWidth="4" />
          <text x="65" y="26" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">(1) Glomerulus &amp; (2) Bowman's Cup</text>
          <text x="155" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">(3) Tubular Reabsorption Loop</text>
          <text x="292" y="90" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">(4) Collecting</text>
          <text x="292" y="102" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">Duct</text>
        </svg>
      );

    case 'flower-ls':
      return (
        <svg viewBox="0 0 320 175" className="w-full h-auto" role="img" aria-label="Longitudinal section of a bisexual flower">
          {/* Ovary & Pistil */}
          <ellipse cx="160" cy="128" rx="28" ry="22" fill="#10b981" fillOpacity="0.2" stroke="#059669" strokeWidth="2" />
          <circle cx="160" cy="128" r="8" fill="#059669" fillOpacity="0.45" />
          <line x1="160" y1="52" x2="160" y2="106" stroke="#059669" strokeWidth="4" />
          <ellipse cx="160" cy="48" rx="14" ry="6" fill="#059669" />
          {/* Stamens */}
          <line x1="115" y1="130" x2="105" y2="62" stroke="#d97706" strokeWidth="2" />
          <ellipse cx="105" cy="58" rx="10" ry="6" fill="#f59e0b" />
          <line x1="205" y1="130" x2="215" y2="62" stroke="#d97706" strokeWidth="2" />
          <ellipse cx="215" cy="58" rx="10" ry="6" fill="#f59e0b" />
          {/* Labels */}
          <text x="160" y="30" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor">1. Stigma</text>
          <text x="64" y="60" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor">2. Anther</text>
          <text x="258" y="88" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor">3. Style</text>
          <line x1="164" y1="78" x2="232" y2="85" stroke="currentColor" strokeWidth="1" />
          <text x="256" y="132" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor">4. Ovary &amp; Ovule</text>
          <line x1="188" y1="128" x2="214" y2="128" stroke="currentColor" strokeWidth="1" />
        </svg>
      );

    case 'chloralkali-cell':
      return (
        <svg viewBox="0 0 340 165" className="w-full h-auto" role="img" aria-label="Chlor-alkali brine electrolysis diagram">
          <rect x="55" y="35" width="230" height="105" rx="8" fill="none" stroke="currentColor" strokeWidth="2" />
          <line x1="170" y1="35" x2="170" y2="140" stroke="#059669" strokeWidth="2.5" strokeDasharray="5 3" />
          <rect x="92" y="55" width="14" height="62" fill="#0284c7" fillOpacity="0.4" stroke="#0284c7" strokeWidth="1.5" />
          <rect x="234" y="55" width="14" height="62" fill="#d97706" fillOpacity="0.4" stroke="#d97706" strokeWidth="1.5" />
          <text x="99" y="25" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">Anode (+) → Gas X (Cl₂)</text>
          <text x="241" y="25" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">Cathode (-) → Gas Y (H₂)</text>
          <text x="112" y="155" textAnchor="middle" fontSize="10" fill="currentColor">Brine (NaCl aq) In</text>
          <text x="228" y="155" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">Alkali Z (NaOH aq) Out</text>
        </svg>
      );

    case 'electrolysis-water':
      return (
        <svg viewBox="0 0 320 175" className="w-full h-auto" role="img" aria-label="Electrolysis of acidified water">
          <rect x="75" y="45" width="170" height="105" rx="6" fill="#0ea5e9" fillOpacity="0.1" stroke="currentColor" strokeWidth="2" />
          <rect x="108" y="30" width="26" height="88" rx="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <rect x="186" y="30" width="26" height="88" rx="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
          {/* Larger gas gap at cathode (2V), smaller at anode (V) */}
          <rect x="110" y="32" width="22" height="36" fill="#f59e0b" fillOpacity="0.25" />
          <rect x="188" y="32" width="22" height="18" fill="#10b981" fillOpacity="0.25" />
          <text x="121" y="22" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">Tube A (2 Vol)</text>
          <text x="199" y="22" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">Tube B (1 Vol)</text>
          <text x="121" y="164" textAnchor="middle" fontSize="10" fill="currentColor">Cathode (-)</text>
          <text x="199" y="164" textAnchor="middle" fontSize="10" fill="currentColor">Anode (+)</text>
        </svg>
      );

    case 'metal-steam-apparatus':
      return (
        <svg viewBox="0 0 350 155" className="w-full h-auto" role="img" aria-label="Action of steam on a metal apparatus">
          <rect x="28" y="55" width="160" height="32" rx="6" fill="none" stroke="currentColor" strokeWidth="2" />
          <rect x="36" y="61" width="32" height="20" fill="#0ea5e9" fillOpacity="0.3" />
          <text x="52" y="46" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="currentColor">Wet Glass Wool</text>
          <rect x="118" y="64" width="38" height="14" fill="#78716c" />
          <text x="137" y="46" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="currentColor">Metal Sample</text>
          <path d="M 188 71 L 245 71 L 245 112 L 275 112" fill="none" stroke="currentColor" strokeWidth="2" />
          <rect x="260" y="45" width="38" height="72" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
          <text x="279" y="36" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="currentColor">Gas Collected</text>
          <text x="137" y="114" textAnchor="middle" fontSize="9.5" fill="currentColor">Heat (Burner)</text>
        </svg>
      );

    case 'concave-mirror-ray':
      return (
        <svg viewBox="0 0 340 160" className="w-full h-auto" role="img" aria-label="Concave mirror principal axis with object between F and P">
          <line x1="20" y1="95" x2="320" y2="95" stroke="currentColor" strokeWidth="1.5" />
          <path d="M 240 30 Q 262 95 240 150" fill="none" stroke="#0284c7" strokeWidth="3" />
          <circle cx="110" cy="95" r="3" fill="currentColor" />
          <circle cx="180" cy="95" r="3" fill="currentColor" />
          <circle cx="250" cy="95" r="3" fill="currentColor" />
          <line x1="215" y1="95" x2="215" y2="62" stroke="#059669" strokeWidth="2.5" />
          <polygon points="215,57 211,65 219,65" fill="#059669" />
          <text x="110" y="112" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">C</text>
          <text x="180" y="112" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">F</text>
          <text x="255" y="112" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">P</text>
          <text x="215" y="49" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">Object AB</text>
        </svg>
      );

    case 'convex-lens-ray':
      return (
        <svg viewBox="0 0 340 160" className="w-full h-auto" role="img" aria-label="Convex lens ray diagram">
          <line x1="15" y1="90" x2="325" y2="90" stroke="currentColor" strokeWidth="1.4" />
          <path d="M 170 25 Q 192 90 170 155 Q 148 90 170 25 Z" fill="#0ea5e9" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.2" />
          {[50, 110, 170, 230, 290].map((x) => (
            <circle key={x} cx={x} cy="90" r="2.8" fill="currentColor" />
          ))}
          <text x="50" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">2F₁</text>
          <text x="110" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">F₁</text>
          <text x="170" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">O</text>
          <text x="230" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">F₂</text>
          <text x="290" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">2F₂</text>
          <line x1="80" y1="90" x2="80" y2="54" stroke="#059669" strokeWidth="2.5" />
          <text x="80" y="46" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">Object</text>
        </svg>
      );

    case 'prism-dispersion':
      return (
        <svg viewBox="0 0 340 160" className="w-full h-auto" role="img" aria-label="Dispersion of white light through glass prism">
          <polygon points="110,130 170,30 230,130" fill="#0ea5e9" fillOpacity="0.12" stroke="currentColor" strokeWidth="2.2" />
          <line x1="25" y1="95" x2="138" y2="82" stroke="currentColor" strokeWidth="2.5" />
          <line x1="138" y1="82" x2="205" y2="90" stroke="#ef4444" strokeWidth="2" />
          <line x1="138" y1="82" x2="212" y2="104" stroke="#7c3aed" strokeWidth="2" />
          <line x1="205" y1="90" x2="300" y2="106" stroke="#ef4444" strokeWidth="2.2" />
          <line x1="212" y1="104" x2="295" y2="142" stroke="#7c3aed" strokeWidth="2.2" />
          <text x="58" y="78" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">White Light</text>
          <text x="310" y="108" fontSize="10.5" fontWeight="700" fill="#dc2626">X (Top)</text>
          <text x="310" y="144" fontSize="10.5" fontWeight="700" fill="#7c3aed">Y (Bottom)</text>
        </svg>
      );

    case 'myopia-ray':
      return (
        <svg viewBox="0 0 340 140" className="w-full h-auto" role="img" aria-label="Myopic eye focusing distant rays in front of retina">
          <ellipse cx="215" cy="70" rx="68" ry="44" fill="none" stroke="currentColor" strokeWidth="2" />
          <ellipse cx="155" cy="70" rx="7" ry="22" fill="#0ea5e9" fillOpacity="0.25" stroke="#0284c7" strokeWidth="1.5" />
          <line x1="35" y1="54" x2="155" y2="54" stroke="#d97706" strokeWidth="1.8" />
          <line x1="35" y1="86" x2="155" y2="86" stroke="#d97706" strokeWidth="1.8" />
          <line x1="155" y1="54" x2="248" y2="70" stroke="#d97706" strokeWidth="1.8" />
          <line x1="155" y1="86" x2="248" y2="70" stroke="#d97706" strokeWidth="1.8" />
          <circle cx="248" cy="70" r="3.5" fill="#dc2626" />
          <text x="72" y="45" fontSize="10" fontWeight="600" fill="currentColor">Parallel Rays (∞)</text>
          <text x="236" y="128" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">Focus before Retina</text>
        </svg>
      );

    case 'hypermetropia-ray':
      return (
        <svg viewBox="0 0 340 140" className="w-full h-auto" role="img" aria-label="Hypermetropic eye focusing near rays behind retina">
          <ellipse cx="200" cy="70" rx="64" ry="42" fill="none" stroke="currentColor" strokeWidth="2" />
          <ellipse cx="144" cy="70" rx="7" ry="22" fill="#0ea5e9" fillOpacity="0.25" stroke="#0284c7" strokeWidth="1.5" />
          <circle cx="52" cy="70" r="3" fill="#059669" />
          <line x1="52" y1="70" x2="144" y2="52" stroke="#d97706" strokeWidth="1.8" />
          <line x1="52" y1="70" x2="144" y2="88" stroke="#d97706" strokeWidth="1.8" />
          <line x1="144" y1="52" x2="296" y2="70" stroke="#d97706" strokeWidth="1.8" />
          <line x1="144" y1="88" x2="296" y2="70" stroke="#d97706" strokeWidth="1.8" />
          <circle cx="296" cy="70" r="3.5" fill="#dc2626" />
          <text x="52" y="56" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">N (25 cm)</text>
          <text x="295" y="56" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">Focus behind Retina</text>
        </svg>
      );

    case 'resistor-network-easy':
      return (
        <svg viewBox="0 0 340 140" className="w-full h-auto" role="img" aria-label="Simple series-parallel resistor circuit">
          <rect x="45" y="35" width="250" height="82" fill="none" stroke="currentColor" strokeWidth="2" />
          {/* Series 6 ohm */}
          <rect x="80" y="25" width="46" height="20" fill="#faf8f4" stroke="currentColor" strokeWidth="2" />
          <text x="103" y="39" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#111827">6 Ω</text>
          {/* Parallel 4 ohm & 4 ohm */}
          <line x1="170" y1="35" x2="170" y2="62" stroke="currentColor" strokeWidth="2" />
          <line x1="255" y1="35" x2="255" y2="62" stroke="currentColor" strokeWidth="2" />
          <line x1="170" y1="62" x2="255" y2="62" stroke="currentColor" strokeWidth="2" />
          <rect x="190" y="25" width="44" height="20" fill="#faf8f4" stroke="currentColor" strokeWidth="2" />
          <text x="212" y="39" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#111827">4 Ω</text>
          <rect x="190" y="52" width="44" height="20" fill="#faf8f4" stroke="currentColor" strokeWidth="2" />
          <text x="212" y="66" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#111827">4 Ω</text>
          {/* Battery 8V */}
          <rect x="148" y="106" width="44" height="22" fill="#faf8f4" stroke="none" />
          <text x="170" y="121" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">8 V Battery</text>
        </svg>
      );

    case 'resistor-network-med':
      return (
        <svg viewBox="0 0 340 145" className="w-full h-auto" role="img" aria-label="Two parallel branches resistor network">
          <line x1="50" y1="35" x2="290" y2="35" stroke="currentColor" strokeWidth="2" />
          <line x1="50" y1="75" x2="290" y2="75" stroke="currentColor" strokeWidth="2" />
          <line x1="50" y1="35" x2="50" y2="115" stroke="currentColor" strokeWidth="2" />
          <line x1="290" y1="35" x2="290" y2="115" stroke="currentColor" strokeWidth="2" />
          <line x1="50" y1="115" x2="290" y2="115" stroke="currentColor" strokeWidth="2" />
          <rect x="95" y="25" width="46" height="20" fill="#faf8f4" stroke="currentColor" strokeWidth="2" />
          <text x="118" y="39" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#111827">4 Ω</text>
          <rect x="195" y="25" width="46" height="20" fill="#faf8f4" stroke="currentColor" strokeWidth="2" />
          <text x="218" y="39" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#111827">8 Ω</text>
          <rect x="95" y="65" width="46" height="20" fill="#faf8f4" stroke="currentColor" strokeWidth="2" />
          <text x="118" y="79" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#111827">6 Ω</text>
          <rect x="195" y="65" width="46" height="20" fill="#faf8f4" stroke="currentColor" strokeWidth="2" />
          <text x="218" y="79" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#111827">6 Ω</text>
          <text x="170" y="133" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">12 V Supply + Ammeter A</text>
        </svg>
      );

    case 'resistor-network-hard':
      return (
        <svg viewBox="0 0 360 155" className="w-full h-auto" role="img" aria-label="Three-stage series-parallel circuit">
          <rect x="35" y="35" width="290" height="86" fill="none" stroke="currentColor" strokeWidth="2" />
          <rect x="52" y="25" width="42" height="20" fill="#faf8f4" stroke="currentColor" strokeWidth="2" />
          <text x="73" y="39" textAnchor="middle" fontSize="10" fontWeight="700" fill="#111827">3 Ω</text>
          {/* Parallel sub-block */}
          <line x1="125" y1="35" x2="125" y2="66" stroke="currentColor" strokeWidth="2" />
          <line x1="235" y1="35" x2="235" y2="66" stroke="currentColor" strokeWidth="2" />
          <line x1="125" y1="66" x2="235" y2="66" stroke="currentColor" strokeWidth="2" />
          <rect x="136" y="25" width="38" height="20" fill="#faf8f4" stroke="currentColor" strokeWidth="2" />
          <text x="155" y="39" textAnchor="middle" fontSize="10" fontWeight="700" fill="#111827">4 Ω</text>
          <rect x="186" y="25" width="38" height="20" fill="#faf8f4" stroke="currentColor" strokeWidth="2" />
          <text x="205" y="39" textAnchor="middle" fontSize="10" fontWeight="700" fill="#111827">2 Ω</text>
          <rect x="160" y="56" width="42" height="20" fill="#faf8f4" stroke="currentColor" strokeWidth="2" />
          <text x="181" y="70" textAnchor="middle" fontSize="10" fontWeight="700" fill="#111827">6 Ω</text>
          {/* Series 4 ohm */}
          <rect x="260" y="25" width="42" height="20" fill="#faf8f4" stroke="currentColor" strokeWidth="2" />
          <text x="281" y="39" textAnchor="middle" fontSize="10" fontWeight="700" fill="#111827">4 Ω</text>
          <text x="180" y="139" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">20 V DC Battery</text>
        </svg>
      );

    case 'solenoid-field':
      return (
        <svg viewBox="0 0 340 155" className="w-full h-auto" role="img" aria-label="Magnetic field lines of a current-carrying solenoid">
          {[95, 120, 145, 170, 195, 220, 245].map((x) => (
            <ellipse key={x} cx={x} cy="68" rx="10" ry="26" fill="none" stroke="#d97706" strokeWidth="2" />
          ))}
          <line x1="45" y1="68" x2="295" y2="68" stroke="#059669" strokeWidth="2" strokeDasharray="5 3" />
          <line x1="65" y1="54" x2="275" y2="54" stroke="#059669" strokeWidth="1.5" />
          <line x1="65" y1="82" x2="275" y2="82" stroke="#059669" strokeWidth="1.5" />
          <path d="M 85 94 L 85 128 L 255 128 L 255 94" fill="none" stroke="currentColor" strokeWidth="2" />
          <text x="170" y="144" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor">Battery (+) → Current → Switch</text>
          <text x="50" y="42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor">End P</text>
          <text x="290" y="42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor">End Q</text>
        </svg>
      );

    case 'domestic-circuit':
      return (
        <svg viewBox="0 0 350 155" className="w-full h-auto" role="img" aria-label="Domestic electric circuit schematic">
          <line x1="30" y1="40" x2="310" y2="40" stroke="#dc2626" strokeWidth="2.5" />
          <line x1="30" y1="80" x2="310" y2="80" stroke="currentColor" strokeWidth="2.5" />
          <line x1="30" y1="120" x2="310" y2="120" stroke="#059669" strokeWidth="2" strokeDasharray="5 3" />
          <rect x="80" y="31" width="38" height="18" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
          <text x="99" y="43" textAnchor="middle" fontSize="9" fontWeight="700" fill="#111827">Fuse</text>
          <text x="180" y="26" fontSize="10" fontWeight="700" fill="#dc2626">Live Wire (220 V)</text>
          <text x="180" y="70" fontSize="10" fontWeight="700" fill="currentColor">Neutral Wire (0 V)</text>
          <text x="180" y="110" fontSize="10" fontWeight="700" fill="#059669">Earth Wire (Green)</text>
          <rect x="240" y="34" width="36" height="52" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <text x="258" y="62" textAnchor="middle" fontSize="9" fontWeight="700" fill="currentColor">Socket</text>
        </svg>
      );
  }
}
