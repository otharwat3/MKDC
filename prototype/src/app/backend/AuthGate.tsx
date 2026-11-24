import { useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { database, supabase } from './supabase'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
export function AuthGate({children}:{children:(session:Session)=>ReactNode}) {
  const [session,setSession]=useState<Session|null>(null)
  const [loading,setLoading]=useState(true)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  useEffect(()=>{
    if(!supabase){setLoading(false);return}
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,current)=>{setSession(current);setLoading(false)})
    supabase.auth.getSession().then(({data,error})=>{if(error)setError(error.message);setSession(data.session);setLoading(false)})
    return()=>subscription.unsubscribe()
  },[])
  if(loading)return <div className="p-8 text-slate-500">Loading your workspace…</div>
  if(session)return children(session)
  return <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6"><div className="bg-white rounded-xl border shadow-sm w-full max-w-md p-7 space-y-5"><div><h1 className="text-xl font-semibold">MK Dental Clinic</h1><p className="text-sm text-slate-500 mt-2">Sign in to your private clinic workspace.</p></div>
    {!supabase?<p role="alert">Add the Supabase environment variables and restart the preview.</p>:<form className="space-y-4" onSubmit={async event=>{event.preventDefault();setBusy(true);setError('');const form=new FormData(event.currentTarget);try{const {error}=await database().auth.signInWithPassword({email:String(form.get('email')).trim(),password:String(form.get('password'))});if(error)throw error}catch(e){setError(e instanceof Error?e.message:String(e))}finally{setBusy(false)}}}>
      <label className="block text-sm">Email<Input name="email" type="email" autoComplete="username" required className="mt-2"/></label>
      <label className="block text-sm">Password<Input name="password" type="password" autoComplete="current-password" required className="mt-2"/></label>
      {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
      <Button disabled={busy} className="w-full bg-blue-600 hover:bg-blue-700">{busy?'Signing in…':'Sign in'}</Button>
    </form>}
    <p className="text-xs text-slate-500">Use the account created in your Supabase Authentication dashboard.</p>
  </div></div>
}
