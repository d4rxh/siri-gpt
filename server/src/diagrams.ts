/**
 * Dynamic Educational & Scientific SVG Diagram Generator
 * Generates instant, crystal-clear, scalable vector diagrams (pen-and-paper & clean blueprint style)
 * for economics, mathematics, physics, computing, and general studies.
 */

export interface DiagramOptions {
  topic: string;
  title?: string;
  subtitle?: string;
  lang?: 'en' | 'bn' | 'hi';
}

function sanitize(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generateDiagramSvg(options: DiagramOptions): string {
  const topic = (options.topic || 'graph').toLowerCase().trim();
  const rawTitle = options.title || formatTitleFromTopic(topic);
  const title = sanitize(rawTitle);

  // 1. Demand & Supply Equilibrium
  if (
    topic.includes('equilibrium') ||
    topic.includes('market') ||
    (topic.includes('demand') && topic.includes('supply')) ||
    topic.includes('ভারসাম্য')
  ) {
    return generateEquilibriumSvg(title);
  }

  // 2. Supply Curve
  if (topic.includes('supply') || topic.includes('যোগান')) {
    return generateSupplyCurveSvg(title);
  }

  // 3. Demand Curve
  if (topic.includes('demand') || topic.includes('চাহিদা')) {
    return generateDemandCurveSvg(title);
  }

  // 4. Bar Chart / Histogram / Growth / Inflation / Comparison
  if (
    topic.includes('bar') ||
    topic.includes('gdp') ||
    topic.includes('growth') ||
    topic.includes('inflation') ||
    topic.includes('chart') ||
    topic.includes('তুলনা')
  ) {
    return generateBarChartSvg(title);
  }

  // 5. Parabola / Quadratic / Trajectory
  if (
    topic.includes('parabola') ||
    topic.includes('projectile') ||
    topic.includes('quadratic') ||
    topic.includes('curve') && (topic.includes('math') || topic.includes('trajectory'))
  ) {
    return generateParabolaSvg(title);
  }

  // 6. Normal Distribution / Bell Curve / Statistics
  if (
    topic.includes('bell') ||
    topic.includes('normal') ||
    topic.includes('distribution') ||
    topic.includes('gaussian') ||
    topic.includes('statistics')
  ) {
    return generateBellCurveSvg(title);
  }

  // 7. Cost Curves (MC, ATC, AVC)
  if (topic.includes('cost') || topic.includes('ব্যয়') || topic.includes('mc') || topic.includes('atc')) {
    return generateCostCurvesSvg(title);
  }

  // 8. Flowchart / Architecture / Process Pipeline
  if (
    topic.includes('flow') ||
    topic.includes('pipeline') ||
    topic.includes('process') ||
    topic.includes('cycle') ||
    topic.includes('architecture')
  ) {
    return generateFlowchartSvg(title);
  }

  // 9. Generic Smart Concept Curve (Fallback for any other topic)
  return generateGenericConceptSvg(title);
}

function formatTitleFromTopic(topic: string): string {
  const cleaned = topic.replace(/[-_]/g, ' ').trim();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

// Common styles & paper background
function getPaperBackground(w = 800, h = 500): string {
  return `
    <defs>
      <!-- Grid pattern simulating graph paper / exam sheet -->
      <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
        <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#e4e4e7" stroke-width="0.8" />
        <path d="M 150 0 L 0 0 0 150" fill="none" stroke="#d4d4d8" stroke-width="1.2" />
      </pattern>
      <!-- Drop shadows -->
      <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
        <feDropShadow dx="2" dy="3" stdDeviation="3" flood-opacity="0.15" />
      </filter>
    </defs>
    <!-- Background Notebook Paper -->
    <rect width="${w}" height="${h}" rx="16" fill="#fcfcfc" stroke="#d1d5db" stroke-width="2" />
    <rect width="${w}" height="${h}" rx="16" fill="url(#grid)" opacity="0.6" />
  `;
}

// 1. Demand Curve (Downwards Sloping)
function generateDemandCurveSvg(title: string): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" width="100%" height="100%">
  ${getPaperBackground(800, 520)}

  <!-- Title Header -->
  <g transform="translate(400, 45)" text-anchor="middle">
    <rect x="-240" y="-24" width="480" height="42" rx="10" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.5" />
    <text font-family="Inter, system-ui, sans-serif" font-size="18" font-weight="700" fill="#1e3a8a">
      ${title || 'Demand Curve (চাহিদা রেখা)'}
    </text>
  </g>

  <!-- Axes (X: Quantity Demanded, Y: Price) -->
  <g stroke="#18181b" stroke-width="2.5" fill="none">
    <!-- Y Axis -->
    <line x1="140" y1="420" x2="140" y2="100" />
    <polyline points="135,110 140,95 145,110" fill="#18181b" />
    <!-- X Axis -->
    <line x1="140" y1="420" x2="700" y2="420" />
    <polyline points="690,415 705,420 690,425" fill="#18181b" />
  </g>

  <!-- Origin (0) -->
  <text x="120" y="440" font-family="Inter, sans-serif" font-size="15" font-weight="600" fill="#52525b">0</text>
  <!-- Axis Labels -->
  <text x="140" y="80" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" font-weight="700" fill="#0f172a">
    Price / দাম (P) ↑
  </text>
  <text x="700" y="455" text-anchor="end" font-family="Inter, sans-serif" font-size="15" font-weight="700" fill="#0f172a">
    Quantity Demanded / চাহিদার পরিমাণ (Q) →
  </text>

  <!-- Demand Curve Line (DD) -->
  <line x1="180" y1="130" x2="640" y2="390" stroke="#ef4444" stroke-width="4.5" stroke-linecap="round" />
  <text x="655" y="405" font-family="Inter, sans-serif" font-size="20" font-weight="800" fill="#dc2626">D</text>
  <text x="165" y="125" font-family="Inter, sans-serif" font-size="20" font-weight="800" fill="#dc2626">D</text>

  <!-- Point A (P1 -> Q1) -->
  <line x1="140" y1="180" x2="270" y2="180" stroke="#6b7280" stroke-width="1.8" stroke-dasharray="4,4" />
  <line x1="270" y1="180" x2="270" y2="420" stroke="#6b7280" stroke-width="1.8" stroke-dasharray="4,4" />
  <circle cx="270" cy="180" r="6" fill="#ef4444" stroke="#ffffff" stroke-width="2" />
  <text x="275" y="170" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#dc2626">Point A (P1, Q1)</text>
  <text x="110" y="185" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#1e293b">P1 (High)</text>
  <text x="270" y="442" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#1e293b">Q1 (Low)</text>

  <!-- Point B (P2 -> Q2) -->
  <line x1="140" y1="320" x2="520" y2="320" stroke="#6b7280" stroke-width="1.8" stroke-dasharray="4,4" />
  <line x1="520" y1="320" x2="520" y2="420" stroke="#6b7280" stroke-width="1.8" stroke-dasharray="4,4" />
  <circle cx="520" cy="320" r="6" fill="#ef4444" stroke="#ffffff" stroke-width="2" />
  <text x="525" y="310" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#dc2626">Point B (P2, Q2)</text>
  <text x="110" y="325" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#1e293b">P2 (Low)</text>
  <text x="520" y="442" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#1e293b">Q2 (High)</text>

  <!-- Downward slope explanation box -->
  <g transform="translate(450, 110)">
    <rect width="280" height="95" rx="8" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5" />
    <text x="15" y="25" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="#0f172a">📝 Exam Key Rule / মূল সূত্র:</text>
    <text x="15" y="45" font-family="Inter, sans-serif" font-size="12" fill="#334155">• দাম (P) বাড়লে চাহিদা (Q) কমে ↓</text>
    <text x="15" y="65" font-family="Inter, sans-serif" font-size="12" fill="#334155">• দাম (P) কমলে চাহিদা (Q) বাড়ে ↑</text>
    <text x="15" y="85" font-family="Inter, sans-serif" font-size="11" font-weight="600" fill="#ef4444">• Inverse Relationship (ঋণাত্মক ঢাল)</text>
  </g>
</svg>
  `.trim();
}

// 2. Supply Curve (Upwards Sloping)
function generateSupplyCurveSvg(title: string): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" width="100%" height="100%">
  ${getPaperBackground(800, 520)}

  <g transform="translate(400, 45)" text-anchor="middle">
    <rect x="-240" y="-24" width="480" height="42" rx="10" fill="#ecfdf5" stroke="#10b981" stroke-width="1.5" />
    <text font-family="Inter, system-ui, sans-serif" font-size="18" font-weight="700" fill="#065f46">
      ${title || 'Supply Curve (যোগান রেখা)'}
    </text>
  </g>

  <!-- Axes -->
  <g stroke="#18181b" stroke-width="2.5" fill="none">
    <line x1="140" y1="420" x2="140" y2="100" />
    <polyline points="135,110 140,95 145,110" fill="#18181b" />
    <line x1="140" y1="420" x2="700" y2="420" />
    <polyline points="690,415 705,420 690,425" fill="#18181b" />
  </g>

  <text x="120" y="440" font-family="Inter, sans-serif" font-size="15" font-weight="600" fill="#52525b">0</text>
  <text x="140" y="80" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" font-weight="700" fill="#0f172a">
    Price / দাম (P) ↑
  </text>
  <text x="700" y="455" text-anchor="end" font-family="Inter, sans-serif" font-size="15" font-weight="700" fill="#0f172a">
    Quantity Supplied / যোগানের পরিমাণ (Q) →
  </text>

  <!-- Supply Curve Line (SS) -->
  <line x1="180" y1="390" x2="640" y2="130" stroke="#059669" stroke-width="4.5" stroke-linecap="round" />
  <text x="655" y="135" font-family="Inter, sans-serif" font-size="20" font-weight="800" fill="#059669">S</text>
  <text x="165" y="405" font-family="Inter, sans-serif" font-size="20" font-weight="800" fill="#059669">S</text>

  <!-- Point 1 -->
  <line x1="140" y1="320" x2="300" y2="320" stroke="#6b7280" stroke-width="1.8" stroke-dasharray="4,4" />
  <line x1="300" y1="320" x2="300" y2="420" stroke="#6b7280" stroke-width="1.8" stroke-dasharray="4,4" />
  <circle cx="300" cy="320" r="6" fill="#059669" stroke="#ffffff" stroke-width="2" />
  <text x="110" y="325" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#1e293b">P1</text>
  <text x="300" y="442" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#1e293b">Q1</text>

  <!-- Point 2 -->
  <line x1="140" y1="180" x2="540" y2="180" stroke="#6b7280" stroke-width="1.8" stroke-dasharray="4,4" />
  <line x1="540" y1="180" x2="540" y2="420" stroke="#6b7280" stroke-width="1.8" stroke-dasharray="4,4" />
  <circle cx="540" cy="180" r="6" fill="#059669" stroke="#ffffff" stroke-width="2" />
  <text x="110" y="185" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#1e293b">P2</text>
  <text x="540" y="442" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#1e293b">Q2</text>

  <!-- Rule box -->
  <g transform="translate(160, 110)">
    <rect width="250" height="85" rx="8" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5" />
    <text x="15" y="25" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="#0f172a">📝 Law of Supply:</text>
    <text x="15" y="45" font-family="Inter, sans-serif" font-size="12" fill="#334155">• দাম (P) বাড়লে যোগান (Q) বাড়ে ↑</text>
    <text x="15" y="65" font-family="Inter, sans-serif" font-size="12" fill="#334155">• দাম (P) কমলে যোগান (Q) কমে ↓</text>
  </g>
</svg>
  `.trim();
}

// 3. Equilibrium (Supply + Demand Intersection)
function generateEquilibriumSvg(title: string): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" width="100%" height="100%">
  ${getPaperBackground(800, 520)}

  <g transform="translate(400, 45)" text-anchor="middle">
    <rect x="-260" y="-24" width="520" height="42" rx="10" fill="#fdf4ff" stroke="#a855f7" stroke-width="1.5" />
    <text font-family="Inter, system-ui, sans-serif" font-size="18" font-weight="700" fill="#6b21a8">
      ${title || 'Market Equilibrium (চাহিদা ও যোগানের ভারসাম্য)'}
    </text>
  </g>

  <!-- Axes -->
  <g stroke="#18181b" stroke-width="2.5" fill="none">
    <line x1="140" y1="420" x2="140" y2="100" />
    <polyline points="135,110 140,95 145,110" fill="#18181b" />
    <line x1="140" y1="420" x2="700" y2="420" />
    <polyline points="690,415 705,420 690,425" fill="#18181b" />
  </g>

  <text x="120" y="440" font-family="Inter, sans-serif" font-size="15" font-weight="600" fill="#52525b">0</text>
  <text x="140" y="80" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" font-weight="700" fill="#0f172a">
    Price (P) ↑
  </text>
  <text x="700" y="455" text-anchor="end" font-family="Inter, sans-serif" font-size="15" font-weight="700" fill="#0f172a">
    Quantity (Q) →
  </text>

  <!-- Demand Line DD -->
  <line x1="190" y1="130" x2="630" y2="390" stroke="#ef4444" stroke-width="4" stroke-linecap="round" />
  <text x="645" y="405" font-family="Inter, sans-serif" font-size="18" font-weight="800" fill="#dc2626">D</text>

  <!-- Supply Line SS -->
  <line x1="190" y1="390" x2="630" y2="130" stroke="#10b981" stroke-width="4" stroke-linecap="round" />
  <text x="645" y="135" font-family="Inter, sans-serif" font-size="18" font-weight="800" fill="#059669">S</text>

  <!-- Intersection Equilibrium Point E (x=410, y=260) -->
  <line x1="140" y1="260" x2="410" y2="260" stroke="#9333ea" stroke-width="2" stroke-dasharray="5,5" />
  <line x1="410" y1="260" x2="410" y2="420" stroke="#9333ea" stroke-width="2" stroke-dasharray="5,5" />
  <circle cx="410" cy="260" r="7" fill="#9333ea" stroke="#ffffff" stroke-width="2.5" />
  <text x="425" y="250" font-family="Inter, sans-serif" font-size="16" font-weight="800" fill="#7e22ce">Point E (Equilibrium)</text>
  <text x="100" y="265" font-family="Inter, sans-serif" font-size="15" font-weight="800" fill="#7e22ce">Pe</text>
  <text x="410" y="445" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" font-weight="800" fill="#7e22ce">Qe</text>

  <!-- Surplus & Shortage Zones -->
  <text x="410" y="180" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#2563eb">
    Surplus / উদ্বৃত্ত (Supply &gt; Demand)
  </text>
  <text x="410" y="345" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#b91c1c">
    Shortage / ঘাটতি (Demand &gt; Supply)
  </text>
</svg>
  `.trim();
}

// 4. Bar Chart / Growth / Statistics
function generateBarChartSvg(title: string): string {
  const bars = [
    { label: 'Category A', val: 75, color: '#3b82f6' },
    { label: 'Category B', val: 120, color: '#10b981' },
    { label: 'Category C', val: 95, color: '#f59e0b' },
    { label: 'Category D', val: 160, color: '#8b5cf6' },
    { label: 'Category E', val: 140, color: '#ec4899' },
  ];

  const maxVal = 200;
  const chartHeight = 280;

  const barElements = bars
    .map((b, i) => {
      const h = (b.val / maxVal) * chartHeight;
      const x = 180 + i * 100;
      const y = 400 - h;
      return `
      <g>
        <rect x="${x}" y="${y}" width="55" height="${h}" rx="6" fill="${b.color}" />
        <text x="${x + 27}" y="${y - 8}" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="700" fill="${b.color}">${b.val}</text>
        <text x="${x + 27}" y="425" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="#4b5563">${b.label}</text>
      </g>
    `;
    })
    .join('');

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="100%" height="100%">
  ${getPaperBackground(800, 500)}

  <g transform="translate(400, 45)" text-anchor="middle">
    <rect x="-220" y="-24" width="440" height="42" rx="10" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.5" />
    <text font-family="Inter, system-ui, sans-serif" font-size="18" font-weight="700" fill="#0369a1">${title}</text>
  </g>

  <!-- Axes -->
  <line x1="140" y1="400" x2="720" y2="400" stroke="#1f2937" stroke-width="2" />
  <line x1="140" y1="400" x2="140" y2="90" stroke="#1f2937" stroke-width="2" />

  <!-- Y ticks -->
  <text x="125" y="405" text-anchor="end" font-family="Inter, sans-serif" font-size="12" fill="#6b7280">0</text>
  <text x="125" y="330" text-anchor="end" font-family="Inter, sans-serif" font-size="12" fill="#6b7280">50</text>
  <text x="125" y="260" text-anchor="end" font-family="Inter, sans-serif" font-size="12" fill="#6b7280">100</text>
  <text x="125" y="190" text-anchor="end" font-family="Inter, sans-serif" font-size="12" fill="#6b7280">150</text>
  <text x="125" y="120" text-anchor="end" font-family="Inter, sans-serif" font-size="12" fill="#6b7280">200</text>

  ${barElements}
</svg>
  `.trim();
}

