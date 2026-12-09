import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { TopBar } from '../components/layout/TopBar';
import { Button } from '../components/common/Button';
import { SegmentedControl } from '../components/common/SegmentedControl';
import { Banner } from '../components/common/Banner';
import { Field, TextAreaField } from '../components/common/Field';
import { Card } from '../components/common/States';
import { api } from '../services/api';

const MODE_OPTIONS = [
  { value: 'link', label: 'Listing link' },
  { value: 'details', label: 'Product details' },
  { value: 'code', label: 'Model or barcode' },
];

const CHECK_LIST = [
  ['Product identity', 'name or code'],
  ['Authenticity indicators', 'photos help'],
  ['Seller reliability', 'seller or link'],
  ['Listing accuracy', 'link'],
  ['Safety and recalls', 'name or code'],
  ['Reviews', 'name or link'],
  ['Price information', 'price helps'],
];

export function VerifyProductPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialMode =
    searchParams.get('mode') === 'details' || searchParams.get('mode') === 'code'
      ? searchParams.get('mode')
      : 'link';
  const initialUrl = searchParams.get('url') || '';

  const [mode, setMode] = useState(initialMode);
  const [primaryValue, setPrimaryValue] = useState(initialUrl);
  const [brand, setBrand] = useState('');
  const [seller, setSeller] = useState('');
  const [price, setPrice] = useState('');
  const [region, setRegion] = useState('');
  const [notes, setNotes] = useState('');
  const [files, setFiles] = useState([]);

  const [validationState, setValidationState] = useState(null); // null | 'error' | 'ready'
  const [submitting, setSubmitting] = useState(false);
  const [backendNotice, setBackendNotice] = useState(null);

  useEffect(() => {
    const paramUrl = searchParams.get('url');
    const paramMode = searchParams.get('mode');
    if (paramMode === 'details' || paramMode === 'code' || paramMode === 'link') {
      setMode(paramMode);
    }
    if (paramUrl) {
      setMode('link');
      setPrimaryValue(paramUrl);
      setValidationState(null);
    }
  }, [searchParams]);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setPrimaryValue('');
    setBrand('');
    setValidationState(null);
    setBackendNotice(null);
  };

  const isPrimaryValid = () => {
    const trimmed = primaryValue.trim();
    if (mode === 'link') {
      return /^https?:\/\/\S+\.\S+/.test(trimmed);
    }
    return trimmed.length > 2;
  };

  const handleCheckInput = () => {
    setBackendNotice(null);
    setValidationState(isPrimaryValid() ? 'ready' : 'error');
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    setFiles(selected);
  };

  const handleStartInvestigation = async () => {
    if (!isPrimaryValid()) {
      setValidationState('error');
      return;
    }

    setSubmitting(true);
    setBackendNotice(null);

    try {
      const created = await api.createInvestigation({
        moduleType: 'product',
        inputType: mode,
        input: {
          primary: primaryValue.trim(),
          brand: brand.trim() || undefined,
          seller: seller.trim() || undefined,
          listedPrice: price.trim() || undefined,
          region: region.trim() || undefined,
          notes: notes.trim() || undefined,
          attachmentNames: files.map((f) => f.name),
        },
      });
      if (created?.id) {
        navigate(`/investigations/${created.id}/progress`);
        return;
      }
    } catch (error) {
      setBackendNotice(
        'The backend investigation service is not connected yet. Once the Express + MongoDB API is running, starting an investigation will create a real case ID and fetch live sources.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const hasError = validationState === 'error';
  const isReady = validationState === 'ready';

  return (
    <>
      <TopBar
        left={
          <span className="small muted">
            Verify / <b style={{ color: '#131117' }}>Product</b>
          </span>
        }
        right={
          <Button variant="line" to="/investigations">
            My investigations
          </Button>
        }
      />

      <div className="page col g32">
        <div className="col g8">
          <h1 className="d2">
            What are you <span className="serif-i">thinking of buying?</span>
          </h1>
          <p className="lead">Give us what you have. More detail means fewer unknowns.</p>
        </div>

        <div className="split">
          <div className="col g16">
            <SegmentedControl
              options={MODE_OPTIONS}
              value={mode}
              onChange={handleModeChange}
              ariaLabel="Input type"
              style={{ alignSelf: 'flex-start' }}
            />

            <Card soft className="col g24">
              {hasError && (
                <Banner variant="bad" role="alert">
                  <b>We couldn’t read that.</b>
                  <span>
                    Check the highlighted field, or switch to Product details and type them in.
                  </span>
                </Banner>
              )}

              {mode === 'link' && (
                <Field
                  id="url"
                  label="Product listing link"
                  type="url"
                  value={primaryValue}
                  error={hasError}
                  onChange={(e) => {
                    setPrimaryValue(e.target.value);
                    setValidationState(null);
                  }}
                  placeholder="https://store.example/product-page"
                  help={
                    hasError
                      ? 'Enter a full link that starts with http:// or https://'
                      : 'Copy it from your browser’s address bar.'
                  }
                />
              )}

              {mode === 'details' && (
                <div className="grid c2">
                  <Field
                    id="pn"
                    label="Product name"
                    value={primaryValue}
                    error={hasError}
                    onChange={(e) => {
                      setPrimaryValue(e.target.value);
                      setValidationState(null);
                    }}
                    placeholder="As written on the listing"
                    help={hasError ? 'Enter at least 3 characters for the product name.' : undefined}
                  />
                  <Field
                    id="br"
                    label="Brand"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Brand or maker"
                  />
                </div>
              )}

              {mode === 'code' && (
                <Field
                  id="mc"
                  label="Model number, GTIN, UPC or EAN"
                  mono
                  value={primaryValue}
                  error={hasError}
                  onChange={(e) => {
                    setPrimaryValue(e.target.value);
                    setValidationState(null);
                  }}
                  placeholder="Found on the box or product label"
                  help={hasError ? 'Enter at least 3 characters for the model or code.' : undefined}
                />
              )}

              <div className="col g16" style={{ borderTop: '1px solid #E3E0E7', paddingTop: 22 }}>
                <div className="row between">
                  <h2 className="h4">Optional context</h2>
                  <span className="small muted">Helps check the seller and price</span>
                </div>
                <div className="grid c3">
                  <Field
                    id="sl"
                    label="Seller or store"
                    value={seller}
                    onChange={(e) => setSeller(e.target.value)}
                    placeholder="Seller name"
                  />
                  <Field
                    id="pr"
                    label="Listed price"
                    inputMode="decimal"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="Amount and currency"
                  />
                  <Field
                    id="rg"
                    label="Where you’re buying"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="Country"
                  />
                </div>

                <TextAreaField
                  id="nt"
                  label="Anything that worries you?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="For example: the price seems low, or the photos look different"
                />

                <label
                  className="col center g8"
                  style={{
                    border: '1px dashed #BEB9C9',
                    borderRadius: 16,
                    padding: 22,
                    cursor: 'pointer',
                  }}
                >
                  <span className="h4">Add screenshots or photos</span>
                  <span className="small muted">Listing, packaging or label images</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    aria-label="Upload images"
                    onChange={handleFileChange}
                    style={{ maxWidth: 220, fontSize: 12 }}
                  />
                  {files.length > 0 && (
                    <span className="mono small" style={{ color: '#51399F' }}>
                      {files.length} file{files.length > 1 ? 's' : ''} selected:{' '}
                      {files.map((f) => f.name).join(', ')}
                    </span>
                  )}
                </label>
              </div>

              <div className="row between g16">
                <span className="small muted">
                  We report what sources show. We can’t guarantee safety or authenticity.
                </span>
                <Button variant="ink" onClick={handleCheckInput}>
                  Check my input
                </Button>
              </div>

              {isReady && (
                <Banner
                  variant="ok"
                  role="status"
                  style={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
                >
                  <b>Input looks good.</b>
                  <Button
                    variant="ink"
                    onClick={handleStartInvestigation}
                    disabled={submitting}
                  >
                    {submitting ? 'Starting…' : 'Start investigation →'}
                  </Button>
                </Banner>
              )}

              {backendNotice && (
                <Banner
                  variant="info"
                  style={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
                >
                  <span>{backendNotice}</span>
                  <Button variant="line" to="/investigations/preview/progress">
                    View progress layout
                  </Button>
                </Banner>
              )}
            </Card>
          </div>

          <aside className="col g16">
            <Card variant="dark" className="col g16">
              <h2 className="h3">What we’ll investigate</h2>
              <ul className="col g12 small">
                {CHECK_LIST.map(([name, hint]) => (
                  <li key={name} className="row between">
                    <span>{name}</span>
                    <span style={{ color: '#BDB6CC' }}>{hint}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Banner variant="info">
              <span>
                <b>Tip.</b> A model number is the surest way to avoid matching the wrong variant.
              </span>
            </Banner>
          </aside>
        </div>
      </div>
    </>
  );
}
