"""Lists each album's Storage folder in files.json and makes light copies of photos."""
import hashlib, json, pathlib, shutil
from PIL import Image, ImageOps
try:
    from pillow_heif import register_heif_opener
    register_heif_opener()
except ImportError:
    pass
Image.MAX_IMAGE_PIXELS = None
IMAGES = {'.jpg','.jpeg','.png','.gif','.webp','.svg','.heic','.heif','.bmp','.avif','.tif','.tiff'}
VIDEOS = {'.mp4','.mkv','.mov','.webm','.m4v','.3gp','.avi'}

for album in sorted(p for p in pathlib.Path(__file__).parent.iterdir() if (p/'Storage').is_dir()):
    items, keep = [], set()
    for f in (album/'Storage').iterdir():
        if not f.is_file() or f.name.startswith('.'):
            continue
        ext = f.suffix.lower()
        kind = 'image' if ext in IMAGES else 'video' if ext in VIDEOS else 'file'
        with f.open('rb') as h:
            version = hashlib.sha1(h.read()).hexdigest()[:10]
        item = {'name': f.name, 'kind': kind, 'v': version}
        if kind == 'image' and ext not in {'.svg', '.gif'}:
            try:
                with Image.open(f) as source:
                    picture = ImageOps.exif_transpose(source).convert('RGB')
                for key, folder, size in (('thumb', 'thumbs', 500), ('view', 'views', 1600)):
                    out = album/folder/(f.name + '.jpg')
                    out.parent.mkdir(exist_ok=True)
                    copy = picture.copy()
                    copy.thumbnail((size, size))
                    copy.save(out, quality=82)
                    item[key] = f'{folder}/{out.name}'
                    keep.add(out)
                    if key == 'thumb':
                        item['w'], item['h'] = copy.size
            except Exception as error:
                print('No thumbnail for', f.name, error)
        items.append(item)
    for folder in ('thumbs', 'views'):
        for old in (album/folder).glob('*'):
            if old not in keep:
                old.unlink()
    items.sort(key=lambda x: (['image','video','file'].index(x['kind']), x['name'].lower()))
    (album/'files.json').write_text(json.dumps(items, indent=1) + '\n', encoding='utf-8')
