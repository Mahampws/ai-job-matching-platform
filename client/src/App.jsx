import { useState } from "react";
const API = "http://localhost:5000/api";

export default function App() {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function readTextFile(event) {
    const file = event.target.files?.[0];
    if (file) setResumeText(await file.text());
  }

  async function match(event) {
    event.preventDefault();
    setLoading(true);
    setResult(null);
    const response = await fetch(`${API}/match`, {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({ resumeText, jobDescription })
    });
    const data = await response.json();
    setResult(data);
    setLoading(false);
  }

  return (
    <main className="shell">
      <header className="hero">
        <div className="eyebrow">Recruitment AI MVP</div>
        <h1>Job Match Analyzer</h1>
        <p className="lead">Compare resume content with a job description and return a structured compatibility report.</p>
      </header>
      <form className="grid" onSubmit={match}>
        <section className="card">
          <label>Upload text resume<input type="file" accept=".txt,text/plain" onChange={readTextFile} /></label>
          <label>Resume text<textarea required value={resumeText} onChange={e => setResumeText(e.target.value)} /></label>
        </section>
        <section className="card">
          <label>Job description<textarea required value={jobDescription} onChange={e => setJobDescription(e.target.value)} /></label>
          <button disabled={loading}>{loading ? "Matching..." : "Analyze match"}</button>
        </section>
      </form>
      {result && <section className="card" style={{marginTop:18}}>
        {result.message ? <p className="error">{result.message}</p> : <>
          <h2>{result.score}% match</h2>
          <p>{result.summary}</p>
          <p><strong>Matched skills:</strong> {result.matchedSkills?.join(", ") || "None identified"}</p>
          <p><strong>Missing skills:</strong> {result.missingSkills?.join(", ") || "None identified"}</p>
        </>}
      </section>}
    </main>
  );
}
