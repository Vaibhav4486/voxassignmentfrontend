import { APP_NAME } from '../../config';

export default function Logo({ compact }) {
  return (
    <div className="logo">
      <span className="logo-mark">
        <svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true">
          <path d="M10 8h6.5a7 7 0 0 1 0 16H10z" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinejoin="round" />
        </svg>
      </span>
      {!compact && <span className="logo-text">{APP_NAME}</span>}
    </div>
  );
}
