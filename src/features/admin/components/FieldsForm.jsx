import { useId } from 'react';
import MediaField from './MediaField';

// One input for every field type used by the admin forms.
function Control({ field, value, onChange, error, lookupOptions }) {
  const id = useId();
  const descId = `${id}-d`;
  const common = {
    id,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error || field.hint ? descId : undefined,
  };
  const msg = (error || field.hint) && (
    <p id={descId} className={error ? 'fx__msg fx__msg--err' : 'fx__msg'}>{error || field.hint}</p>
  );

  if (field.type === 'checkbox') {
    return (
      <div className="fx fx--check">
        <label className="switch">
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} {...common} />
          <span className="switch__track" aria-hidden="true" />
          <span>{field.label}</span>
        </label>
        {msg}
      </div>
    );
  }

  if (field.type === 'media') {
    return (
      <div className={`fx ${field.full ? 'fx--full' : ''}`}>
        <MediaField label={field.label} value={value} onChange={onChange} kind={field.mediaKind} />
        {msg}
      </div>
    );
  }

  let input;
  if (field.type === 'textarea') {
    input = <textarea rows={field.rows || 4} value={value ?? ''} maxLength={field.max} placeholder={field.placeholder}
                      onChange={(e) => onChange(e.target.value)} {...common} />;
  } else if (field.type === 'select' || field.lookup) {
    const options = field.lookup ? lookupOptions || [] : field.options || [];
    input = (
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...common}>
        {(field.required ? !value : true) && <option value="">{field.emptyLabel || (field.required ? 'Choose…' : 'None')}</option>}
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  } else {
    input = (
      <input type={field.type || 'text'} value={value ?? ''} maxLength={field.max} min={field.min} max={field.maxValue}
             step={field.step} placeholder={field.placeholder} inputMode={field.type === 'number' ? 'decimal' : undefined}
             onChange={(e) => onChange(e.target.value)} {...common} />
    );
  }

  return (
    <div className={`fx ${field.full ? 'fx--full' : ''}`}>
      <label htmlFor={id}>{field.label}{field.required && <span aria-hidden="true"> *</span>}</label>
      {input}
      {msg}
    </div>
  );
}

export default function FieldsForm({ fields, values, setValue, errors = {}, lookups = {} }) {
  return (
    <div className="fx-grid">
      {fields.map((f) => (
        <Control key={f.name} field={f} value={values[f.name]} error={errors[f.name]}
                 lookupOptions={f.lookup ? lookups[f.name] : undefined}
                 onChange={(v) => setValue(f.name, v)} />
      ))}
    </div>
  );
}
