const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const fetchHome = () => fetch(`${API}/matches/home`).then(r => r.json());
export const fetchMatch = (id:string) => fetch(`${API}/matches/${id}`).then(r => r.json());
export const fetchWallet = () => fetch(`${API}/wallet`).then(r => r.json());
export const placePrediction = (payload:any) => fetch(`${API}/predictions`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload)}).then(r => r.json());
