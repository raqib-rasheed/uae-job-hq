const topic = process.env.NTFY_TOPIC;
const server = (process.env.NTFY_SERVER || "https://ntfy.sh").replace(/\/$/, "");
if (!topic) {
  console.error("Set NTFY_TOPIC in .env before sending an alert.");
  process.exit(1);
}

const title = process.argv[2] || "UAE Job HQ";
const body = process.argv[3] || "Exact-match test. If you see this, alerts are working.";

const res = await fetch(`${server}/${topic}`, {
  method: "POST",
  headers: {
    Title: title,
    Priority: "high",
    Tags: "briefcase,uae",
  },
  body,
});

if (!res.ok) {
  console.error(`ntfy failed: ${res.status} ${await res.text()}`);
  process.exit(1);
}
console.log(`Sent to ${server}/${topic}`);
