import './Skeleton.css';

export default function Skeleton({ height = 20, width = '100%', radius = 10 }) {
  return <div className="skel" style={{ height, width, borderRadius: radius }} aria-hidden="true" />;
}
