'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchHome } from '@/lib/api';

export default function Home(){
  const [data,setData]=useState<any>({live:[],upcoming:[],completed:[]});
  useEffect(()=>{fetchHome().then(setData);},[]);
  const section=(title:string,list:any[])=> <section><h2>{title}</h2>{list.map((m:any)=><div className='card' key={m._id}><div><span className='badge'>{m.status}</span> {m.teamA} vs {m.teamB}</div><div>{m.score} ({m.overs})</div><Link href={`/match/${m._id}`}><button>Play</button></Link></div>)}</section>;
  return <div><h1>Cricket Predict (Demo Coins)</h1>{section('Live Matches',data.live)}{section('Upcoming Matches',data.upcoming)}{section('Last 3 Completed Matches',data.completed)}</div>
}
