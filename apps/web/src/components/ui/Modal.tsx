import * as Dialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  trigger: ReactNode;
  title?: string;
  content: ReactNode;
}

/* <Modal
  trigger={<button>ویرایش پروفایل</button>}
  title="ویرایش پروفایل"
  content={<EditProfileForm />}
/> استفاده*/

export function Modal({ trigger, title, content }: ModalProps) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild >{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
        <Dialog.Content
          className="
    fixed z-50 bg-white p-6 shadow-xl
    inset-x-0 bottom-0
    w-full rounded-t-2xl
    max-h-[90dvh] overflow-y-auto

    md:inset-auto
    md:left-1/2 md:top-1/2
    md:-translate-x-1/2 md:-translate-y-1/2
    md:w-[calc(100%-2rem)] md:max-w-lg
    md:rounded-2xl
  "
        >
          <Dialog.Title className={`${title ? "" : "sr-only"} pl-10`}>{title || "پنجره گفتگو"}</Dialog.Title>
          {content}
          <Dialog.Close asChild>
  <button type="button" aria-label="بستن پنجره" className="absolute left-4 top-4 rounded-md p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900">
    <X size={20} aria-hidden="true" />
  </button>
</Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
