interface PageHeaderProps {
  title: string;
  subtitle?: string;
  trailing?: string;
}

export function PageHeader({ title, subtitle, trailing }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div>
        <p className="page-header__eyebrow">{subtitle || 'REDmemory Demo'}</p>
        <h1>{title}</h1>
      </div>
      {trailing ? <span className="page-header__trailing">{trailing}</span> : null}
    </header>
  );
}
