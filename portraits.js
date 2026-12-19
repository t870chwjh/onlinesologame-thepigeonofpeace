/* ============================================================================
 * 《和平鴿》Peace Pigeon — Stylized Cyber-Noir SVG Character Portraits
 * Crisp vector busts with rim lighting matching each character's palette.
 * ============================================================================ */
(function (global) {
  'use strict';

  const PP = (global.PeacePigeon = global.PeacePigeon || {});

  const CHARACTER_META = {
    narrator: { name: '旁白', role: '', color: '#94a3b8', pitch: 0 },
    player: { name: '探員（你）', role: 'AGENT', color: '#45d1ff', pitch: 510 },
    hayakawa: { name: '早川翔', role: 'DETECTIVE', color: '#f0a830', pitch: 310 },
    shiina: { name: '椎名千里惠', role: 'OFFICER', color: '#f27d8e', pitch: 640 },
    tanaka: { name: '田中翔太', role: 'CAPTAIN', color: '#60a5fa', pitch: 260 },
    okamoto: { name: '岡本衫', role: 'FORENSICS', color: '#a78bfa', pitch: 370 },
    aoi: { name: '蒼井夙', role: 'INTERN / A2', color: '#2dd4bf', pitch: 480 },
    lan: { name: '藍井汐', role: 'EX-CAPTAIN', color: '#f87171', pitch: 390 },
    pigeon: { name: '白鴿組織', role: 'HIJACK SIGNAL', color: '#ef4444', pitch: 210 },
    ai: { name: '智慧助理', role: 'AI SYSTEM', color: '#38bdf8', pitch: 760 },
    radio: { name: '對講機', role: 'COMMS', color: '#fbbf24', pitch: 590 }
  };

  function getPortraitSvg(id, mood = 'normal') {
    switch (id) {
      case 'hayakawa':
        return `
        <svg viewBox="0 0 260 360" xmlns="http://www.w3.org/2000/svg" aria-label="早川翔">
          <defs>
            <linearGradient id="hkCoat" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#1e2f4d"/>
              <stop offset="100%" stop-color="#0b1322"/>
            </linearGradient>
            <linearGradient id="hkRim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#f0a830" stop-opacity="0.8"/>
              <stop offset="50%" stop-color="#f0a830" stop-opacity="0"/>
            </linearGradient>
            <radialGradient id="hkGlow" cx="50%" cy="35%" r="55%">
              <stop offset="0%" stop-color="#f0a830" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#f0a830" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <ellipse cx="130" cy="140" rx="110" ry="120" fill="url(#hkGlow)"/>
          <!-- Shoulders & Trench/Jacket -->
          <path d="M22 360 C24 275, 58 242, 98 228 L162 228 C202 242, 236 275, 238 360 Z" fill="url(#hkCoat)" stroke="#f0a830" stroke-opacity="0.28" stroke-width="2"/>
          <!-- Collar lapels -->
          <path d="M92 228 L130 288 L112 318 L72 252 Z" fill="#132038"/>
          <path d="M168 228 L130 288 L148 318 L188 252 Z" fill="#132038"/>
          <path d="M114 232 L130 286 L146 232 Z" fill="#d8dee9"/>
          <!-- Dark tie / undershirt -->
          <path d="M124 248 L136 248 L139 320 L130 335 L121 320 Z" fill="#1e293b"/>
          <!-- Neck -->
          <rect x="110" y="190" width="40" height="44" rx="10" fill="#d7b398"/>
          <path d="M110 198 C122 212, 138 212, 150 198 L150 218 L110 218 Z" fill="#b78f73" opacity="0.5"/>
          <!-- Head -->
          <path d="M84 128 C84 82, 176 82, 176 128 C176 168, 158 206, 130 210 C102 206, 84 168, 84 128 Z" fill="#e2bfa5"/>
          <!-- Jaw rim light -->
          <path d="M85 130 C85 168, 102 206, 128 210" fill="none" stroke="#f0a830" stroke-width="2.5" stroke-opacity="0.55"/>
          <!-- Hair -->
          <path d="M78 134 C72 86, 98 54, 132 54 C168 54, 188 86, 182 132 C176 112, 166 96, 150 88 C136 104, 118 100, 104 90 C92 104, 86 118, 78 134 Z" fill="#141c2c"/>
          <path d="M96 72 L86 118 M124 62 L114 98 M152 68 L164 108" stroke="#f0a830" stroke-width="1.5" stroke-opacity="0.25"/>
          <!-- Brows & Eyes -->
          <path d="M98 132 L120 135" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M162 132 L140 135" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/>
          <ellipse cx="110" cy="145" rx="6.5" ry="4.2" fill="#0f172a"/>
          <ellipse cx="150" cy="145" rx="6.5" ry="4.2" fill="#0f172a"/>
          <circle cx="112" cy="144" r="1.4" fill="#fde68a"/>
          <circle cx="152" cy="144" r="1.4" fill="#fde68a"/>
          <!-- Nose & Mouth -->
          <path d="M130 144 L128 168 L134 170" fill="none" stroke="#b68c70" stroke-width="2" stroke-linecap="round"/>
          <path d="${mood === 'tense' ? 'M116 186 Q130 180 144 186' : 'M118 184 Q130 188 142 183'}" fill="none" stroke="#7c523e" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Police Badge hint -->
          <rect x="74" y="276" width="16" height="10" rx="2" fill="#f0a830" opacity="0.8"/>
          <path d="M22 360 C24 275, 58 242, 98 228" fill="none" stroke="url(#hkRim)" stroke-width="4"/>
        </svg>`;

      case 'shiina':
        return `
        <svg viewBox="0 0 260 360" xmlns="http://www.w3.org/2000/svg" aria-label="椎名千里惠">
          <defs>
            <linearGradient id="shCoat" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#1e3a5f"/>
              <stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
            <radialGradient id="shGlow" cx="50%" cy="35%" r="55%">
              <stop offset="0%" stop-color="#f27d8e" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#f27d8e" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <ellipse cx="130" cy="145" rx="110" ry="120" fill="url(#shGlow)"/>
          <!-- Back hair -->
          <path d="M74 128 C72 80, 96 58, 130 58 C164 58, 188 80, 186 128 L194 226 C172 238, 88 238, 66 226 Z" fill="#231926"/>
          <!-- Shoulders & Uniform -->
          <path d="M34 360 C38 278, 68 246, 102 232 L158 232 C192 246, 222 278, 226 360 Z" fill="url(#shCoat)" stroke="#f27d8e" stroke-opacity="0.3" stroke-width="2"/>
          <path d="M106 232 L130 282 L154 232 Z" fill="#f1f5f9"/>
          <path d="M124 252 L136 252 L130 292 Z" fill="#f27d8e"/>
          <!-- Neck -->
          <rect x="114" y="192" width="32" height="44" rx="10" fill="#f1d3c2"/>
          <!-- Head -->
          <path d="M88 134 C88 92, 172 92, 172 134 C172 172, 155 204, 130 207 C105 204, 88 172, 88 134 Z" fill="#f5dccd"/>
          <!-- Cheek blush -->
          <ellipse cx="104" cy="164" rx="8" ry="4" fill="#f27d8e" opacity="0.26"/>
          <ellipse cx="156" cy="164" rx="8" ry="4" fill="#f27d8e" opacity="0.26"/>
          <!-- Bangs & Hairpin -->
          <path d="M82 136 C82 86, 104 62, 130 62 C156 62, 178 86, 178 136 C166 112, 154 102, 144 96 C138 118, 122 118, 114 96 C102 104, 92 116, 82 136 Z" fill="#2d1f31"/>
          <rect x="150" y="96" width="18" height="4.5" rx="2" transform="rotate(20 159 98)" fill="#f27d8e"/>
          <!-- Eyes -->
          <path d="M100 135 Q110 130 120 135" fill="none" stroke="#2d1f31" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M140 135 Q150 130 160 135" fill="none" stroke="#2d1f31" stroke-width="2.5" stroke-linecap="round"/>
          <ellipse cx="110" cy="148" rx="7" ry="6.2" fill="#1e1b2e"/>
          <ellipse cx="150" cy="148" rx="7" ry="6.2" fill="#1e1b2e"/>
          <circle cx="112" cy="146" r="2.2" fill="#fbcfe8"/>
          <circle cx="152" cy="146" r="2.2" fill="#fbcfe8"/>
          <!-- Mouth -->
          <path d="${mood === 'tense' ? 'M122 182 Q130 178 138 182' : 'M120 178 Q130 187 140 178'}" fill="none" stroke="#be6a78" stroke-width="2.4" stroke-linecap="round"/>
          ${mood === 'bandaged' ? `
          <!-- Bandaged right hand hint -->
          <rect x="64" y="294" width="38" height="46" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
          <path d="M64 310 L102 310 M64 324 L102 324" stroke="#cbd5e1" stroke-width="2"/>` : ''}
        </svg>`;

      case 'tanaka':
        return `
        <svg viewBox="0 0 260 360" xmlns="http://www.w3.org/2000/svg" aria-label="田中翔太">
          <path d="M14 360 C16 268, 56 234, 98 220 L162 220 C204 234, 244 268, 246 360 Z" fill="#10213a" stroke="#60a5fa" stroke-opacity="0.35" stroke-width="2"/>
          <!-- 3 white rank stripes on shoulders -->
          <g fill="#f8fafc" opacity="0.92">
            <rect x="44" y="246" width="24" height="4" rx="2" transform="rotate(-18 56 248)"/>
            <rect x="47" y="254" width="24" height="4" rx="2" transform="rotate(-18 59 256)"/>
            <rect x="50" y="262" width="24" height="4" rx="2" transform="rotate(-18 62 264)"/>
            <rect x="192" y="246" width="24" height="4" rx="2" transform="rotate(18 204 248)"/>
            <rect x="189" y="254" width="24" height="4" rx="2" transform="rotate(18 201 256)"/>
            <rect x="186" y="262" width="24" height="4" rx="2" transform="rotate(18 198 264)"/>
          </g>
          <rect x="108" y="188" width="44" height="40" rx="8" fill="#cca588"/>
          <path d="M84 122 C84 78, 176 78, 176 122 C176 168, 162 204, 130 208 C98 204, 84 168, 84 122 Z" fill="#d9b296"/>
          <path d="M82 118 C80 74, 102 58, 130 58 C158 58, 180 74, 178 118 C166 96, 150 86, 130 86 C110 86, 94 96, 82 118 Z" fill="#1e293b"/>
          <path d="M98 128 L120 130 M140 130 L162 128" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
          <circle cx="110" cy="144" r="4.5" fill="#0f172a"/>
          <circle cx="150" cy="144" r="4.5" fill="#0f172a"/>
          <path d="M116 182 L144 182" stroke="#7c523e" stroke-width="3" stroke-linecap="round"/>
        </svg>`;

      case 'okamoto':
        return `
        <svg viewBox="0 0 260 360" xmlns="http://www.w3.org/2000/svg" aria-label="岡本衫">
          <defs>
            <radialGradient id="okGlow" cx="50%" cy="35%" r="55%">
              <stop offset="0%" stop-color="${mood === 'villain' ? '#ef4444' : '#a78bfa'}" stop-opacity="0.26"/>
              <stop offset="100%" stop-color="#000" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <ellipse cx="130" cy="140" rx="112" ry="122" fill="url(#okGlow)"/>
          <!-- Lab coat / dark silhouette -->
          <path d="M26 360 C30 276, 62 244, 100 230 L160 230 C198 244, 230 276, 234 360 Z" fill="${mood === 'villain' ? '#14131c' : '#d6dce6'}" stroke="${mood === 'villain' ? '#ef4444' : '#a78bfa'}" stroke-opacity="0.35" stroke-width="2"/>
          <path d="M104 230 L130 302 L156 230 Z" fill="#1e293b"/>
          <rect x="112" y="190" width="36" height="44" rx="10" fill="${mood === 'villain' ? '#b0917e' : '#e4c7b3'}"/>
          <path d="M88 130 C88 86, 172 86, 172 130 C172 170, 155 206, 130 208 C105 206, 88 170, 88 130 Z" fill="${mood === 'villain' ? '#b99683' : '#ead0be'}"/>
          <!-- Hair -->
          <path d="M82 128 C80 78, 106 58, 134 58 C162 58, 182 82, 178 130 C168 106, 150 92, 128 96 C110 98, 94 108, 82 128 Z" fill="#1c2230"/>
          <!-- Glasses -->
          <g fill="${mood === 'villain' ? 'rgba(255,255,255,0.22)' : 'rgba(167,139,250,0.14)'}" stroke="${mood === 'villain' ? '#f8fafc' : '#475569'}" stroke-width="2.4">
            <rect x="95" y="136" width="28" height="18" rx="4"/>
            <rect x="137" y="136" width="28" height="18" rx="4"/>
            <line x1="123" y1="145" x2="137" y2="145"/>
          </g>
          ${mood === 'villain' ? '' : '<circle cx="109" cy="145" r="3" fill="#0f172a"/><circle cx="151" cy="145" r="3" fill="#0f172a"/>'}
          <!-- Sly smile -->
          <path d="M116 182 Q132 190 146 179" fill="none" stroke="${mood === 'villain' ? '#fca5a5' : '#7c523e'}" stroke-width="2.4" stroke-linecap="round"/>
        </svg>`;

      case 'aoi':
      case 'lan':
        const isLan = id === 'lan';
        const rim = isLan ? '#f87171' : '#2dd4bf';
        return `
        <svg viewBox="0 0 260 360" xmlns="http://www.w3.org/2000/svg" aria-label="${isLan ? '藍井汐' : '蒼井夙'}">
          <defs>
            <radialGradient id="aoGlow" cx="50%" cy="35%" r="55%">
              <stop offset="0%" stop-color="${rim}" stop-opacity="0.26"/>
              <stop offset="100%" stop-color="${rim}" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <ellipse cx="130" cy="140" rx="110" ry="120" fill="url(#aoGlow)"/>
          <path d="M32 360 C36 276, 66 244, 102 232 L158 232 C194 244, 224 276, 228 360 Z" fill="${isLan ? '#18181f' : '#e2e8f0'}" stroke="${rim}" stroke-opacity="0.4" stroke-width="2"/>
          <path d="M106 232 L130 286 L154 232 Z" fill="#0f172a"/>
          <rect x="114" y="192" width="32" height="42" rx="10" fill="#e6cfbe"/>
          <path d="M90 132 C90 88, 170 88, 170 132 C170 172, 152 204, 130 206 C108 204, 90 172, 90 132 Z" fill="#eed8c8"/>
          <path d="M84 134 C82 82, 106 58, 132 58 C158 58, 180 82, 176 134 C166 108, 150 96, 130 98 C112 100, 96 112, 84 134 Z" fill="${isLan ? '#0f172a' : '#26384c'}"/>
          <ellipse cx="111" cy="146" rx="5.5" ry="4.5" fill="${rim}" opacity="0.85"/>
          <ellipse cx="149" cy="146" rx="5.5" ry="4.5" fill="${rim}" opacity="0.85"/>
          <circle cx="111" cy="146" r="2.2" fill="#020617"/>
          <circle cx="149" cy="146" r="2.2" fill="#020617"/>
          <path d="${isLan ? 'M116 184 Q130 192 145 180' : 'M120 182 L140 182'}" fill="none" stroke="#6b4f3d" stroke-width="2.2" stroke-linecap="round"/>
          ${!isLan ? '<text x="130" y="316" text-anchor="middle" fill="#0f172a" font-family="monospace" font-size="12" font-weight="bold">A2 // OFFLINE</text>' : ''}
        </svg>`;

      case 'pigeon':
        return `
        <svg viewBox="0 0 280 320" xmlns="http://www.w3.org/2000/svg" aria-label="白鴿組織">
          <defs>
            <radialGradient id="pgGlow" cx="50%" cy="46%" r="48%">
              <stop offset="0%" stop-color="#ef4444" stop-opacity="0.35"/>
              <stop offset="100%" stop-color="#ef4444" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <circle cx="140" cy="150" r="118" fill="url(#pgGlow)"/>
          <circle cx="140" cy="150" r="88" fill="none" stroke="#f8fafc" stroke-opacity="0.3" stroke-dasharray="6 8"/>
          <!-- Geometric Origami Pigeon -->
          <g fill="none" stroke="#f8fafc" stroke-width="2.4" stroke-linejoin="round">
            <path d="M58 128 L128 112 L152 152 L98 186 Z" fill="rgba(255,255,255,0.12)"/>
            <path d="M128 112 L182 88 L206 104 L168 126 Z" fill="rgba(255,255,255,0.18)"/>
            <path d="M152 152 L212 168 L178 196 L122 182 Z" fill="rgba(239,68,68,0.18)"/>
            <path d="M98 186 L74 226 L128 206 L122 182 Z" fill="rgba(255,255,255,0.08)"/>
          </g>
          <text x="140" y="274" text-anchor="middle" fill="#fca5a5" font-family="monospace" font-size="13" letter-spacing="3">WHITE PIGEON</text>
        </svg>`;

      default:
        return '';
    }
  }

  PP.CHARACTER_META = CHARACTER_META;
  PP.getPortraitSvg = getPortraitSvg;
})(window);
