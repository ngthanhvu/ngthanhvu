import { existsSync, readFileSync } from 'node:fs'
import { username } from './settings.mjs'

function demo() {
  const weeks = []
  let totalContributions = 0
  for (let i=0; i<365; i++) {
    const date = new Date(Date.UTC(2025,0,1+i))
    if (!i || !date.getUTCDay()) weeks.push({contributionDays:[]})
    const contributionCount = i%19===0 || (i<300 && i%5===0) ? 0 : (i*37%71)%10
    totalContributions += contributionCount
    weeks.at(-1).contributionDays.push({date:date.toISOString().slice(0,10), contributionCount})
  }
  return { commits:820, prs:47, issues:16, stars:123, repos:35, followers:62,
    languages:{TypeScript:44,Vue:23,JavaScript:15,Go:10,Python:6,CSS:2},
    calendar:{weeks,totalContributions} }
}

const cached = existsSync('data/github.json') && JSON.parse(readFileSync('data/github.json'))
export const sample = cached.username !== username
export const data = sample ? demo() : cached

export function streaks(weeks) {
  const days = weeks.flatMap(w=>w.contributionDays)
  let longest=[], current=[]
  for (const day of days) {
    if (day.contributionCount) current.push(day.date)
    else if (day !== days.at(-1)) current=[]
    if (current.length>longest.length) longest=current
  }
  return {longest,current,range:[days[0].date,days.at(-1).date]}
}

// Largest remainders keep the legend and the hundred squares in sync.
export function shares(languages) {
  const entries=Object.entries(languages).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1])
  const sum = rows=>rows.reduce((s,[,n])=>s+n,0)
  const total=sum(entries)
  if (entries.length>6) entries.push(['Other',sum(entries.splice(5))])
  const rows=entries.map(([name,n])=>{
    const exact=n*100/total
    return {name,count:Math.floor(exact), remainder:exact%1}
  })
  let left=100-rows.reduce((n,r)=>n+r.count,0)
  for (const r of [...rows].sort((a,b)=>b.remainder-a.remainder))
    if (left-->0) r.count++
  return rows
}
