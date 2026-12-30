import brandIcon from '../assets/brand/silica-icon.png';

export function SilicaLogoMark({ className = 'silica-logo-image' }: { className?: string }) {
  return <img src={brandIcon} className={className} width={128} height={128} alt="Silica UI" aria-hidden="true" />;
}

