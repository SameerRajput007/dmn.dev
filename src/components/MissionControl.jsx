import MissionDepth from "./MissionDepth.jsx";
import * as THREE from "three";
import {createInkfall,createPandora,createBloodmoon,createArcadia,createEquinox} from "../scene/createJourneyScene.js";
import {useEffect,useRef,useState} from "react";
import "./MissionControl.css";
export default function MissionControl({onNavigate}) {
 const dialog=useRef(null),launcher=useRef(null);
 const [open,setOpen]=useState(false),[question,setQuestion]=useState(""),[messages,setMessages]=useState([]),[busy,setBusy]=useState(false),[telemetry,setTelemetry]=useState(null),[status,setStatus]=useState("Awaiting signal");
 useEffect(()=>{if(!open)return;dialog.current?.showModal();const controller=new AbortController();fetch("/api/telemetry",{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{setTelemetry(d);setStatus("GitHub signal acquired")}).catch(()=>{if(!controller.signal.aborted)setStatus("Telemetry offline")});return()=>controller.abort()},[open]);
 // DMN_VOICE_INTELLIGENCE
 const [voiceState,setVoiceState]=useState("idle");
 const [voiceEnabled,setVoiceEnabled]=useState(true);
 const [voiceError,setVoiceError]=useState("");
 const recognition=useRef(null);
 const audio=useRef(null);
 const level=useRef(0);
 const session=useRef(0);
 const pending=useRef(false);
 const speechVersion=useRef(0);
 // DMN_NEURAL_VOICE
 const neural=useRef(null);

 // DMN_PERSISTENT_AUDIO
 const persistentAudio=useRef(null);

 function unlockAudio(){
   try{
     let context=persistentAudio.current;
     if(!context || context.state==="closed"){
       const Engine=window.AudioContext ||
         window.webkitAudioContext;
       if(!Engine)return null;
       context=new Engine();
       persistentAudio.current=context;
     }
     if(context.state!=="running"){
       context.resume().catch(()=>{});
     }
     return context;
   }catch{
     return null;
   }
 }

 function stopNeural(){
   const n=neural.current;
   neural.current=null;
   if(!n)return;
   n.controller.abort();
   cancelAnimationFrame(n.frame);
   try{n.source?.stop()}catch{
     // Source may have already ended.
   }
   n.nodes?.forEach(node=>node.disconnect());
   level.current=0;
 }
 const voicePreference=useRef(true);

 function stopMeter(){
   const a=audio.current;
   audio.current=null;
   level.current=0;
   if(!a)return;
   cancelAnimationFrame(a.frame);
   a.stream.getTracks().forEach(t=>t.stop());
   a.context?.close().catch(()=>{});
 }

 function stopVoice(){
   stopNeural();
   session.current++;
   speechVersion.current++;
   const r=recognition.current;
   recognition.current=null;
   r?.abort();
   window.speechSynthesis?.cancel();
   stopMeter();
   setVoiceState("idle");
 }

 useEffect(()=>()=>{
   const n=neural.current;
   neural.current=null;
   if(n){
     n.controller.abort();
     cancelAnimationFrame(n.frame);
     n.nodes?.forEach(node=>node.disconnect());
   }
   persistentAudio.current?.close().catch(()=>{});
   persistentAudio.current=null;
   session.current++;
   speechVersion.current++;
   recognition.current?.abort();
   window.speechSynthesis?.cancel();
   const a=audio.current;
   if(a){
     cancelAnimationFrame(a.frame);
     a.stream.getTracks().forEach(t=>t.stop());
     a.context?.close().catch(()=>{});
   }
 },[]);


 async function speak(text){
   if(!voicePreference.current)return;

   setVoiceError("");
   stopNeural();
   const version=++speechVersion.current;

   window.speechSynthesis?.cancel();

   const clean=text
     .replace(/```[\s\S]*?```/g,"")
     .replace(/\[([^\]]+)\]\([^)]+\)/g,"$1")
     .replace(/https?:\/\/\S+/g,"")
     .replace(/^\s*\|?[\s:|-]+\|?\s*$/gm,"")
     .replace(/[*#_`|]/g," ")
     .replace(/\s+/g," ")
     .trim()
     .slice(0,380);

   if(!clean)return;

   // Split on sentence boundaries where possible.
   const chunks=[];
   let chunk="";

   for(const word of clean.split(" ")){
     const parts=word.match(/.{1,180}/gu)||[];
     for(const part of parts){
       if((chunk+" "+part).trim().length>190){
         if(chunk)chunks.push(chunk);
         chunk=part;
       }else{
         chunk=(chunk+" "+part).trim();
       }
       if(chunk.length>90 && /[.!?]$/.test(chunk)){
         chunks.push(chunk);
         chunk="";
       }
     }
   }

   if(chunk)chunks.push(chunk);

   const n={
     controller:new AbortController(),
     context:null,
     source:null,
     frame:0
   };

   neural.current=n;

   const valid=()=>neural.current===n &&
     version===speechVersion.current &&
     voicePreference.current;

   try{
     const context=persistentAudio.current || unlockAudio();

     if(!context){
       throw Error("Audio engine unavailable");
     }

     n.context=context;

     if(context.state!=="running"){
       await Promise.race([
         context.resume(),
         new Promise((_,reject)=>
           setTimeout(()=>reject(
             Error("Audio playback blocked")
           ),4000)
         )
       ]);
     }

     if(!valid())return;

     const analyser=context.createAnalyser();
     analyser.fftSize=256;

     const filter=context.createBiquadFilter();
     filter.type="highpass";
     filter.frequency.value=65;

     const compressor=context.createDynamicsCompressor();
     compressor.threshold.value=-20;
     compressor.ratio.value=2;

     filter.connect(compressor);
     compressor.connect(analyser);
     analyser.connect(context.destination);
     n.nodes=[filter,compressor,analyser];

     const data=new Uint8Array(analyser.fftSize);

     const measure=()=>{
       if(!valid())return;

       analyser.getByteTimeDomainData(data);

       let sum=0;
       for(const v of data){
         sum+=((v-128)/128)**2;
       }

       level.current=Math.min(
         1,Math.sqrt(sum/data.length)*4
       );

       n.frame=requestAnimationFrame(measure);
     };

     const load=async part=>{
       const response=await fetch("/api/mission-speech",{
         method:"POST",
         headers:{"Content-Type":"application/json"},
         body:JSON.stringify({text:part}),
         signal:n.controller.signal
       });

       if(!response.ok){
         throw Error("Neural voice unavailable");
       }

       return context.decodeAudioData(
         await response.arrayBuffer()
       );
     };

     setVoiceState("thinking");

     // Sequential speech playback.
     for(const part of chunks){

       if(!valid())return;

       setVoiceState("thinking");

       const buffer=await load(part);

       if(!valid())return;

       const source=context.createBufferSource();
       source.buffer=buffer;
       source.connect(filter);
       n.source=source;

       setVoiceState("speaking");

       cancelAnimationFrame(n.frame);
       measure();

       await new Promise(resolve=>{
         source.onended=resolve;
         source.start();
       });

       source.disconnect();
       n.source=null;

       cancelAnimationFrame(n.frame);
       level.current=0;
     }

     if(valid()){
       stopNeural();
       setVoiceState("idle");
     }

   }catch{
     if(valid()){
       stopNeural();
       setVoiceState("idle");
       setVoiceError(
         "Neural voice unavailable. Text response remains available."
       );
     }
   }
 }
 async function listen(){
   unlockAudio();
   if(recognition.current){
     recognition.current.stop();
     return;
   }
   if(pending.current)return;
   const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!Speech){
     setVoiceError("Speech recognition is unavailable in this browser.");
     return;
   }
   stopVoice();
   setVoiceError("");
   const id=session.current;
   const r=new Speech();
   recognition.current=r;
   r.lang="en-US";
   r.interimResults=false;
   r.continuous=false;

   r.onstart=()=>{
     if(id===session.current)setVoiceState("listening");
   };

   r.onresult=e=>{
     if(id!==session.current)return;
     const text=e.results[e.resultIndex][0].transcript.trim();
     recognition.current=null;
     stopMeter();
     setVoiceState("idle");
     const destination=text.toLowerCase().match(
       /^(?:take me to|go to|navigate to|open|visit)\s+(?:the\s+)?(inkfall|aetheris|moonfall|horizon|arcadia|equinox)[.!]?$/i
     );
     if(destination){
       close();
       onNavigate(destination[1]);
     }else{
       transmit(text);
     }
   };

   r.onerror=e=>{
     if(id!==session.current)return;
     recognition.current=null;
     stopMeter();
     setVoiceState("idle");
     setVoiceError("Voice signal: "+e.error);
   };

   r.onend=()=>{
     if(id!==session.current)return;
     if(recognition.current===r){
       recognition.current=null;
       stopMeter();
       setVoiceState("idle");
     }
   };

   try{r.start()}catch{
     recognition.current=null;
     setVoiceError("Unable to start microphone.");
     return;
   }

   try{
     const stream=await navigator.mediaDevices.getUserMedia({audio:true});
     if(id!==session.current||recognition.current!==r){
       stream.getTracks().forEach(t=>t.stop());
       return;
     }
     const context=new AudioContext();
     const analyser=context.createAnalyser();
     analyser.fftSize=256;
     context.createMediaStreamSource(stream).connect(analyser);
     const data=new Uint8Array(analyser.fftSize);
     const a={stream,context,frame:0};
     audio.current=a;
     const measure=()=>{
       if(audio.current!==a)return;
       analyser.getByteTimeDomainData(data);
       let sum=0;
       for(const n of data)sum+=((n-128)/128)**2;
       level.current=Math.min(1,Math.sqrt(sum/data.length)*5);
       a.frame=requestAnimationFrame(measure);
     };
     measure();
   }catch{
     // Recognition may still work without the visual meter.
   }
 }

 const transmissionLog=useRef(null);

 useEffect(()=>{
   const log=transmissionLog.current;
   if(log)log.scrollTop=log.scrollHeight;
 },[messages,busy,open]);

 // DMN_CUSTOM_WORKSPACE

 const [editing,setEditing]=useState(false);

 const [layout,setLayout]=useState(()=>{
   try{
     return JSON.parse(
       localStorage.getItem("dmn-mission-layout")||"{}"
     )||{};
   }catch{
     return {};
   }
 });

 const drag=useRef(null);

 useEffect(()=>{
   try{
     localStorage.setItem(
       "dmn-mission-layout",JSON.stringify(layout)
     );
   }catch{
     // Layout remains usable without storage.
   }
 },[layout]);

 function moduleStyle(id){
   const position=layout[id]||{x:0,y:0};

   return {
     "--mc-drag-x":position.x+"px",
     "--mc-drag-y":position.y+"px"
   };
 }

 function dragHandle(id){
   if(!editing)return null;

   return <button
     type="button"
     className="mc-drag-handle"
     aria-label={"Move "+id}
     onPointerDown={e=>{
       if(e.button!==0)return;
       e.preventDefault();

       const panel=e.currentTarget.parentElement;
       const bounds=panel.getBoundingClientRect();
       const area=dialog.current.getBoundingClientRect();
       const heading=dialog.current.querySelector(".mc-heading");
       const top=heading.getBoundingClientRect().bottom+12;
       const pos=layout[id]||{x:0,y:0};

       drag.current={
         id,
         x:e.clientX,
         y:e.clientY,
         ox:pos.x,
         oy:pos.y,
         minX:area.left+12-bounds.left,
         maxX:area.right-12-bounds.right,
         minY:top-bounds.top,
         maxY:area.bottom-12-bounds.bottom
       };

       e.currentTarget.setPointerCapture(e.pointerId);
     }}
     onPointerMove={e=>{
       const d=drag.current;
       if(!d||d.id!==id)return;

       const clamp=(v,min,max)=>
         Math.max(min,Math.min(max,v));

       const x=d.ox+clamp(
         e.clientX-d.x,d.minX,d.maxX
       );

       const y=d.oy+clamp(
         e.clientY-d.y,d.minY,d.maxY
       );

       setLayout(old=>({...old,[id]:{x,y}}));
     }}
     onPointerUp={()=>{drag.current=null}}
     onPointerCancel={()=>{drag.current=null}}
     onLostPointerCapture={()=>{drag.current=null}}
     onKeyDown={e=>{
       const directions={
         ArrowLeft:[-10,0],
         ArrowRight:[10,0],
         ArrowUp:[0,-10],
         ArrowDown:[0,10]
       };

       const step=directions[e.key];
       if(!step)return;
       e.preventDefault();

       const panel=e.currentTarget.parentElement;
       const bounds=panel.getBoundingClientRect();
       const area=dialog.current.getBoundingClientRect();
       const top=dialog.current.querySelector(
         ".mc-heading"
       ).getBoundingClientRect().bottom+12;

       const dx=Math.max(
         area.left+12-bounds.left,
         Math.min(area.right-12-bounds.right,step[0])
       );

       const dy=Math.max(
         top-bounds.top,
         Math.min(area.bottom-12-bounds.bottom,step[1])
       );

       setLayout(old=>{
         const pos=old[id]||{x:0,y:0};
         return {...old,[id]:{
           x:pos.x+dx,
           y:pos.y+dy
         }};
       });
     }}>
     <span aria-hidden="true">✥</span> MOVE
   </button>;
 }

 const phase=busy?"thinking":voiceState;
 const close=()=>{stopVoice();dialog.current?.close();setOpen(false);launcher.current?.focus()};
 async function send(e){
   e.preventDefault();
   unlockAudio();
   transmit(question);
 }

 async function transmit(value){
   const q=value.trim().slice(0,600);
   if(!q||pending.current)return;
   stopVoice();
   const id=session.current;
   pending.current=true;
   setQuestion("");
   setBusy(true);
   setMessages(m=>[...m,{role:"You",text:q}].slice(-12));
   try{
     const r=await fetch("/api/mission-control",{
       method:"POST",
       headers:{"Content-Type":"application/json"},
       body:JSON.stringify({question:q}),
       signal:AbortSignal.timeout(15000)
     });
     if(!r.ok)throw Error();
     const d=await r.json();
     if(id!==session.current)return;
     setMessages(m=>[...m,{
       role:d.offline?"Offline guide":"Mission AI",
       text:d.reply
     }].slice(-12));
     speak(d.reply);
   }catch{
     if(id===session.current){
       setMessages(m=>[...m,{
         role:"Offline guide",
         text:"Signal unavailable. Explore the worlds using the navigation controls below."
       }].slice(-12));
     }
   }finally{
     pending.current=false;
     setBusy(false);
   }
 }
 useEffect(()=>{
   if(!open)return;

   let renderer;
   let frame=0;
   const worlds=[];
   const reduced=window.matchMedia(
     "(prefers-reduced-motion: reduce)"
   );

   const factories={
     inkfall:createInkfall,
     aetheris:createPandora,
     moonfall:createBloodmoon,
     arcadia:createArcadia,
     equinox:createEquinox
   };

   try{
     renderer=new THREE.WebGLRenderer({
       alpha:true,
       antialias:true,
       preserveDrawingBuffer:true
     });

     renderer.setSize(112,112,false);
     renderer.setClearColor(0,0);

     for(const canvas of dialog.current?.querySelectorAll(
       "canvas[data-world]"
     )||[]){

       const factory=factories[canvas.dataset.world];
       if(!factory)continue;

       const scene=new THREE.Scene();
       const world=factory(1);
       const camera=new THREE.PerspectiveCamera(35,1,.1,100);

       scene.add(world);
       world.rotation.set(.15,.45,-.12);

       const bounds=new THREE.Box3().setFromObject(world);
       const size=bounds.getSize(new THREE.Vector3()).length();

       camera.position.z=Math.max(4,size*1.65);

       worlds.push({canvas,scene,world,camera});
     }

     let last=0;

     function draw(now){
       frame=requestAnimationFrame(draw);

       if(document.hidden)return;
       if(now-last<40)return;

       const delta=last?Math.min((now-last)/1000,.1):0;
       last=now;

       for(const item of worlds){

         if(!reduced.matches){
           item.world.rotation.y+=delta*.42;
         }

         renderer.render(item.scene,item.camera);

         const ctx=item.canvas.getContext("2d");

         if(ctx){
           ctx.clearRect(0,0,112,112);
           ctx.drawImage(renderer.domElement,0,0);
         }

         item.canvas.dataset.rendered="true";
       }
     }

     frame=requestAnimationFrame(draw);

   }catch(error){
     console.warn("Planet animation unavailable",error);
   }

   return()=>{
     cancelAnimationFrame(frame);

     for(const item of worlds){
       item.world.traverse(o=>{
         o.geometry?.dispose();
         if(o.material){
           for(const m of [].concat(o.material))m.dispose();
         }
       });
     }

     renderer?.dispose();
     renderer?.forceContextLoss();
   };

 },[open]);
 return <>
 <button ref={launcher} className="mc-launch" onClick={()=>{unlockAudio();setOpen(true)}}>◉ MISSION CONTROL</button>
 {open&&<dialog ref={dialog} className={"mc-dialog mc-spatial"+(editing?" mc-editing":"")} data-state={phase} aria-label="Mission Control" onCancel={e=>{e.preventDefault();close()}}>
 <header className="mc-heading"><div><small>DMN / INTELLIGENCE SYSTEM</small><h2>Mission Control</h2></div><div className="mc-workspace-controls">
 <button type="button"
   aria-pressed={editing}
   onClick={()=>setEditing(v=>!v)}>
   {editing?"LOCK LAYOUT":"EDIT LAYOUT"}
 </button>
 <button type="button" onClick={()=>setLayout({})}>
   RESET
 </button>
 </div><button onClick={close} aria-label="Close mission control">×</button></header>
 <MissionDepth phase={phase} level={level}/><div className="mc-constellation">
 {/* DMN_TRANSMISSION_V2 */}
 <section className="mc-conversation mc-transmission mc-movable" style={moduleStyle("transmission")}>{dragHandle("transmission")}

   <div className="mc-transmission-header">
     <div>
       <small>01 / INTELLIGENCE CHANNEL</small>
       <h3>Transmission</h3>
     </div>

     <button
       type="button"
       className="mc-voice-switch"
       aria-pressed={voiceEnabled}
       onClick={()=>{
         const next=!voiceEnabled;
         if(next)unlockAudio();
         voicePreference.current=next;
         setVoiceEnabled(next);
         if(!next){
           stopNeural();
           speechVersion.current++;
           window.speechSynthesis?.cancel();
           setVoiceState(v=>v==="listening"?v:"idle");
         }
       }}>
       <i/>
       VOICE {voiceEnabled?"ON":"OFF"}
     </button>
   </div>

   <div className="mc-channel-status">
     <span>NEURAL LINK</span>
     <span>{phase.toUpperCase()}</span>
   </div>

   <div className="mc-log mc-transmission-log"
        ref={transmissionLog}
        aria-live="polite">

     {messages.length===0&&
       <div className="mc-transmission-empty">
         <div className="mc-signal-symbol">◎</div>
         <small>DMN INTELLIGENCE</small>
         <p>Awaiting your transmission.</p>
         <span>Ask a question or select an orbital destination.</span>
       </div>
     }

     {messages.map((m,i)=>
       <article key={i}
         className={"mc-message "+(m.role==="You"?"mc-operator":"mc-intelligence")}>

         <div className="mc-message-header">
           <span>{m.role==="You"?"OPERATOR":m.role.toUpperCase()}</span>
           <small>{String(i+1).padStart(2,"0")}</small>
         </div>

         <p>{m.text}</p>

         {m.role!=="You"&&
           <button type="button"
             className="mc-replay"
             disabled={busy||!voiceEnabled||voiceState==="listening"}
             onClick={()=>{unlockAudio();speak(m.text)}}
             aria-label="Replay spoken response">
             <svg viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth="1.5">
               <path d="M3 9h4l5-4v14l-5-4H3z"/>
               <path d="M16 9a5 5 0 010 6M19 6a9 9 0 010 12"/>
             </svg>
             REPLAY
           </button>
         }
       </article>
     )}

     {busy&&
       <div className="mc-receiving">
         <i/><i/><i/>
         RECEIVING TRANSMISSION
       </div>
     }
   </div>

   <form className="mc-input-dock" onSubmit={send}>

     <button
       type="button"
       className="mc-mic-icon"
       disabled={busy}
       aria-label={voiceState==="listening"?"Stop listening":"Start microphone"}
       aria-pressed={voiceState==="listening"}
       onClick={listen}>
       <svg viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="1.6"
         strokeLinecap="round">
         <rect x="9" y="2" width="6" height="13" rx="3"/>
         <path d="M5 10v2a7 7 0 0014 0v-2M12 19v3M8 22h8"/>
       </svg>
     </button>

     <input
       aria-label="Ask mission intelligence"
       value={question}
       onChange={e=>setQuestion(e.target.value)}
       maxLength={600}
       placeholder={voiceState==="listening"?"Listening…":"Transmit a question…"}/>

     <button type="submit"
       className="mc-send-icon"
       aria-label="Send transmission"
       disabled={busy||!question.trim()}>
       <svg viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="1.6"
         strokeLinejoin="round">
         <path d="M3 3l18 9-18 9 4-9zM7 12h14"/>
       </svg>
     </button>

   </form>

   {voiceError&&
     <p className="mc-voice-error" role="status">{voiceError}</p>
   }

   <div className="mc-transmission-footer">
     <span>DMN / NEURAL INTERFACE</span>
     <span>◈ ONLINE</span>
   </div>

 </section>
 <section className="mc-center mc-movable" style={moduleStyle("intelligence")}>{dragHandle("intelligence")}<div className="mc-orb" aria-hidden="true"><svg viewBox="0 0 400 400"><defs><radialGradient id="mc-energy"><stop stopColor="#80e8ff" stopOpacity=".45"/><stop offset="1" stopColor="#ff526e" stopOpacity="0"/></radialGradient></defs><circle cx="200" cy="200" r="100" fill="url(#mc-energy)"/><g className="mc-outer">{Array.from({length:72},(_,i)=><line key={i} x1="200" y1="12" x2="200" y2={i%6===0?27:19} transform={`rotate(${i*5} 200 200)`} stroke="currentColor" opacity={i%6===0?1:.4}/>)}<circle cx="200" cy="200" r="166" fill="none" stroke="currentColor" strokeDasharray="110 22 4 22"/></g><g className="mc-inner" fill="none" strokeWidth="2"><circle cx="200" cy="200" r="142" stroke="#ff526e" strokeDasharray="160 65 15 40"/><circle cx="200" cy="200" r="125" stroke="currentColor" strokeDasharray="2 8"/><ellipse cx="200" cy="200" rx="110" ry="48" stroke="currentColor" transform="rotate(35 200 200)"/><ellipse cx="200" cy="200" rx="110" ry="48" stroke="#ff526e" transform="rotate(-35 200 200)"/></g><g fill="none" stroke="currentColor" opacity=".65">{[20,40,60,80].map(r=><ellipse key={r} cx="200" cy="200" rx={r} ry="80"/>)}<circle cx="200" cy="200" r="80"/>{[-55,-28,0,28,55].map(y=><ellipse key={y} cx="200" cy={200+y} rx={Math.sqrt(6400-y*y)} ry="12"/>)}</g></svg><b>DMN</b></div><p role="status" className="mc-state">{{idle:"STANDING BY",listening:"LISTENING",thinking:"PROCESSING TRANSMISSION",speaking:"TRANSMITTING RESPONSE"}[phase]}</p><div className="mc-wave" aria-hidden="true">{Array.from({length:36},(_,i)=><i key={i} style={{height:8+(i*17%38),animationDelay:i*70+"ms"}}/>)}</div></section>
 <section className="mc-telemetry mc-movable" style={moduleStyle("telemetry")}>{dragHandle("telemetry")}<h3>02 / GitHub telemetry</h3><p role="status">{status}</p>{telemetry&&<><div className="mc-gauge"><strong>{telemetry.publicRepos}</strong><small>Public repositories</small></div><div className="mc-repos">{telemetry.repositories.map(r=><a key={r.name} href={r.url} target="_blank" rel="noreferrer">{r.name}<small>{r.language||"—"} · ★ {r.stars} · Forks {r.forks}</small></a>)}</div><h3>Recent portfolio commits</h3><div className="mc-repos">{telemetry.commits.map(c=><a key={c.sha} href={c.url} target="_blank" rel="noreferrer">{c.sha} · {c.message}<small>{new Date(c.date).toLocaleDateString()}</small></a>)}</div><small>Sampled {new Date(telemetry.sampledAt).toLocaleString()}</small></>}</section>
 <nav className="mc-navigation mc-movable"
 style={moduleStyle("destinations")}
 aria-label="World navigation">
 {dragHandle("destinations")}<h3>03 / Orbital destinations</h3><div>{["inkfall","aetheris","moonfall","horizon","arcadia","equinox"].map((w,i)=><button key={w} style={{"--offset":Math.abs(i-2.5)*12+"px"}} onClick={()=>{close();onNavigate(w)}}><span className={"mc-planet mc-planet-"+w} aria-hidden="true"><canvas data-world={w} width={112} height={112}/></span>{w}</button>)}</div></nav>
 </div></dialog>}</>
}
