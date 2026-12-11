import { 
  AlertTriangle, Droplets, Lightbulb, Zap, 
  Trash2, Waves, Landmark, MoreHorizontal, HelpCircle 
} from 'lucide-react';

export const CATEGORIES = [
  { id: 'roads', label: 'Roads', icon: AlertTriangle, color: 'text-amber-500' },
  { id: 'drinking_water', label: 'Drinking Water', icon: Droplets, color: 'text-blue-500' },
  { id: 'streetlights', label: 'Streetlights', icon: Lightbulb, color: 'text-yellow-500' },
  { id: 'electricity', label: 'Electricity', icon: Zap, color: 'text-purple-500' },
  { id: 'sanitation', label: 'Sanitation', icon: Trash2, color: 'text-green-500' },
  { id: 'drainage', label: 'Drainage', icon: Waves, color: 'text-cyan-500' },
  { id: 'public_facilities', label: 'Public Facilities', icon: Landmark, color: 'text-indigo-500' },
  { id: 'other', label: 'Other', icon: MoreHorizontal, color: 'text-gray-500' },
];