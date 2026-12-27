"""Download Sketchfab models linked in the text of env LINKS_TEXT.
Needs env SKETCHFAB_TOKEN. Saves to assets/<category>/<name>-<uid>/ and writes assets/CREDITS.md."""
import io, json, os, re, sys, urllib.request, zipfile, pathlib

API = 'https://api.sketchfab.com/v3/models/'
# licences that allow changing the model and using it in videos
ALLOWED = {'cc0 public domain', 'cc attribution', 'cc attribution-sharealike',
           'cc attribution-noncommercial', 'cc attribution-noncommercial-sharealike'}
RIP = re.compile(r'\b(rip|rips|ripped|extracted|datamined|from the (game|movie|film)|the game)\b', re.I)
ROOT = pathlib.Path('assets')

def get(url, token=None):
    headers = {'Authorization': f'Token {token}'} if token else {}
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=120) as r:
        return r.read()

def check(info):
    """Return (ok, message)."""
    label = ((info.get('license') or {}).get('label') or '').lower()
    text = ' '.join([info.get('name') or '', info.get('description') or ''] +
                    [t.get('name', '') for t in info.get('tags') or []])
    if not info.get('isDownloadable'): return False, 'the creator did not allow download'
    if RIP.search(text): return False, 'looks taken from a game or movie'
    if label not in ALLOWED: return False, f'licence does not allow changed use: {label or "none"}'
    if 'noncommercial' in label: return True, 'WARNING: non-commercial licence, do not use in monetised videos'
    return True, 'ok'

CATEGORIES = ['masks', 'characters', 'body-parts', 'clothes', 'objects', 'sets']
ALIASES = {'mask': 'masks', 'character': 'characters', 'body': 'body-parts', 'body part': 'body-parts',
           'body parts': 'body-parts', 'hands': 'body-parts', 'faces': 'body-parts', 'cloth': 'clothes',
           'cloths': 'clothes', 'object': 'objects', 'props': 'objects', 'set': 'sets'}

def parse(text):
    """'masks:' starts a section; every model link after it goes there. Returns [(category, uid)]."""
    cat, out = 'unsorted', []
    for line in text.splitlines():
        head = re.match(r'^[#*\s-]*([A-Za-z -]+?)\s*\**\s*(?::|$)', line)
        if head:
            word = head.group(1).strip().lower()
            word = ALIASES.get(word, word)
            if word in CATEGORIES: cat = word
        for uid in re.findall(r'(?<![0-9a-f])[0-9a-f]{32}(?![0-9a-f])', line):
            out.append((cat, uid))
    return out

def download(cat, uid, token):
    """Download one model; return a one-line result."""
    old = list(ROOT.glob(f'*/*-{uid}'))
    if old: return f'already saved: `{old[0]}`'
    info = json.loads(get(API + uid))
    name = info.get('name') or uid
    ok, msg = check(info)
    if not ok: return f'SKIPPED **{name}**: {msg}'
    links = json.loads(get(API + uid + '/download', token))
    slug = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')[:40] or 'model'
    dest = ROOT / cat / f'{slug}-{uid}'
    glb = links.get('glb')
    data = get((glb or links['gltf'])['url'])
    z = None if glb else zipfile.ZipFile(io.BytesIO(data))
    biggest = len(data) if glb else max(i.file_size for i in z.infolist())
    if biggest > 95_000_000: return f'SKIPPED **{name}**: file too big for GitHub'
    dest.mkdir(parents=True)
    if glb: (dest / 'model.glb').write_bytes(data)
    else: z.extractall(dest)
    with open('assets/CREDITS.md', 'a') as f:
        f.write(f"- **{name}** by {info['user']['displayName']} ({info['license']['label']}) "
                f"{info['viewerUrl']} -> `{dest}`\n")
    return f'saved **{name}** to `{dest}`' + ('' if msg == 'ok' else f' ({msg})')

def main():
    token = os.environ.get('SKETCHFAB_TOKEN') or sys.exit('Add the SKETCHFAB_TOKEN secret first')
    items = parse(os.environ.get('LINKS_TEXT', ''))
    lines = []
    for cat, uid in items:
        try: lines.append('- ' + download(cat, uid, token))
        except Exception as e: lines.append(f'- FAILED {uid}: {e}')
    report = '\n'.join(lines) or 'I found no Sketchfab model links in that comment.'
    print(report)
    pathlib.Path(os.environ.get('REPORT', 'report.md')).write_text(report + '\n')

if __name__ == '__main__':
    main()
