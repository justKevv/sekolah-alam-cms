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
      name: 'heroVideoUrl',
      title: 'Homepage Hero Video URL',
      type: 'url',
      description: 'Paste a YouTube video link or a direct MP4 video URL. The video can be replaced here without changing the website code.',
      validation: (rule) => rule.uri({ scheme: ['http', 'https'] }),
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
