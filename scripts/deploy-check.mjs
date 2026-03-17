import fs from "node:fs";
import path from "node:path";

const cwd = process.cwd();
const envPath = path.join(cwd, ".env");
const envExamplePath = path.join(cwd, ".env.example");
const vercelPath = path.join(cwd, "vercel.json");
const netlifyPath = path.join(cwd, "netlify.toml");
const redirectsPath = path.join(cwd, "public", "_redirects");

const readEnvFile = (filePath) => {
  if (!fs.existsSync(filePath)) return {};

  return fs
    .readFileSync(filePath, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .reduce((acc, line) => {
      const index = line.indexOf("=");
      if (index === -1) return acc;
      const key = line.slice(0, index).trim();
      const value = line.slice(index + 1).trim().replace(/^['"]|['"]$/g, "");
      acc[key] = value;
      return acc;
    }, {});
};

const checks = [];

const envVars = readEnvFile(envPath);
const exampleVars = readEnvFile(envExamplePath);

checks.push({
  label: ".env present",
  ok: fs.existsSync(envPath),
  detail: fs.existsSync(envPath) ? "Found local env file." : "Create .env from .env.example before local verification.",
});

for (const key of ["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY"]) {
  const value = envVars[key] ?? "";
  checks.push({
    label: `${key} configured`,
    ok: Boolean(value) && !value.includes("YOUR_"),
    detail: value ? "Looks configured." : `Missing ${key} in .env.`,
  });
}

checks.push({
  label: ".env.example present",
  ok: fs.existsSync(envExamplePath),
  detail: fs.existsSync(envExamplePath) ? `${Object.keys(exampleVars).length} example vars documented.` : "Missing .env.example.",
});

checks.push({
  label: "Vercel config present",
  ok: fs.existsSync(vercelPath),
  detail: fs.existsSync(vercelPath) ? "vercel.json found." : "Missing vercel.json.",
});

checks.push({
  label: "Netlify config present",
  ok: fs.existsSync(netlifyPath),
  detail: fs.existsSync(netlifyPath) ? "netlify.toml found." : "Missing netlify.toml.",
});

checks.push({
  label: "SPA redirects present",
  ok: fs.existsSync(redirectsPath),
  detail: fs.existsSync(redirectsPath) ? "public/_redirects found." : "Missing Netlify SPA redirects file.",
});

const passed = checks.filter((check) => check.ok).length;

console.log("\nMurli Flow deployment preflight\n");

for (const check of checks) {
  console.log(`${check.ok ? "PASS" : "FAIL"}  ${check.label}`);
  console.log(`      ${check.detail}`);
}

console.log(`\n${passed}/${checks.length} checks passed.\n`);

console.log("Manual production reminders:");
console.log("- Apply the latest Supabase migrations with `npx supabase db push`.");
console.log("- Make sure at least one real user has the `owner` role in `public.user_roles`.");
console.log("- Set Supabase Auth site URL and redirect URLs for localhost and production.");
console.log("- Add the same VITE_* env vars in Vercel or Netlify before deploying.");
