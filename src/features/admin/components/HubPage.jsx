import { useSearchParams } from 'react-router-dom';

// A page with a row of tabs; the chosen tab lives in the address (?tab=) so refresh and back both work.
export default function HubPage({ title, subtitle, tabs }) {
  const [params, setParams] = useSearchParams();
  const current = tabs.find((t) => t.key === params.get('tab')) || tabs[0];

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="page__sub">{subtitle}</p>}
        </div>
      </div>
      {tabs.length > 1 && (
        <div className="subtabs" role="tablist" aria-label={`${title} sections`}>
          {tabs.map((t) => (
            <button key={t.key} type="button" role="tab" id={`tab-${t.key}`} aria-selected={t.key === current.key}
                    aria-controls="subpanel" className={`subtab ${t.key === current.key ? 'subtab--on' : ''}`}
                    onClick={() => setParams({ tab: t.key }, { replace: true })}>
              {t.label}
            </button>
          ))}
        </div>
      )}
      <div id="subpanel" role="tabpanel" aria-labelledby={`tab-${current.key}`} key={current.key}>
        {current.element}
      </div>
    </div>
  );
}
