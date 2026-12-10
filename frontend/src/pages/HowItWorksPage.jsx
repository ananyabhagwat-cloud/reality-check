import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Tag } from '../components/common/StatusPill';

const stages = [
  { n:'01', title:'Start with the exact product', text:'Paste a public product listing or enter the brand, product name and model number. The more precise the identifier, the lower the chance of confusing it with a similar product.' },
  { n:'02', title:'Find relevant public sources', text:'Reality Check searches public web indexes for product-specific pages, including marketplace listings, manufacturer information, safety notices and public discussions where available.' },
  { n:'03', title:'Check every page before using it', text:'A search result is only a lead. We open the page, record whether access succeeded and check whether its content actually matches the product. Unrelated pages are excluded from evidence.' },
  { n:'04', title:'Analyse the evidence with local AI', text:'The retrieved, product-matched text is passed to the configured Ollama model. It organises supported, contradicted, mixed and unverified claims, while keeping severity separate from confidence.' },
  { n:'05', title:'Read the evidence report', text:'The report connects findings to their source pages and shows review excerpts only when clear product experiences can be extracted. It also lists unknowns, access failures and limitations.' }
];
export function HowItWorksPage(){
 return <main className="wrap col g48 info-page">
  <section className="col center g16 info-hero"><Tag>THE PROCESS · EVIDENCE FIRST</Tag><h1 className="d1">From product link<br/><span className="serif-i">to clearer evidence.</span></h1><p className="lead" style={{maxWidth:720}}>A transparent workflow that separates a search result from a source that was actually opened, checked and used.</p><Button variant="ink" to="/verify">Start an investigation →</Button></section>
  <section className="col g24"><div className="col g8"><span className="mono muted">THE INVESTIGATION</span><h2 className="d2">Five steps. No guesswork.</h2></div><div className="how-steps">{stages.map(s=><article className="how-step card" key={s.n}><span className="how-number serif-i">{s.n}</span><div className="col g8"><h3 className="h3">{s.title}</h3><p className="muted">{s.text}</p></div></article>)}</div></section>
  <section className="grid c2 g24"><article className="card col g12"><span className="mono muted">WHAT WE SHOW</span><h3 className="h3">A traceable report</h3><p className="muted">Findings, severity, confidence, source links, retrieved excerpts, review snippets, unknowns and a source-access audit.</p></article><article className="card col g12"><span className="mono muted">WHAT WE DON'T CLAIM</span><h3 className="h3">Certainty we cannot prove</h3><p className="muted">A public web investigation cannot physically authenticate an item, guarantee safety, or prove that every review is genuine.</p></article></section>
  <section className="dark col center g16 info-cta"><h2 className="d2">Evidence before assumptions.</h2><p className="lead">See what can be established about the product you’re considering.</p><Button variant="lilac" to="/verify">Investigate a product →</Button><Link className="small muted" to="/about">Learn about Reality Check</Link></section>
 </main>
}
