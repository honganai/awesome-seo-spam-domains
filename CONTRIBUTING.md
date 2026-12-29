# Submit evidence or request a correction

[Open an issue](https://github.com/honganai/awesome-seo-spam-domains/issues/new/choose) with the exact domain, observation date and public source. Include only information that is safe to make public. Remove tracking parameters and quote only what is needed to identify the behavior.

- **Additions** need evidence that meets one of the [three published criteria](docs/methodology.md). For repeated links, supply three pairs of publicly accessible posts.
- **Corrections** can flag changed ownership, a discontinued service, editorial attribution, mirrored listings or a mistaken reading of a price. Site operators and other readers may both report issues.
- **Privacy** matters. Do not post credentials, customer data, private correspondence, signed links, contact details or backlink exports. Never buy a link to gather evidence.

Maintainers check the source and category, withhold unresolved records, regenerate every format together and document corrections in the changelog. A change to the current snapshot does not erase historical versions. Please do not edit the generated lists or translations by hand.

## Run the checker locally

From the repository root run `python3 -m http.server 8080 --bind 127.0.0.1`, then visit `http://127.0.0.1:8080/`. There is no package install. Run `node tests/match.mjs` and `node tests/data.mjs` with Node 20 or later.
