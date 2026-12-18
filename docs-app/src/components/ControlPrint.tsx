import '../styles/print.css';

// Each print repeats the geometry of its control. The artwork is decorative.
export function ControlPrint({ id, small = false }: { id: string; small?: boolean }) {
  const count = small ? 8 : 23;
  const strokes = Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    i = t * 22;
    const r = 8 + t * 59;
    switch (id) {
      case 'button':
        return <rect key={i} x={42 + i * 3} y={62 - i * 2} width="152" height="78" rx="39" />;
      case 'input':
        return <path key={i} d="M -45 -43 H 45 M 0 -43 V 43 M -45 43 H 45"
          transform={`translate(${61+i*8} 80) skewY(${22*Math.cos(t*Math.PI*2)})`} />;
      case 'checkbox':
        return <path key={i} d="M -75 -15 L -21 39 L 73 -55"
          transform={`translate(${120+i*1.9} ${65+i*2})`} strokeWidth={small ? 6 : 2.4} />;
      case 'radio':
        return <circle key={i} cx={118+t*64} cy="80" r={r} />;
      case 'toggle':
        return <circle key={i} cx={75+150*t} cy="80" r={49-17*Math.sin(t*Math.PI)} />;
      case 'dropdown':
        return <path key={i} d={`M 47 ${14+3*i} L 150 ${78+3*i} L 253 ${14+3*i}`} />;
      case 'card':
      case 'modal':
        return <rect key={i} x="88" y="41" width="124" height="78" rx="6"
          transform={`rotate(${(id === 'card' ? 1 : -1)*i*3-30} 150 80)`} />;
      case 'accordion':
        return <path key={i} d="M 0 43 L 38 110 L 76 43 L 114 110 L 152 43 L 190 110"
          transform={`translate(${20+i*3} ${Math.cos(t*Math.PI)*20})`} />;
      case 'carousel':
        return <ellipse key={i} cx="150" cy="80" rx="113" ry="30" transform={`rotate(${i*2-22} 150 80)`} />;
      case 'tabs':
        return <rect key={i} x={41+i*8} y={39+18*Math.sin(t*6)} width="42" height="86" rx="18" />;
      case 'stepper':
        return <path key={i} d="M 0 120 H 55 V 90 H 110 V 60 H 165 V 30 H 220" transform={`translate(${12+i*2} ${i*2-16})`} />;
      case 'snackbar':
        return <rect key={i} x={32+i*4} y={36+i*2} width={236-i*8} height={88-i*4} rx="14" />;
      default:
        return <ellipse key={i} cx="150" cy={26+5*i} rx={86-38*Math.cos(t*Math.PI*2)} ry="17" />;
    }
  });
  return <svg className="control-print" viewBox="0 0 300 160" aria-hidden="true"
    stroke="currentColor" strokeWidth={small ? 5 : 1.55} fill="none" strokeLinejoin="round">{strokes}</svg>;
}

