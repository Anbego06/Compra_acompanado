/**
 * Ilustraciones SVG limpias y de alto contraste para los productos chilenos.
 * Garantizan visibilidad inmediata sin depender de imágenes externas.
 */
export function ProductVisual({ type, emoji = '🛒', alt = '', className = 'w-24 h-24' }) {
  const renderArt = () => {
    switch (type) {
      case 'banana':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
            <rect width="100" height="100" rx="16" fill="#FEF9C3" />
            <path d="M22 65 C36 78, 66 72, 80 34 C84 24, 77 19, 73 25 C62 49, 44 60, 26 56 C19 54, 17 60, 22 65 Z" fill="#FACC15" stroke="#A16207" strokeWidth="2.8" />
            <rect x="74" y="18" width="9" height="9" rx="3" fill="#78350F" />
          </svg>
        );
      case 'emoji':
        return (
          <div className="w-full h-full flex items-center justify-center bg-slate-100 text-5xl select-none" aria-hidden="true">
            {emoji}
          </div>
        );
      case 'milk':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
            <rect width="100" height="100" rx="16" fill="#E0F2FE" />
            <path d="M34 30 L50 18 L66 30 L66 82 L34 82 Z" fill="#FFFFFF" stroke="#1E40AF" strokeWidth="3" strokeLinejoin="round" />
            <rect x="34" y="47" width="32" height="20" fill="#1E40AF" />
            <text x="50" y="61" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800" fontFamily="sans-serif">LECHE</text>
            <rect x="44" y="13" width="12" height="6" rx="2" fill="#1E40AF" />
          </svg>
        );
      case 'bread':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
            <rect width="100" height="100" rx="16" fill="#FEF3C7" />
            <path d="M24 44 C24 28, 76 28, 76 44 L73 78 C73 81, 70 83, 67 83 L33 83 C30 83, 27 81, 27 78 Z" fill="#D97706" stroke="#78350F" strokeWidth="3" />
            <path d="M31 46 C31 35, 69 35, 69 46 L67 76 L33 76 Z" fill="#FFFBEB" />
          </svg>
        );
      case 'apple':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
            <rect width="100" height="100" rx="16" fill="#FEE2E2" />
            <path d="M48 28 C51 17, 60 15, 66 18 C62 24, 55 28, 48 28 Z" fill="#15803D" />
            <path d="M48 29 C47 22, 45 18, 42 15" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M50 31 C34 27, 22 39, 24 58 C26 75, 37 84, 46 82 C49 81, 51 81, 54 82 C63 84, 74 75, 76 58 C78 39, 66 27, 50 31 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="2.5" />
            <ellipse cx="38" cy="48" rx="5" ry="10" transform="rotate(-16 38 48)" fill="#FCA5A5" opacity="0.65" />
          </svg>
        );
      case 'pasta':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
            <rect width="100" height="100" rx="16" fill="#FFEDD5" />
            <rect x="18" y="31" width="64" height="38" rx="8" fill="#C2410C" stroke="#7C2D12" strokeWidth="2.5" />
            <rect x="26" y="39" width="48" height="22" rx="4" fill="#FDE047" />
            <line x1="28" y1="45" x2="72" y2="45" stroke="#CA8A04" strokeWidth="2.2" />
            <line x1="28" y1="50" x2="72" y2="50" stroke="#CA8A04" strokeWidth="2.2" />
            <line x1="28" y1="55" x2="72" y2="55" stroke="#CA8A04" strokeWidth="2.2" />
          </svg>
        );
      case 'rice':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
            <rect width="100" height="100" rx="16" fill="#DCFCE7" />
            <rect x="28" y="18" width="44" height="64" rx="8" fill="#FFFFFF" stroke="#15803D" strokeWidth="3" />
            <rect x="28" y="37" width="44" height="22" fill="#15803D" />
            <text x="50" y="52" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="800" fontFamily="sans-serif">ARROZ</text>
            <text x="50" y="72" textAnchor="middle" fill="#15803D" fontSize="9.5" fontWeight="800" fontFamily="sans-serif">1 KG</text>
          </svg>
        );
      case 'eggs':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
            <rect width="100" height="100" rx="16" fill="#F1F5F9" />
            <rect x="16" y="52" width="68" height="24" rx="7" fill="#B45309" opacity="0.35" stroke="#78350F" strokeWidth="2.5" />
            <ellipse cx="33" cy="48" rx="10" ry="14" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
            <ellipse cx="50" cy="46" rx="10" ry="14" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
            <ellipse cx="67" cy="48" rx="10" ry="14" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
          </svg>
        );
      case 'yogurt':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
            <rect width="100" height="100" rx="16" fill="#DBEAFE" />
            <path d="M28 36 L72 36 L66 78 C65 81 63 83 60 83 L40 83 C37 83 35 81 34 78 Z" fill="#FFFFFF" stroke="#1E40AF" strokeWidth="3" />
            <rect x="24" y="27" width="52" height="10" rx="4" fill="#1E40AF" />
            <circle cx="50" cy="58" r="11" fill="#93C5FD" />
            <text x="50" y="61" textAnchor="middle" fill="#0F172A" fontSize="8" fontWeight="800" fontFamily="sans-serif">NAT</text>
          </svg>
        );
      case 'oil':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
            <rect width="100" height="100" rx="16" fill="#FEF9C3" />
            <rect x="43" y="14" width="14" height="9" rx="3" fill="#B91C1C" />
            <path d="M44 23 L56 23 L64 38 L64 78 C64 81 61 84 58 84 L42 84 C39 84 36 81 36 78 L36 38 Z" fill="#FACC15" stroke="#A16207" strokeWidth="2.8" />
            <rect x="38" y="48" width="24" height="18" rx="3" fill="#FFFFFF" />
            <circle cx="50" cy="57" r="5" fill="#EA580C" />
          </svg>
        );
      case 'cheese':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
            <rect width="100" height="100" rx="16" fill="#FEF3C7" />
            <path d="M18 62 L58 26 L82 44 L82 70 L18 70 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="45" cy="56" r="4.5" fill="#D97706" />
            <circle cx="62" cy="50" r="3.5" fill="#D97706" />
            <circle cx="68" cy="61" r="4" fill="#D97706" />
          </svg>
        );
      case 'tomato':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
            <rect width="100" height="100" rx="16" fill="#FEE2E2" />
            <circle cx="42" cy="58" r="20" fill="#DC2626" stroke="#991B1B" strokeWidth="2.5" />
            <circle cx="64" cy="56" r="18" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="2.5" />
            <path d="M42 38 L37 32 M42 38 L47 32 M42 38 L42 30" stroke="#15803D" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M64 38 L59 32 M64 38 L69 32 M64 38 L64 30" stroke="#15803D" strokeWidth="3.2" strokeLinecap="round" />
          </svg>
        );
      case 'tea':
      default:
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
            <rect width="100" height="100" rx="16" fill="#F3E8FF" />
            <rect x="22" y="28" width="56" height="46" rx="8" fill="#7C2D12" stroke="#451A03" strokeWidth="3" />
            <circle cx="50" cy="51" r="14" fill="#FEF3C7" />
            <text x="50" y="55" textAnchor="middle" fill="#7C2D12" fontSize="12" fontWeight="800" fontFamily="sans-serif">TÉ</text>
          </svg>
        );
    }
  };

  return (
    <div
      className={`shrink-0 overflow-hidden rounded-2xl border-2 border-slate-200 bg-white ${className}`}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
    >
      {renderArt()}
    </div>
  );
}
