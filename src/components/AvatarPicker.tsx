import React from 'react';
import {
  Film,
  Clapperboard,
  Ticket,
  Star,
  Crown,
  Sparkles,
  Camera,
  Tv,
  Flame,
  Award,
  Heart,
  Music,
} from 'lucide-react';

export const CINEMA_AVATARS = [
  { id: 'film', label: 'Filmrolle', Icon: Film },
  { id: 'clapper', label: 'Filmklappe', Icon: Clapperboard },
  { id: 'ticket', label: 'Kinoticket', Icon: Ticket },
  { id: 'star', label: 'Star', Icon: Star },
  { id: 'crown', label: 'Krone', Icon: Crown },
  { id: 'sparkles', label: 'Spotlight', Icon: Sparkles },
  { id: 'camera', label: 'Kamera', Icon: Camera },
  { id: 'tv', label: 'Screen', Icon: Tv },
  { id: 'flame', label: 'Hype', Icon: Flame },
  { id: 'award', label: 'Award', Icon: Award },
  { id: 'heart', label: 'Favorit', Icon: Heart },
  { id: 'music', label: 'Soundtrack', Icon: Music },
] as const;

const AVATAR_ICON_MAP = new Map<string, React.ComponentType<{ className?: string }>>(
  CINEMA_AVATARS.map((item) => [item.id, item.Icon])
);

interface AvatarBadgeProps {
  avatar?: string;
  className?: string;
}

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({ avatar, className = 'w-4 h-4' }) => {
  const Icon = avatar ? AVATAR_ICON_MAP.get(avatar) : undefined;
  if (Icon) {
    return <Icon className={className} />;
  }
  return <Film className={className} />;
};

interface AvatarPickerProps {
  selectedAvatar: string;
  onSelect: (avatar: string) => void;
}

export const AvatarPicker: React.FC<AvatarPickerProps> = ({ selectedAvatar, onSelect }) => {
  return (
    <div className="flex flex-wrap gap-2 justify-center py-2">
      {CINEMA_AVATARS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          title={label}
          aria-label={label}
          onClick={() => onSelect(id)}
          className={`w-11 h-11 flex items-center justify-center rounded-xl transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 duration-200 ${
            selectedAvatar === id
              ? 'bg-cinema-red/30 border-2 border-cinema-red text-white scale-110 shadow-lg shadow-cinema-red/30'
              : 'bg-theater-800/60 border border-white/5 text-slate-300 hover:text-white hover:bg-theater-700/60 hover:scale-105'
          }`}
        >
          <Icon className="w-5 h-5" />
        </button>
      ))}
    </div>
  );
};
