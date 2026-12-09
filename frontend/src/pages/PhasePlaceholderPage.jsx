import { Button } from '../components/common/Button';
import { Card } from '../components/common/States';
import { Tag } from '../components/common/StatusPill';

export function PhasePlaceholderPage({ title, phase, route, dark = false }) {
  const content = (
    <div className="wrap" style={{ paddingTop: 64, paddingBottom: 96 }}>
      <Card variant={dark ? 'dark' : 'default'} className="col g16">
        <Tag style={{ alignSelf: 'flex-start' }}>{phase}</Tag>
        <h1 className="d2">{title}</h1>
        <p className="lead">
          Route <span className="mono">{route}</span> is wired into the Phase 1 navigation shell and
          will be implemented in {phase}.
        </p>
        <div className="row g12">
          <Button variant={dark ? 'lilac' : 'ink'} to="/design-system">
            View Design System &amp; States
          </Button>
          <Button variant={dark ? 'dark' : 'line'} to="/">
            Back to Home
          </Button>
        </div>
      </Card>
    </div>
  );

  return content;
}
