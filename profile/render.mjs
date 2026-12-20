import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import * as logos from 'simple-icons'
import subset from 'subset-font'
import { DOMParser } from '@xmldom/xmldom'
import { config as c, username } from './settings.mjs'
import { data, sample, shares, streaks } from './data.mjs'

mkdirSync('cards',{recursive:true})
const font=readFileSync('../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2')
const pixels=await sharp(c.photo).rotate().extract(c.crop).resize(40,40).greyscale().raw().toBuffer()
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const glyphs=Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 '.split('').map((ch,i)=>[ch,
  'ehhhvhh uhhuhhu fgggggf uhhhhhu vgguggv vgguggg fggnhhf hhhvhhh e44444e 72222ic hikokih ggggggv hrllhhh hpljhhh ehhhhhe uhhuggg ehhhlib uhhukih fgge11u v444444 hhhhhhe hhhhha4 hhhllla hha4ahh hha4444 v1248gv ehjlphe 4c4444e eh1248v u11e11u 26aiv22 vggu11u egguhhe v124888 ehhehhe ehhf11e 0000000'.split(' ')[i]]))

const cards=[]
const fonts=new Map()
for(const dark of [false,true]){
  const theme=dark?'dark':'light'
  const [bg,border,ink,muted,...p]=(dark
    ? '#140A0B #2E1A1C #FBF3EC #A98F8B #24100F #5A0D12 #9A1218 #E1141A #FF5A5E'
    : '#FBF3EC #EAD3CC #1E0B0C #7A5E5A #F1E2DD #F7C6BF #F08A80 #E1141A #9A0B10').split(' ')
  const accent=dark?p[4]:p[3]
  let body='',chars=''
  const box=(x,y,w,h,color,r=3,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" ${attrs}/>`
  function label(x,y,s,size=22,color=ink,anchor='start',limit=1200){
    chars+=s
    return `<text x="${x}" y="${y}" font-size="${Math.min(size,limit/(.61*String(s).length))}" fill="${color}" text-anchor="${anchor}">${esc(s)}</text>`
  }
  const anim=(html,ms=0,type='pop')=>`<g class="${type}" style="animation-delay:${Math.round(ms)}ms">${html}</g>`
  const square=(x,y,w,color,ms)=>anim(box(x,y,w,w,color,w<10?1.5:3),ms)
  function heading(title,extra='',width=1280){
    body+=square(36,34,16,accent,0)+label(68,53,title,28)
    if(extra) body+=label(width-36,52,extra,19,muted,'end')
  }
  function logo(name,x,y,w){
    const key=name.toLowerCase().replace(/[^a-z0-9]/g,'')
    const icon=logos['si'+key[0].toUpperCase()+key.slice(1)]
    const path=key==='email'?'M2 4H22V20H2Z M2 5L12 13L22 5':key==='vscode'?'M3 6L19 18V6L3 18V15L17 3L22 5V19L17 21L3 9Z':'M8 6L2 12L8 18M16 6L22 12L16 18M14 3L10 21'
    return `<g transform="translate(${x} ${y}) scale(${w/24})">${icon?`<path fill="${ink}" d="${icon.path}"/>`:`<path fill="none" stroke="${ink}" stroke-width="2" d="${path}"/>`}</g>`
  }
  async function save(id,w,h,alt,url='',metrics=false){
    if(metrics && sample){
      body+=label(w-34,h-16,'Sample data',16,muted,'end')
      alt+=' (Sample data)'
    }
    const letters=[...new Set(chars)].sort().join('')
    if(!fonts.has(letters)) fonts.set(letters,(await subset(font,letters,{targetFormat:'woff2'})).toString('base64'))
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<title>${esc(alt)}</title>
<style>
@font-face{font-family:JB;src:url(data:font/woff2;base64,${fonts.get(letters)}) format('woff2')}
text{font-family:JB,monospace}
@media (prefers-reduced-motion:no-preference){
g[class]{transform-box:fill-box;transform-origin:center;animation:pop 12s infinite backwards}
g.flip{animation-name:flip}g.drop{animation-name:drop}g.light{animation-name:light}
@keyframes pop{0%,92%,100%{opacity:0;transform:scale(.25)}3%{transform:scale(1.08)}5%,88%{opacity:1;transform:scale(1)}}
@keyframes flip{0%,92%,100%{opacity:0;transform:rotateY(90deg)}5%,88%{opacity:1;transform:rotateY(0)}}
@keyframes drop{0%,92%,100%{opacity:0;transform:translateY(-22px)}4%,88%{opacity:1;transform:none}}
@keyframes light{0%,86%,100%{opacity:0}3%,81%{opacity:1;filter:brightness(1)}12%{filter:brightness(1.8)}17%{filter:brightness(1)}}
}
</style>
${box(1,1,w-2,h-2,bg,22,`stroke="${border}" stroke-width="2"`)}
${body}</svg>`
    const doc=new DOMParser({onError:(level,msg)=>{throw Error(id+msg)}}).parseFromString(svg,'image/svg+xml')
    if(doc.documentElement.localName!=='svg') throw Error(id)
    writeFileSync(`cards/${id}-${theme}.svg`,svg)
    if(!dark) cards.push({id,alt,url,width:w===1280?100:w===630?49:23})
    body=chars=''
  }

  const shades=(dark?'#401013 #681217 #93161B #C71E24 #F34849 #FF8179 #FFD0BD':'#FBD1C6 #F8ACA0 #F28278 #E54642 #BE161E #810E14 #45090E').split(' ')
  pixels.forEach((v,i)=>{
    const x=i%40,y=Math.floor(i/40)
    const color=v>=224?p[0]:shades[[211,198,183,160,107,45].filter(n=>v<n).length]
    body+=square(30+x*9,30+y*9,7.7,color,x*13+y*16)
  })
  const name=c.name.toUpperCase().normalize('NFD').replace(/\p{M}/gu,'')
  const pitch=17, cols=48
  for(let y=0;y<11;y++)for(let x=0;x<cols;x++){
    const a=430+x*pitch,b=70+y*pitch
    const k=x-Math.floor((cols-name.length*6+1)/2)
    const row=glyphs[name[Math.floor(k/6)]]?.[y-2]
    const noise=Math.abs(Math.sin(x*137+y*51)*13579)%1
    body+=box(a,b,14,14,noise>.96?p[2]:noise>.74?p[1]:p[0])
    if(row && (parseInt(row,32)&(16>>(k%6))))
      body+=anim(box(a,b,14,14,accent),220+x*28+y*10,'light')
  }
  body+=label(430,49,'@'+username,22,muted)+label(430,310,c.role,26,ink,'start',810)
  body+=square(430,345,14,accent,970)+label(459,359,c.location,22,muted)
  await save('header',1280,420,[c.name,c.role,c.location].join(' | '))

  heading('git log --graph','ABOUT / '+username)
  c.about.forEach(([msg,date],i)=>{
    const y=109+i*57
    if(i) for(let j=1;j<=5;j++) body+=square(41,y-61+j*9,6,p[2],(i-1)*340+j*50)
    const hash=createHash('sha1').update(msg).digest('hex').slice(0,7)
    body+=anim(box(34,y-18,20,20,i?p[2]:accent)+label(74,y,hash,22,accent)+
      (i?'':label(188,y,'(HEAD -> main)',21,accent))+label(i?188:383,y,msg,23,ink,'start',i?850:670)+label(1240,y,date,21,muted,'end'),i*340)
  })
  await save('about',1280,103+c.about.length*57,c.about.map(a=>a.join(' - ')).join(' | '))
  heading('Stack','TOOLS / '+c.stack.length)
  c.stack.forEach((s,i)=>{
    const x=34+i%8*153,y=84+Math.floor(i/8)*153
    body+=anim(box(x,y,141,141,p[0],12)+logo(s,x+43,y+23,55)+label(x+70,y+116,s,19,ink,'middle',130),i*85,'flip')
  })
  await save('stack',1280,106+153*Math.ceil(c.stack.length/8),c.stack.join(', '))

  heading('GitHub','12 months + repo totals',630)
  const stats={Commits:data.commits,PRs:data.prs,Issues:data.issues,Stars:data.stars,Repos:data.repos}
  const max=Math.max(1,...Object.values(stats))
  Object.entries(stats).forEach(([key,n],i)=>{
    const x=85+i*115, height=Math.ceil(10*Math.log1p(n)/Math.log1p(max))
    for(let j=0;j<height;j++)for(let k=0;k<4;k++)
      body+=anim(box(x-35+k*18,311-j*20,16,16,p[2+Math.floor(j*3/height)]),i*80+j*95+k*25,'drop')
    body+=anim(label(x,313-height*20,n,26,ink,'middle',102),height*95+i*80)+label(x,365,key,21,muted,'middle')
  })
  await save('stats',630,412,Object.entries(stats).map(a=>a.join(' ')).join(', '),'',true)

  heading('Languages','BY SIZE',630)
  const rows=shares(data.languages)
  const colors=[accent,p[2],ink,muted,dark?'#FFB3AD':'#8A0B13',p[1]]
  let index=0
  rows.forEach(({name,count},i)=>{
    for(let n=0;n<count;n++,index++)
      body+=square(34+index%10*28,91+Math.floor(index/10)*28,24,colors[i],index*16)
    const y=105+i*47
    body+=square(339,y,18,colors[i],180*i)+label(370,y+17,name,20,ink,'start',160)+label(597,y+17,count+'%',19,muted,'end')
  })
  if(!rows.length) body+=label(36,180,'No language data',23,muted)
  await save('languages',630,412,'Languages by size '+rows.map(r=>r.name+' '+r.count+'%').join(', '),'',true)

  const {weeks,totalContributions}=data.calendar
  const {longest,current,range}=streaks(weeks)
  heading('Contributions',range.join(' / '))
  const peak=Math.max(1,...weeks.flatMap(w=>w.contributionDays.map(d=>d.contributionCount)))
  const step=900/weeks.length
  let month=-5
  weeks.forEach(({contributionDays},i)=>{
    const x=36+i*step
    for(const {date,contributionCount:n} of contributionDays){
      const d=new Date(date),day=d.getUTCDay(),y=118+day*19
      if(d.getUTCDate()===1 && i-month>=4 && i<weeks.length-2){
        month=i
        body+=label(x,99,d.toLocaleString('en-US',{month:'short',timeZone:'UTC'}),17,muted)
      }
      body+=square(x,y,step-3,p[Math.ceil(n*4/peak)],i*16+day*22)
      const j=longest.indexOf(date)
      if(j>=0)body+=anim(box(x,y,step-3,step-3,accent,3,`stroke="${ink}" stroke-width="1.5"`),1300+j*1400/longest.length,'light')
    }
  })
  body+=label(36,291,'Less',17,muted)+label(213,291,'More',17,muted)
  p.forEach((color,i)=>body+=square(92+i*23,277,16,color,i*80))
  body+=label(930,291,'Outlined squares mark the longest streak',17,muted,'end')
  const dates=a=>a.length?[a[0],a.at(-1)].join(' / '):'No active days'
  ;[[totalContributions,'contributions',range.join(' / ')],[current.length,'current streak',dates(current)],[longest.length,'longest streak',dates(longest)]].forEach(([n,s,date],i)=>{
    const y=99+i*80
    body+=label(968,y,n,25,accent,'start',81)+label(1058,y,s,20)+label(968,y+28,date,18,muted)
  })
  await save('streak',1280,330,`${totalContributions} contributions, current streak ${current.length}, longest ${longest.length} days`,'',true)

  heading('Selected projects','PUBLIC / '+c.projects.length)
  await save('projects',1280,88,'Selected projects')
  for(const [i,repo] of c.projects.entries()){
    heading(repo.name,'',630)
    for(let k=0;k<5;k++)body+=square(493+k*22,35,15,p[k],k*140)
    const lines=[]
    for(const word of repo.description.split(' ')){
      if(!lines.length||lines.at(-1).length+word.length>=41) lines.push(word)
      else lines[lines.length-1]+=' '+word
    }
    lines.forEach((s,j)=>body+=anim(label(36,104+j*31,s,22,muted,'start',555),j*170))
    const y=Math.max(222,129+31*lines.length)
    body+=square(36,y-15,15,accent,380)+label(61,y,repo.language,20)
    let x=595
    for(const tag of [...repo.tags].reverse()){
      const w=tag.length*11+24
      x-=w
      body+=anim(box(x,y-26,w,36,p[0],6)+label(x+w/2,y,tag,18,ink,'middle'),1200-x)
      x-=9
    }
    await save('project-'+(i+1),630,y+40,repo.name+' - '+repo.description,repo.url)
  }
  for(const [name,url] of Object.entries(c.links)){
    body+=anim(logo(name,32,31,38),100,'flip')+anim(label(90,59,name,25),300)
    body+=square(264,23,10,accent,660)
    await save(name.toLowerCase(),300,100,name,url)
  }
  body+=label(36,68,'git push origin main',24)
  for(let i=0;i<31;i++) body+=square(359+i*18,51,15,p[2+Math.floor(i/11)],i*60)
  body+=anim(label(1244,68,'Everything up-to-date',23,ink,'end'),1980)
  await save('footer',1280,118,'git push origin main - Everything up-to-date')
}

const groups=[]
for(let i=0;i<cards.length;){
  const row=cards.slice(i,i+Math.floor(100/cards[i].width))
  groups.push(row)
  i+=row.length
}
function markup(theme){
  return groups.map(row=>'<p align="center">'+row.map(({id,width,url,alt})=>{
    const src='profile/cards/'+id+'-'
    const img=`<img width="${width}%" alt="${esc(alt)}" src="${src}${theme||'light'}.svg">`
    const picture=theme?img:`<picture><source media="(prefers-color-scheme: dark)" srcset="${src}dark.svg">${img}</picture>`
    return url?`<a href="${esc(url)}">${picture}</a>`:picture
  }).join(' ')+'</p>').join('\n\n')
}
writeFileSync('../README.md',markup()+'\n')
writeFileSync('preview.html',`<!doctype html><meta charset="utf-8"><base href="../"><title>Profile preview</title>
<style>body{margin:0;font:16px system-ui;background:#777}section{padding:24px}main{max-width:830px;margin:auto}
section:last-child{background:#0d1117;color:white}section:first-child{background:white}img{vertical-align:top}p{margin:12px 0}</style>
${['light','dark'].map(t=>'<section><main><h2>'+t+'</h2>'+markup(t)+'</main></section>').join('')}`)
console.log('Validated '+cards.length*2+' SVGs. '+(sample?'Sample data':'GitHub data'))
