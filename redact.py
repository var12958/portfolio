import pymupdf as p,re
d=p.open('../../Downloads/Varun_AI_resume.pdf')
for x in d:
 for line in x.get_text().splitlines():
  if '+91' in line:
   phone=line.split('|')[1].strip()
   for rect in x.search_for(phone+' |'): x.add_redact_annot(rect,fill=False)
 x.apply_redactions()
assert '+91' not in ''.join(x.get_text() for x in d)
d.set_metadata({})
d.save('public/AI-ML.pdf',garbage=4,deflate=True)
