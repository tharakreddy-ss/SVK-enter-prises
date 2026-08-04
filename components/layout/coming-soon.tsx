export function ComingSoon({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        {title}
      </h1>
      <p className="mt-1 text-sm text-slate-600">{description}</p>
      <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white px-6 py-16 text-center text-slate-500">
        Coming soon
      </div>
    </div>
  );
}
