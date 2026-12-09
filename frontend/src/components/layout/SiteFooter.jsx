import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../brand/Logo';

export function SiteFooter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      setStatus({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }
    setStatus({
      type: 'info',
      text: 'Updates signup will connect once the backend notification service is active.',
    });
  };

  return (
    <div className="dark">
      <footer className="wrap" style={{ paddingTop: 72, paddingBottom: 36 }}>
        <div className="grid c4" style={{ gap: 40 }}>
          <div className="col g12">
            <BrandLogo to={null} showIcon={false} />
            <p className="muted small">
              Evidence-based verification. We show what the sources say, where they disagree and
              what remains unknown.
            </p>
          </div>
          <div className="col g8 small">
            <span className="h4">Verify</span>
            <Link className="muted" to="/verify">
              Product check
            </Link>
            <Link className="muted" to="/explore">
              Seller check
            </Link>
            <Link className="muted" to="/explore">
              Website safety
            </Link>
            <Link className="muted" to="/explore">
              Fact and news check
            </Link>
            <Link className="muted" to="/explore">
              Image, job and document
            </Link>
          </div>
          <div className="col g8 small">
            <span className="h4">Company</span>
            <Link className="muted" to="/about">
              About us
            </Link>
            <Link className="muted" to="/how-it-works">
              How it works
            </Link>
            <Link className="muted" to="/investigations">
              My investigations
            </Link>
            <Link className="muted" to="/sign-in">
              Sign in
            </Link>
          </div>
          <form className="col g12" onSubmit={handleSubscribe} noValidate>
            <label className="h4" htmlFor="footer-sub">
              Product updates
            </label>
            <input
              id="footer-sub"
              className="input"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setStatus(null);
              }}
              placeholder="you@example.com"
              style={{
                background: '#2F293D',
                borderColor: '#40384F',
                color: '#FFFFFF',
              }}
            />
            <button type="submit" className="btn btn-white">
              Subscribe
            </button>
            {status && (
              <span
                className="small"
                style={{ color: status.type === 'error' ? '#FF9C88' : '#BDB6CC' }}
              >
                {status.text}
              </span>
            )}
          </form>
        </div>
        <div
          className="row between g16 small muted"
          style={{
            borderTop: '1px solid #40384F',
            marginTop: 48,
            paddingTop: 22,
          }}
        >
          <span>© 2026 Reality Check</span>
          <span className="row g16">
            <Link to="/about#principles">Privacy</Link>
            <Link to="/about#principles">Terms</Link>
            <Link to="/design-system">Design system</Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
