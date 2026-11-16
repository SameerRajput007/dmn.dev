import { protectMission } from "../server/mission-security.js";


export default async function handler(req,res){
  res.setHeader("Cache-Control","no-store");

  if(req.method!=="POST"){
    return res.status(405).json({error:"Method not allowed"});
  }

  const key=process.env.GROQ_API_KEY;

  if(!key){
    return res.status(503).json({
      error:"Speech service not configured"
    });
  }

  const text=req.body?.text;

  if(typeof text!=="string" ||
     !text.trim() || text.length>200){
    return res.status(400).json({
      error:"Speech requires 1 to 200 characters"
    });
  }

  if (!(await protectMission(req, res, "speech"))) return;

  try{
    const response=await fetch(
      "https://api.groq.com/openai/v1/audio/speech",
      {
        method:"POST",
        headers:{
          Authorization:`Bearer ${key}`,
          "Content-Type":"application/json"
        },
        body:JSON.stringify({
          model:"canopylabs/orpheus-v1-english",
          voice:"autumn",
          input:text,
          response_format:"wav"
        }),
        signal:AbortSignal.timeout(25000)
      }
    );

    if(!response.ok){
      const details = await response.json().catch(()=>({}));
      console.error("Speech provider status", response.status);
      console.error("Speech error code", details.error?.code);
      console.error("Speech error type", details.error?.type);
      console.error("Speech error message", details.error?.message);
      return res.status(502).json({
        error:"Neural speech unavailable"
      });
    }

    const buffer=Buffer.from(await response.arrayBuffer());

    res.setHeader("Content-Type","audio/wav");
    return res.status(200).send(buffer);

  }catch{
    return res.status(502).json({
      error:"Speech generation failed"
    });
  }
}
