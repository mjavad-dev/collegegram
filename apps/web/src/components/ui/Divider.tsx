export default function Divider({ label = 'یا' }: { label?: string }) {
  return (
    <div className="flex items-center gap-[12px] py-[16px]" role="separator">
      <span className="h-px flex-1 bg-outline-variant" />
      <span className="text-[12px] leading-[20px] text-muted">{label}</span>
      <span className="h-px flex-1 bg-outline-variant" />
    </div>
  );
}
