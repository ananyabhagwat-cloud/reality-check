import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Tag } from '../components/common/StatusPill';
import { SegmentedControl } from '../components/common/SegmentedControl';
import { Banner } from '../components/common/Banner';

const MODULES = [
  {
    id: 'seller',
    name: 'Seller and store',
    input: 'Seller name or store link',
    text: 'Check who is behind an online store before ordering.',
    available: false,
  },
  {
    id: 'website',
    name: 'Website safety',
    input: 'Web address',
    text: 'Look into a link before you open it or enter payment details.',
    available: true,
  },
  {
    id: 'claims',
    name: 'Claims and facts',
    input: 'A statement',
    text: 'Compare a claim with reliable sources, for and against.',
    available: true,
  },
  {
    id: 'news',
    name: 'News',
    input: 'Article link',
    text: 'Trace a story to its origin and see who else reports it.',
    available: false,
  },
  {
    id: 'images',
    name: 'Images',
    input: 'Image file',
    text: 'Look for signs of editing, generation or reuse.',
    available: false,
  },
  {
    id: 'jobs',
    name: 'Jobs and opportunities',
    input: 'Offer text or link',
    text: 'Spot warning signs and check the employer exists.',
    available: true,
  },
  {
    id: 'documents',
    name: 'Documents',
    input: 'Document file',
    text: 'Examine consistency, metadata and origin.',
    available: false,
  },
];

export function ExplorePage() {
  const [filter, setFilter] = useState('All');
  const [notice, setNotice] = useState(null);
  const [notifiedIds, setNotifiedIds] = useState({});

  const filteredModules = MODULES.filter(
    (m) => filter === 'All' || (filter === 'Available') === m.available
  );

  const handleModuleAction = (mod) => {
    if (mod.available) {
      setNotice({
        type: 'info',
        title: `${mod.name} module`,
        text: 'Product verification is our active flagship workflow. Additional modules share the same evidence engine and will activate once the backend connectors for this domain are wired.',
      });
    } else {
      setNotifiedIds((prev) => ({ ...prev, [mod.id]: true }));
      setNotice({
        type: 'info',
        title: `${mod.name} — Coming soon`,
        text: 'Release notifications will connect once the backend notification endpoint is enabled.',
      });
    }
  };

  return (
    <main className="wrap col g32" style={{ paddingTop: 48, paddingBottom: 112 }}>
      <div className="col center g16">
        <h1 className="d1">
          Explore <span className="serif-i">verifications</span>
        </h1>
        <p className="lead">One evidence method for the things you need to trust.</p>
      </div>

      <Link
        to="/verify"
        className="dark col g24"
        style={{ borderRadius: 32, padding: 44 }}
      >
        <Tag style={{ alignSelf: 'flex-start' }}>Flagship</Tag>
        <div className="row between g24" style={{ alignItems: 'flex-end' }}>
          <div className="col g12" style={{ maxWidth: 640 }}>
            <h2 className="d2">Product verification</h2>
            <p className="lead">
              Identity, authenticity indicators, seller, listing accuracy, safety, reviews and
              price.
            </p>
          </div>
          <span className="btn btn-lilac">Start an investigation →</span>
        </div>
      </Link>

      <SegmentedControl
        options={['All', 'Available', 'Coming soon']}
        value={filter}
        onChange={setFilter}
        ariaLabel="Filter verification modules"
        style={{ alignSelf: 'center' }}
      />

      {notice && (
        <Banner variant={notice.type} style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <span>
            <b>{notice.title}.</b> {notice.text}
          </span>
          <div className="row g8">
            <Button variant="ink" to="/verify">
              Verify a product →
            </Button>
            <Button variant="line" onClick={() => setNotice(null)}>
              Dismiss
            </Button>
          </div>
        </Banner>
      )}

      <div className="grid c3">
        {filteredModules.map((mod) => {
          const markedNotified = !!notifiedIds[mod.id];
          return (
            <article key={mod.id} className="card col g16">
              <div className="row between">
                <span className="mono muted">{mod.input}</span>
                <Tag>{mod.available ? 'Available' : 'Coming soon'}</Tag>
              </div>
              <h3 className="d3">{mod.name}</h3>
              <p className="muted" style={{ flex: 1 }}>
                {mod.text}
              </p>
              <Button
                variant="line"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => handleModuleAction(mod)}
              >
                {mod.available ? 'Start check' : markedNotified ? 'Interest noted' : 'Notify me'}
              </Button>
            </article>
          );
        })}
      </div>
    </main>
  );
}
