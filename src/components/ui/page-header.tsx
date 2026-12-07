export function PageHeader({ title, light, description, actions }: { title: string; light?: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-display text-3xl md:text-4xl">
          <span className="font-bold">{title}</span> {light && <span className="font-extralight italic">{light}</span>}
        </h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-mist">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
