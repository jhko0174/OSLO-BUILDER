async function run() {
  try {
    const res = await fetch("https://api.github.com/repos/jhko0174/oslo/git/trees/main?recursive=1");
    if (!res.ok) {
      console.log("Error status:", res.status);
      const txt = await res.text();
      console.log(txt);
      return;
    }
    const data: any = await res.json();
    const paths = data.tree.map((file: any) => file.path).filter((p: string) => p.includes("assets") || p.includes("brand") || p.endsWith(".jpg") || p.endsWith(".png"));
    console.log("Found assets files:");
    console.log(JSON.stringify(paths, null, 2));
  } catch (err) {
    console.error("Fetch failed:", err);
  }
}
run();
