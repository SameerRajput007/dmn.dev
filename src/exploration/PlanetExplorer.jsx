import {useEffect,useState} from "react";
import "./observation.css";
import "./observation-cinematic.css";
const feeds=[
 ["Floating Highlands","HIGH ALTITUDE",18,24],["Forest Canopy","BIO SECTOR",82,24],["River Basin","HYDRO SECTOR",12,54],["Aerial Wildlife","FAUNA TRACK",88,54],["Nocturnal Habitat","NIGHT SECTOR",25,82],["Atmospheric Station","WEATHER",75,82]
];
function Feed({index,paused=false}){const [failed,setFailed]=useState(false);const [ready,setReady]=useState(false);return <div className="pon-feed"><video key={index} src={import.meta.env.BASE_URL+"worlds/aetheris/cam-0"+(index+1)+".mp4"} autoPlay={!paused} muted loop playsInline preload="auto" onLoadedData={()=>setReady(true)} onError={()=>setFailed(true)} />{(!ready||failed)&&<div className="pon-signal">{failed?"AWAITING FOOTAGE":"ACQUIRING SIGNAL"}<span>CAM / 0{index+1}</span></div>}{ready&&!failed&&<span style={{position:"absolute",top:6,left:6,fontSize:9,color:"#c5ffff",background:"#031019aa",padding:"3px 5px"}}>◉ LOOP / 0{index+1}</span>}</div>}
export default function PlanetExplorer({onClose}){
 const [selected,setSelected]=useState(null);
 useEffect(()=>{const key=e=>{if(e.key==="Escape"){if(selected!==null)setSelected(null);else onClose();}};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key)},[selected,onClose]);
 return <section className="pon" role="dialog" aria-modal="true" aria-label="Aetheris observation network">
 <header className="pon-header"><div><small>DMN / RECONNAISSANCE DIVISION</small><h2>AETHERIS <span> / 02</span></h2><p>PLANETARY OBSERVATION NETWORK</p></div><button onClick={onClose}>RETURN TO ORBIT ↗</button></header>
 <div className="pon-field"><div className="pon-floor"/><div className="pon-globe"><div className="pon-terrain"/><div className="pon-satellite"/><div className="pon-satellite second"/><div className="pon-scan"/><div className="pon-ring"/><div className="pon-ring second"/></div>
 <svg className="pon-map" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="ponGlow"><stop stopColor="#0d5364" stopOpacity=".55"/><stop offset="1" stopColor="#00121c" stopOpacity=".1"/></radialGradient></defs><ellipse cx="500" cy="300" rx="150" ry="150" fill="url(#ponGlow)" stroke="#57e5e9"/>{[45,90,130].map(n=><ellipse key={n} cx="500" cy="300" rx={n} ry="150" fill="none" stroke="#45a6b7" opacity=".45"/>)}{[-100,-50,0,50,100].map(n=><ellipse key={n} cx="500" cy={300+n} rx={Math.sqrt(22500-n*n)} ry="12" fill="none" stroke="#45a6b7" opacity=".5"/>)}<ellipse cx="500" cy="300" rx="215" ry="75" transform="rotate(-22 500 300)" fill="none" stroke="#68e5ed" strokeDasharray="5 12"/>{feeds.map((f,i)=><g key={f[0]}><path d={`M ${500+Math.cos(i*1.047)*110} ${300+Math.sin(i*1.047)*110} L ${f[2]*10} ${f[3]*6}`} stroke="#53c7d6" strokeWidth="1" fill="none" strokeDasharray="4 4"/><circle cx={500+Math.cos(i*1.047)*110} cy={300+Math.sin(i*1.047)*110} r="5" fill="#a4ffff"/></g>)}</svg>
 <div className="pon-core"><span>02</span><small>ORBITAL RELAY</small><i>RECON / 02</i></div>
 {feeds.map((f,i)=><button key={f[0]} className="pon-node" style={{"--x":f[2]+"%","--y":f[3]+"%","--tilt":i%2?"-5deg":"5deg"}} onClick={()=>setSelected(i)}><span className="pon-node-top">CAM 0{i+1} <b>◈ OPTICAL LINK</b></span><Feed index={i} /><strong>{f[0]}</strong><small>{f[1]}</small></button>)}
 </div>
 <footer className="pon-footer">SIX REMOTE OBSERVATION STATIONS <span> / </span> SELECT A SIGNAL TO ESTABLISH LINK</footer>
 {selected!==null&&<div className="pon-focus pon-descent" key={selected}><div className="pon-focus-head"><span>RELAY / CAM 0{selected+1} — {feeds[selected][0]}</span><button onClick={()=>setSelected(null)}>CLOSE FEED ×</button></div><Feed key={selected} index={selected}/><nav>{feeds.map((f,i)=><button key={f[0]} aria-pressed={selected===i} onClick={()=>setSelected(i)}>0{i+1}</button>)}</nav><small>RECORDED OBSERVATION / LOOP PLAYBACK</small></div>}
 </section>;
}
