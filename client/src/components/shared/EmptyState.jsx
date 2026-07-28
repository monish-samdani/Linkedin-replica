import { Link } from 'react-router-dom';

export default function EmptyState({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
        <Icon size={36} className="text-gray-400" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-base font-semibold text-gray-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-gray-500">{subtitle}</p>
      {action && (
        <Link to={action.to} className="btn-primary mt-4 px-5 py-2 text-sm">
          {action.label}
        </Link>
      )}
    </div>
  );
}