// 5. Parabola / Quadratic Curve
function generateParabolaSvg(title: string): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="100%" height="100%">
  ${getPaperBackground(800, 500)}

  <g transform="translate(400, 45)" text-anchor="middle">
    <rect x="-240" y="-24" width="480" height="42" rx="10" fill="#faf5ff" stroke="#9333ea" stroke-width="1.5" />
    <text font-family="Inter, system-ui, sans-serif" font-size="18" font-weight="700" fill="#581c87">
      ${title || 'Parabolic Curve y = ax² + bx + c'}
    </text>
  </g>

  <!-- Axes Centered (X, Y) -->
  <line x1="100" y1="360" x2="700" y2="360" stroke="#1f2937" stroke-width="2" />
  <line x1="400" y1="420" x2="400" y2="90" stroke="#1f2937" stroke-width="2" />
  <polyline points="395,100 400,85 405,100" fill="#1f2937" />
  <polyline points="690,355 705,360 690,365" fill="#1f2937" />

  <text x="705" y="380" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#111827">X</text>
  <text x="400" y="75" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#111827">Y</text>

  <!-- Parabolic Path -->
  <path d="M 180 360 Q 400 120 620 360" fill="none" stroke="#6366f1" stroke-width="4.5" stroke-linecap="round" />

  <!-- Vertex -->
  <circle cx="400" cy="120" r="6" fill="#ef4444" stroke="#ffffff" stroke-width="2" />
  <text x="400" y="105" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#dc2626">Vertex (h, k)</text>

  <!-- Roots -->
  <circle cx="180" cy="360" r="5" fill="#3b82f6" />
  <circle cx="620" cy="360" r="5" fill="#3b82f6" />
  <text x="180" y="385" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#2563eb">Root x₁</text>
  <text x="620" y="385" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#2563eb">Root x₂</text>
