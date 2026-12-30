const ARTWORK_LAYERS = {
  ecommerce: [
    {
      z: 0,
      svg: (
        <>
          <rect x="14" y="18" width="560" height="380" rx="28" fill="#0A1145" opacity=".16" />
          <rect width="560" height="380" rx="28" fill="#0A1145" />
          <rect x="16" y="52" width="528" height="312" rx="16" fill="#1B2FE0" />
          <circle cx="34" cy="27" r="8" fill="#FFB726" />
          <circle cx="60" cy="27" r="8" fill="#C5CEFB" />
          <circle cx="86" cy="27" r="8" fill="#C5CEFB" />
        </>
      ),
    },
    {
      z: 70,
      svg: (
        <>
          <rect x="36" y="74" width="326" height="92" rx="16" fill="#FFB726" />
          <rect x="58" y="98" width="150" height="15" rx="7" fill="#0A1145" />
          <rect x="58" y="124" width="96" height="15" rx="7" fill="#0A1145" />
          <path d="M282 92h38l6 56h-50z" fill="#0A1145" />
          <path d="M290 92c0-22 22-22 22 0" fill="none" stroke="#0A1145" strokeWidth="5" />
        </>
      ),
    },
    {
      z: 130,
      svg: (
        <>
          <g fill="#EEF1FB">
            <rect x="36" y="184" width="100" height="160" rx="16" />
            <rect x="149" y="184" width="100" height="160" rx="16" />
            <rect x="262" y="184" width="100" height="160" rx="16" />
          </g>
          <path d="M64 268l8-48h28l8 48z" fill="#1B2FE0" />
          <path d="M190 214h18v14c12 4 14 12 14 20v24h-46v-24c0-8 2-16 14-20z" fill="#FFB726" />
          <path d="M282 232l20-18h20l20 18-10 11-6-5v36h-28v-36l-6 5z" fill="#0A1145" />
          <g fill="#0A1145">
            <rect x="52" y="290" width="58" height="10" rx="5" />
            <rect x="165" y="290" width="58" height="10" rx="5" />
            <rect x="278" y="290" width="58" height="10" rx="5" />
          </g>
          <g fill="#1B2FE0">
            <rect x="52" y="312" width="34" height="14" rx="7" />
            <rect x="165" y="312" width="34" height="14" rx="7" />
            <rect x="278" y="312" width="34" height="14" rx="7" />
          </g>
        </>
      ),
    },
    {
      z: 205,
      svg: (
        <>
          <rect x="384" y="74" width="146" height="270" rx="18" fill="#fff" />
          <g fill="#C5CEFB">
            <rect x="400" y="94" width="34" height="34" rx="9" />
            <rect x="400" y="142" width="34" height="34" rx="9" />
            <rect x="400" y="190" width="34" height="34" rx="9" />
          </g>
          <g fill="#0A1145">
            <rect x="446" y="100" width="66" height="9" rx="4" />
            <rect x="446" y="148" width="52" height="9" rx="4" />
            <rect x="446" y="196" width="60" height="9" rx="4" />
          </g>
          <rect x="400" y="246" width="112" height="3" fill="#C5CEFB" />
          <rect x="400" y="264" width="44" height="12" rx="6" fill="#0A1145" />
          <rect x="478" y="264" width="34" height="12" rx="6" fill="#0A1145" />
          <rect x="400" y="294" width="112" height="34" rx="11" fill="#FFB726" />
        </>
      ),
    },
    {
      z: 275,
      svg: (
        <g transform="rotate(-7 470 60)">
          <rect x="392" y="6" width="160" height="98" rx="16" fill="#FFB726" />
          <rect x="392" y="28" width="160" height="19" fill="#0A1145" />
          <rect x="408" y="68" width="62" height="11" rx="5" fill="#0A1145" />
          <circle cx="520" cy="76" r="14" fill="#1B2FE0" />
          <circle cx="502" cy="76" r="14" fill="#0A1145" />
        </g>
      ),
    },
  ],
  tasks: [
    {
      z: 0,
      svg: (
        <>
          <rect x="14" y="18" width="560" height="380" rx="28" fill="#0A1145" opacity=".16" />
          <rect width="560" height="380" rx="28" fill="#1B2FE0" />
          <rect x="24" y="24" width="170" height="18" rx="9" fill="#EEF1FB" />
          <circle cx="520" cy="33" r="13" fill="#FFB726" />
          <circle cx="496" cy="33" r="13" fill="#EEF1FB" />
        </>
      ),
    },
    {
      z: 60,
      svg: (
        <>
          <g fill="#0A1145">
            <rect x="24" y="64" width="160" height="292" rx="18" />
            <rect x="200" y="64" width="160" height="292" rx="18" />
            <rect x="376" y="64" width="160" height="292" rx="18" />
          </g>
          <g fill="#C5CEFB">
            <rect x="42" y="82" width="62" height="11" rx="5" />
            <rect x="218" y="82" width="48" height="11" rx="5" />
            <rect x="394" y="82" width="56" height="11" rx="5" />
          </g>
        </>
      ),
    },
    {
      z: 125,
      svg: (
        <>
          <g fill="#EEF1FB">
            <rect x="38" y="108" width="132" height="72" rx="13" />
            <rect x="38" y="192" width="132" height="58" rx="13" />
            <rect x="214" y="108" width="132" height="58" rx="13" />
            <rect x="390" y="108" width="132" height="72" rx="13" />
            <rect x="390" y="192" width="132" height="72" rx="13" />
            <rect x="390" y="276" width="132" height="58" rx="13" />
          </g>
          <g fill="#1B2FE0">
            <rect x="52" y="124" width="82" height="10" rx="5" />
            <rect x="52" y="208" width="66" height="10" rx="5" />
            <rect x="228" y="124" width="82" height="10" rx="5" />
            <rect x="404" y="124" width="66" height="10" rx="5" />
            <rect x="404" y="208" width="82" height="10" rx="5" />
            <rect x="404" y="292" width="58" height="10" rx="5" />
          </g>
          <g fill="none" stroke="#1B2FE0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M404 156l6 6 11-13M404 240l6 6 11-13M404 314l6 6 11-13" />
          </g>
        </>
      ),
    },
    {
      z: 225,
      svg: (
        <g transform="rotate(-10 280 240)">
          <rect x="206" y="186" width="156" height="98" rx="16" fill="#FFB726" />
          <rect x="224" y="206" width="104" height="12" rx="6" fill="#0A1145" />
          <rect x="224" y="228" width="70" height="12" rx="6" fill="#0A1145" />
          <circle cx="236" cy="260" r="10" fill="#1B2FE0" />
          <circle cx="254" cy="260" r="10" fill="#EEF1FB" />
        </g>
      ),
    },
    {
      z: 285,
      svg: (
        <>
          <path d="M346 252l16 74 18-24 29-5z" fill="#0A1145" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
          <g transform="translate(20 -26)">
            <rect width="122" height="62" rx="18" fill="#fff" />
            <circle cx="34" cy="31" r="12" fill="none" stroke="#1B2FE0" strokeWidth="7" />
            <path d="M46 31h46M80 31v13M92 31v10" fill="none" stroke="#1B2FE0" strokeWidth="7" strokeLinecap="round" />
          </g>
        </>
      ),
    },
  ],
  institute: [
    {
      z: 0,
      svg: (
        <>
          <rect x="14" y="18" width="560" height="380" rx="28" fill="#0A1145" opacity=".16" />
          <rect width="560" height="380" rx="28" fill="#FFB726" />
          <rect x="16" y="52" width="528" height="312" rx="16" fill="#0A1145" />
          <circle cx="34" cy="27" r="8" fill="#0A1145" />
          <circle cx="60" cy="27" r="8" fill="#0A1145" />
          <circle cx="86" cy="27" r="8" fill="#0A1145" />
        </>
      ),
    },
    {
      z: 65,
      svg: (
        <>
          <circle cx="186" cy="222" r="118" fill="#1B2FE0" />
          <rect x="40" y="318" width="292" height="26" rx="6" fill="#C5CEFB" />
        </>
      ),
    },
    {
      z: 130,
      svg: (
        <>
          <path d="M186 104l122 56H64z" fill="#FFB726" />
          <rect x="74" y="168" width="224" height="16" fill="#EEF1FB" />
          <g fill="#EEF1FB">
            <rect x="86" y="190" width="22" height="112" />
            <rect x="128" y="190" width="22" height="112" />
            <rect x="222" y="190" width="22" height="112" />
            <rect x="264" y="190" width="22" height="112" />
          </g>
          <path d="M168 302v-66c0-24 36-24 36 0v66z" fill="#FFB726" />
          <rect x="64" y="304" width="244" height="14" fill="#EEF1FB" />
        </>
      ),
    },
    {
      z: 200,
      svg: (
        <>
          <g fill="#fff">
            <rect x="352" y="116" width="174" height="66" rx="15" />
            <rect x="352" y="194" width="174" height="66" rx="15" />
            <rect x="352" y="272" width="174" height="66" rx="15" />
          </g>
          <g fill="#1B2FE0">
            <rect x="366" y="130" width="38" height="38" rx="10" />
            <rect x="366" y="208" width="38" height="38" rx="10" />
            <rect x="366" y="286" width="38" height="38" rx="10" />
          </g>
          <g fill="#0A1145">
            <rect x="418" y="136" width="88" height="10" rx="5" />
            <rect x="418" y="154" width="54" height="10" rx="5" />
            <rect x="418" y="214" width="76" height="10" rx="5" />
            <rect x="418" y="232" width="60" height="10" rx="5" />
            <rect x="418" y="292" width="88" height="10" rx="5" />
            <rect x="418" y="310" width="44" height="10" rx="5" />
          </g>
        </>
      ),
    },
    {
      z: 280,
      svg: (
        <>
          <rect x="230" y="34" width="306" height="58" rx="29" fill="#EEF1FB" />
          <rect x="254" y="57" width="136" height="12" rx="6" fill="#0A1145" />
          <circle cx="507" cy="63" r="22" fill="#1B2FE0" />
          <g fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round">
            <circle cx="504" cy="60" r="8" />
            <path d="M511 67l7 7" />
          </g>
        </>
      ),
    },
  ],
};

export default function ProjectArtwork({ variant }) {
  const layers = ARTWORK_LAYERS[variant] || ARTWORK_LAYERS.ecommerce;

  return (
    <div className="projects-iso-box" aria-hidden="true">
      <div className="projects-iso">
        {layers.map((layer) => (
          <div key={layer.z} style={{ "--z": layer.z }}>
            <svg viewBox="0 0 560 380">{layer.svg}</svg>
          </div>
        ))}
      </div>
    </div>
  );
}
