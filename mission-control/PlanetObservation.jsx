
import React, {
  useState, useEffect
} from "react";

import HolographicCamera from
  "../src/exploration/HolographicCamera.jsx";

import {
  areas, sectors
} from "../src/exploration/CommandCenter.jsx";

export default function PlanetObservation({
  planet, motionOn
}){
  const names=areas[planet]||[];

  const [area,setArea]=useState(0);
  const [sector,setSector]=useState(0);
  const [camera,setCamera]=useState(0);
  const [revision,setRevision]=useState(0);

  const total=names.length*8;

  const number=area*8+sector*2+camera+1;

  function navigate(direction){
    const next=(
      number-1+direction+total
    )%total;

    setArea(Math.floor(next/8));
    setSector(Math.floor((next%8)/2));
    setCamera(next%2);
  }

  if(!names.length){
    return <p>
      This destination uses a separate explorer.
    </p>;
  }

  return (
    <div className="planet-observation">

      <div className="observation-status">
        <span>● OPTICAL LINK</span>
        <span>{total} CAMERA SLOTS</span>
      </div>

      <div className="observation-selectors">

        <label>
          REGION
          <select
            value={area}
            onChange={e=>{
              setArea(Number(e.target.value));
              setSector(0);
              setCamera(0);
            }}
          >
            {names.map((name,i)=>
              <option key={name} value={i}>
                {name}
              </option>
            )}
          </select>
        </label>

        <label>
          SECTOR
          <select
            value={sector}
            onChange={e=>{
              setSector(Number(e.target.value));
              setCamera(0);
            }}
          >
            {sectors.map((name,i)=>
              <option key={name} value={i}>
                {name}
              </option>
            )}
          </select>
        </label>

      </div>

      <div className="observation-camera-head">

        <button
          type="button"
          onClick={()=>navigate(-1)}
          aria-label="Previous camera"
        >←</button>

        <strong>
          CAM {String(number).padStart(2,"0")}
          {" / "}{total}
        </strong>

        <button
          type="button"
          onClick={()=>navigate(1)}
          aria-label="Next camera"
        >→</button>

      </div>

      <div className="observation-viewport">

        <HolographicCamera
          key={revision}
          planet={planet}
          area={area}
          sector={sector}
          camera={camera}
          motionOn={motionOn}
        />

        <div className="observation-reticle">
          <i/><i/>
        </div>

        <span className="observation-360">
          360° / HOLOGRAPHIC
        </span>

      </div>

      <div className="observation-actions">

        {[0,1].map(index=>
          <button
            type="button"
            key={index}
            aria-pressed={camera===index}
            onClick={()=>setCamera(index)}
          >
            OPTICAL {index+1}
          </button>
        )}

        <button
          type="button"
          onClick={()=>setRevision(v=>v+1)}
        >
          RESET VIEW
        </button>

      </div>

      <div className="observation-caption">
        {names[area]} / {sectors[sector]}
      </div>

      <div className="observation-hint">
        DRAG TO LOOK 360° · SCROLL TO ZOOM
      </div>

    </div>
  );
}
