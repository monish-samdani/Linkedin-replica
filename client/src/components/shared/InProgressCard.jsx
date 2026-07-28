import { Construction } from 'lucide-react';

export default function InProgressCard({
  icon: Icon = Construction,
  title,
  description = 'This section is under active development',
  label = 'Coming soon',
}) {
  return (
    <div className="card flex flex-col items-center px-8 py-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-500/10">
        <Icon size={40} className="text-brand-500" aria-hidden="true" />
      </div>
      {title && <h2 className="mt-4 font-display text-2xl font-semibold text-gray-900">{title}</h2>}
      <p className={`max-w-sm text-sm text-gray-600 ${title ? 'mt-2' : 'mt-4'}`}>{description}</p>
      <span className="mt-4 rounded-full bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-500">
        {label}
      </span>
    </div>
  );
}
