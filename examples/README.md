# Check a file locally

From the project root, run either example. Standard input takes one domain or HTTP(S) URL per line. The commands do not contact the hosts.

```sh
printf '%s\n' 'example.org' 'https://www.example.net/blog' | python3 examples/check.py
printf '%s\n' 'example.org' 'https://www.example.net/blog' | node examples/check.mjs
```

Each output line contains the normalized hostname and category, or `not_listed`. Invalid entries return `invalid`. Use the [browser checker](https://honganai.github.io/awesome-seo-spam-domains/) for CSV files. A match is a prompt for review. Read the [limitations](../docs/methodology.md) before using these results.
