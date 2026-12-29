"""Offline lookup, one hostname or HTTP(S) URL per line. Python 3.9+."""
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit

def hostname(value):
    bare = re.sub(r'^(?:https?:)?//', '', value, flags=re.I)
    if re.search(r'[\s\\\x00-\x1f\x7f]', bare):
        return ''
    try:
        parts = urlsplit('https://' + bare)
        if '@' in parts.netloc or parts.netloc.endswith(':') or parts.port is not None and parts.port > 65535:
            return ''
        host = (parts.hostname or '').encode('idna').decode('ascii').lower().removesuffix('.').removeprefix('www.')
    except (ValueError, UnicodeError):
        return ''
    pattern = r'(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]*[a-z0-9])?'
    return host if len(host)<=253 and re.fullmatch(pattern, host) else ''

if __name__ == '__main__':
    rows = json.loads((Path(__file__).resolve().parents[1]/'data/domains.json').read_text(encoding='utf8'))
    db = {row['domain']:row['category'] for row in rows}
    for line in sys.stdin:
        host = hostname(line.strip())
        print(host, db.get(host, 'not_listed') if host else 'invalid', sep='\t')
