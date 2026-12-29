# Reading an observation

This project records behavior visible on public web pages. It helps people decide where to look during a backlink review. There is no numeric risk score. A site can change ownership, remove an offer or carry legitimate listings alongside these observations.

## Three separate signals

| Category | What qualifies | What the record cannot tell you |
| --- | --- | --- |
| `link_generator` | The homepage asks for both a site and keywords in its form and explicitly offers to start building links immediately. | Whether the service actually delivers links. We never submit the form to test it. |
| `paid_links` | A first-party offer specifies a price per backlink, an insertion credit or a backlink package. | Whether a particular link is sponsored, which sites participate, or how search engines treat it. |
| `repeated_links` | Three different posts each have a counterpart on another host. Each pair shares a passage of at least 12 normalized words and the same outbound destination. The three destinations belong to three different target domains. | Whether this is coordinated promotion, authorized syndication or mirroring. |

A shared template, domain name, SEO vocabulary or a historic overlap alone does not qualify a site. A software directory displaying someone else's sales page does not establish a first-party offer. We exclude known attribution cases and disputed or incomplete evidence from publication. The labels describe observations on a specific date, without attributing sites to a particular network.

## Verify a record

1. Download [domains.json](../data/domains.json) and find the exact host. The `observed` date is UTC. The source URL is recorded as text. Treat external pages as untrusted. No registration, purchase or submission is needed.
2. For generators, look for both form inputs and the instant link-building offer. For paid links, check what the site's own pricing page offers. An ordinary ad or expedited listing fee is insufficient.
3. For repeated links, compare the three `source` and `comparison` pairs. The posts should have matching body passages and link to the same destinations. A comparison page is supporting evidence. Its host need not itself be listed.
4. Each `destination_sha256` is the lowercase hex SHA-256 of the UTF-8 target host without a leading `www.`, followed by its path without trailing slashes. The host is lowercase, the path retains case. Scheme and fragment are omitted. Links with query strings are excluded. This lets readers compare destinations without turning the dataset into a list of promoted sites.
5. If an observation is stale, ambiguous or wrong, [request a correction](https://github.com/honganai/awesome-seo-spam-domains/issues/new/choose). We review evidence and document changes in the [changelog](../CHANGELOG.md).

## Using the data

Match exact domain names. The checker strips one leading `www.`, lowercases the host, normalizes internationalized names and removes a trailing dot. It keeps other subdomains distinct. It rejects URLs containing credentials, skips invalid entries and counts each host once.

- **Listed** means a record exists. Review the category, context and date before taking action.
- **Not listed** means the current snapshot contains no exact match. Coverage is intentionally incomplete.

Do not use this file as a bulk disavow or firewall list. It does not establish a search penalty, illegality or a common operator. The public dataset consists of original factual summaries and source references. The private discovery system, commercial backlink exports and submission records are excluded.

## Formats and privacy

`domains.txt` carries one host per line. The UTF-8 CSV and JSON share `domain`, `category`, `observed`, `source` and `evidence`. JSON also contains the full `pairs` array for repeated links. `statistics.json` records counts and the latest observation date. Use `cd data && shasum -a 256 -c SHA256SUMS` to check a download.

The browser loads the public snapshot from GitHub Pages. Matching, filtering and CSV export happen locally. The checker never visits submitted addresses, uploads the input or stores a list in local storage. The hosting provider serves normal page requests. External sponsor links are labeled and carry campaign parameters only. Input domains and filenames are never added to those links.
