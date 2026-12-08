import { useId } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import './Select.css';

export default function Select({ label, options, hideLabel = false, className = '', ...rest }) {
  const id = useId();
  return (
    <div className={`sel ${className}`}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : ''}>{label}</label>
      <div className="sel__wrap">
        <select id={id} {...rest}>
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>
          ))}
        </select>
        <FiChevronDown aria-hidden="true" />
      </div>
    </div>
  );
}
