import config from '../config.json' with { type: 'json' }
import preferences from '../preferences.json' with { type: 'json' }
import Client from '../Client.ts'

const client = new Client(config.server_url, preferences)

export const reset = '\x1b[0m'
export const invert = (text) => `\x1b[7m${text}`

export const title = (text) => {
  return invert(`\x1b[1m ${text} ${reset}\n`)
}

export const getData = () => client.formatData()