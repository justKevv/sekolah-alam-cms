import {defineField, defineType} from 'sanity'

export const featuredContent = defineType({
  name: 'featured',
  title: 'Homepage Settings',
  type: 'document',
  __experimental_omnisearch_visibility: false,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      initialValue: 'Homepage Content',
    }),
    
    defineField({
      name: 'featuredPosts',
      title: 'Featured Posts (TOP 5)',
      type: 'array',
      validation: (rule) => rule.max(5).required(),
      description: 'Select up to 5 posts to feature on the homepage',
      of: [
        {
          type: 'reference',
          to: [
            { type: "berita" },
            { type: "artikel" },
            { type: "opini" },
            { type: "blog" },
          ]
        }
      ]
    }),

    defineField({
      name: 'communityImage',
      title: 'Community Image (MAX 5)',
      type: 'array',
      validation: (rule) => rule.max(5),
      description: 'Upload up to 5 community images for the homepage',
      of: [
        {
          type: 'image',
          options: {hotspot: true},
        }
      ]
    })
  ],
})
