const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbzWwrKTWWZDih15Sn2m-aCQihV52adkPuRTDHxKFsiSQnyGDohzGvXeSBsx340WL17mXw/exec";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Clock, LogOut, Plus, Trash2, CheckSquare, Square, Package,
  Users, Settings, TrendingUp, ChevronRight, X, Delete,
  Coffee, AlertCircle, Star, Zap, Shield, User, KeyRound, UserPlus, Loader2
} from "lucide-react";

const CSS = `
  * { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
  html,body,#root { height:100%; margin:0; padding:0; }
  body { overflow:hidden; background:#0f172a; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; }
  @keyframes fall { 0%{transform:translateY(-30px) rotate(0deg);opacity:1} 100%{transform:translateY(110vh) rotate(720deg);opacity:0} }
  @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-8px)} 40%,80%{transform:translateX(8px)} }
  @keyframes slideDown { from{transform:translateY(-50px);opacity:0} to{transform:translateY(0);opacity:1} }
  @keyframes spin { to{transform:rotate(360deg)} }
  @keyframes pulseBlue { 0%,100%{box-shadow:0 0 0 0 rgba(59,130,246,.5)} 50%{box-shadow:0 0 0 8px rgba(59,130,246,0)} }
  @keyframes progressGlow { 0%,100%{box-shadow:0 0 0 0 rgba(16,185,129,.4)} 50%{box-shadow:0 0 12px 3px rgba(16,185,129,.2)} }
  .pin-error{animation:shake .4s ease}
  .toast-slide{animation:slideDown .25s ease}
  .pulse-blue{animation:pulseBlue 1.2s infinite}
  .spinning{animation:spin .8s linear infinite}
  .numpad-btn:active{transform:scale(.91)!important;background:#334155!important}
  .user-btn:active{transform:scale(.97)!important}
  .action-btn:active{transform:scale(.96)!important}
  .tab-btn:active{transform:scale(.93)!important}
  .task-row:active{background:#1e293b!important}
  ::-webkit-scrollbar{width:0}
  input::placeholder{color:#475569}
`;

const FB_USERS = [
  { id:1, name:"António",     role:"admin", pin:"1111", avatar:"AN" },
  { id:2, name:"Empregado 1", role:"staff", pin:"2222", avatar:"E1" },
];
const FB_TASKS = [
  {id:1,label:"Limpar bancadas e mesas",done:false},
  {id:2,label:"Desligar máquinas de café",done:false},
  {id:3,label:"Fechar caixa registadora",done:false},
  {id:4,label:"Verificar stock de café",done:false},
  {id:5,label:"Passar aspirador na sala",done:false},
  {id:6,label:"Desligar luzes traseiras",done:false},
];
const FB_INV = [
  {id:1,item:"Café em grão (5kg)",addedBy:"António"},
  {id:2,item:"Leite meio-gordo (12 uni)",addedBy:"Empregado 1"},
];

async function apiGet() {
  const r = await fetch(WEB_APP_URL, { method:"GET" });
  return r.json();
}

async function apiPost(body) {
  try {
    const response = await fetch(WEB_APP_URL, { 
      method: "POST", 
      body: JSON.stringify(body) 
    });
    return await response.json();
  } catch(_) {}
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.75)",zIndex:300,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:"#1e293b",borderRadius:20,padding:24,width:"100%",maxWidth:400,border:"1px solid #334155"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <span style={{color:"#f1f5f9",fontWeight:700,fontSize:17}}>{title}</span>
          <button onClick={onClose} className="action-btn" style={{background:"none",border:"none",cursor:"pointer",color:"#64748b",padding:4,display:"flex"}}><X size={20}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── NUMPAD ───────────────────────────────────────────────────────────────────
