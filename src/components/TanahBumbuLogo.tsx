import React, { useState } from 'react';

interface TanahBumbuLogoProps {
  className?: string;
  size?: number;
  src?: string;
}

const DEFAULT_LOGO_URL = "https://res.cloudinary.com/nwddydv8/image/upload/v1785987287/copy_of_gkl23_tanah_bumbu_-_koleksilogocom_ennszk.png";

export const TanahBumbuLogo: React.FC<TanahBumbuLogoProps> = ({ 
  className = "w-10 h-10", 
  size,
  src = DEFAULT_LOGO_URL
}) => {
  const [imgError, setImgError] = useState(false);
  const style = size ? { width: `${size}px`, height: `${size}px` } : undefined;

  if (src && !imgError) {
    return (
      <img 
        src={src} 
        alt="Logo Resmi Kabupaten Tanah Bumbu" 
        onError={() => setImgError(true)}
        className={`object-contain shrink-0 ${className}`}
        style={style}
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <svg 
      viewBox="0 0 200 240" 
      className={className} 
      style={style}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Logo Resmi Kabupaten Tanah Bumbu"
    >
      <defs>
        <filter id="logo-shadow" x="-8%" y="-8%" width="116%" height="116%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodOpacity="0.25"/>
        </filter>
      </defs>

      <g filter="url(#logo-shadow)">
        {/* 1. Outer Black Shield Frame */}
        <path 
          d="M 10 8 H 190 V 132 C 190 190, 100 234, 100 234 C 100 234, 10 190, 10 132 Z" 
          fill="#111111" 
        />
        
        {/* 2. Yellow Golden Frame */}
        <path 
          d="M 16 14 H 184 V 130 C 184 184, 100 226, 100 226 C 100 226, 16 184, 16 130 Z" 
          fill="#ffd500" 
        />

        {/* 3. Inner Thin Black Border */}
        <path 
          d="M 21 19 H 179 V 128 C 179 180, 100 220, 100 220 C 100 220, 21 180, 21 128 Z" 
          fill="#111111" 
        />

        {/* 4. Main Green Background */}
        <path 
          d="M 24 22 H 176 V 126 C 176 176, 100 215, 100 215 C 100 215, 24 176, 24 126 Z" 
          fill="#52b738" 
        />

        {/* 5. Top Red Banner Block */}
        <path 
          d="M 24 22 H 176 V 70 H 24 Z" 
          fill="#b71c1c" 
        />
        <line x1="24" y1="70" x2="176" y2="70" stroke="#111111" strokeWidth="2.5" />

        {/* 6. Text: TANAH BUMBU */}
        <text 
          x="100" 
          y="56" 
          fontFamily="'Arial Narrow', Impact, 'Arial Black', sans-serif" 
          fontWeight="900" 
          fontSize="23" 
          fill="#ffffff" 
          textAnchor="middle" 
          letterSpacing="0.5"
        >
          TANAH BUMBU
        </text>

        {/* 7. Yellow 5-Pointed Star */}
        <polygon 
          points="100,74 102.6,81.5 110.5,81.5 104.1,86.2 106.5,93.5 100,89 93.5,93.5 95.9,86.2 89.5,81.5 97.4,81.5" 
          fill="#ffd500" 
          stroke="#111111" 
          strokeWidth="0.8" 
        />

        {/* 8. Mountain Peaks (Black Twin Mountains) */}
        <polygon points="40,136 78,98 116,136" fill="#1e1e1e" stroke="#111111" strokeWidth="1" />
        <polygon points="84,136 122,96 160,136" fill="#111111" stroke="#111111" strokeWidth="1" />

        {/* 9. Blue Sea Area & White Waves */}
        <rect x="36" y="136" width="128" height="36" fill="#2979ff" />
        <g stroke="#ffffff" strokeWidth="1.8" fill="none" strokeLinecap="round">
          <path d="M 36 142 Q 52 138, 68 142 T 100 142 T 132 142 T 164 142" />
          <path d="M 36 149 Q 52 145, 68 149 T 100 149 T 132 149 T 164 149" />
          <path d="M 36 156 Q 52 152, 68 156 T 100 156 T 132 156 T 164 156" />
          <path d="M 36 163 Q 52 159, 68 163 T 100 163 T 132 163 T 164 163" />
        </g>

        {/* 10. Indonesian Flag at Mast Peak */}
        <line x1="100" y1="89" x2="100" y2="108" stroke="#ffffff" strokeWidth="1.8" />
        <rect x="100" y="89" width="12" height="4.5" fill="#d50000" stroke="#111111" strokeWidth="0.4" />
        <rect x="100" y="93.5" width="12" height="4.5" fill="#ffffff" stroke="#111111" strokeWidth="0.4" />

        {/* 11. White Sailboat (Perahu Layar Katir) */}
        {/* Main Sails Layer */}
        <path d="M 100 102 L 70 136 H 130 Z" fill="#ffffff" stroke="#111111" strokeWidth="1.2" />
        <path d="M 100 102 L 100 136 H 125 Z" fill="#f5f5f5" stroke="#111111" strokeWidth="0.8" />
        <path d="M 100 108 L 100 136 H 115 Z" fill="#e0e0e0" stroke="#111111" strokeWidth="0.5" />
        
        {/* Boat Hull */}
        <polygon points="72,136 128,136 116,160 84,160" fill="#1565c0" stroke="#111111" strokeWidth="1.5" />
        <line x1="84" y1="148" x2="116" y2="148" stroke="#ffffff" strokeWidth="1.5" />
        <polygon points="90,148 110,148 100,160" fill="#d50000" />

        {/* 12. Crossed Black Sticks behind Ribbon */}
        <line x1="60" y1="180" x2="140" y2="198" stroke="#111111" strokeWidth="2" strokeLinecap="round" />
        <line x1="140" y1="180" x2="60" y2="198" stroke="#111111" strokeWidth="2" strokeLinecap="round" />

        {/* 13. Golden Rice Stalk (Padi - Left) */}
        <g stroke="#111111" strokeWidth="0.8">
          <path d="M 52,176 C 36,146 45,108 76,86" fill="none" stroke="#fbc02d" strokeWidth="2.5" />
          <circle cx="76" cy="86" r="3.5" fill="#fbc02d" />
          <circle cx="68" cy="92" r="3.5" fill="#fbc02d" />
          <circle cx="60" cy="100" r="3.5" fill="#fbc02d" />
          <circle cx="53" cy="110" r="3.5" fill="#fbc02d" />
          <circle cx="47" cy="122" r="3.5" fill="#fbc02d" />
          <circle cx="44" cy="136" r="3.5" fill="#fbc02d" />
          <circle cx="45" cy="150" r="3.5" fill="#fbc02d" />
          <circle cx="48" cy="164" r="3.5" fill="#fbc02d" />
        </g>

        {/* 14. Cotton Stalk (Kapas - Right) */}
        <g stroke="#111111" strokeWidth="0.8">
          <path d="M 148,176 C 164,146 155,108 124,86" fill="none" stroke="#2e7d32" strokeWidth="2.5" />
          {/* Cotton bolls with green calyxes */}
          <g fill="#2e7d32">
            <path d="M 121,83 L 127,89 L 124,86 Z" />
            <path d="M 129,89 L 135,95 L 132,92 Z" />
            <path d="M 137,97 L 143,103 L 140,100 Z" />
            <path d="M 144,107 L 150,113 L 147,110 Z" />
            <path d="M 149,119 L 155,125 L 153,122 Z" />
            <path d="M 151,133 L 157,139 L 155,136 Z" />
            <path d="M 150,147 L 156,153 L 154,150 Z" />
          </g>
          <circle cx="124" cy="86" r="4.2" fill="#ffffff" />
          <circle cx="132" cy="92" r="4.2" fill="#ffffff" />
          <circle cx="140" cy="100" r="4.2" fill="#ffffff" />
          <circle cx="147" cy="110" r="4.2" fill="#ffffff" />
          <circle cx="153" cy="122" r="4.2" fill="#ffffff" />
          <circle cx="155" cy="136" r="4.2" fill="#ffffff" />
          <circle cx="154" cy="150" r="4.2" fill="#ffffff" />
          <circle cx="151" cy="164" r="4.2" fill="#ffffff" />
        </g>

        {/* 15. Ribbon Ends (Left & Right Folded Tails) */}
        <polygon points="26,192 48,185 48,208 28,202 Z" fill="#e0e0e0" stroke="#111111" strokeWidth="1.2" />
        <polygon points="174,192 152,185 152,208 172,202 Z" fill="#e0e0e0" stroke="#111111" strokeWidth="1.2" />

        {/* 16. Main White Banner */}
        <polygon points="44,185 156,185 148,208 52,208" fill="#ffffff" stroke="#111111" strokeWidth="1.8" />

        {/* 17. Ribbon Text: BERSUJUD */}
        <text 
          x="100" 
          y="202" 
          fontFamily="'Arial Narrow', Impact, 'Arial Black', sans-serif" 
          fontWeight="900" 
          fontSize="15" 
          fill="#111111" 
          textAnchor="middle" 
          letterSpacing="2"
        >
          BERSUJUD
        </text>
      </g>
    </svg>
  );
};

