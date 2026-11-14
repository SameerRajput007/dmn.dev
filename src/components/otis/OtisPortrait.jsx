import { useRef, useState } from 'react'
import { FaceCanvas } from './face/FaceCanvas'
import { faces } from './content'
import './otis.css'

export default function OtisPortrait() {
  const stageRef = useRef(null)
  const [mood, setMood] = useState({ face: 'base', patience: 100, pulls: 0 })

  return (
    <div className="about-otis">
      <div className="otis-heading"><span>MEET OTIS</span><span>PLAY A LITTLE ↗</span></div>
      <div className="otis-playground otis-full-body" data-reacting={mood.face.startsWith("g_") ? "true" : "false"}>
        <div ref={stageRef} className="otis-stage" />
        <svg className="otis-body" viewBox="0 0 100 78" aria-hidden="true">
          <defs>
            <linearGradient id="otis-denim" x2="1" y2="1"><stop stopColor="#48536b"/><stop offset="1" stopColor="#202838"/></linearGradient>
            <linearGradient id="otis-shoe" x2="0" y2="1"><stop stopColor="#f4f1e8"/><stop offset="1" stopColor="#a9a9ad"/></linearGradient>
          </defs>
          <ellipse cx="50" cy="73" rx="32" ry="3" fill="#101522" opacity=".18"/>
          <g className="otis-body-pose">
            <path d="M29 4 Q50 0 71 4 L70 29 Q60 34 50 31 Q40 34 30 29Z" fill="url(#otis-denim)"/>
            <g className="otis-leg-left">
              <path d="M30 22 L49 24 L47 61 Q39 65 29 60 L27 39Z" fill="url(#otis-denim)" stroke="#222a39" strokeWidth=".8"/>
              <path d="M32 30 L34 57" stroke="#8993a5" opacity=".35" fill="none"/>
              <path d="M29 59 L46 59 L48 69 Q45 73 19 71 Q15 69 20 65Z" fill="url(#otis-shoe)" stroke="#343844" strokeWidth="1"/>
              <path d="M19 70 L47 70" stroke="#333843" strokeWidth="2"/>
            </g>
            <g className="otis-leg-right">
              <path d="M51 24 L70 22 L73 39 L71 60 Q61 65 53 61Z" fill="url(#otis-denim)" stroke="#222a39" strokeWidth=".8"/>
              <path d="M66 30 L65 57" stroke="#8993a5" opacity=".35" fill="none"/>
              <path d="M54 59 L71 59 L80 65 Q85 69 81 71 Q55 73 52 69Z" fill="url(#otis-shoe)" stroke="#343844" strokeWidth="1"/>
              <path d="M53 70 L81 70" stroke="#333843" strokeWidth="2"/>
            </g>
            <path d="M35 13 Q50 17 65 13 M50 15 L50 27" stroke="#a3adbd" opacity=".4" fill="none"/>
          </g>
        </svg>
        <FaceCanvas stageRef={stageRef} discColor="#2f4bf0" onMood={setMood} />
      </div>
      <div className="otis-caption">
        <span className="otis-mood">{faces[mood.face]?.mood || 'chill'}</span>
        <p>Grab, stretch, and let go.<br /><span>Or focus the face and press Enter.</span></p>
      </div>
    </div>
  )
}
