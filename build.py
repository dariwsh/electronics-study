"""بعد أي درس جديد: python build.py  (بيضيف الدروس للصفحة وبيجدد نسخة الأوفلاين)"""
import re, json, hashlib
from pathlib import Path
A = Path(__file__).parent / 'docs'
idx = A / 'index.html'
tags = ''.join(f'\n<script src="lessons/{p.name}"></script>' for p in sorted((A / 'lessons').glob('*.js')))
idx.write_text(re.sub(r'<!--LESSONS-->.*?<!--/LESSONS-->', lambda m: f'<!--LESSONS-->{tags}\n<!--/LESSONS-->', idx.read_text('utf-8'), flags=re.S), 'utf-8', newline='\n')
fs = sorted(p for p in A.rglob('*') if p.is_file() and p.name not in ('sw.js', '.nojekyll'))
h = hashlib.sha1(b''.join(p.read_bytes() for p in fs)).hexdigest()[:10]
names = ['./'] + [p.relative_to(A).as_posix() for p in fs if p.name != 'index.html']
(A / 'sw.js').write_text((A.parent / 'sw.template.js').read_text('utf-8').replace('__HASH__', h).replace('__FILES__', json.dumps(names)), 'utf-8', newline='\n')
print(h, len(names), 'files', sum(p.stat().st_size for p in fs) // 1024, 'KB')
