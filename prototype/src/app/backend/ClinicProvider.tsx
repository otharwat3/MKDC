import { createContext, useContext, useState, useRef, useEffect, useCallback, type Dispatch, type SetStateAction, type ReactNode } from 'react'
import { database } from './supabase'
import { emptyClinic, normaliseClinic, errorMessage, type ClinicState } from './clinicState'

type Store = { state:ClinicState; setField:<K extends keyof ClinicState>(key:K, update:SetStateAction<ClinicState[K]>)=>void; status:string; error:string; retry:()=>void; reload:()=>Promise<void>; exportDraft:()=>void; ready:boolean; pending:boolean }
const Context = createContext<Store|null>(null)
export function ClinicProvider({children}:{children:ReactNode}) {
  const [state,setState] = useState<ClinicState>(emptyClinic)
  const [ready,setReady] = useState(false)
  const [status,setStatus] = useState('Loading records…')
  const [error,setError] = useState('')
  const [retryCount,setRetryCount] = useState(0)
  const revision = useRef(0)
  const latest = useRef(state)
  const saved = useRef(JSON.stringify(state))
  const inFlight = useRef(false)
  const failed = useRef(false)
  const mounted = useRef(true)
  const loadEpoch = useRef(0)
  const setField = useCallback(<K extends keyof ClinicState>(key:K, update:SetStateAction<ClinicState[K]>)=>{
    setState(previous=>{
      const value=typeof update==='function'?(update as (value:ClinicState[K])=>ClinicState[K])(previous[key]):update
      const next={...previous,[key]:value}; latest.current=next;return next
    })
    setStatus('Unsaved changes')
  },[])
  const reload = useCallback(async()=>{
    if(inFlight.current)return
    const epoch=++loadEpoch.current
    setStatus('Loading records…');setError('')
    try {
      const {data,error}=await database().rpc('clinic_load')
      if(error)throw error
      if(!mounted.current || epoch!==loadEpoch.current)return
      const loaded={...emptyClinic(),...data.state} as ClinicState
      revision.current=Number(data.revision); latest.current=loaded;saved.current=JSON.stringify(loaded)
      failed.current=false;setState(loaded);setReady(true);setStatus('All changes saved')
    } catch(e){if(mounted.current && epoch===loadEpoch.current){failed.current=true;setError(errorMessage(e));setStatus('Could not load records')}}
  },[])
  useEffect(()=>{mounted.current=true;void reload();return()=>{mounted.current=false;loadEpoch.current++}},[reload])
  useEffect(()=>{
    if(!ready || failed.current || inFlight.current || JSON.stringify(state)===saved.current)return
    const timer=window.setTimeout(async()=>{
      if(inFlight.current || failed.current)return
      const snapshot=normaliseClinic(latest.current)
      const encoded=JSON.stringify(snapshot)
      // Keep automatic cash plans in local state before the request.
      if(encoded!==JSON.stringify(latest.current)){latest.current=snapshot;setState(snapshot)}
      inFlight.current=true;setStatus('Saving…')
      try {
        const {data,error}=await database().rpc('clinic_save',{snapshot,expected_revision:revision.current})
        if(error)throw error
        if(!mounted.current)return
        revision.current=Number(data);saved.current=encoded;setError('')
        setStatus(JSON.stringify(latest.current)===encoded?'All changes saved':'Unsaved changes')
      } catch(e){if(mounted.current){failed.current=true;setError(errorMessage(e));setStatus('Changes not saved')}}
      finally {inFlight.current=false;if(mounted.current)setRetryCount(n=>n+1)}
    },450)
    return()=>window.clearTimeout(timer)
  },[state,ready,retryCount])
  const pending = ready && (status==='Saving…' || JSON.stringify(state)!==saved.current)
  useEffect(()=>{
    const warn=(event:BeforeUnloadEvent)=>{if(latest.current && JSON.stringify(latest.current)!==saved.current){event.preventDefault();event.returnValue=''}}
    window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)
  },[])
  const exportDraft=()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(latest.current,null,2)],{type:'application/json'}))
    const link=document.createElement('a');link.href=url;link.download='clinic-unsaved-records.json';link.click();URL.revokeObjectURL(url)
  }
  return <Context.Provider value={{state,setField,status,error,ready,pending,reload,exportDraft,retry:()=>{failed.current=false;setError('');if(!ready)void reload();else setRetryCount(n=>n+1)}}}>{children}</Context.Provider>
}
export function useClinicStore(){const store=useContext(Context);if(!store)throw new Error('ClinicProvider is missing');return store}
export function useClinicField<K extends keyof ClinicState>(key:K):[ClinicState[K],Dispatch<SetStateAction<ClinicState[K]>>] {
  const {state,setField}=useClinicStore()
  return [state[key],useCallback(update=>setField(key,update),[key,setField])]
}
