// Builds the game's Standard data (public/data/standard-pack.json) from a real data pack file (owner decision,
// 6 December 2026): every player, club, arena and competition carries its game name, and provider details and source
// links are removed. The real pack stays private with the owner; only this file ships with the game.
// Usage: node scripts/build-standard-pack.mjs <real-pack.json>   (Node 24: imports the name tables directly.)
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { PLAYER_NAMES } from '../src/data/player-names.ts'
import { CLUB_NAMES, COMPETITION_NAMES } from '../src/data/game-names.ts'

const real = JSON.parse(readFileSync(process.argv[2], 'utf8')).pack
const missing = []
const named = (table, id, label) => { const value = table[id]; if (value === undefined) missing.push(`${label} ${id}`); return value }
const pack = {
  format: real.format,
  formatVersion: real.formatVersion,
  version: `${real.season.slice(0, 4)}.12-standard-1`,
  season: real.season,
  source: { provider: 'Courtside standard data' },
  notice: 'Standard data: clubs, players, coaches and competitions carry the game\'s own names. Abilities follow the 2026-27 season.',
  competitions: real.competitions.map(competition => ({ ...competition, name: named(COMPETITION_NAMES, competition.id, 'competition') ?? competition.name })),
  clubs: real.clubs.map(club => {
    const [name, shortName, arena] = named(CLUB_NAMES, club.id, 'club') ?? [club.name, club.shortName, club.arena]
    return { ...club, name, shortName, arena: club.arena === null ? null : arena ?? null, identitySource: null }
  }),
  players: real.players.map(player => ({
    ...player,
    name: named(PLAYER_NAMES, player.id.replace(/^player-/, ''), 'player') ?? player.name,
    ...(player.profileEvidence ? { profileEvidence: { ...player.profileEvidence, sources: [] } } : {}),
  })),
}
if (missing.length) throw new Error(`No game name for ${missing.length} entries, for example ${missing.slice(0, 5).join(', ')}`)
// No real name may survive: every club, competition and player name must differ from the real one.
const realNames = new Set([...real.clubs, ...real.competitions, ...real.players].map(item => item.name))
const leaked = [...pack.clubs, ...pack.competitions, ...pack.players].filter(item => realNames.has(item.name)).map(item => item.name)
if (leaked.length) throw new Error(`Real names left: ${leaked.slice(0, 10).join(', ')}`)
const checksum = createHash('sha256').update(JSON.stringify(pack)).digest('hex')
writeFileSync('public/data/standard-pack.json', JSON.stringify({ checksum, writtenAt: new Date().toISOString(), pack }))
console.log(`standard pack ${pack.version}: ${pack.clubs.length} clubs, ${pack.players.length} players, checksum ${checksum.slice(0, 12)}`)
