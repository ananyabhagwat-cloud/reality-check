import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Banner } from '../components/common/Banner';
import { Field } from '../components/common/Field';
import { Card } from '../components/common/States';
import { api } from '../services/api';

export function AuthPage({ mode = 'sign-in' }) {
  const isSignUp = mode === 'sign-up';
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isSignUp) {
        await api.signUp({ displayName: displayName.trim(), email: email.trim(), password });
      } else {
        await api.signIn({ email: email.trim(), password });
      }
      navigate('/investigations', { replace: true });
    } catch (err) {
      setError(err.message || 'We could not complete your request. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap" style={{ maxWidth: 520, paddingTop: 64, paddingBottom: 96 }}>
      <Card className="col g24">
        <div className="col g8">
          <span className="mono muted">REALITY CHECK · YOUR ACCOUNT</span>
          <h1 className="d2">{isSignUp ? 'Create your account' : 'Welcome back'}</h1>
          <p className="lead">{isSignUp ? 'Save investigations and return to your reports.' : 'Sign in to continue your investigations.'}</p>
        </div>
        {error && <Banner variant="bad" role="alert">{error}</Banner>}
        <form className="col g16" onSubmit={handleSubmit}>
          {isSignUp && (
            <Field id="display-name" label="Your name" value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Name" />
          )}
          <Field id="email" label="Email address" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
          <Field id="password" label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" help={isSignUp ? 'Use at least 8 characters.' : undefined} />
          <Button type="submit" variant="ink" disabled={busy}>{busy ? 'Please wait…' : isSignUp ? 'Create account' : 'Sign in'} →</Button>
        </form>
        <p className="small muted">
          {isSignUp ? 'Already have an account? ' : 'New to Reality Check? '}
          <Link to={isSignUp ? '/sign-in' : '/sign-up'} style={{ textDecoration: 'underline' }}>
            {isSignUp ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
        <p className="small muted">Your password is securely hashed by the server and is never stored as plain text.</p>
      </Card>
    </div>
  );
}
