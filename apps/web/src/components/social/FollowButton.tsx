import { ChevronDown } from "lucide-react";

type FollowButtonProps = {
  status: "FOLLOWING" | "REQUESTED" | "NONE";
  onClick?: () => void;
  disabled?: boolean;
};

function FollowButton({ status, onClick, disabled }: FollowButtonProps) {
  const isFollowing = status === "FOLLOWING";
  const isRequested = status === "REQUESTED";

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`
        w-full h-9 px-4
        inline-flex items-center justify-center gap-2
        rounded-full
        font-vazirmatn font-bold text-[13px] leading-[18px]
        transition-colors
        ${
          isFollowing || isRequested
            ? "bg-white border border-[#E6E2DC] text-[#1C1917]"
            : "bg-[#D43A0C] text-white"
        }
      `}
    >
      <span>
        {isFollowing ? "دنبال‌شده" : isRequested ? "درخواست شد" : "دنبال کردن"}
      </span>

      {isFollowing && <ChevronDown size={18} strokeWidth={2} />}
    </button>
  );
}

export default FollowButton;
