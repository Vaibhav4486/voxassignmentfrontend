import { initials } from '../../lib/format';

const HUES = [250, 280, 200, 170, 330, 20, 145];
const hueFor = (name = '') => HUES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length];

export default function Avatar({ name, size = 28 }) {
  const h = hueFor(name);
  return (
    <span
      className="avatar"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        background: `linear-gradient(135deg, hsl(${h} 70% 60%), hsl(${(h + 40) % 360} 70% 50%))`,
      }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
