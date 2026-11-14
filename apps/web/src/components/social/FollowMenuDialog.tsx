import * as Dialog from "@radix-ui/react-dialog";
import { Star, UserMinus, Shield, X } from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  username: string;
  isCloseFriend: boolean;
  onToggleCloseFriend: () => void;
  onUnfollow: () => void;
  onBlock: () => void;
};

export default function FollowMenuDialog({
  open,
  onOpenChange,
  username,
  isCloseFriend,
  onToggleCloseFriend,
  onUnfollow,
  onBlock,
}: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />

        <Dialog.Content
          dir="rtl"
          className="
            fixed left-1/2 top-1/2 z-50
            flex h-[269px] w-[calc(100%-32px)]
            max-w-[440px] -translate-x-1/2 -translate-y-1/2
            flex-col overflow-hidden rounded-[24px]
            bg-white
            shadow-[0_12px_32px_#14141A24,0_1px_2px_#0000000F]
          "
        >
          {/* Header */}
          <div className="flex h-[85px] shrink-0 items-center justify-between border-b border-[#EBE9E4] px-5 py-[18px]">
            <div className="flex flex-col gap-[2px]">
              <Dialog.Title className="text-base font-bold leading-6 text-[#1C1917]">
                مدیریت دنبال‌کردن
              </Dialog.Title>

              <Dialog.Description className="text-[13px] leading-[22px] text-[#57534E]">
                گزینه‌های <span dir="ltr">@{username}</span>
              </Dialog.Description>
            </div>

            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="بستن"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F8F7F4] text-[#1C1917] transition-colors hover:bg-[#EBE9E4]"
              >
                <X size={22} strokeWidth={1.75} />
              </button>
            </Dialog.Close>
          </div>

          {/* Body */}
          <div className="flex h-[184px] shrink-0 flex-col gap-3 p-5">
            {/* Add Close Friend */}
            <button
              type="button"
              onClick={onToggleCloseFriend}
              className="flex h-10 shrink-0 items-center gap-[10px] rounded-[10px] px-3 text-right transition-colors hover:bg-[#F8F7F4]"
            >
              <Star size={18} className="shrink-0 text-[#1C1917]" />
              <span className="text-sm font-semibold leading-[22px] text-[#1C1917]">
                {isCloseFriend ? "حذف از جمع صمیمی" : "افزودن به جمع صمیمی"}
              </span>
            </button>

            {/* Unfollow */}
            <button
              type="button"
              onClick={onUnfollow}
              className="flex h-10 shrink-0 items-center gap-[10px] rounded-[10px] px-3 text-right transition-colors hover:bg-[#F8F7F4]"
            >
              <UserMinus size={18} className="shrink-0 text-[#1C1917]" />
              <span className="text-sm font-semibold leading-[22px] text-[#1C1917]">
                لغو دنبال‌کردن
              </span>
            </button>

            {/* Block */}
            <button
              type="button"
              onClick={onBlock}
              className="flex h-10 shrink-0 items-center gap-[10px] rounded-[10px] px-3 text-right transition-colors hover:bg-[#FCEDEC]"
            >
              <Shield size={18} className="shrink-0 text-[#B3261E]" />
              <span className="text-sm font-semibold leading-[22px] text-[#B3261E]">
                مسدود کردن
              </span>
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
