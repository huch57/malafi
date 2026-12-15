"use client";
import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";

// Shows the user's photo (custom upload first, then the Google/Facebook photo).
// Falls back to an icon if the image is missing or fails to load.
export function getAvatarUrl(user) {
  return user?.user_metadata?.custom_avatar_url || user?.user_metadata?.avatar_url || user?.user_metadata?.picture || "";
}

export default function Avatar({ user, alt = "", className = "", iconSize = 16 }) {
  const url = getAvatarUrl(user);
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [url]);
  if (!url || failed) return <UserRound size={iconSize} aria-hidden="true" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} className={className} referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
}
