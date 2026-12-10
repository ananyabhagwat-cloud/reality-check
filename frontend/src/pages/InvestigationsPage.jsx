import { useEffect,useState } from 'react';
import { Link } from 'react-router-dom';
import { TopBar } from '../components/layout/TopBar';
import { Button } from '../components/common/Button';
import { Card,EmptyState } from '../components/common/States';
import { Banner } from '../components/common/Banner';
import { api } from '../services/api';
const label=s=>({queued:'Queued',running:'In progress',complete:'Report ready',failed:'Stopped',partial:'Partial'}[s]||s);
export function InvestigationsPage(){
 const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 useEffect(()=>{let live=true;api.listInvestigations().then(d=>{if(live)setItems(d.investigations||[])}).catch(e=>{if(live)setError(e.message)}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[]);
 return <><TopBar left={<span className="small muted">Workspace / <b>My investigations</b></span>} right={<Button to="/verify" variant="ink">New investigation →</Button>}/><div className="page col g24"><div><h1 className="d2">My investigations</h1><p className="lead">Pick up where you left off.</p></div>{error&&<Banner variant="bad">{error}</Banner>}{loading?<Card>Loading your investigations…</Card>:items.length===0?<EmptyState title="Nothing here yet" description="Start with a product listing, name or model number." action={<Button to="/verify" variant="ink">Investigate a product</Button>}/>:<div className="col g12">{items.map(i=><Card key={i._id} className="row between g16" style={{alignItems:'center',flexWrap:'wrap'}}><div className="col g8"><span className="mono small muted">{new Date(i.createdAt).toLocaleString()}</span><b>{i.input?.primary||'Product investigation'}</b><span className="small muted">{label(i.status)} · {i.progress||0}%</span></div><Button variant="line" to={i.status==='complete'?'/report/'+i._id:'/investigations/'+i._id+'/progress'}>{i.status==='complete'?'Open report':'View progress'} →</Button></Card>)}</div>}</div></>
}