</svg>
  `.trim();
}

// 6. Normal Distribution (Bell Curve)
function generateBellCurveSvg(title: string): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="100%" height="100%">
  ${getPaperBackground(800, 500)}

  <g transform="translate(400, 45)" text-anchor="middle">
    <rect x="-240" y="-24" width="480" height="42" rx="10" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.5" />
    <text font-family="Inter, system-ui, sans-serif" font-size="18" font-weight="700" fill="#15803d">
      ${title || 'Normal Distribution (Gaussian Bell Curve)'}
    </text>
  </g>

  <!-- Base Line -->
  <line x1="120" y1="400" x2="680" y2="400" stroke="#1f2937" stroke-width="2.5" />

  <!-- Bell Curve Shaded Area (68% within 1 SD) -->
  <path d="M 320 400 C 350 400 370 160 400 160 C 430 160 450 400 480 400 Z" fill="#bbf7d0" opacity="0.6" />

  <!-- Bell Curve Path -->
  <path d="M 140 395 C 240 395 320 160 400 160 C 480 160 560 395 660 395" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round" />

  <!-- Mean (μ) -->
  <line x1="400" y1="160" x2="400" y2="400" stroke="#166534" stroke-width="2" stroke-dasharray="4,4" />
  <text x="400" y="425" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" font-weight="800" fill="#166534">μ (Mean)</text>

  <!-- Standard Deviations -->
  <text x="320" y="425" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#4b5563">μ - 1σ</text>
  <text x="480" y="425" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#4b5563">μ + 1σ</text>
  <text x="400" y="270" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#166534">~68.2% of Data</text>
</svg>
  `.trim();
}

