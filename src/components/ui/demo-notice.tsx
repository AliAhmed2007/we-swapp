import { Info } from 'lucide-react';

export function DemoNotice({ className = '' }: { className?: string }) {
  return (
    <p role="note" className={`flex items-center gap-2 text-xs font-medium ${className}`}>
      <Info className="w-4 h-4 flex-shrink-0" />
      Prototype — figures are demo data.
    </p>
  );
}
