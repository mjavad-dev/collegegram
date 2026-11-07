import * as Dialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { useState } from "react";

interface ModalProps {
  trigger: ReactNode;
  title?: string;
  content: ReactNode | ((onClose: () => void) => ReactNode);
}

/* <Modal
  trigger={<button>ویرایش پروفایل</button>}
  title="ویرایش پروفایل"
  content={<EditProfileForm />}
/> استفاده*/

export function Modal({ trigger, title, content }: ModalProps) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
        <Dialog.Content
          className="
            fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] w-full flex-col
            overflow-hidden rounded-t-[24px] bg-white
            shadow-[0_-8px_30px_rgba(0,0,0,0.12)]

            md:inset-x-auto md:bottom-auto md:left-1/2 md:top-1/2
            md:w-[calc(100%-2rem)] md:max-w-[480px]
            md:-translate-x-1/2 md:-translate-y-1/2
            md:rounded-[24px]
            md:shadow-[0_1px_2px_rgba(0,0,0,0.06),0_12px_32px_rgba(20,20,26,0.14)]
          "
        >
          <div className="flex h-3 w-full shrink-0 items-start justify-center pt-2 md:hidden">
            <div className="h-1 w-9 rounded-full bg-[#E6E2DC]" />
          </div>
          <div className="flex shrink-0 items-center justify-between border-b border-[#EBE9E4] px-5 py-[18px]">
            <div className="flex flex-col gap-0.5">
              <Dialog.Title className="text-base font-bold text-[#1C1917]">
                {title || "ویرایش پروفایل"}
              </Dialog.Title>

              <Dialog.Description className="text-[13px] leading-[22px] text-[#57534E]">
                این اطلاعات در پروفایل عمومی‌ات دیده می‌شود.
              </Dialog.Description>
            </div>

            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="بستن"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F8F7F4] text-[#1C1917]"
              >
                <X size={22} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>
          {typeof content === "function"
            ? content(() => setOpen(false))
            : content}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
