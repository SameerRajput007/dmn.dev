const root = "https://api.github.com";
export default async function handler(req,res) {
 if(req.method !== "GET") return res.status(405).json({error:"GET required"});
 try {
 const get = async path => {const r=await fetch(root+path,{headers:{"Accept":"application/vnd.github+json","User-Agent":"dmn-mission-control"},signal:AbortSignal.timeout(8000)});if(!r.ok) throw Error("GitHub HTTP "+r.status+" at "+path);return r.json();};
 const [profile,repos,commits]=await Promise.all([get("/users/SameerRajput007"),get("/users/SameerRajput007/repos?sort=updated&per_page=30"),get("/repos/SameerRajput007/dmn.dev/commits?per_page=5")]);
 res.setHeader("Cache-Control","public, s-maxage=600, stale-while-revalidate=3600");
 return res.status(200).json({publicRepos:profile.public_repos, repositories:repos.map(r=>({name:r.name,language:r.language,stars:r.stargazers_count,forks:r.forks_count,updated:r.pushed_at,url:r.html_url})),commits:commits.map(c=>({sha:c.sha.slice(0,7),message:c.commit.message.split("\n")[0],date:c.commit.author.date,url:c.html_url})),sampledAt:new Date().toISOString()});
 } catch (error) {console.error("Telemetry failure:", error.message);res.setHeader("Cache-Control","no-store");return res.status(503).json({error:"Telemetry temporarily unavailable"});}
}
