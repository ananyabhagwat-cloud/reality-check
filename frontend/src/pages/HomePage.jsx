import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { StatusPill, Tag } from '../components/common/StatusPill';
import { HeroHeadphoneIllustration } from '../components/brand/HeroHeadphoneIllustration';

const INVESTIGATION_LINES = [
  {
    label: 'Identity',
    title: 'Is it the product it says it is?',
    text: 'Brand, model, identifiers and specifications compared against manufacturer information.',
  },
  {
    label: 'Authenticity',
    title: 'Are there signs of imitation?',
    text: 'Packaging, labelling, identifier and distribution indicators. Indicators, not a guarantee.',
  },
  {
    label: 'Seller',
    title: 'Who are you paying?',
    text: 'Business details, contact information, policies and public reputation signals.',
  },
  {
    label: 'Listing',
    title: 'Do the claims hold up?',
    text: 'Each claim in the listing set beside what independent sources say.',
  },
  {
    label: 'Safety and reviews',
    title: 'What have others reported?',
    text: 'Recall notices, safety alerts and patterns in the reviews we can access.',
  },
  {
    label: 'Price',
    title: 'Is the price plausible?',
    text: 'Prices we can find for the same item, with where and when each was seen.',
  },
];

const BEYOND_MODULES = [
  { title: 'Claims and facts', text: 'Check a statement against reliable sources.', to: '/explore' },
  { title: 'Website safety', text: 'Look into a link before you open or pay.', to: '/explore' },
  { title: 'Job offers', text: 'Spot warning signs in an opportunity.', to: '/explore' },
  {
    title: 'Sellers and stores',
    text: 'Check an online store before ordering.',
    to: '/explore',
    soon: true,
  },
  {
    title: 'News and media',
    text: 'Trace a story back to its origin.',
    to: '/explore',
    soon: true,
  },
  {
    title: 'Images',
    text: 'Look for signs of manipulation or reuse.',
    to: '/explore',
    soon: true,
  },
  {
    title: 'Documents',
    text: 'Examine consistency and origin.',
    to: '/explore',
    soon: true,
  },
  {
    title: 'Products →',
    text: 'Our flagship investigation. Start here.',
    to: '/verify',
    dark: true,
  },
];

const FAQS = [
  {
    q: 'How does verification work?',
    a: 'You submit product details. We search for relevant sources, compare them with the listing and return a report.',
    open: true,
  },
  {
    q: 'What sources do you use?',
    a: 'Manufacturer information, safety notices, independent reviews and other public records, where available. Each one used is listed in the report.',
  },
  {
    q: 'What does a report include?',
    a: 'Findings by area, sources, contradictions, unknowns and the limits of the check.',
  },
  {
    q: 'How long does it take?',
    a: 'It depends on the product and the sources available. You can leave and return from My investigations.',
  },
];

