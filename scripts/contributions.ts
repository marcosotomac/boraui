// Saves what /creator shows from GitHub: the public calendar, the last commit of each project and the languages.
// GitHub runs it every six hours and leaves the result in the data branch, where the page reads it. OUT says where to write.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const user = "marcosotomac";
const get = async (path: string) => {
  const response = await fetch(`https://api.github.com/${path}`, process.env.GITHUB_TOKEN ? { headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } } : {});
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
};

const html = await (await fetch(`https://github.com/users/${user}/contributions`)).text();
const tips = new Map([...html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)/g)].map(([, id, text]) => [id, Number.parseInt(text) || 0]));
const days = [...html.matchAll(/data-date="([\d-]+)" id="([^"]+)"/g)].map(([, date, id]) => ({ date, count: tips.get(id) ?? 0 })).sort((a, b) => a.date.localeCompare(b.date));
if (days.length < 300 || !days.some((day) => day.count)) throw new Error("GitHub changed its calendar page");

const repos = ((await get(`users/${user}/repos?per_page=100&sort=pushed`)) as { name: string; fork: boolean; language: string | null; size: number }[]).filter((repo) => !repo.fork);
const count = new Map<string, number>();
for (const { language } of repos) if (language) count.set(language, (count.get(language) ?? 0) + 1);

const commits = await Promise.all(repos.filter((repo) => repo.size && repo.language).slice(0, 6).map(async ({ name: repo, language }) => {
  const list = (await get(`repos/${user}/${repo}/commits?per_page=15`)) as { sha: string; html_url: string; author?: { login: string }; parents: unknown[]; commit: { message: string; author: { date: string } } }[];
  const last = list.find((item) => item.author?.login === user && item.parents.length < 2 && !item.commit.message.startsWith("Merge")) ?? list[0];
  return { repo, language, sha: last.sha.slice(0, 7), message: last.commit.message.split("\n")[0], date: last.commit.author.date.slice(0, 10), url: last.html_url };
}));

writeFileSync(process.env.OUT ?? fileURLToPath(new URL("../content/contributions.json", import.meta.url)), `${JSON.stringify({ from: days[0].date, counts: days.map((day) => day.count), repos: repos.length, languages: [...count].sort((a, b) => b[1] - a[1]), commits: commits.sort((a, b) => b.date.localeCompare(a.date)) })}\n`);
console.log(`${days.length} days, ${repos.length} repositories, ${commits.length} commits`);
