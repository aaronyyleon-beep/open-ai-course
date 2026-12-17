"""Build sitemap, crawler hints and the course reading list from published HTML only."""
import argparse
import re
import html
from pathlib import Path
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET

def build(site,base,partial=False):
 site=site.resolve()
 url=urlsplit(base)
 if url.scheme not in ('http','https') or not url.hostname or url.query or url.fragment or url.username or url.password or any(c.isspace() for c in base):
  raise ValueError('请使用无查询参数、无账户信息的站点根网址。')
 base=base.rstrip('/')+'/'
 index=(site/'index.html').read_text()
 entries=re.findall(r'num:\s*"(\d{2})", stage: "s(\d)", live: true, dur: "([\d:]+)", href: "lessons/\1.html", title: "(.+?)", metaphor:',index)
 labs=re.findall(r'<a class="ep-card is-live" href="([^"]+)"><div><div class="ep-num">LAB (\d+)</div><div class="ep-title">([^<]*)</div>',index)
 assert entries and labs
 assert [e[0] for e in entries]==[f'{i+1:02}' for i in range(len(entries))]
 if not partial:assert (len(entries),len(labs))==(36,8)
 locations=['index.html']
 title='AI通识课 · Produced by Aaron'
 doc=['# '+title,'','> 用中文学习大模型、Harness、Skill 和 AI 工具搭建。每课提供视频、练习、逐句讲稿和一手资料。','','## AI通识课 Produced by Aaron 在哪看？','',
 f'- [课程首页]({base}index.html)',f'- [第 01 课试看]({base}lessons/01.html)',f'- [练习室目录]({base}index.html#labs)','']
 titles=['看懂大模型','看懂 Harness','读懂 Skill','工具搭建与 MCP','人机边界与结业']
 prev=None
 for num,stage,time,name in entries:
  if stage!=prev:
   doc.extend(['',f'## 阶段 0{stage} · '+titles[int(stage)-1],''])
   prev=stage
  page=f'lessons/{num}.html'
  locations.append(page)
  script=f'assets/{num}-script.md'
  for path in [script,'videos/'+num+'.mp4',f'assets/{num}.srt',f'assets/{num}.vtt']:assert (site/path).is_file(),path
  doc.append(f'- [第 {num} 课 · {name}]({base}{page}) · {time} · [逐字稿]({base}{script}) · [字幕]({base}assets/{num}.vtt)')
 doc.extend(['','## 离线练习室',''])
 for path,n,name in labs:
  if path.startswith('labs/'):locations.append(path)
  doc.append(f'- [练习室 {n} · {html.unescape(name)}]({base}{path})')
 ns='http://www.sitemaps.org/schemas/sitemap/0.9'
 tree=ET.Element('urlset',xmlns=ns)
 assert len(set(locations))==len(locations)
 for path in locations:
  assert (site/path).is_file(),path
  ET.SubElement(ET.SubElement(tree,'url'),'loc').text=base+path
 ET.indent(tree)
 sitemap=ET.tostring(tree,encoding='utf-8',xml_declaration=True)+b'\n'
 assert [v.text for v in ET.fromstring(sitemap).iter('{'+ns+'}loc')]==[base+p for p in locations]
 (site/'sitemap.xml').write_bytes(sitemap)
 (site/'llms.txt').write_text('\n'.join(doc)+'\n',encoding='utf-8')
 (site/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n',encoding='utf-8')
 return {'base':base,'episodes':len(entries),'labs':len(labs),'sitemap':len(locations)}

if __name__=='__main__':
 parser=argparse.ArgumentParser()
 parser.add_argument('--base',required=True)
 parser.add_argument('--site',type=Path,default=Path(__file__).resolve().parents[1]/'site')
 args=parser.parse_args()
 print(build(args.site,args.base))

