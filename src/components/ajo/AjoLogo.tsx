import { useId } from "react";

/** Original Ajo emblem: a gold-ringed seal with a monogram, six members around the circle and the one whose turn it is lit at the top. */
export function AjoLogo({ size = 40, className = "" }: { size?: number; className?: string }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width={size} height={size} role="img" aria-label="Ajo" className={className}>

<defs>
<linearGradient id={"gold"+u} gradientUnits="userSpaceOnUse" x1="30" y1="20" x2="170" y2="180"><stop offset="0" stopColor="#fff3bd"/><stop offset=".32" stopColor="#e8b64a"/><stop offset=".68" stopColor="#b3761c"/><stop offset="1" stopColor="#f4d67f"/></linearGradient>
<radialGradient id={"bg"+u} cx=".5" cy=".42" r=".7"><stop offset="0" stopColor="#127a58"/><stop offset=".55" stopColor="#06392a"/><stop offset="1" stopColor="#020f0b"/></radialGradient>
<radialGradient id={"glow"+u}><stop offset="0" stopColor="#ffe9a0" stopOpacity=".85"/><stop offset="1" stopColor="#ffe9a0" stopOpacity="0"/></radialGradient>
<linearGradient id={"sheen"+u} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".22"/><stop offset=".45" stopColor="#fff" stopOpacity="0"/></linearGradient>
</defs>
<circle cx="100" cy="100" r="97" fill={`url(#${"bg"+u})`}/>
<circle cx="100" cy="100" r="95" fill="none" stroke={`url(#${"gold"+u})`} strokeWidth="3.5"/>
<circle cx="100" cy="100" r="88" fill="none" stroke={`url(#${"gold"+u})`} strokeWidth="1" opacity=".75"/>
<circle cx="100" cy="100" r="70" fill="none" stroke={`url(#${"gold"+u})`} strokeWidth=".8" strokeDasharray="1.5 5" opacity=".6"/>
<circle cx="100.0" cy="30.0" r="10" fill={`url(#${"glow"+u})`}/><circle cx="100.0" cy="30.0" r="5.5" fill={`url(#${"gold"+u})`} stroke="#fff6d0" strokeWidth=".8"/><circle cx="160.6" cy="65.0" r="3.6" fill={`url(#${"gold"+u})`}/><circle cx="160.6" cy="135.0" r="3.6" fill={`url(#${"gold"+u})`}/><circle cx="100.0" cy="170.0" r="3.6" fill={`url(#${"gold"+u})`}/><circle cx="39.4" cy="135.0" r="3.6" fill={`url(#${"gold"+u})`}/><circle cx="39.4" cy="65.0" r="3.6" fill={`url(#${"gold"+u})`}/>
<g fill={`url(#${"gold"+u})`}>
<polygon points="97,48 107,48 82,142 62,142"/>
<polygon points="103,48 109,48 140,142 133,142"/>
<rect x="53" y="142" width="36" height="4.5" rx="1"/>
<rect x="124" y="142" width="22" height="4.5" rx="1"/>
</g>
<circle cx="101" cy="114" r="9.5" fill="#06392a" stroke={`url(#${"gold"+u})`} strokeWidth="3"/>
<circle cx="101" cy="114" r="3" fill={`url(#${"gold"+u})`}/>
<circle cx="100" cy="100" r="97" fill={`url(#${"sheen"+u})`}/>

    </svg>
  );
}
