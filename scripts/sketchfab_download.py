"""Download the models listed in models.txt (one Sketchfab link per line).
Needs env SKETCHFAB_TOKEN. Saves to assets/sketchfab/<name>-<uid>/ and writes assets/CREDITS.md."""
import io, json, os, re, sys, urllib.request, zipfile, pathlib

API = 'https://api.sketchfab.com/v3/models/'
# licences that allow changing the model and using it in videos
ALLOWED = {'cc0 public domain', 'cc attribution', 'cc attribution-sharealike',
           'cc attribution-noncommercial', 'cc attribution-noncommercial-sharealike'}
RIP = re.compile(r'\b(rip|rips|ripped|extracted|datamined|from the (game|movie|film)|the game)\b', re.I)
ROOT = pathlib.Path('assets/sketchfab')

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

def main():
    token = os.environ.get('SKETCHFAB_TOKEN') or sys.exit('Add the SKETCHFAB_TOKEN secret first')
    failed = 0
    for line in pathlib.Path('models.txt').read_text().splitlines():
        line = line.strip()
        if not line or line.startswith('#'): continue
        m = re.search(r'([0-9a-f]{32})', line)
        if not m: print('SKIP (not a model link):', line); failed += 1; continue
        uid = m.group(1)
        if list(ROOT.glob(f'*-{uid}')): print('already have', uid); continue
        try:
            info = json.loads(get(API + uid))
            ok, msg = check(info)
            print(info.get('name'), '->', msg)
            if not ok: failed += 1; continue
            links = json.loads(get(API + uid + '/download', token))
            slug = re.sub(r'[^a-z0-9]+', '-', info['name'].lower()).strip('-')[:40] or 'model'
            dest = ROOT / f'{slug}-{uid}'
            glb = links.get('glb')
            data = get((glb or links['gltf'])['url'])
            if len(data) > 95_000_000: print('  too big for GitHub, skipped'); failed += 1; continue
            if glb:
                dest.mkdir(parents=True); (dest / 'model.glb').write_bytes(data)
            else:
                z = zipfile.ZipFile(io.BytesIO(data))
                if any(i.file_size > 95_000_000 for i in z.infolist()):
                    print('  a file is too big for GitHub, skipped'); failed += 1; continue
                dest.mkdir(parents=True); z.extractall(dest)
            credit = (f"- **{info['name']}** by {info['user']['displayName']} "
                      f"({info['license']['label']}) {info['viewerUrl']} -> `{dest}`\n")
            with open('assets/CREDITS.md', 'a') as f: f.write(credit)
        except Exception as e:
            print('  FAILED', uid, e); failed += 1
    print('problems:', failed)

if __name__ == '__main__':
    main()
