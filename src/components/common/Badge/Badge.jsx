import './Badge.css';

// tone: neutral | ok | warn | danger | info. Always pair with a text label (never colour alone).
export default function Badge({ tone = 'neutral', icon, children }) {
  return (
    <span className={`badge badge--${tone}`}>
      {icon}
      {children}
    </span>
  );
}
