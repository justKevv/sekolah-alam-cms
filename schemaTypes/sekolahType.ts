import {defineField, defineType} from 'sanity'
import {GeopointFromAddress} from '../components/GeopointFromAddress'

export const sekolahType = defineType({
  name: 'sekolah',
  title: 'Sekolah',
  type: 'document',
  fields: [
    defineField({
      name: 'schools',
      title: 'Schools',
      type: 'array',
      of: [
        {
          type: 'object',
          title: 'School',
          fields: [
            defineField({
              name: 'name',
              title: 'School Name',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'address',
              title: 'School Address',
              type: 'text',
              rows: 3,
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'website',
              title: 'School Link',
              type: 'url',
              description: 'Link to the school website or its page on the site',
              validation: (Rule) =>
                Rule.uri({scheme: ['http', 'https', 'tel', 'mailto']}).error('Enter a valid URL'),
            }),
            defineField({
              name: 'curriculum',
              title: 'Available Curriculum',
              type: 'array',
              of: [{type: 'string'}],
              description:
                'Type each level yourself and press Enter, e.g. TK, SD, SMP',
              validation: (Rule) => Rule.min(1).error('Add at least one curriculum level'),
            }),
            defineField({
              name: 'location',
              title: 'Location (Pinpoint)',
              type: 'geopoint',
              components: {input: GeopointFromAddress},
              description:
                'Filled automatically from the school address. You can re-run it from the button, or drag the pin on the map to fine-tune.',
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: {name: 'name', address: 'address', website: 'website'},
            prepare: ({name, address, website}: {name?: string; address?: string; website?: string}) => ({
              title: name || 'Untitled school',
              subtitle: website ? `${address || ''} — ${website}` : address,
            }),
          },
        },
      ],
    }),
  ],
  preview: {
    prepare: () => ({title: 'Sekolah'}),
  },
})
