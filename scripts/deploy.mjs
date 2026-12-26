// Builds the site and publishes out/ to the gh-pages branch (GitHub Pages).
// Usage: npm run deploy
import { execSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";

const run = (command, cwd) => execSync(command, { stdio: "inherit", cwd });
const read = (command) => execSync(command).toString().trim();

const remote = read("git remote get-url origin");
const user = `-c user.name="${read("git config user.name")}" -c user.email="${read("git config user.email")}"`;

rmSync("out/.git", { recursive: true, force: true });
run("npm run build");
writeFileSync("out/.nojekyll", ""); // keep the _next folder on GitHub Pages
run("git init -q -b gh-pages", "out");
run("git -c core.autocrlf=false add -A", "out");
run(`git ${user} commit -q -m "Deploy ${new Date().toISOString()}"`, "out");
run(`git push -f ${remote} gh-pages`, "out");
console.log("Deployed. Live in about a minute at https://rohidbaig18.github.io/job-tracker/");
