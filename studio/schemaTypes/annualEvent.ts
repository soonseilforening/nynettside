import {defineField, defineType} from 'sanity'

// Aktivitet i årshjulet (/aktiviteter/arshjul). Se docs/sanity.md.
// Bare de viktigste aktivitetene: regattaer, kurs, treningssamlinger, dugnader, årsmøte, åpne arrangementer.
// Ikke vanlige treninger. Datasettet er offentlig: ingen personopplysninger.

export const EVENT_TYPES = [
  {title: 'Regatta', value: 'regatta'},
  {title: 'Kurs', value: 'kurs'},
  {title: 'Dugnad', value: 'dugnad'},
  {title: 'Klubbkveld og sosialt', value: 'sosialt'},
  {title: 'Treningssamling', value: 'treningssamling'},
  {title: 'Møte', value: 'mote'},
  {title: 'Annet', value: 'annet'},
]

export const EVENT_GROUPS = [
  {title: 'Alle', value: 'alle'},
  {title: 'Jolle', value: 'jolle'},
  {title: 'Kjølbåt', value: 'kjolbat'},
  {title: 'Sportsbåt', value: 'sportsbat'},
  {title: 'Drake', value: 'drake'},
  {title: 'Ladies Sailing', value: 'ladies'},
]

export const annualEvent = defineType({
  name: 'annualEvent',
  title: 'Årshjul',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Navn på aktiviteten',
      type: 'string',
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: 'startDate',
      title: 'Dato (fra)',
      type: 'date',
      options: {dateFormat: 'DD.MM.YYYY'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'endDate',
      title: 'Dato (til)',
      description: 'Bare hvis aktiviteten varer flere dager.',
      type: 'date',
      options: {dateFormat: 'DD.MM.YYYY'},
      validation: (rule) =>
        rule.custom((end, ctx) => {
          const start = (ctx.document as {startDate?: string} | undefined)?.startDate
          return !end || !start || end >= start ? true : 'Til-datoen kan ikke være før fra-datoen'
        }),
    }),
    defineField({
      name: 'time',
      title: 'Klokkeslett',
      description: 'Valgfritt, f.eks. «kl. 10–15».',
      type: 'string',
    }),
    defineField({
      name: 'eventType',
      title: 'Type',
      type: 'string',
      options: {list: EVENT_TYPES, layout: 'radio', direction: 'horizontal'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'group',
      title: 'Gruppe',
      type: 'string',
      options: {list: EVENT_GROUPS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'alle',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'openToPublic',
      title: 'Åpent for alle, også de som ikke er medlemmer',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'location',
      title: 'Sted',
      description: 'F.eks. «Klubbhuset Neptun» eller «Horten».',
      type: 'string',
    }),
    defineField({
      name: 'description',
      title: 'Kort beskrivelse',
      description: 'Én eller to setninger. Valgfritt.',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'link',
      title: 'Lenke til påmelding eller mer informasjon',
      description: 'F.eks. Rubic, Manage2Sail eller en nyhet på nettsiden.',
      type: 'url',
      validation: (rule) => rule.uri({allowRelative: true, scheme: ['http', 'https']}),
    }),
    defineField({
      name: 'contactEmail',
      title: 'Kontakt (e-post)',
      description: 'Bruk en funksjonsadresse, f.eks. jolle@soonsf.no. Ikke privat e-post – siden er offentlig.',
      type: 'string',
      validation: (rule) => rule.email(),
    }),
  ],
  orderings: [
    {title: 'Dato', name: 'startDateAsc', by: [{field: 'startDate', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'title', start: 'startDate', end: 'endDate', group: 'group', eventType: 'eventType'},
    prepare({title, start, end, group, eventType}) {
      const d = (s?: string) => (s ? s.split('-').reverse().join('.') : '')
      const label = (list: {title: string; value: string}[], v?: string) => list.find((x) => x.value === v)?.title
      const parts = [
        `${d(start)}${end && end !== start ? ` – ${d(end)}` : ''}`,
        label(EVENT_TYPES, eventType),
        label(EVENT_GROUPS, group),
      ].filter(Boolean)
      return {title, subtitle: parts.join(' · ')}
    },
  },
})