export function HomePage() {
  const [urlInput, setUrlInput] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (trimmed) {
      navigate(`/verify?url=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/verify');
    }
  };

  return (
    <div>
      {/* Hero section */}
      <section className="wrap col center g24" style={{ paddingTop: 56, paddingBottom: 72 }}>
        <Tag>Product verification · evidence first</Tag>
        <h1 className="d1">
          Know what’s real
          <br />
          <span className="serif-i">before you buy it.</span>
        </h1>
        <p className="lead" style={{ maxWidth: 580 }}>
          Paste a product listing. We investigate the product, the seller and the claims, then show
          you every source, contradiction and open question.
        </p>

        <form className="hm-bar" onSubmit={handleSubmit}>
          <input
            type="url"
            aria-label="Product listing link"
            placeholder="Paste a product link"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
          />
          <Button type="submit" variant="ink">
            Investigate →
          </Button>
        </form>

        <Link
          className="small muted"
          to="/verify?mode=details"
          style={{ textDecoration: 'underline' }}
        >
          No link? Enter a name, model number or barcode
        </Link>

        <div className="hm-stage" style={{ alignSelf: 'stretch' }}>
          <svg
            className="hm-lines"
            aria-hidden="true"
            viewBox="0 0 1176 540"
            preserveAspectRatio="none"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            fill="none"
            stroke="#B9B4C6"
            strokeWidth="1"
          >
            <path d="M240 100C340 110 330 200 430 220M240 400C340 400 330 330 440 320M936 90C830 100 850 190 745 220M936 390C840 390 850 320 735 310" />
          </svg>

          <div className="hm-art">
            <HeroHeadphoneIllustration />
          </div>

          <div className="hm-float" style={{ left: 0, top: 48, transform: 'rotate(-3deg)' }}>
            <span className="h4">Product identity</span>
            <span className="small muted">
              Do the model, brand and specs match the maker’s own records?
            </span>
            <span className="row g8">
              <span className="cite">S1</span>
              <span className="cite">S2</span>
            </span>
          </div>

          <div className="hm-float" style={{ left: 0, top: 344, transform: 'rotate(2deg)' }}>
            <span className="h4">Seller reliability</span>
            <span className="small muted">
              Who is selling it, and what can be confirmed about them?
            </span>
          </div>

          <div className="hm-float" style={{ right: 0, top: 36, transform: 'rotate(3deg)' }}>
            <span className="h4">Safety and recalls</span>
            <span className="small muted">
              Is there a published recall or safety alert for this item?
            </span>
          </div>

          <div className="hm-float" style={{ right: 0, top: 334, transform: 'rotate(-2deg)' }}>
            <span className="h4">Every finding is labelled</span>
            <span className="row g8">
              <StatusPill status="ok" />
              <StatusPill status="warn" />
              <StatusPill status="bad" />
              <StatusPill status="unk" />
            </span>
          </div>
        </div>
      </section>

      {/* Six lines of investigation */}
      <section className="dark sec" style={{ borderRadius: '40px 40px 0 0' }}>
        <div className="wrap col g48">
          <div className="row between g24" style={{ alignItems: 'flex-end' }}>
            <h2 className="d2" style={{ maxWidth: 620 }}>
              One product. Six lines of <span className="serif-i">investigation.</span>
            </h2>
            <Button variant="lilac" to="/report/preview">
              See the report layout →
            </Button>
          </div>
          <div className="grid c3">
            {INVESTIGATION_LINES.map((item) => (
              <div key={item.label} className="card-dark col g12">
                <span className="mono" style={{ color: '#BCA9F7' }}>
                  {item.label}
                </span>
                <h3 className="h3">{item.title}</h3>
                <p className="small muted">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Three steps */}
      <section className="sec">
        <div className="wrap col g48">
          <div className="col center g12">
            <h2 className="d2">
              Three steps to <span className="serif-i">a clear picture.</span>
            </h2>
          </div>
          <ol className="grid c3">
            <li className="card col g16">
              <span className="d3 serif-i">1</span>
              <h3 className="h3">Submit</h3>
              <p className="muted">
                A product link, name, brand, model number or barcode. Add the seller if you know it.
              </p>
            </li>
            <li className="card col g16">
              <span className="d3 serif-i">2</span>
              <h3 className="h3">Watch the investigation</h3>
              <p className="muted">
                See each check as it runs, including the ones that find nothing.
              </p>
            </li>
            <li className="card col g16" style={{ background: '#ECE7FD', borderColor: '#ECE7FD' }}>
              <span className="d3 serif-i">3</span>
              <h3 className="h3">Read the report</h3>
              <p className="muted">
                Findings, sources, contradictions and unknowns. You make the decision.
              </p>
            </li>
          </ol>
        </div>
      </section>

      {/* Beyond products */}
      <section
        className="sec"
        style={{
          background: '#FFFFFF',
          borderTop: '1px solid #E3E0E7',
          borderBottom: '1px solid #E3E0E7',
        }}
      >
        <div className="wrap col g48">
          <div className="row between g24" style={{ alignItems: 'flex-end' }}>
            <div className="col g8">
              <h2 className="d2">Beyond products</h2>
              <p className="lead">
                The same evidence method, applied to other things you need to trust.
              </p>
            </div>
            <Button variant="line" to="/explore">
              Explore all verifications
            </Button>
          </div>
          <div className="grid c4">
            {BEYOND_MODULES.map((mod) => (
              <Link
                key={mod.title}
                to={mod.to}
                className={`card col g12 ${mod.dark ? 'dark' : ''}`.trim()}
                style={mod.dark ? { borderColor: '#231E2E' } : undefined}
              >
                <span className="h3">{mod.title}</span>
                <span className="muted small">{mod.text}</span>
                {mod.soon && <Tag style={{ alignSelf: 'flex-start' }}>Coming soon</Tag>}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* What we will and won't tell you */}
      <section className="sec">
        <div className="wrap grid c2" style={{ gap: 48 }}>
          <div className="col g16">
            <h2 className="d2">
              What we will <span className="serif-i">and won’t</span> tell you
            </h2>
            <p className="lead">Trust comes from being clear about limits.</p>
          </div>
          <div className="col g12">
            <div className="card row g16" style={{ flexWrap: 'nowrap' }}>
              <StatusPill status="ok">We will</StatusPill>
              <p>Link each finding to the source it came from.</p>
            </div>
            <div className="card row g16" style={{ flexWrap: 'nowrap' }}>
              <StatusPill status="ok">We will</StatusPill>
              <p>Show when sources disagree, side by side.</p>
            </div>
            <div className="card row g16" style={{ flexWrap: 'nowrap' }}>
              <StatusPill status="ok">We will</StatusPill>
              <p>Say “unverified” when we could not find out.</p>
            </div>
            <div className="card row g16" style={{ flexWrap: 'nowrap' }}>
              <StatusPill status="bad">We won’t</StatusPill>
              <p>Guarantee that a product is safe or a seller is honest.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Questions */}
      <section className="wrap grid c2" style={{ gap: 48, paddingBottom: 112 }}>
        <div className="col g16">
          <h2 className="d2">Questions</h2>
        </div>
        <div className="col g12">
          {FAQS.map((faq) => (
            <details key={faq.q} className="card" open={faq.open}>
              <summary className="h4">{faq.q}</summary>
              <p className="muted" style={{ marginTop: 10 }}>
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Lilac CTA banner */}
      <section className="wrap" style={{ paddingBottom: 96 }}>
        <div
          className="col center g24"
          style={{ background: '#BCA9F7', borderRadius: 40, padding: '80px 24px' }}
        >
          <h2 className="d2">Have a listing in front of you?</h2>
          <Button variant="ink" to="/verify">
            Verify a product →
          </Button>
        </div>
      </section>
    </div>
  );
}