// 7. Cost Curves (MC, ATC)
function generateCostCurvesSvg(title: string): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="100%" height="100%">
  ${getPaperBackground(800, 500)}

  <g transform="translate(400, 45)" text-anchor="middle">
    <rect x="-240" y="-24" width="480" height="42" rx="10" fill="#fff7ed" stroke="#ea580c" stroke-width="1.5" />
    <text font-family="Inter, system-ui, sans-serif" font-size="18" font-weight="700" fill="#9a3412">
      ${title || 'Short-Run Cost Curves (MC & ATC)'}
    </text>
  </g>

  <!-- Axes -->
  <line x1="140" y1="420" x2="140" y2="90" stroke="#18181b" stroke-width="2" />
  <line x1="140" y1="420" x2="700" y2="420" stroke="#18181b" stroke-width="2" />

  <text x="140" y="75" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#111827">Cost ($)</text>
  <text x="700" y="445" text-anchor="end" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#111827">Output (Q)</text>

  <!-- ATC Curve (U-Shaped) -->
  <path d="M 200 210 Q 400 370 650 250" fill="none" stroke="#2563eb" stroke-width="4" stroke-linecap="round" />
  <text x="660" y="255" font-family="Inter, sans-serif" font-size="16" font-weight="800" fill="#2563eb">ATC</text>

  <!-- MC Curve (Nike Swoosh crossing ATC minimum) -->
  <path d="M 210 370 Q 320 400 380 340 T 630 130" fill="none" stroke="#dc2626" stroke-width="4" stroke-linecap="round" />
  <text x="640" y="135" font-family="Inter, sans-serif" font-size="16" font-weight="800" fill="#dc2626">MC</text>

  <text x="400" y="460" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#4b5563">
    * MC crosses ATC at its lowest point (Efficient Scale)
  </text>
