import { Link } from 'react-router-dom';
import { TopBar } from '../components/layout/TopBar';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/States';
import { Banner } from '../components/common/Banner';

const sampleSources = [
 {name:'Manufacturer product page',type:'Manufacturer',state:'Example · accessible',note:'Product specifications and warranty information.'},
 {name:'Marketplace product listing',type:'Marketplace',state:'Example · accessible',note:'Listing title, seller and displayed product details.'},
 {name:'Public consumer discussion',type:'Community',state:'Example · accessible',note:'A public discussion mentioning the same model.'}
];
export function ReportPreviewPage(){
 return <><TopBar left={<span className="small muted">Workspace / <b>Report preview</b></span>} right={<Button variant="line" to="/verify">Start investigation</Button>}/><div className="page col g24">
  <div className="col g8"><span className="mono muted">REALITY CHECK · SAMPLE REPORT</span><h1 className="d2">A report you can inspect.</h1><p className="lead">This is a layout example, not a real product assessment. All sample entries below are illustrative.</p></div>
  <Banner variant="info">Illustrative preview only. No product has been investigated and these sample findings must not be used to make a purchase decision.</Banner>
  <Card className="col g16"><span className="mono muted">OVERALL ASSESSMENT · EXAMPLE</span><h2 className="d2">Inconclusive</h2><p>Not enough verified, product-specific evidence is available in this sample to support a confident conclusion.</p><div className="report-metrics"><div><b>03</b><span>sample sources</span></div><div><b>02</b><span>pages retrieved</span></div><div><b>01</b><span>review excerpt example</span></div><div><b>01</b><span>illustrative finding</span></div></div></Card>
  <section className="col g12"><h2 className="h3">Example finding</h2><Card className="col g12"><div className="row between"><b>Product specification match</b><span className="severity severity-moderate">Moderate · example</span></div><p>Example only: a listing specification differs from the manufacturer specification.</p><p className="small muted">Confidence: Medium · Example source references shown below are not real citations.</p></Card></section>
  <section className="col g12"><h2 className="h3">Source access audit · example</h2>{sampleSources.map(s=><Card className="col g8" key={s.name}><div className="row between"><b>{s.name}</b><span className="tag">{s.state}</span></div><p className="small muted">{s.type} · {s.note}</p></Card>)}</section>
  <section className="grid c2"><Card className="col g8"><h2 className="h3">What remains unknown</h2><p className="small muted">Exact product variant, seller authorization and independent test results.</p></Card><Card className="col g8"><h2 className="h3">Limitations</h2><p className="small muted">Public source coverage is incomplete. A web review cannot physically authenticate a product or guarantee safety.</p></Card></section>
  <div className="row g12" style={{flexWrap:'wrap'}}><Button variant="ink" to="/verify">Investigate a product →</Button><Link className="small report-link" to="/how-it-works">How the process works</Link></div>
 </div></>
}
