"use client";

import { Check, Plus } from "lucide-react";
import { useLibrary } from "@/contexts/library-context";
import { buttonClass } from "@/components/ui/button";

export function FollowButton({ artistId, size = "md" }: { artistId: string; size?: "sm" | "md" }) {
  const lib = useLibrary();
  const following = lib.isFollowing(artistId);
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        lib.toggleFollow(artistId);
      }}
      className={buttonClass({ variant: following ? "outline" : "secondary", size })}
    >
      {following ? <Check className="size-4" /> : <Plus className="size-4" />}
      {following ? "Following" : "Follow"}
    </button>
  );
}