</svg>
  `.trim();
}

// 8. Flowchart / Process Diagram
function generateFlowchartSvg(title: string): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="100%">
  ${getPaperBackground(800, 480)}

  <g transform="translate(400, 45)" text-anchor="middle">
    <rect x="-240" y="-24" width="480" height="42" rx="10" fill="#f8fafc" stroke="#475569" stroke-width="1.5" />
    <text font-family="Inter, system-ui, sans-serif" font-size="18" font-weight="700" fill="#1e293b">${title}</text>
  </g>

  <!-- 3 Stages: Input -> Process -> Output -->
  <!-- Box 1 -->
  <rect x="100" y="180" width="160" height="90" rx="12" fill="#eff6ff" stroke="#3b82f6" stroke-width="2" />
  <text x="180" y="220" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" font-weight="700" fill="#1e40af">1. Input</text>
  <text x="180" y="245" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" fill="#3b82f6">Data / Prompt</text>

  <!-- Arrow 1 -->
  <line x1="260" y1="225" x2="330" y2="225" stroke="#64748b" stroke-width="3" />
  <polygon points="325,218 340,225 325,232" fill="#64748b" />

  <!-- Box 2 -->
  <rect x="340" y="170" width="160" height="110" rx="12" fill="#f5f3ff" stroke="#8b5cf6" stroke-width="2.5" />
  <text x="420" y="215" text-anchor="middle" font-family="Inter, sans-serif" font-size="16" font-weight="700" fill="#5b21b6">2. Process</text>
  <text x="420" y="240" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" fill="#7c3aed">AI Computation</text>
  <text x="420" y="260" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" fill="#6d28d9">&amp; Research</text>

  <!-- Arrow 2 -->
  <line x1="500" y1="225" x2="570" y2="225" stroke="#64748b" stroke-width="3" />
  <polygon points="565,218 580,225 565,232" fill="#64748b" />

  <!-- Box 3 -->
  <rect x="580" y="180" width="160" height="90" rx="12" fill="#f0fdf4" stroke="#10b981" stroke-width="2" />
  <text x="660" y="220" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" font-weight="700" fill="#065f46">3. Output</text>
  <text x="660" y="245" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" fill="#059669">Verified Result</text>
</svg>
  `.trim();
}

