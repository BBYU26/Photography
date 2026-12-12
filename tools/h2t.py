# Convert a saved Fujifilm manual HTML page to compact Markdown-ish text.
# Usage: python3 -I tools/h2t.py <page.html> <out.md>   (used by tools/fetch-manual.sh)
import sys, re, html
from html.parser import HTMLParser

class P(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True)
        s.out=[]; s.on=False; s.skip=0; s.depth=0; s.cell=False; s.row=[]; s.buf=''
    def handle_starttag(s,t,a):
        a=dict(a)
        if t=='div' and a.get('class')=='page-header': s.on=True
        if not s.on: return
        if t in('script','style'): s.skip+=1
        if t=='span' and (a.get('class') or '').startswith('fficn'): s.skip+=1; s.icon=True
        if t in('h1','h2','h3','h4','h5'): s.flush(); s.buf='#'*int(t[1])+' '
        if t in('p','div','br','ul','ol'): s.flush()
        if t=='li': s.flush(); s.buf='- '
        if t=='tr': s.flush(); s.row=[]
        if t in('td','th'): s.cell=True; s.buf=''
        if t=='img':
            src=a.get('src',''); alt=a.get('alt','')
            if 'images/' in src and 'icn' not in src: s.buf+=f' [img:{src.split("/")[-1]}{" "+alt if alt else ""}] '
    def handle_endtag(s,t):
        if not s.on: return
        if t in('script','style') and s.skip: s.skip-=1
        if t=='span' and s.skip and getattr(s,'icon',False): s.skip-=1; s.icon=s.skip>0
        if t in('td','th'): s.row.append(re.sub(r'\s+',' ',s.buf).strip()); s.buf=''; s.cell=False
        elif t=='tr': s.out.append('| '+' | '.join(s.row)+' |'); s.row=[]
        elif t in('h1','h2','h3','h4','h5','p','li','div'):
            if not s.cell: s.flush()
        if t=='footer': s.on=False
    def handle_data(s,d):
        if s.on and not s.skip: s.buf+=d
    def flush(s):
        if s.cell: return
        x=re.sub(r'\s+',' ',s.buf).strip()
        if x and x not in('-','#','##','###','####'): s.out.append(x)
        s.buf=''

src=open(sys.argv[1],encoding='utf-8').read()
src=src.split('<footer')[0]
p=P(); p.feed(src); p.flush()
text='\n'.join(p.out)
text=re.sub(r'\n{3,}','\n\n',text)
# Drop the site's language picker and table of contents that follow the page body.
cut=text.find('\n- ENGLISH')
if cut>0: text=text[:cut]
open(sys.argv[2],'w',encoding='utf-8').write(text+'\n')
