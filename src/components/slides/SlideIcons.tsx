import {
  Award,
  CheckCircle2,
  Droplets,
  Flower2,
  MapPin,
  Sparkles,
  Sprout,
  Sun,
  Trees,
  Truck,
  Users,
  Wrench,
} from 'lucide-react';
import type { StatIconId } from '../../types/report';

export const STAT_ICON_OPTIONS: { id: StatIconId; labelAr: string }[] = [
  { id: 'flower', labelAr: 'شتلات موسمية' },
  { id: 'trees', labelAr: 'أشجار ودائمية' },
  { id: 'sprout', labelAr: 'زراعة' },
  { id: 'droplets', labelAr: 'ري وسقي' },
  { id: 'map-pin', labelAr: 'موقع' },
  { id: 'users', labelAr: 'فرق عمل' },
  { id: 'truck', labelAr: 'آليات' },
  { id: 'wrench', labelAr: 'صيانة' },
  { id: 'check-circle', labelAr: 'إنجاز' },
  { id: 'award', labelAr: 'تميّز' },
  { id: 'sparkles', labelAr: 'تجميل' },
  { id: 'sun', labelAr: 'نشاط يومي' },
];

export function renderStatIcon(icon: StatIconId, className = 'w-6 h-6') {
  switch (icon) {
    case 'flower':
      return <Flower2 className={className} />;
    case 'trees':
      return <Trees className={className} />;
    case 'sprout':
      return <Sprout className={className} />;
    case 'droplets':
      return <Droplets className={className} />;
    case 'map-pin':
      return <MapPin className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'truck':
      return <Truck className={className} />;
    case 'wrench':
      return <Wrench className={className} />;
    case 'check-circle':
      return <CheckCircle2 className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'sun':
      return <Sun className={className} />;
    case 'sparkles':
    default:
      return <Sparkles className={className} />;
  }
}
