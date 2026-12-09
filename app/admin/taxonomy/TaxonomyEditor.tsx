"use client";
import { useState } from "react";
import { Plus, Save, Trash2, Tags, Loader2 } from "lucide-react";
import type { Taxonomy } from "@/lib/types";

const sections: Array<{key:keyof Taxonomy; label:string; description:string}> = [
  {key:"valueChains",label:"Thematic Areas",description:"Core HIV and AIDS thematic areas used across research records."},
  {key:"resourceTypes",label:"Resource Types",description:"Classification options for knowledge resources."},
  {key:"communityTypes",label:"Community Types",description:"Organisation categories used in the Community directory."},
  {key:"beneficiaryTags",label:"Beneficiary Tags",description:"Audience and beneficiary groups used for discovery."},
];
const slugify=(v:string)=>v.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export default function TaxonomyEditor({initial}: {initial:Taxonomy}) {
 const [data,setData]=useState(initial); const [saving,setSaving]=useState(false); const [message,setMessage]=useState("");
 const add=(key:keyof Taxonomy)=>setData(d=>({...d,[key]:[...d[key],{id:crypto.randomUUID(),name:"",slug:""}]}));
 const update=(key:keyof Taxonomy,index:number,name:string)=>setData(d=>({...d,[key]:d[key].map((item,i)=>i===index?{...item,name,slug:slugify(name)}:item)}));
 const remove=(key:keyof Taxonomy,index:number)=>setData(d=>({...d,[key]:d[key].filter((_,i)=>i!==index)}));
 async function save(){setSaving(true);setMessage("");try{const payload=Object.fromEntries(sections.map(({key})=>[key,data[key].filter(item=>item.name.trim()).map(item=>({name:item.name.trim(),slug:slugify(item.name)}))]));const r=await fetch('/api/taxonomy',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const b=await r.json();if(!r.ok)throw new Error(b.error||'Failed to save taxonomy');setMessage('Taxonomy saved successfully.');}catch(e){setMessage(e instanceof Error?e.message:'Failed to save taxonomy.');}finally{setSaving(false)}}
 return <div className="space-y-6"><div className="grid gap-5 lg:grid-cols-2">{sections.map(section=><section key={section.key} className="rounded-xl border border-gray-200 bg-white"><div className="flex items-start justify-between border-b border-gray-100 p-5"><div><h2 className="flex items-center gap-2 text-sm font-bold text-gray-900"><Tags className="h-4 w-4 text-primary-700"/>{section.label}</h2><p className="mt-1 text-xs leading-5 text-gray-500">{section.description}</p></div><button onClick={()=>add(section.key)} className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"><Plus className="h-3.5 w-3.5"/>Add</button></div><div className="space-y-2 p-5">{data[section.key].map((item,index)=><div key={item.id||index} className="flex gap-2"><input value={item.name} onChange={e=>update(section.key,index,e.target.value)} className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none focus:border-primary-400 focus:bg-white" placeholder={`New ${section.label.toLowerCase()} item`}/><button onClick={()=>remove(section.key,index)} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-100 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4"/></button></div>)}{!data[section.key].length&&<p className="py-4 text-center text-xs text-gray-400">No items configured.</p>}</div></section>)}</div>{message&&<div className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700">{message}</div>}<div className="flex justify-end"><button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800 disabled:opacity-50">{saving?<Loader2 className="h-4 w-4 animate-spin"/>:<Save className="h-4 w-4"/>}{saving?'Saving…':'Save Taxonomy'}</button></div></div>
}
