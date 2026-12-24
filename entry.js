(()=>{
'use strict'
const by=id=>document.getElementById(id)
const salt=Uint8Array.from(atob('tMjeTz6rMftlcmva1Sqeag=='),c=>c.charCodeAt(0))
const wrapped=Uint8Array.from(atob('xhU+2VCQz+Ly1pvvpyeQ5H04v75/b9opts8JWcFxAqHKyCCCueF+GSoNHaJ0jmDnEJAO5mzufYUMxWf/'),c=>c.charCodeAt(0))
const chunks=31
const fileRefs={}
const field=by('pass'),msg=by('hint'),go=by('unlock')
for(let i=0;i<18;i++)by('tide').innerHTML+='<path d="M-10 '+(38+4*i)+'C92 '+(70+6*i)+' 154 '+(170+2*i)+' 312 '+(89+i*3)+'S414 '+(80+i*5)+' 474 '+(40+i*5)+'"/>'
by('show').onclick=()=>{const show=field.type==='password';field.type=show?'text':'password';by('slash').style.display=show?'none':'';by('show').setAttribute('aria-label',show?'隐藏密码':'显示密码')}
window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()})
const unlock=async password=>{
 const secret=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey'])
 const derived=await crypto.subtle.deriveKey({name:'PBKDF2',iterations:600000,salt,hash:'SHA-256'},secret,{name:'AES-GCM',length:256},false,['decrypt'])
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:wrapped.slice(0,12)},derived,wrapped.slice(12))
 return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])
}
function unpack(bytes){
 const u=new Uint8Array(bytes),head=new DataView(bytes).getUint32(0)
 const entries=JSON.parse(new TextDecoder().decode(u.subarray(4,4+head)))
 let pos=4+head
 const src={}
 for(const [name,length,type] of entries){
  const data=u.subarray(pos,pos+length);pos+=length
  if(type==='text')src[name]=new TextDecoder().decode(data)
  else fileRefs[name]=URL.createObjectURL(new Blob([data],{type}))
 }
 const style=document.createElement('style')
 style.textContent=src['style.css'].replace('url(song.woff)','url('+fileRefs['song.woff']+')')
 const page=new DOMParser().parseFromString(src['index.html'].replaceAll('src="view.jpg"','src="'+fileRefs['view.jpg']+'"'),'text/html')
 document.title=page.title
 const script=document.createElement('script')
 const code=['encoder.js','offset.js','files.js','app.js'].map(f=>src[f]).join('\n;\n')
 const js=URL.createObjectURL(new Blob(['(()=>{\nconst localAssets='+JSON.stringify(fileRefs)+';\n',code,'\n})();'],{type:'text/javascript'}))
 script.src=js
 script.onerror=()=>{alert('制作台加载失败，请刷新后重试。');location.reload()}
 script.onload=()=>URL.revokeObjectURL(js)
 by('entrance').replaceWith(style)
 document.body.replaceWith(document.importNode(page.body,true))
 document.head.append(script)
}
by('login').onsubmit=async event=>{
 event.preventDefault()
 if(go.disabled)return
 msg.textContent=''
 if(!window.crypto?.subtle){msg.textContent='请使用新版浏览器，通过 HTTPS 链接访问。';return}
 go.disabled=field.disabled=true;go.textContent='正在验证…'
 let valid=false
 try{
  const key=await unlock(field.value.trim())
  valid=true;field.value=''
  go.textContent='正在加载邀请函…'
  const buffers=new Array(chunks)
  let cursor=0,complete=0
  async function loadPart(){
    while(cursor<chunks){
      let n=cursor++
      const response=await fetch('part-'+String(n).padStart(2,'0')+'.bin',{credentials:'omit'})
      if(!response.ok)throw Error('network')
      buffers[n]=await response.arrayBuffer()
      go.textContent='正在加载邀请函 '+Math.round(++complete/chunks*100)+'%'
    }
  }
  await Promise.all(Array.from({length:5},loadPart))
  const data=new Uint8Array(await new Blob(buffers).arrayBuffer())
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12)},key,data.subarray(12))
  unpack(plain)
 }catch{
  msg.textContent=valid?'加载失败，请刷新页面或检查网络后重试。':'访问密码不正确，请重新输入。'
  field.value='';field.disabled=go.disabled=false;go.textContent='进入制作台';field.focus()
 }
}
})();