// 9. Generic Concept Curve
function generateGenericConceptSvg(title: string): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="100%" height="100%">
  ${getPaperBackground(800, 500)}

  <g transform="translate(400, 45)" text-anchor="middle">
    <rect x="-240" y="-24" width="480" height="42" rx="10" fill="#f8fafc" stroke="#334155" stroke-width="1.5" />
    <text font-family="Inter, system-ui, sans-serif" font-size="18" font-weight="700" fill="#0f172a">${title}</text>
  </g>

  <!-- Axes -->
  <line x1="140" y1="410" x2="140" y2="100" stroke="#18181b" stroke-width="2.5" />
  <polyline points="135,110 140,95 145,110" fill="#18181b" />
  <line x1="140" y1="410" x2="700" y2="410" stroke="#18181b" stroke-width="2.5" />
  <polyline points="690,405 705,410 690,415" fill="#18181b" />

  <text x="140" y="80" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#1e293b">Y (Impact / Magnitude)</text>
  <text x="700" y="435" text-anchor="end" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#1e293b">X (Time / Input) →</text>

  <!-- S-Curve / Sigmoid Growth Model -->
  <path d="M 160 390 C 300 390 340 180 550 160 L 670 155" fill="none" stroke="#2563eb" stroke-width="4.5" stroke-linecap="round" />

  <!-- Points of interest -->
  <circle cx="250" cy="370" r="6" fill="#ef4444" stroke="#ffffff" stroke-width="2" />
  <text x="250" y="350" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="#dc2626">Inception Phase</text>

  <circle cx="430" cy="240" r="6" fill="#f59e0b" stroke="#ffffff" stroke-width="2" />
  <text x="430" y="220" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="#d97706">Rapid Growth</text>

  <circle cx="610" cy="158" r="6" fill="#10b981" stroke="#ffffff" stroke-width="2" />
  <text x="610" y="140" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="#059669">Maturity / Equilibrium</text>
</svg>
  `.trim();
}
