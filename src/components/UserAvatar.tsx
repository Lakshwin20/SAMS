import React from 'react';
import { User } from 'lucide-react';

interface UserAvatarProps {
  photoUrl?: string;
  name?: string;
  className?: string;
  iconClassName?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  photoUrl,
  name,
  className = "w-10 h-10",
  iconClassName = "w-5 h-5",
}) => {
  const isCustomUploadedPhoto = photoUrl && photoUrl.startsWith('data:image');

  if (isCustomUploadedPhoto) {
    return (
      <img
        src={photoUrl}
        alt={name || 'User'}
        className={`${className} rounded-[14px] object-cover border border-emerald-500/40 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${className} rounded-[14px] bg-[#0B1220] border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0 shadow-sm`}
      title={name}
    >
      <User className={iconClassName} />
    </div>
  );
};
