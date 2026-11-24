import { Sidebar } from "./components/Sidebar"
import { ClinicDemo, useDemoRoute } from "./demo/ClinicDemo"
import { Toaster } from "./components/ui/sonner"

import { AuthGate } from './backend/AuthGate'
import { ClinicProvider, useClinicStore } from './backend/ClinicProvider'
import { database } from './backend/supabase'
import { Button } from './components/ui/button'
import { useState } from 'react'

export default function App() {
  return <AuthGate>{session=><ClinicProvider key={session.user.id}><Workspace email={session.user.email || 'Doctor'}/></ClinicProvider>}</AuthGate>
}
function Workspace({email}:{email:string}) {
  const { route, navigate } = useDemoRoute()
  const store=useClinicStore()
  const [signOutError,setSignOutError]=useState('')
  return (
    <div className="flex h-screen bg-slate-50 text-slate-900">
      <Sidebar
        doctorName={email}
        activeScreen={route.returnTo ? "patients" : route.screen}
        onScreenChange={(screen) => navigate(screen)}
      />
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <header className="min-h-16 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 px-6 py-3">
          <p className="text-sm font-medium text-slate-700">
            MK Dental Clinic <span className="text-slate-300 mx-2">/</span>
            <span className="text-slate-500 font-normal">Clinic finances</span>
          </p>
          <div className="flex items-center gap-3"><span role="status" className={`text-xs ${store.error?'text-red-700':'text-slate-500'}`}>{store.status}</span><Button size="sm" variant="outline" disabled={store.pending} onClick={async()=>{const {error}=await database().auth.signOut();if(error)setSignOutError(error.message)}}>Sign out</Button></div>
        </header>
        <main className="flex-1 overflow-y-auto">
          {(store.error || signOutError)&&<div role="alert" className="m-5 border border-red-200 bg-red-50 rounded-lg p-4 space-y-3"><p className="text-sm text-red-800">{store.error || signOutError}</p><div className="flex gap-2 flex-wrap"><Button variant="outline" onClick={store.retry}>Retry save / connection</Button><Button variant="outline" onClick={()=>{if(!store.pending || window.confirm('Discard unsaved changes and load the latest saved records?'))void store.reload()}}>Reload saved records</Button>{store.pending&&<Button variant="outline" onClick={store.exportDraft}>Export unsaved records</Button>}</div></div>}
          {store.ready?<fieldset disabled={!!store.error} className="min-w-0 border-0 m-0 p-0"><ClinicDemo route={route} navigate={navigate} /></fieldset>:<p className="p-6 text-slate-500">{store.error?'Finish database setup, then retry.':'Loading clinic records…'}</p>}
        </main>
      </div>
      <Toaster position="top-right" duration={2500} />
    </div>
  )
}
