const root = "https://api.github.com";
export default async function handler(req,res) {
 if(req.method !== "GET") return res.status(405).json({error:"GET required"});
 try {
 const get = async (path, token) => {
 const headers={"Accept":"application/vnd.github+json","User-Agent":"dmn-mission-control"};
 if(token) headers.Authorization="Bearer "+token;
 const r=await fetch(root+path,{headers,signal:AbortSignal.timeout(8000)});
 if(!r.ok) throw Error("GitHub HTTP "+r.status+" at "+path);
 return r.json();
 };
 const [profile,repos]=await Promise.all([get("/users/SameerRajput007"),get("/users/SameerRajput007/repos?sort=updated&per_page=30")]);
 let commits=[];
 // Private repository activity is not published until explicitly approved.
 // Validate access only in protected preview; never return private commit data.
 if(process.env.VERCEL_ENV==="preview" && process.env.GITHUB_TOKEN){
 try {await get("/repos/SameerRajput007/dmn.dev/commits?per_page=1",process.env.GITHUB_TOKEN);console.info("Private repository read access verified");}
 catch(error){console.error("Private repository access:",error.message);}
 }
 res.setHeader("Cache-Control","public, s-maxage=600, stale-while-revalidate=3600");
 return res.status(200).json({publicRepos:profile.public_repos,repositories:repos.filter(r=>!r.private).map(r=>({name:r.name,language:r.language,stars:r.stargazers_count,forks:r.forks_count,updated:r.pushed_at,url:r.html_url})),commits,sampledAt:new Date().toISOString()});
 } catch(error){console.error("Telemetry failure:",error.message);res.setHeader("Cache-Control","no-store");return res.status(503).json({error:"Telemetry temporarily unavailable"});}
}
