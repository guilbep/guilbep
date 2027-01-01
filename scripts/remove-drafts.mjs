/**
 * Prints the lftp commands that take drafts offline, for `make deploy`.
 *
 * `plumelet` leaves pages with `draft: true` out of dist/, but a mirror does not
 * delete what was put online before. Only the pages of drafts are named here:
 * .plumelet/drafts has a line for each, `blog/a-post.md<tab>stamp`.
 */
import { existsSync, readFileSync } from "fs";

const LIST = ".plumelet/drafts";
const fail = (message) => {
  console.error(message);
  process.exit(1);
};

if (!existsSync(LIST)) fail(`${LIST} missing — run 'make build' first`);
for (const line of readFileSync(LIST, "utf8").split("\n").filter(Boolean)) {
  const page = line.split("\t")[0].replace(/\.md$/, "");
  if (!/^[a-z0-9][a-z0-9_-]*(\/[a-z0-9][a-z0-9_-]*)*$/i.test(page)) {
    fail(`src/pages/${page}.md: this name has more than letters, digits, - and _`);
  }
  for (const locale of ["en", "fr"]) {
    const file = `${locale}/${page}.html`;
    // Made before the site moved to Plumelet, which does not know of it
    if (existsSync(`dist/${file}`)) {
      fail(`dist/${file} is a draft: delete dist/ and .plumelet/, and run 'make build' again`);
    }
    process.stdout.write(`rm -f /pierreguilbert.com/${file}; `);
  }
}
