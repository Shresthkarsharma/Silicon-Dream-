import React from 'react';
import {
  Cpu,
  Aperture,
  Hexagon,
  Zap,
  Globe,
  Shield,
  Layers,
  Headphones,
} from 'lucide-react';

export const CompanyLogo: React.FC<{
  logoId?: string;
  size?: number;
  className?: string;
}> = ({ logoId = 'cpu', size = 18, className = '' }) => {
  switch (logoId) {
    case 'aperture':
      return <Aperture size={size} className={className} />;
    case 'hexagon':
      return <Hexagon size={size} className={className} />;
    case 'zap':
      return <Zap size={size} className={className} />;
    case 'globe':
      return <Globe size={size} className={className} />;
    case 'shield':
      return <Shield size={size} className={className} />;
    case 'layers':
      return <Layers size={size} className={className} />;
    case 'headphones':
      return <Headphones size={size} className={className} />;
    case 'cpu':
    default:
      return <Cpu size={size} className={className} />;
  }
};
