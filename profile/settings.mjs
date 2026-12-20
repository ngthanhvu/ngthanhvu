import { readFileSync } from 'node:fs'
process.chdir(import.meta.dirname)
export const config = JSON.parse(readFileSync('config.json','utf8'))
export const { username } = config
