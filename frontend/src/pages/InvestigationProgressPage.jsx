import { useEffect,useState } from 'react';
import { useParams,Link,useNavigate } from 'react-router-dom';
import { TopBar } from '../components/layout/TopBar';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/States';
import { Banner } from '../components/common/Banner';
import { api } from '../services/api';
export function InvestigationProgressPage(){
 const {id}=useParams(),navigate=useNavigate();const [data,setData]=useState(null),[error,setError]=useState('');
 useEffect(()=>{let live=true;let timer;const poll=async()=>{try{const d=await api.getInvestigationStatus(id);if(!live)return;setData(d);if(d.status==='complete'){navigate('/report/'+id,{replace:true});return}if(d.status!=='failed')timer=setTimeout(poll,2500)}catch(e){if(live)setError(e.message)}};poll();return()=>{live=false;clearTimeout(timer)}},[id,navigate]);
 const steps=data?.steps||[];
 return <><TopBar left={<span className="small muted">Workspace / Investigation progress</span>} right={<Button variant="line" to="/investigations">All investigations</Button>}/><div className="page col g24" style={{maxWidth:900}}><div><span className="mono muted small">CASE {id?.slice(-8).toUpperCase()}</span><h1 className="d2">Your investigation is underway.</h1><p className="lead">We collect public evidence, then ask your local Ollama model to assess it.</p></div>{error&&<Banner variant="bad">{error}</Banner>}{data&&<Card className="col g16"><div className="row between"><b>{data.currentStage||'Queued'}</b><b className="mono">{data.progress||0}%</b></div><div style={{height:10,background:'#E9E5F0',borderRadius:20,overflow:'hidden'}}><div style={{height:'100%',width:(data.progress||0)+'%',background:'#7056C8',transition:'width .3s'}}/></div><span className="small muted">Status: {data.status}</span>{data.status==='failed'&&<Banner variant="bad">{data.errorMessage||'The investigation could not finish.'} Make sure Ollama is running and reachable by the backend, then start a new investigation.</Banner>}<div className="col g12">{steps.map((s,i)=><div key={i} className="row g12"><span className="cite">{String(i+1).padStart(2,'0')}</span><div className="col g4"><b className="small">{s.stage}</b><span className="small muted">{s.progress}% · {new Date(s.at).toLocaleTimeString()}</span></div></div>)}</div>{data.status==='failed'&&<Button to="/verify" variant="ink">Try another investigation</Button>}</Card>}<p className="small muted">You can leave this page. Your case remains in My investigations.</p></div></>
}
