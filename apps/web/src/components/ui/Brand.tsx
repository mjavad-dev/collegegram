import logo from '../../assets/logo.png';

export default function Brand() {
  return (
    <div className="flex items-center gap-[10px]">
      <img src={logo} alt="" className="h-[30px] w-[48px] object-cover" />
      <span className="text-brand font-extrabold text-ink">کالج‌گرام</span>
    </div>
  );
}
