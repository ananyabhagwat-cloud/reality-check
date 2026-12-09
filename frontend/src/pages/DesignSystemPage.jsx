import { useState } from 'react';
import { Button } from '../components/common/Button';
import { StatusPill, Tag, CitationChip } from '../components/common/StatusPill';
import { Field } from '../components/common/Field';
import { SegmentedControl } from '../components/common/SegmentedControl';
import { Banner } from '../components/common/Banner';
import { Card, EmptyState, Skeleton } from '../components/common/States';

const SWATCHES = [
  { name: 'Paper', hex: '#F5F4F1', bg: '#F5F4F1', darkText: true },
  { name: 'Ink', hex: '#131117', bg: '#131117', darkText: false },
  { name: 'Plum 900', hex: '#231E2E', bg: '#231E2E', darkText: false },
  { name: 'Plum 800', hex: '#2F293D', bg: '#2F293D', darkText: false },
  { name: 'Lilac, accent', hex: '#BCA9F7', bg: '#BCA9F7', darkText: true },
  { name: 'Lilac 100', hex: '#ECE7FD', bg: '#ECE7FD', darkText: true },
  { name: 'Sand, imagery', hex: '#E0B98A', bg: '#E0B98A', darkText: true },
  { name: 'Surface', hex: '#FFFFFF', bg: '#FFFFFF', darkText: true },
];

export function DesignSystemPage() {
  const [segVal, setSegVal] = useState('All');
  const [activeCite, setActiveCite] = useState('S2');

  return (
    <main className="wrap col" style={{ paddingTop: 64, paddingBottom: 80, gap: 64 }}>
      <div className="col g12">
        <h1 className="d2">
          Reality Check <span className="serif-i">design system</span>
        </h1>
        <p className="lead">
          Editorial clarity on the website, a focused case room inside the product. Evidence status
          is the one thing that gets colour.
        </p>
      </div>

      <section className="col g16">
        <h2 className="h3">Colour</h2>
        <div className="grid c4">
          {SWATCHES.map((sw) => (
            <div
              key={sw.name}
              style={{
                borderRadius: 18,
                height: 110,
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                fontSize: 12,
                fontWeight: 700,
                border: '1px solid #E3E0E7',
                background: sw.bg,
                color: sw.darkText ? '#131117' : '#FFFFFF',
              }}
            >
              {sw.name}
              <span className="mono">{sw.hex}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid c2">
        <Card className="col g16">
          <h2 className="h3">Type</h2>
          <span className="d2">Instrument Serif</span>
          <span className="small muted">Headlines. Italic for the second half of a thought.</span>
          <span className="h3">Manrope — interface and reading</span>
          <span>Body 15 / 1.55. Weights 400 to 800.</span>
          <span className="mono">IBM Plex Mono — case IDs, sources, identifiers</span>
        </Card>

        <Card className="col g16">
          <h2 className="h3">Shape and spacing</h2>
          <span className="small muted">Spacing: 4, 8, 12, 16, 24, 32, 48, 112</span>
          <div className="row g16">
            <span style={{ width: 70, height: 70, borderRadius: 12, background: '#ECE7FD' }} />
            <span style={{ width: 70, height: 70, borderRadius: 20, background: '#ECE7FD' }} />
            <span style={{ width: 70, height: 70, borderRadius: 32, background: '#ECE7FD' }} />
            <span style={{ width: 120, height: 46, borderRadius: 999, background: '#ECE7FD' }} />
          </div>
          <span className="small muted">12 small · 20 cards · 32 features · pill for actions</span>
        </Card>
      </section>

      <section className="col g16">
        <h2 className="h3">Components</h2>
        <Card className="col g24">
          <div className="row g12">
            <Button variant="ink">Primary</Button>
            <Button variant="line">Secondary</Button>
            <Button variant="lilac">Accent</Button>
            <Button variant="ink" disabled>
              Disabled
            </Button>
          </div>
          <div className="row g12">
            <StatusPill status="ok" />
            <StatusPill status="warn" />
            <StatusPill status="bad" />
            <StatusPill status="unk" />
            <Tag>Coming soon</Tag>
            <CitationChip active={activeCite === 'S1'} onClick={() => setActiveCite('S1')}>
              S1
            </CitationChip>
            <CitationChip active={activeCite === 'S2'} onClick={() => setActiveCite('S2')}>
              S2
            </CitationChip>
          </div>
          <div className="grid c3">
            <Field id="ds-field" label="Field" placeholder="Placeholder" />
            <Field
              id="ds-field-err"
              label="Field with error"
              defaultValue="store"
              error
              help="Enter a full link."
            />
            <div className="col g8">
              <span className="small" style={{ fontWeight: 700 }}>
                Segmented control
              </span>
              <SegmentedControl
                options={['All', 'Ready', 'Failed']}
                value={segVal}
                onChange={setSegVal}
                ariaLabel="Filter preview"
              />
            </div>
          </div>
        </Card>
      </section>

      <section className="col g16">
        <h2 className="h3">States</h2>
        <div className="grid c2">
          <EmptyState
            title="Empty"
            description="Say what goes here and offer the action that fills it."
            action={
              <Button variant="ink" to="/verify">
                Verify a product
              </Button>
            }
          />
          <Card className="col g16" role="status" aria-label="Loading">
            <h3 className="d3">Loading</h3>
            <Skeleton height={80} />
            <Skeleton width="75%" />
            <Skeleton width="50%" />
          </Card>
          <Card className="col g16">
            <h3 className="d3">Error</h3>
            <Banner variant="bad">
              <span>
                <b>A source couldn’t be reached.</b> Your other results are saved.
              </span>
            </Banner>
            <Button variant="line" style={{ alignSelf: 'flex-start' }}>
              Retry check
            </Button>
          </Card>
          <Card className="col g16">
            <h3 className="d3">Success</h3>
            <Banner variant="ok">
              <b>Your report is ready.</b>
            </Banner>
            <Banner variant="warn">
              <span>
                <b>Partial report.</b> Two checks had no accessible sources.
              </span>
            </Banner>
          </Card>
        </div>
      </section>

      <Card className="col g12">
        <h2 className="h3">Rules</h2>
        <ul className="col g8">
          <li>Status always has a symbol and a word, never colour alone.</li>
          <li>No overall trust score. Show counts by status and the evidence behind them.</li>
          <li>Every finding cites a source or says it is unverified.</li>
          <li>Never write “safe”, “genuine” or “scam” as a verdict.</li>
          <li>Breakpoints: 1080 (side panels stack), 760 (single column, rail becomes a bar).</li>
        </ul>
      </Card>
    </main>
  );
}
