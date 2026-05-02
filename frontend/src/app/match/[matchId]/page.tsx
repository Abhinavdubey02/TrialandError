'use client';
import { useEffect, useState } from 'react';
import { fetchMatch, fetchWallet, placePrediction } from '@/lib/api';
import { socket } from '@/lib/socket';

export default function MatchPage({ params }: any){
  const [match,setMatch]=useState<any>(); const [rounds,setRounds]=useState<any[]>([]); const [wallet,setWallet]=useState<any>({balance:0}); const [msg,setMsg]=useState('');
  useEffect(()=>{(async()=>{const d=await fetchMatch(params.matchId);setMatch(d.match);setRounds(d.rounds);setWallet(await fetchWallet());socket.emit('join:match',params.matchId);})();
    socket.on('match:update',(u)=>setMatch((m:any)=>({...m,...u}))); return ()=>{socket.off('match:update');};
  },[params.matchId]);
  const active=rounds.find(r=>r.status==='OPEN');
  const submit=async()=>{ if(match?.isBallRunning){setMsg('Ball in progress – cannot place prediction');return;} const res=await placePrediction({roundId:active._id,selectedOption:'6-10',amount:100}); if(res.error) setMsg(res.error); else {setWallet(await fetchWallet()); setMsg('Prediction placed');}};
  return <div>{match&&<><h1>{match.teamA} vs {match.teamB} <span className='live'>LIVE</span></h1><p>{match.score} ({match.overs})</p><p>{match.isBallRunning?'BALL RUNNING':'READY'}</p></>}<h3>Wallet: {wallet.balance} coins</h3><div className='card'><h3>Prediction Panel</h3><p>Round status: {active?.status||'CLOSED'}</p><button disabled={!active||match?.isBallRunning} onClick={submit}>Predict 100 on 6-10 runs</button><p>{msg}</p></div><div className='card'><h3>Ball-by-ball</h3>{match?.balls?.slice(-12).reverse().map((b:any)=><div key={b.eventId}>{b.over}.{b.ball} - {b.commentary}</div>)}</div></div>
}