function Numpad({ value, onChange, error }) {
  const handle = (k) => {
    if (k==="del") { onChange(value.slice(0,-1)); return; }
    if (value.length>=4) return;
    onChange(value+k);
  };
  return (
    <div>
      <div className={error?"pin-error":""} style={{display:"flex",gap:12,marginBottom:16,justifyContent:"center"}}>
        {[0,1,2,3].map(i=>(
          <div key={i} style={{width:48,height:48,borderRadius:12,border:`2px solid ${error?"#ef4444":value.length>i?"#3b82f6":"#334155"}`,background:value.length>i?(error?"#450a0a":"#1e3a5f"):"#0f172a",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .15s"}}>
            {value.length>i&&<div style={{width:13,height:13,borderRadius:"50%",background:error?"#ef4444":"#3b82f6"}}/>}
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
        {["1","2","3","4","5","6","7","8","9","","0","del"].map((k,i)=>(
          <button key={i} className="numpad-btn" onClick={()=>k!==""&&handle(k==="del"?"del":k)}
            style={{height:64,borderRadius:14,background:k==="del"?"#292524":"#1e293b",border:`1px solid ${k==="del"?"#44403c":"#334155"}`,color:k==="del"?"#94a3b8":"#f1f5f9",fontSize:k==="del"?14:22,cursor:k===""?"default":"pointer",display:"flex",alignItems:"center",justifyContent:"center",transition:"background .1s,transform .1s",visibility:k===""?"hidden":"visible"}}>
            {k==="del"?<Delete size={20}/>:k}
          </button>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [users,        setUsers]        = useState(FB_USERS);
  const [punchRecords, setPunchRecords] = useState([]);
  const [inventory,    setInventory]    = useState(FB_INV);
  const [tasks,        setTasks]        = useState(FB_TASKS);
  const [loading,      setLoading]      = useState(true);
  const [currentUser,  setCurrentUser]  = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [pin,          setPin]          = useState("");
  const [pinError,     setPinError]     = useState(false);
  const [activeTab,    setActiveTab]    = useState("ponto");
  const [newItem,      setNewItem]      = useState("");
  const [newTaskLabel, setNewTaskLabel] = useState("");
  const [editingTask,  setEditingTask]  = useState(null);
  const [toast,        setToast]        = useState(null);
  const [celebrated,   setCelebrated]   = useState(false);
  const [confetti,     setConfetti]     = useState([]);
  const [now,          setNow]          = useState(new Date());
  // PIN modal
  const [showChangePIN, setShowChangePIN] = useState(false);
  const [newPin,        setNewPin]        = useState("");
  const [newPinConfirm, setNewPinConfirm] = useState("");
  const [pinStep,       setPinStep]       = useState(1);
  // Add user modal
  const [showAddUser,  setShowAddUser]  = useState(false);
  const [newUserName,  setNewUserName]  = useState("");
  const [newUserRole,  setNewUserRole]  = useState("staff");
  const [newUserPin,   setNewUserPin]   = useState("");
  const [newUserPinC,  setNewUserPinC]  = useState("");
  const [newUserStep,  setNewUserStep]  = useState(1);

  const toastTimer = useRef(null);
  const idRef      = useRef(Date.now());

  useEffect(() => {
    const t = setInterval(()=>setNow(new Date()),1000);
    return ()=>clearInterval(t);
  },[]);

  useEffect(()=>{
    if (WEB_APP_URL==="COLA_AQUI_O_TEU_URL") { setLoading(false); return; }
    apiGet()
      .then(res=>{
        if (!res || !res.ok) return;
        if (res.users?.length)  setUsers(res.users);
        if (res.inventory)      setInventory(res.inventory);
        if (res.tasks?.length)  setTasks(res.tasks);
        if (res.ponto)          setPunchRecords(res.ponto);
      })
      .catch(()=>{})
      .finally(()=>setLoading(false));
  },[]);

  const showToast = useCallback(()=>{
    clearTimeout(toastTimer.current);
    setToast("saving");
    toastTimer.current=setTimeout(()=>setToast("synced"),1000);
    toastTimer.current=setTimeout(()=>setToast(null),2800);
  },[]);

  const showError = useCallback((msg)=>{
    setToast({type:"error",msg});
    setTimeout(()=>setToast(null),3000);
  },[]);

  // ── login ──────────────────────────────────────────────────────────────────
  const handleLoginPin = (val) => {
    if (val==="del"){ setPin(p=>p.slice(0,-1)); setPinError(false); return; }
    if (pin.length>=4) return;
    const next=pin+val;
    setPin(next);
    if (next.length===4){
      setTimeout(()=>{
        const match=users.find(u=>u.id===selectedUser.id&&u.pin===next);
        if (match){ setCurrentUser(match); setSelectedUser(null); setPin(""); setPinError(false); }
        else { setPinError(true); setTimeout(()=>{setPin("");setPinError(false);},900); }
      },120);
    }
  };

  // ── punch ──────────────────────────────────────────────────────────────────
  const punch=(type)=>{
    const id=idRef.current++;
    setPunchRecords(r=>[...r,{id,userId:currentUser.id,userName:currentUser.name,type,time:new Date()}]);
    showToast();
    apiPost({action:"ponto",userId:currentUser.id,userName:currentUser.name,type});
  };
  const lastPunch   = punchRecords.filter(r=>r.userId===currentUser?.id).slice(-1)[0];
  const canPunchIn  = !lastPunch||lastPunch.type==="saida";
  const canPunchOut = lastPunch?.type==="entrada";

  // ── inventory ──────────────────────────────────────────────────────────────
  const addInventory=()=>{
    if (!newItem.trim()) return;
    const id=idRef.current++;
    setInventory(inv=>[...inv,{id,item:newItem.trim(),addedBy:currentUser.name}]);
    setNewItem(""); showToast();
    apiPost({action:"inventario_add",item:newItem.trim(),addedBy:currentUser.name});
  };
  const removeInventory=(id)=>{ setInventory(inv=>inv.filter(i=>i.id!==id)); showToast(); apiPost({action:"inventario_remove",id}); };

  // ── tasks ──────────────────────────────────────────────────────────────────
  const toggleTask=(id)=>{
    const taskToToggle = tasks.find(t => t.id === id);
    if (!taskToToggle) return;
    
    const nextDoneState = !taskToToggle.done;
    const updated = tasks.map(t => t.id === id ? { ...t, done: nextDoneState } : t);
    setTasks(updated); 
    showToast();
    
    apiPost({ action: "fecho_toggle", id: id, done: nextDoneState });
    
    const pct=updated.filter(t=>t.done).length/updated.length;
    if (pct===1&&!celebrated){
      setCelebrated(true);
      launchConfetti();
    }
    if (pct<1) setCelebrated(false);
  };
  
  const addTask=()=>{
    if (!newTaskLabel.trim()) return;
    const id=idRef.current++;
    setTasks(prev => [...prev, { id, label: newTaskLabel.trim(), done: false }]);
    const labelSent = newTaskLabel.trim();
    setNewTaskLabel(""); setCelebrated(false); showToast();
    apiPost({ action: "task_add", label: labelSent });
  };
  
  const removeTask=(id)=>{ 
    setTasks(prev => prev.filter(t => t.id !== id)); 
    showToast(); 
    apiPost({ action: "task_remove", id: id }); 
  };
  
  const saveEditTask=()=>{
    if (!editingTask) return;
    const updated = tasks.map(t=>t.id===editingTask.id?{...t,label:editingTask.label}:t);
    setTasks(updated);
    setEditingTask(null); showToast();
    apiPost({ action: "task_update", id: editingTask.id, label: editingTask.label });
  };

  // ── user management ────────────────────────────────────────────────────────
  const confirmAddUser=()=>{
    if (!newUserName.trim()||newUserPin.length<4) return;
    const id=idRef.current++;
    const avatar=newUserName.trim().substring(0,2).toUpperCase();
    setUsers(u=>[...u,{id,name:newUserName.trim(),role:newUserRole,pin:newUserPin,avatar}]);
    showToast();
    apiPost({
      action: "user_add",
      name: newUserName.trim(),
      role: newUserRole,
      pin: newUserPin
    });
    setShowAddUser(false);
    setNewUserName("");setNewUserRole("staff");setNewUserPin("");setNewUserPinC("");setNewUserStep(1);
  };
  const removeUser=(id)=>{
    if (id===currentUser.id) return;
    setUsers(u=>u.filter(x=>x.id!==id)); showToast();
    apiPost({ action: "user_remove", id: id });
  };
  const confirmChangePIN=(confirmedPin)=>{
    const p=confirmedPin||newPinConfirm;
    if (p!==newPin){showError("Os PINs não coincidem");setNewPin("");setNewPinConfirm("");setPinStep(1);return;}
    setUsers(u=>u.map(x=>x.id===currentUser.id?{...x,pin:newPin}:x));
    setCurrentUser(u=>({...u,pin:newPin}));
    showToast();
    apiPost({ action: "user_update_pin", id: currentUser.id, pin: newPin });
    setShowChangePIN(false); setNewPin(""); setNewPinConfirm(""); setPinStep(1);
  };

  // ── confetti ───────────────────────────────────────────────────────────────
  const launchConfetti=()=>{
    const colors=["#f59e0b","#10b981","#3b82f6","#ec4899","#a855f7","#ef4444","#06b6d4","#84cc16"];
    setConfetti(Array.from({length:70},(_,i)=>({id:i,x:Math.random()*100,color:colors[i%colors.length],size:7+Math.random()*9,delay:Math.random()*1.8,duration:2.2+Math.random()*2})));
    setTimeout(()=>setConfetti([]),6000);
  };

  const fmtFull  = d=>d.toLocaleTimeString("pt-PT",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
  const fmtShort = d=>d.toLocaleTimeString("pt-PT",{hour:"2-digit",minute:"2-digit"});
  const fmtDate  = d=>d.toLocaleDateString("pt-PT",{weekday:"long",day:"numeric",month:"long"});
  const isAdmin  = currentUser?.role==="admin";
  const progress = tasks.length?Math.round(tasks.filter(t=>t.done).length/tasks.length*100):0;
  const myRecs   = punchRecords.filter(r=>r.userId===currentUser?.id);

  const tabs=[
    {id:"ponto",     label:"Ponto",      Icon:Clock},
    {id:"inventario",label:"Inventário", Icon:Package},
    {id:"fecho",     label:"Fecho",      Icon:CheckSquare},
    ...(isAdmin?[{id:"gestao",label:"Gestão",Icon:Settings}]:[]),
  ];

  // ─── LOADING ───────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{height:"100vh",background:"#0f172a",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16}}>
      <style>{CSS}</style>
      <div style={{width:52,height:52,borderRadius:14,background:"#f59e0b",display:"flex",alignItems:"center",justifyContent:"center"}}><Coffee size={28} color="#1c1917"/></div>
      <div style={{color:"#f1f5f9",fontWeight:700,fontSize:22}}>Bica Velha</div>
      <Loader2 size={30} color="#3b82f6" className="spinning"/>
      <div style={{color:"#64748b",fontSize:13}}>A carregar dados do servidor...</div>
    </div>
  );

  // ─── LOGIN ─────────────────────────────────────────────────────────────────
  if (!currentUser) return (
    <div style={{height:"100vh",background:"#0f172a",display:"flex",flexDirection:"column"}}>
      <style>{CSS}</style>
      <div style={{padding:"20px 20px 14px",borderBottom:"1px solid #1e293b",display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
        <div style={{width:40,height:40,borderRadius:12,background:"#f59e0b",display:"flex",alignItems:"center",justifyContent:"center"}}><Coffee size={22} color="#1c1917"/></div>
        <div>
          <div style={{color:"#f8fafc",fontWeight:700,fontSize:20,lineHeight:1}}>Bica Velha</div>
          <div style={{color:"#64748b",fontSize:12,marginTop:2}}>{fmtDate(now)}</div>
        </div>
        <div style={{marginLeft:"auto",color:"#94a3b8",fontSize:14,fontVariantNumeric:"tabular-nums"}}>{fmtFull(now)}</div>
      </div>

      {!selectedUser?(
        <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"32px 24px",overflowY:"auto"}}>
          <div style={{color:"#64748b",fontSize:14,marginBottom:28}}>Seleciona o teu perfil para entrar</div>
          <div style={{display:"flex",flexDirection:"column",gap:14,width:"100%",maxWidth:400}}>
            {users.map(u=>(
              <button key={u.id} className="user-btn" onClick={()=>{setSelectedUser(u);setPin("");setPinError(false);}}
                style={{background:"#1e293b",border:"1px solid #334155",borderRadius:18,padding:"20px 22px",display:"flex",alignItems:"center",gap:18,cursor:"pointer",minHeight:80,transition:"all .15s"}}>
                <div style={{width:52,height:52,borderRadius:14,background:u.role==="admin"?"#1d4ed8":"#065f46",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,fontWeight:700,color:u.role==="admin"?"#93c5fd":"#6ee7b7",flexShrink:0}}>{u.avatar}</div>
                <div style={{textAlign:"left"}}>
                  <div style={{color:"#f1f5f9",fontWeight:600,fontSize:18}}>{u.name}</div>
                  <div style={{color:"#64748b",fontSize:13,display:"flex",alignItems:"center",gap:5,marginTop:3}}>
                    {u.role==="admin"?<Shield size={12}/>:<User size={12}/>}
                    {u.role==="admin"?"Administrador":"Staff"}
                  </div>
                </div>
                <ChevronRight size={20} color="#475569" style={{marginLeft:"auto"}}/>
              </button>
            ))}
          </div>
        </div>
      ):(
        <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"24px 24px",overflowY:"auto"}}>
          <button onClick={()=>{setSelectedUser(null);setPin("");}}
            style={{alignSelf:"flex-start",background:"none",border:"none",color:"#64748b",cursor:"pointer",display:"flex",alignItems:"center",gap:6,fontSize:14,marginBottom:28,padding:"6px 0"}}>
            <X size={16}/> Voltar
          </button>
          <div style={{width:64,height:64,borderRadius:18,background:selectedUser.role==="admin"?"#1d4ed8":"#065f46",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,fontWeight:700,color:selectedUser.role==="admin"?"#93c5fd":"#6ee7b7",marginBottom:10}}>{selectedUser.avatar}</div>
          <div style={{color:"#f1f5f9",fontWeight:700,fontSize:22,marginBottom:4}}>{selectedUser.name}</div>
          <div style={{color:"#64748b",fontSize:14,marginBottom:32}}>Insere o teu PIN de 4 dígitos</div>
          <Numpad value={pin} onChange={v=>{ if(v.length>pin.length){ handleLoginPin(v.slice(-1)); } else { setPin(v); setPinError(false); } }} error={pinError}/>
          {pinError&&<div style={{color:"#f87171",fontSize:13,marginTop:14,display:"flex",alignItems:"center",gap:6}}><AlertCircle size={14}/> PIN incorreto</div>}
        </div>
      )}
    </div>
  );

  // ─── MAIN APP ──────────────────────────────────────────────────────────────
  return (
    <div style={{height:"100vh",background:"#0f172a",display:"flex",flexDirection:"column",position:"relative",overflow:"hidden"}}>
      <style>{CSS}</style>

      {confetti.map(c=>(
        <div key={c.id} style={{position:"absolute",left:`${c.x}%`,top:-30,width:c.size,height:c.size*.55,background:c.color,borderRadius:2,zIndex:200,animation:`fall ${c.duration}s ease-in ${c.delay}s forwards`,pointerEvents:"none"}}/>
      ))}

      {toast&&(
        <div className="toast-slide" style={{position:"absolute",top:70,left:"50%",transform:"translateX(-50%)",zIndex:100,background:toast==="saving"?"#1e3a5f":toast?.type==="error"?"#450a0a":"#064e3b",border:`1px solid ${toast==="saving"?"#1d4ed8":toast?.type==="error"?"#7f1d1d":"#065f46"}`,borderRadius:24,padding:"8px 18px",display:"flex",alignItems:"center",gap:8,whiteSpace:"nowrap"}}>
          {toast==="saving"
            ?<><div className="pulse-blue" style={{width:8,height:8,borderRadius:"50%",background:"#60a5fa"}}/><span style={{color:"#93c5fd",fontSize:13}}>A guardar...</span></>
            :toast?.type==="error"
              ?<><AlertCircle size={13} color="#f87171"/><span style={{color:"#f87171",fontSize:13}}>{toast.msg}</span></>
              :<><Zap size={13} color="#34d399"/><span style={{color:"#34d399",fontSize:13}}>Sincronizado ✓</span></>
          }
        </div>
      )}

      {/* Header */}
      <div style={{background:"#0f172a",borderBottom:"1px solid #1e293b",padding:"10px 18px",display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
        <div style={{width:34,height:34,borderRadius:9,background:"#f59e0b",display:"flex",alignItems:"center",justifyContent:"center"}}><Coffee size={18} color="#1c1917"/></div>
        <span style={{color:"#f1f5f9",fontWeight:700,fontSize:16}}>Bica Velha</span>
        <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:10}}>
          <button className="action-btn" onClick={()=>{setShowChangePIN(true);setNewPin("");setNewPinConfirm("");setPinStep(1);}}
            style={{background:"#1e293b",border:"1px solid #334155",borderRadius:10,padding:"7px 12px",display:"flex",alignItems:"center",gap:8,cursor:"pointer",color:"#94a3b8",fontSize:13,minHeight:40}}>
            <div style={{width:28,height:28,borderRadius:7,background:currentUser.role==="admin"?"#1d4ed8":"#065f46",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,color:currentUser.role==="admin"?"#93c5fd":"#6ee7b7"}}>{currentUser.avatar}</div>
            <span>{currentUser.name}</span>
            <KeyRound size={13} color="#475569"/>
          </button>
          <button className="action-btn" onClick={()=>{setCurrentUser(null);setActiveTab("ponto");}}
            style={{background:"#1e293b",border:"1px solid #334155",borderRadius:10,padding:"9px 14px",display:"flex",alignItems:"center",gap:7,cursor:"pointer",color:"#f87171",fontSize:13,minHeight:42}}>
            <LogOut size={16}/> Sair
          </button>
        </div>
      </div>

      {/* Content */}
      <div style={{flex:1,overflowY:"auto",padding:"16px 18px"}}>

        {/* PONTO */}
        {activeTab==="ponto"&&(
          <div style={{display:"flex",flexDirection:"column",gap:16}}>
            <div style={{background:"#1e293b",borderRadius:18,padding:"22px 20px",textAlign:"center",border:"1px solid #334155"}}>
              <div style={{color:"#64748b",fontSize:13,marginBottom:4,textTransform:"capitalize"}}>{fmtDate(now)}</div>
              <div style={{color:"#f8fafc",fontSize:42,fontWeight:700,fontVariantNumeric:"tabular-nums",letterSpacing:-2}}>{fmtFull(now)}</div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              {[
                {type:"entrada",label:"Registar Entrada",Icon:TrendingUp,ok:canPunchIn, bg:"#064e3b",br:"#10b981",cl:"#34d399"},
                {type:"saida",  label:"Registar Saída",  Icon:LogOut,    ok:canPunchOut,bg:"#450a0a",br:"#ef4444",cl:"#f87171"},
              ].map(({type,label,Icon,ok,bg,br,cl})=>(
                <button key={type} className="action-btn" onClick={()=>ok&&punch(type)}
                  style={{minHeight:84,borderRadius:18,background:ok?bg:"#1e293b",border:`2px solid ${ok?br:"#334155"}`,color:ok?cl:"#475569",cursor:ok?"pointer":"not-allowed",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:6,transition:"all .15s"}}>
                  <Icon size={26}/><span style={{fontSize:15,fontWeight:600}}>{label}</span>
                </button>
              ))}
            </div>
            <div style={{background:"#1e293b",borderRadius:18,border:"1px solid #334155",overflow:"hidden"}}>
              <div style={{padding:"13px 16px",borderBottom:"1px solid #334155",display:"flex",alignItems:"center",gap:8}}>
                <Clock size={16} color="#64748b"/>
                <span style={{color:"#94a3b8",fontSize:14,fontWeight:500}}>{isAdmin?"Picagens de hoje — todos":"As minhas picagens de hoje"}</span>
              </div>
              {(isAdmin?punchRecords:myRecs).length===0
                ?<div style={{padding:"28px",textAlign:"center",color:"#475569",fontSize:14}}>Sem registos hoje</div>
                :(isAdmin?punchRecords:myRecs).slice().reverse().map(r=>(
                  <div key={r.id} style={{padding:"13px 16px",borderBottom:"1px solid #0f172a",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                    <div style={{display:"flex",alignItems:"center",gap:12}}>
                      <div style={{width:9,height:9,borderRadius:"50%",background:r.type==="entrada"?"#10b981":"#f87171",flexShrink:0}}/>
                      <div>
                        {isAdmin&&<div style={{color:"#94a3b8",fontSize:12}}>{r.userName}</div>}
                        <span style={{color:r.type==="entrada"?"#34d399":"#f87171",fontSize:14,fontWeight:500}}>{r.type==="entrada"?"↑ Entrada":"↓ Saída"}</span>
                      </div>
                    </div>
                    <span style={{color:"#f1f5f9",fontSize:15,fontVariantNumeric:"tabular-nums"}}>{fmtShort(r.time instanceof Date?r.time:new Date(r.time))}</span>
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {/* INVENTÁRIO */}
        {activeTab==="inventario"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{background:"#1e293b",borderRadius:18,padding:16,border:"1px solid #334155"}}>
              <div style={{display:"flex",gap:10}}>
                <input value={newItem} onChange={e=>setNewItem(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addInventory()}
                  placeholder="O que falta? ex: Leite meio-gordo..."
                  style={{flex:1,background:"#0f172a",border:"1px solid #334155",borderRadius:12,padding:"14px 16px",color:"#f1f5f9",fontSize:15,outline:"none"}}/>
                <button className="action-btn" onClick={addInventory}
                  style={{padding:"0 20px",background:"#1d4ed8",border:"none",borderRadius:12,color:"#fff",cursor:"pointer",display:"flex",alignItems:"center",gap:7,fontSize:15,fontWeight:600,minHeight:52}}>
                  <Plus size={20}/> Adicionar
                </button>
              </div>
            </div>
            <div style={{background:"#1e293b",borderRadius:18,border:"1px solid #334155",overflow:"hidden"}}>
              <div style={{padding:"13px 16px",borderBottom:"1px solid #334155",display:"flex",alignItems:"center",gap:8}}>
                <Package size={16} color="#64748b"/>
                <span style={{color:"#94a3b8",fontSize:14,fontWeight:500}}>Lista de faltas ({inventory.length})</span>
              </div>
              {inventory.length===0
                ?<div style={{padding:"28px",textAlign:"center",color:"#475569",fontSize:14}}>Lista vazia — tudo em stock! 🎉</div>
                :inventory.map(i=>(
                  <div key={i.id} style={{padding:"15px 16px",borderBottom:"1px solid #0f172a",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                    <div>
                      <div style={{color:"#f1f5f9",fontSize:15}}>{i.item}</div>
                      <div style={{color:"#475569",fontSize:12,marginTop:3}}>por {i.addedBy}</div>
                    </div>
                    {isAdmin&&(
                      <button className="action-btn" onClick={()=>removeInventory(i.id)}
                        style={{background:"#450a0a",border:"1px solid #7f1d1d",borderRadius:10,padding:"10px 12px",cursor:"pointer",display:"flex",alignItems:"center"}}>
                        <Trash2 size={17} color="#f87171"/>
                      </button>
                    )}
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {/* FECHO */}
        {activeTab==="fecho"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{background:"#1e293b",borderRadius:18,padding:16,border:"1px solid #334155"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <span style={{color:"#94a3b8",fontSize:14}}>Progresso do fecho</span>
                <span style={{color:progress===100?"#34d399":"#f1f5f9",fontWeight:700,fontSize:18}}>{progress}%</span>
              </div>
              <div style={{height:12,background:"#0f172a",borderRadius:99,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${progress}%`,background:progress===100?"linear-gradient(90deg,#10b981,#34d399)":"linear-gradient(90deg,#3b82f6,#60a5fa)",borderRadius:99,transition:"width .5s ease",animation:progress===100?"progressGlow 2s infinite":"none"}}/>
              </div>
            </div>
            {progress===100&&(
              <div style={{background:"#064e3b",border:"2px solid #10b981",borderRadius:18,padding:"22px",textAlign:"center"}}>
                <div style={{fontSize:36,marginBottom:8}}>🎉</div>
                <div style={{color:"#34d399",fontWeight:700,fontSize:20}}>Turno fechado com sucesso!</div>
                <div style={{color:"#6ee7b7",fontSize:15,marginTop:6}}>Bom descanso, {currentUser.name}!</div>
              </div>
            )}
            <div style={{background:"#1e293b",borderRadius:18,border:"1px solid #334155",overflow:"hidden"}}>
              {tasks.map((t,idx)=>(
                <div key={t.id} className="task-row" onClick={()=>toggleTask(t.id)}
                  style={{padding:"17px 16px",borderBottom:idx<tasks.length-1?"1px solid #0f172a":"none",display:"flex",alignItems:"center",gap:16,cursor:"pointer",background:t.done?"#0d1f1a":"transparent",transition:"background .15s",minHeight:64}}>
                  {t.done?<CheckSquare size={24} color="#10b981"/>:<Square size={24} color="#475569"/>}
                  <span style={{color:t.done?"#64748b":"#f1f5f9",textDecoration:t.done?"line-through":"none",fontSize:15,flex:1}}>{t.label}</span>
                  {t.done&&<Star size={15} color="#f59e0b" fill="#f59e0b"/>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GESTÃO */}
        {activeTab==="gestao"&&isAdmin&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{background:"#1e3a5f",borderRadius:14,padding:"11px 16px",border:"1px solid #1d4ed8",display:"flex",alignItems:"center",gap:9}}>
              <Shield size={15} color="#60a5fa"/>
              <span style={{color:"#93c5fd",fontSize:13}}>Área de administrador</span>
            </div>

            {/* Tarefas */}
            <div style={{background:"#1e293b",borderRadius:18,padding:16,border:"1px solid #334155"}}>
              <div style={{color:"#64748b",fontSize:11,marginBottom:10,fontWeight:600,textTransform:"uppercase",letterSpacing:.5}}>Nova tarefa de fecho</div>
              <div style={{display:"flex",gap:10}}>
                <input value={newTaskLabel} onChange={e=>setNewTaskLabel(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addTask()}
                  placeholder="ex: Verificar temperatura do frigorífico..."
                  style={{flex:1,background:"#0f172a",border:"1px solid #334155",borderRadius:12,padding:"14px 16px",color:"#f1f5f9",fontSize:15,outline:"none"}}/>
                <button className="action-btn" onClick={addTask}
                  style={{padding:"0 20px",background:"#1d4ed8",border:"none",borderRadius:12,color:"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",minHeight:52}}>
                  <Plus size={22}/>
                </button>
              </div>
            </div>

            {editingTask&&(
              <div style={{background:"#1e293b",borderRadius:18,padding:16,border:"1px solid #1d4ed8"}}>
                <div style={{color:"#93c5fd",fontSize:13,marginBottom:10}}>✏️ Editar tarefa</div>
                <div style={{display:"flex",gap:10}}>
                  <input value={editingTask.label} onChange={e=>setEditingTask(t=>({...t,label:e.target.value}))}
                    style={{flex:1,background:"#0f172a",border:"1px solid #1d4ed8",borderRadius:12,padding:"14px 16px",color:"#f1f5f9",fontSize:15,outline:"none"}}/>
                  <button className="action-btn" onClick={saveEditTask}
                    style={{padding:"0 16px",background:"#064e3b",border:"1px solid #10b981",borderRadius:12,color:"#34d399",cursor:"pointer",fontSize:14,fontWeight:600,minHeight:52}}>Guardar</button>
                  <button className="action-btn" onClick={()=>setEditingTask(null)}
                    style={{padding:"0 12px",background:"#1e293b",border:"1px solid #334155",borderRadius:12,color:"#64748b",cursor:"pointer",minHeight:52}}><X size={18}/></button>
                </div>
              </div>
            )}

            <div style={{background:"#1e293b",borderRadius:18,border:"1px solid #334155",overflow:"hidden"}}>
              <div style={{padding:"13px 16px",borderBottom:"1px solid #334155",display:"flex",alignItems:"center",gap:8}}>
                <Settings size={16} color="#64748b"/>
                <span style={{color:"#94a3b8",fontSize:14,fontWeight:500}}>Tarefas de fecho ({tasks.length})</span>
              </div>
              {tasks.map((t,idx)=>(
                <div key={t.id} style={{padding:"14px 16px",borderBottom:idx<tasks.length-1?"1px solid #0f172a":"none",display:"flex",alignItems:"center",gap:12}}>
                  <div style={{width:9,height:9,borderRadius:"50%",background:t.done?"#10b981":"#334155",flexShrink:0}}/>
                  <span style={{color:"#f1f5f9",fontSize:15,flex:1}}>{t.label}</span>
                  <button className="action-btn" onClick={()=>setEditingTask(t)}
                    style={{background:"#1e3a5f",border:"1px solid #1d4ed8",borderRadius:10,padding:"9px 11px",cursor:"pointer"}}><Settings size={15} color="#60a5fa"/></button>
                  <button className="action-btn" onClick={()=>removeTask(t.id)}
                    style={{background:"#450a0a",border:"1px solid #7f1d1d",borderRadius:10,padding:"9px 11px",cursor:"pointer"}}><Trash2 size={15} color="#f87171"/></button>
                </div>
              ))}
            </div>

            {/* Utilizadores */}
            <div style={{background:"#1e293b",borderRadius:18,border:"1px solid #334155",overflow:"hidden"}}>
              <div style={{padding:"13px 16px",borderBottom:"1px solid #334155",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <Users size={16} color="#64748b"/>
                  <span style={{color:"#94a3b8",fontSize:14,fontWeight:500}}>Utilizadores ({users.length})</span>
                </div>
                <button className="action-btn"
                  onClick={()=>{setShowAddUser(true);setNewUserName("");setNewUserRole("staff");setNewUserPin("");setNewUserPinC("");setNewUserStep(1);}}
                  style={{background:"#1d4ed8",border:"none",borderRadius:10,padding:"8px 14px",cursor:"pointer",display:"flex",alignItems:"center",gap:6,color:"#fff",fontSize:13,fontWeight:600}}>
                  <UserPlus size={15}/> Adicionar
                </button>
              </div>
              {users.map(u=>(
                <div key={u.id} style={{padding:"14px 16px",borderBottom:"1px solid #0f172a",display:"flex",alignItems:"center",gap:14}}>
                  <div style={{width:40,height:40,borderRadius:11,background:u.role==="admin"?"#1d4ed8":"#065f46",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:u.role==="admin"?"#93c5fd":"#6ee7b7"}}>{u.avatar}</div>
                  <div style={{flex:1}}>
                    <div style={{color:"#f1f5f9",fontSize:15,fontWeight:600}}>{u.name}{u.id===currentUser.id&&<span style={{color:"#64748b",fontSize:11,marginLeft:6}}>(tu)</span>}</div>
                    <div style={{color:"#475569",fontSize:12,marginTop:2}}>PIN: {"•".repeat(u.pin.length)} · {u.role}</div>
                  </div>
                  <div style={{background:u.role==="admin"?"#1e3a5f":"#0d1f1a",border:`1px solid ${u.role==="admin"?"#1d4ed8":"#065f46"}`,borderRadius:8,padding:"4px 10px"}}>
                    <span style={{color:u.role==="admin"?"#93c5fd":"#6ee7b7",fontSize:12,fontWeight:600}}>{u.role==="admin"?"Admin":"Staff"}</span>
                  </div>
                  {u.id!==currentUser.id&&(
                    <button className="action-btn" onClick={()=>removeUser(u.id)}
                      style={{background:"#450a0a",border:"1px solid #7f1d1d",borderRadius:10,padding:"9px 11px",cursor:"pointer",marginLeft:4}}><Trash2 size={15} color="#f87171"/></button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom nav */}
      <div style={{background:"#0f172a",borderTop:"1px solid #1e293b",display:"flex",flexShrink:0}}>
        {tabs.map(({id,label,Icon})=>{
          const active=activeTab===id;
          return(
            <button key={id} className="tab-btn" onClick={()=>setActiveTab(id)}
              style={{flex:1,minHeight:64,background:"none",border:"none",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:4,transition:"all .15s",borderTop:`2px solid ${active?"#3b82f6":"transparent"}`}}>
              <Icon size={22} color={active?"#60a5fa":"#475569"}/>
              <span style={{fontSize:11,color:active?"#60a5fa":"#475569",fontWeight:active?600:400}}>{label}</span>
            </button>
          );
        })}
      </div>

      {/* MODAL: Alterar PIN */}
      {showChangePIN&&(
        <Modal title="Alterar o meu PIN" onClose={()=>{setShowChangePIN(false);setNewPin("");setNewPinConfirm("");setPinStep(1);}}>
          {pinStep===1?(
            <>
              <div style={{color:"#94a3b8",fontSize:13,marginBottom:16,textAlign:"center"}}>Define o novo PIN (4 dígitos)</div>
              <Numpad value={newPin} onChange={v=>{setNewPin(v);if(v.length===4)setPinStep(2);}} error={false}/>
            </>
          ):(
            <>
              <div style={{color:"#94a3b8",fontSize:13,marginBottom:16,textAlign:"center"}}>Confirma o novo PIN</div>
              <Numpad value={newPinConfirm} onChange={v=>{
                setNewPinConfirm(v);
                if(v.length===4){
                  if(v===newPin){ confirmChangePIN(v); }
                  else{ showError("Os PINs não coincidem"); setNewPin(""); setNewPinConfirm(""); setPinStep(1); }
                }
              }} error={false}/>
              <button className="action-btn" onClick={()=>{setNewPinConfirm("");setPinStep(1);}}
                style={{marginTop:14,width:"100%",background:"none",border:"none",color:"#64748b",cursor:"pointer",fontSize:13}}>← Voltar</button>
            </>
          )}
        </Modal>
      )}

      {/* MODAL: Adicionar Utilizador */}
      {showAddUser&&(
        <Modal title="Novo Utilizador" onClose={()=>setShowAddUser(false)}>
          {newUserStep===1&&(
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              <div>
                <div style={{color:"#94a3b8",fontSize:12,marginBottom:6}}>Nome completo</div>
                <input value={newUserName} onChange={e=>setNewUserName(e.target.value)} placeholder="ex: Maria Silva"
                  style={{width:"100%",background:"#0f172a",border:"1px solid #334155",borderRadius:12,padding:"13px 14px",color:"#f1f5f9",fontSize:15,outline:"none"}}/>
              </div>
              <div>
                <div style={{color:"#94a3b8",fontSize:12,marginBottom:6}}>Função</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                  {["staff","admin"].map(r=>(
                    <button key={r} onClick={()=>setNewUserRole(r)} className="action-btn"
                      style={{padding:"13px",borderRadius:12,background:newUserRole===r?(r==="admin"?"#1e3a5f":"#064e3b"):"#0f172a",border:`1px solid ${newUserRole===r?(r==="admin"?"#1d4ed8":"#10b981"):"#334155"}`,color:newUserRole===r?(r==="admin"?"#93c5fd":"#34d399"):"#64748b",cursor:"pointer",fontWeight:600,fontSize:14,transition:"all .15s"}}>
                      {r==="admin"?"🛡 Admin":"👤 Staff"}
                    </button>
                  ))}
                </div>
              </div>
              <button className="action-btn" onClick={()=>{if(newUserName.trim())setNewUserStep(2);}}
                style={{background:newUserName.trim()?"#1d4ed8":"#334155",border:"none",borderRadius:12,padding:"14px",color:newUserName.trim()?"#fff":"#64748b",cursor:newUserName.trim()?"pointer":"not-allowed",fontSize:15,fontWeight:600,transition:"all .15s"}}>
                Seguinte →
              </button>
            </div>
          )}
          {newUserStep===2&&(
            <>
              <div style={{color:"#94a3b8",fontSize:13,marginBottom:16,textAlign:"center"}}>PIN para <strong style={{color:"#f1f5f9"}}>{newUserName}</strong></div>
              <Numpad value={newUserPin} onChange={v=>{setNewUserPin(v);if(v.length===4)setNewUserStep(3);}} error={false}/>
              <button className="action-btn" onClick={()=>setNewUserStep(1)}
                style={{marginTop:14,width:"100%",background:"none",border:"none",color:"#64748b",cursor:"pointer",fontSize:13}}>← Voltar</button>
            </>
          )}
          {newUserStep===3&&(
            <>
              <div style={{color:"#94a3b8",fontSize:13,marginBottom:16,textAlign:"center"}}>Confirma o PIN</div>
              <Numpad value={newUserPinC} onChange={v=>{
                setNewUserPinC(v);
                if(v.length===4){
                  if(v===newUserPin) confirmAddUser();
                  else{ showError("Os PINs não coincidem"); setNewUserPin(""); setNewUserPinC(""); setNewUserStep(2); }
                }
              }} error={false}/>
              <button className="action-btn" onClick={()=>{setNewUserPinC("");setNewUserStep(2);}}
                style={{marginTop:14,width:"100%",background:"none",border:"none",color:"#64748b",cursor:"pointer",fontSize:13}}>← Voltar</button>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}