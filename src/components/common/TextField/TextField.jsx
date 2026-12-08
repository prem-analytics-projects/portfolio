import { useId } from 'react';
import './TextField.css';

export default function TextField({ label, error, hint, endAdornment, className = '', ...input }) {
  const id = useId();
  const descId = `${id}-desc`;

  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}</label>
      <div className="field__control">
        <input
          id={id}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error || hint ? descId : undefined}
          className={endAdornment ? 'has-end' : ''}
          {...input}
        />
        {endAdornment && <div className="field__end">{endAdornment}</div>}
      </div>
      {(error || hint) && (
        <p id={descId} className={error ? 'field__msg field__msg--err' : 'field__msg'}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
