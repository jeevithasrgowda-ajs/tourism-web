import { Bed, Building2, Car, Landmark, Map, Mountain, Palette, Store, Sun, Trees, Utensils, Waves } from 'lucide-react';

export const categoryIcons = {
  'Historical Places': Landmark,
  'Parks & Gardens': Trees,
  'Temples': Sun,
  'Waterfalls': Waves,
  'Museums': Building2,
  'Adventure Spots': Mountain,
  'Restaurants & Cafes': Utensils,
  'Hotels & Homestays': Bed,
  'Local Shops': Store,
  'Handicraft Stores': Palette,
  'Travel & Tours': Map,
  'Local Transport': Car,
};

export default function CategoryIcon({ category, size = 15, ...rest }) {
  const Icon = categoryIcons[category] || Landmark;
  return <Icon size={size} aria-hidden="true" {...rest} />;
}
