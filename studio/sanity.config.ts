import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {nbNOLocale} from '@sanity/locale-nb-no'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'Soon Seilforening',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || '',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [structureTool(), visionTool(), nbNOLocale()],
  schema: {types: schemaTypes},
})
