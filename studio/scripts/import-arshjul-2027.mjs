// Engangsimport 14.12.2026: foreningens egne arrangementer for 2027 fra utleiearket
// «Neptun forespørsel» (rader med kryss i kolonne S, Foreningsarrangement) til årshjulet i Sanity.
// Styremøtene er ikke med, fordi årshjulet bare viser aktiviteter av interesse for andre.
//
// Kjøres fra GitHub: Actions → «Sanity» → Run workflow → velg «importer-arshjul».
// Eller lokalt: SANITY_WRITE_TOKEN=<editor-token> node scripts/import-arshjul-2027.mjs
// (tokenen skal aldri committes).
//
// Trygt å kjøre flere ganger: hver aktivitet har fast ID og opprettes bare hvis den ikke finnes.
// Endringer gjort i Studio blir altså ikke overskrevet.

import {createClient} from '@sanity/client'

const token = process.env.SANITY_WRITE_TOKEN
if (!token) {
  console.error('Mangler SANITY_WRITE_TOKEN')
  process.exit(1)
}

const client = createClient({
  projectId: 'dzgfs6fk',
  dataset: 'production',
  apiVersion: '2025-01-01',
  token,
  useCdn: false,
})

const NEPTUN = 'Klubbhuset Neptun, Storgata 29B'

const events = [
  {id: 'frostbite', title: 'Frostbite', startDate: '2027-03-05', endDate: '2027-03-07', eventType: 'regatta', group: 'jolle', location: 'Son', contactEmail: 'jolle@soonsf.no', openToPublic: true},
  {id: 'arsmote', title: 'Årsmøte', startDate: '2027-03-10', eventType: 'mote', group: 'alle', location: NEPTUN, contactEmail: 'leder@soonsf.no'},
  {id: 'vardugnad', title: 'Vårdugnad', startDate: '2027-04-03', eventType: 'dugnad', group: 'alle', location: NEPTUN, contactEmail: 'kontoret@soonsf.no'},
  {id: 'studentligaen', title: 'Studentligaen', startDate: '2027-04-09', endDate: '2027-04-11', eventType: 'regatta', group: 'sportsbat', location: 'Son', contactEmail: 'sport@soonsf.no', openToPublic: true},
  {id: 'seilsportsligaen', title: 'Seilsportsligaen', startDate: '2027-05-01', endDate: '2027-05-02', eventType: 'regatta', group: 'sportsbat', location: 'Son', contactEmail: 'sport@soonsf.no', openToPublic: true},
  {id: 'sooningen-wood-in-soon', title: 'Sooningen og Wood in Soon', startDate: '2027-08-13', endDate: '2027-08-15', eventType: 'regatta', group: 'alle', location: 'Son', contactEmail: 'kjolbaat@soonsf.no', openToPublic: true},
  {id: 'nm-drake', title: 'NM Drake', startDate: '2027-08-20', endDate: '2027-08-22', eventType: 'regatta', group: 'drake', location: 'Son', contactEmail: 'drake@soonsf.no', openToPublic: true},
  {id: 'hostdugnad', title: 'Høstdugnad', startDate: '2027-10-16', eventType: 'dugnad', group: 'alle', location: NEPTUN, contactEmail: 'kontoret@soonsf.no'},
]

let created = 0
for (const {id, ...fields} of events) {
  const _id = `arshjul-2027-${id}`
  const before = await client.getDocument(_id)
  await client.createIfNotExists({_id, _type: 'annualEvent', openToPublic: false, ...fields})
  if (!before) created++
  console.log(before ? 'finnes fra før:' : 'opprettet:', fields.startDate, fields.title)
}
console.log(`Ferdig. ${created} nye, ${events.length - created} fantes fra før.`)
