import { IconCheck } from '../ui/Icons';

interface NotificationProps {
  message: string | null;
}

export const Notification = ({ message }: NotificationProps) => {
  return (
    <div className={`fixed top-20 left-1/2 -translate-x-1/2 max-w-xs w-full px-4 transition-all duration-500 z-50 ${message ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
      <div className="bg-slate-900/90 backdrop-blur text-white text-sm font-semibold py-3 px-4 rounded-xl shadow-xl flex items-center justify-center gap-2">
        <IconCheck className="text-emerald-400 w-4 h-4" />
        {message}
      </div>
    </div>
  );
};

