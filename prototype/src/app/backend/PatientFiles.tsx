import { useEffect, useState, type ChangeEvent } from 'react'
import { database } from './supabase'
import { useClinicStore } from './ClinicProvider'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog'
import { toast } from 'sonner'

type Attachment={id:string;patient_id:number;path:string;name:string;description:string;content_type:string;size:number;created_at:string}
const bucket=()=>database().storage.from('clinic-files')
export async function purgePatientFiles(patientId:number) {
  // Remove objects before deleting their metadata or the patient.
  while(true){
    const {data,error}=await database().from('clinic_files').select('id,path').eq('patient_id',patientId).limit(100)
    if(error)throw error
    if(!data?.length)return
    const result=await bucket().remove(data.map(f=>f.path));if(result.error)throw result.error
    const deleted=await database().from('clinic_files').delete().in('id',data.map(f=>f.id));if(deleted.error)throw deleted.error
  }
}
export function PatientFiles({patientId}:{patientId:number}) {
  const store=useClinicStore()
  const [files,setFiles]=useState<Attachment[]>([])
  const [loading,setLoading]=useState(true)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [editing,setEditing]=useState<Attachment|null>(null)
  const [deleting,setDeleting]=useState<Attachment|null>(null)
  const [preview,setPreview]=useState<{file:Attachment;url:string}|null>(null)
  const load=async()=>{
    const {data,error}=await database().from('clinic_files').select('*').eq('patient_id',patientId).order('created_at',{ascending:false})
    if(error)throw error
    setFiles(data || []);setLoading(false)
  }
  useEffect(()=>{void load().catch(e=>{setError(e.message);setLoading(false)})},[patientId])
  const upload=async(event:ChangeEvent<HTMLInputElement>)=>{
    const file=event.target.files?.[0];event.target.value='';if(!file)return
    if(!['application/pdf','image/jpeg','image/png','image/webp'].includes(file.type) || file.size>10485760 || !file.size){setError('Choose a PDF, JPG, PNG, or WebP file up to 10 MB.');return}
    setBusy(true);setError('')
    const id=crypto.randomUUID();let path=''
    try{
      const {data:{user},error}=await database().auth.getUser();if(error)throw error;if(!user)throw new Error('Sign in again.')
      path=`${user.id}/${patientId}/${id}.${file.type==='application/pdf'?'pdf':file.type.split('/')[1]}`
      const row=await database().from('clinic_files').insert({id,patient_id:patientId,path,name:file.name,content_type:file.type,size:file.size});if(row.error)throw row.error
      const result=await bucket().upload(path,file,{contentType:file.type,upsert:false});if(result.error){await database().from('clinic_files').delete().eq('id',id);throw result.error}
      await load();toast.success('File uploaded.')
    }catch(e){setError(e instanceof Error?e.message:(e as {message?:string}).message || String(e))}finally{setBusy(false)}
  }
  const view=async(file:Attachment)=>{
    setBusy(true);setError('')
    try{const {data,error}=await bucket().createSignedUrl(file.path,300);if(error)throw error;setPreview({file,url:data.signedUrl})}catch(e){setError((e as Error).message)}finally{setBusy(false)}
  }
  return <div className="space-y-4">
    <div className="flex items-center justify-between gap-3"><h3 className="font-medium">Patient uploads</h3><label className={`rounded-md border px-4 py-2 text-sm ${busy||store.pending?'opacity-50':'cursor-pointer hover:bg-slate-50'}`}>{busy?'Working…':'Upload file'}<input aria-label="Upload patient file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="sr-only" disabled={busy||store.pending} onChange={upload}/></label></div>
    <p className="text-xs text-slate-500">Private PDF and image files, up to 10 MB each.{store.pending?' Wait until the patient record is saved before uploading.':''}</p>
    {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
    {loading?<p>Loading uploads…</p>:!files.length?<p className="text-sm text-slate-500">No files uploaded yet.</p>:files.map(file=><div key={file.id} className="rounded-lg border p-4 flex flex-wrap items-center gap-3"><div className="flex-1 min-w-40"><p className="font-medium break-all">{file.name}</p><p className="text-xs text-slate-500 mt-1">{Math.ceil(file.size/1024)} KB · {new Date(file.created_at).toLocaleDateString('en-GB',{timeZone:'Africa/Cairo'})}</p>{file.description&&<p className="text-sm mt-2">{file.description}</p>}</div><Button size="sm" variant="outline" disabled={busy} onClick={()=>void view(file)}>View</Button><Button size="sm" variant="outline" disabled={busy} onClick={()=>setEditing(file)}>Edit details</Button><Button size="sm" variant="ghost" className="text-red-600" disabled={busy} onClick={()=>setDeleting(file)}>Delete</Button></div>)}
    <Dialog open={!!preview} onOpenChange={open=>{if(!open)setPreview(null)}}><DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{preview?.file.name}</DialogTitle><DialogDescription>{preview?.file.description || 'Private patient file. Preview link expires after five minutes.'}</DialogDescription></DialogHeader>{preview&&(preview.file.content_type==='application/pdf'?<iframe title={preview.file.name} src={preview.url} className="w-full h-[65vh]"/>:<img src={preview.url} alt={preview.file.name} className="max-h-[65vh] object-contain mx-auto"/>)}</DialogContent></Dialog>
    <Dialog open={!!editing} onOpenChange={open=>{if(!open)setEditing(null)}}><DialogContent><DialogHeader><DialogTitle>Edit file details</DialogTitle><DialogDescription>Update its name and description.</DialogDescription></DialogHeader>{editing&&<form className="space-y-4" onSubmit={async event=>{event.preventDefault();setBusy(true);setError('');const form=new FormData(event.currentTarget);try{const {error}=await database().from('clinic_files').update({name:String(form.get('name')).trim(),description:String(form.get('description')).trim()}).eq('id',editing.id);if(error)throw error;await load();setEditing(null)}catch(e){setError((e as Error).message)}finally{setBusy(false)}}}><label className="block text-sm">File name<Input name="name" required maxLength={255} defaultValue={editing.name} className="mt-2"/></label><label className="block text-sm">Description<textarea name="description" defaultValue={editing.description} className="mt-2 block w-full border rounded-md p-3"/></label>{error&&<p role="alert" className="text-red-700 text-sm">{error}</p>}<Button disabled={busy}>Save file details</Button></form>}</DialogContent></Dialog>
    <Dialog open={!!deleting} onOpenChange={open=>{if(!open)setDeleting(null)}}><DialogContent><DialogHeader><DialogTitle>Delete file?</DialogTitle><DialogDescription>This permanently removes {deleting?.name} from this patient.</DialogDescription></DialogHeader><div className="flex justify-end gap-3"><Button variant="outline" onClick={()=>setDeleting(null)}>Cancel</Button><Button variant="destructive" disabled={busy} onClick={async()=>{if(!deleting)return;setBusy(true);setError('');try{const result=await bucket().remove([deleting.path]);if(result.error)throw result.error;const {error}=await database().from('clinic_files').delete().eq('id',deleting.id);if(error)throw error;await load();setDeleting(null)}catch(e){setError((e as Error).message)}finally{setBusy(false)}}}>Delete file</Button></div></DialogContent></Dialog>
  </div>
}
