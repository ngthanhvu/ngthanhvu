import { mkdir, writeFile } from 'node:fs/promises'
import { username } from './settings.mjs'

const token = process.env.GITHUB_TOKEN
if (!token) {
  console.log('No GITHUB_TOKEN. Keeping cached data or using labeled samples.')
  process.exit(0)
}

async function query(fields, cursor = null) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: 'query($login:String!,$cursor:String){ user(login:$login){' + fields + '} }',
      variables: { login: username, cursor }
    })
  })
  if (!response.ok) throw Error('GitHub HTTP ' + response.status)
  const { data, errors } = await response.json()
  if (errors) throw Error(JSON.stringify(errors))
  return data.user
}

const result = { username, stars: 0, languages: {} }
let cursor
do {
  const user = await query(`
    ${cursor ? '' : `
      followers { totalCount }
      contributionsCollection {
        totalCommitContributions totalPullRequestContributions totalIssueContributions
        contributionCalendar {
          totalContributions weeks { contributionDays { date contributionCount } }
        }
      }`}
    repositories(first:50,after:$cursor,privacy:PUBLIC,ownerAffiliations:[OWNER]) {
      totalCount pageInfo { endCursor hasNextPage }
      nodes { name stargazerCount languages(first:100) {
        edges { size node { name } } pageInfo { hasNextPage endCursor }
      } }
    }`, cursor)
  if (!cursor) {
    const c = user.contributionsCollection
    Object.assign(result, {
      followers: user.followers.totalCount, repos: user.repositories.totalCount,
      commits: c.totalCommitContributions, prs: c.totalPullRequestContributions,
      issues: c.totalIssueContributions, calendar: c.contributionCalendar
    })
  }
  for (const repo of user.repositories.nodes) {
    result.stars += repo.stargazerCount
    let page = repo.languages
    while (true) {
      for (const {size, node} of page.edges)
        result.languages[node.name] = (result.languages[node.name] || 0) + size
      if (!page.pageInfo.hasNextPage) break
      const more = await query(`repository(name:${JSON.stringify(repo.name)}) {
        languages(first:100,after:$cursor) { edges { size node { name } } pageInfo { hasNextPage endCursor } }
      }`, page.pageInfo.endCursor)
      page = more.repository.languages
    }
  }
  const info = user.repositories.pageInfo
  cursor = info.hasNextPage && info.endCursor
} while (cursor)
await mkdir('data', {recursive:true})
await writeFile('data/github.json', JSON.stringify(result, null, 2))
