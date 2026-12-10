import { useEffect,useMemo,useState } from 'react';
import { useParams } from 'react-router-dom';
import { TopBar } from '../components/layout/TopBar';
import { Button } from '../components/common/Button';
import { Card,EmptyState } from '../components/common/States';
import { Banner } from '../components/common/Banner';
import { StatusPill } from '../components/common/StatusPill';
import { api } from '../services/api';

const statusMap=s=>s==='supported'?'ok':s==='contradicted'?'bad':s==='mixed'?'warn':'unk';
const severityLabel=s=>({critical:'Critical',high:'High',moderate:'Moderate',low:'Low',informational:'Informational'}[String(s||'').toLowerCase()]||'Severity not assessed');
const severityClass=s=>'severity severity-'+String(s||'moderate').toLowerCase();
const timeLabel=value=>value?new Date(value).toLocaleString():'Not recorded';
const displayText=value=>{
 if(typeof value==='string') return value;
 if(typeof value==='number') return String(value);
 if(value&&typeof value==='object') return String(value.text||value.summary||value.message||value.description||'');
 return '';
};
export function ReportPage(){
 const {id}=useParams();
 const [report,setReport]=useState(null),[sources,setSources]=useState([]),[reviews,setReviews]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 useEffect(()=>{let live=true;Promise.all([api.getInvestigationReport(id),api.getInvestigationEvidence(id)]).then(([r,e])=>{if(live){setReport(r.report);setSources(e.sources||[]);setReviews(e.reviews||[])}}).catch(e=>{if(live)setError(e.message)}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[id]);
 const sourceById=useMemo(()=>new Map(sources.map(s=>[String(s._id),s])),[sources]);
 const counts=useMemo(()=>sources.reduce((a,s)=>{const k=s.fetchStatus||'unknown';a[k]=(a[k]||0)+1;return a;},{}),[sources]);
 const findings=report?.findings||[];
 const providerDiagnostics=report?.reviewSummary?.providerDiagnostics||[];
 return <><TopBar left={<span className="small muted">Workspace / <b>Investigation report</b></span>} right={<Button variant="line" to="/investigations">My investigations</Button>}/><div className="page col g24">
  <div className="row between g16" style={{flexWrap:'wrap'}}><div><span className="mono muted small">REALITY CHECK · EVIDENCE REPORT</span><h1 className="d2">What the evidence says.</h1><p className="lead">A transparent assessment of the public information that could actually be accessed.</p></div><Button variant="ink" onClick={()=>window.print()}>Print report ↗</Button></div>
  {error&&<Banner variant="bad">{error}</Banner>}
  {loading?<Card>Loading report…</Card>:!report?<EmptyState title="Report not ready" description="This investigation may still be running or may have stopped before producing a report." action={<Button to={'/investigations/'+id+'/progress'}>View progress</Button>}/>:<>
   <Card className="col g16"><span className="mono small muted">OVERALL ASSESSMENT</span><h2 className="d2">{report.overallAssessment||'Inconclusive'}</h2>{displayText(report.summary)&&<p>{displayText(report.summary)}</p>}<div className="report-metrics"><div><b>{sources.length}</b><span>source records</span></div><div><b>{counts.retrieved||0}</b><span>pages retrieved</span></div><div><b>{reviews.length}</b><span>review excerpts</span></div><div><b>{findings.length}</b><span>findings</span></div></div><span className="small muted">Report version {report.version||1}</span></Card>
   <section className="col g16"><div><h2 className="h3">Risk findings</h2><p className="small muted">Severity describes potential impact. Confidence describes how strongly the available evidence supports the finding.</p></div>
    {findings.length===0?<Banner variant="info">No structured findings were returned. Treat the assessment as inconclusive.</Banner>:findings.map((f,i)=><Card key={i} className="col g12 finding-card"><div className="row between g12" style={{flexWrap:'wrap'}}><b>{f.area||'Finding'}</b><div className="row g8" style={{flexWrap:'wrap'}}><span className={severityClass(f.severity)}>{severityLabel(f.severity)}</span><StatusPill status={statusMap(f.status)}>{f.status||'unverified'}</StatusPill></div></div><p>{f.claim||'No claim supplied.'}</p>{f.reason&&<p className="small muted">{f.reason}</p>}<div className="row g12 small muted" style={{flexWrap:'wrap'}}><span>Confidence: <b>{f.confidence||'not stated'}</b></span>{f.action&&<span>Suggested action: {f.action}</span>}</div><div className="col g8">{(f.sourceIds||[]).map(sid=>{const s=sourceById.get(String(sid));return s?<a key={sid} href={s.url} target="_blank" rel="noreferrer" className="small report-link">{s.platform||s.publisher}: {s.title||s.url} ↗</a>:null})}</div></Card>)}
   </section>
   <section className="col g16"><div><h2 className="h3">Review intelligence</h2><p className="small muted">Only text excerpts found on retrieved pages are shown. This is not a complete or representative review sample.</p></div>
    <Card className="col g12"><div className="report-metrics"><div><b>{reviews.length}</b><span>excerpts collected</span></div><div><b>{new Set(reviews.map(r=>r.platform)).size}</b><span>platforms represented</span></div><div><b>{reviews.filter(r=>r.verifiedPurchase===true).length}</b><span>explicit verified purchases</span></div></div>{report.reviewSummary?.summary&&<p>{report.reviewSummary.summary}</p>}</Card>
    {reviews.length===0?<Banner variant="info">No review-like excerpts were extracted from the pages that could be read. This does not mean reviews do not exist.</Banner>:reviews.slice(0,60).map((r,i)=><Card key={r._id||i} className="col g8 review-card"><div className="row between g8" style={{flexWrap:'wrap'}}><b>{r.platform||'Public page'}</b><span className="small muted">{r.verifiedPurchase===true?'Verified purchase shown':r.verifiedPurchase===false?'Not verified':'Purchase status not stated'}</span></div><p className="small">{r.text}</p><div className="row between g8" style={{flexWrap:'wrap'}}><span className="small muted">{r.rating!==undefined&&r.rating!==null?'Rating: '+r.rating+' · ':''}{r.reviewDate?timeLabel(r.reviewDate):'Review date not extracted'}</span>{r.url&&<a href={r.url} target="_blank" rel="noreferrer" className="small report-link">Open source ↗</a>}</div></Card>)}
   </section>
   <div className="grid c2"><Card className="col g12"><h2 className="h3">What remains unknown</h2>{(report.unknowns||[]).length?<ul className="col g8">{report.unknowns.map((x,i)=><li key={i} className="small">• {displayText(x)}</li>)}</ul>:<p className="small muted">No unknowns were listed.</p>}</Card><Card className="col g12"><h2 className="h3">Limitations</h2><ul className="col g8">{(report.limitations||[]).map((x,i)=><li key={i} className="small">• {displayText(x)}</li>)}</ul></Card></div>
   <section className="col g16"><div><h2 className="h3">Search provider diagnostics</h2><p className="small muted">These are discovery services, not evidence sources. A zero result count or provider error is shown separately from page retrieval failures.</p></div>
    {providerDiagnostics.length===0?<Banner variant="info">Provider diagnostics are not available for this report version.</Banner>:providerDiagnostics.map((p,i)=><Card key={p.provider||i} className="col g8"><div className="row between g8"><b>{p.provider}</b><span className="tag">{p.resultsReturned||0} candidate results</span></div><span className="small muted">Queries attempted: {p.queriesAttempted||0}</span>{(p.errors||[]).length===0?<span className="small">No provider errors recorded.</span>:<div className="col g4">{p.errors.map((e,j)=><p key={j} className="small source-error">{e.query}: {e.error}</p>)}</div>}</Card>)}
   </section>
   <section className="col g16"><div><h2 className="h3">Source access audit ({sources.length})</h2><p className="small muted">Every discovered URL is listed. Pages that are unrelated to the product are marked excluded and never passed to the analysis. A discovered or excluded page is not counted as reviewed evidence.</p></div>
    <div className="report-metrics"><div><b>{counts.discovered||sources.length}</b><span>discovered</span></div><div><b>{counts.retrieved||0}</b><span>retrieved</span></div><div><b>{counts.unavailable||0}</b><span>unavailable</span></div><div><b>{counts.excluded||0}</b><span>excluded as irrelevant</span></div><div><b>{counts.failed||0}</b><span>failed</span></div></div>
    {sources.map((s,i)=><Card key={s._id} className="col g8 source-card"><div className="row between g8" style={{flexWrap:'wrap'}}><span className="mono small muted">SOURCE {String(i+1).padStart(2,'0')}</span><StatusPill status={s.fetchStatus==='retrieved'?'ok':s.fetchStatus==='partial'||s.fetchStatus==='excluded'?'warn':'unk'}>{s.fetchStatus==='excluded'?'excluded · not evidence':s.fetchStatus||'unknown'}</StatusPill></div><div className="row between g8" style={{flexWrap:'wrap'}}><b>{s.platform||s.publisher||'Public source'}</b><span className="tag">{s.category||'Web source'}</span></div><a href={s.url} target="_blank" rel="noreferrer" className="report-link"><b>{s.title||s.url}</b> ↗</a><span className="small muted">{s.publisher} · Discovered: {timeLabel(s.discoveredAt||s.createdAt)} · Retrieved: {timeLabel(s.retrievedAt)}</span>{s.snippet&&<p className="small">{s.snippet}</p>}{s.accessError&&<p className="small source-error">Access note: {s.accessError}</p>}</Card>)}
   </section>
  </>}
 </div></>
}
