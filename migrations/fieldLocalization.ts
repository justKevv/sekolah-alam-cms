export const fieldLocalization = {
  aboutPage: [
    {path: ['sections', '*', 'title'], kind: 'string'},
    {path: ['sections', '*', 'people', '*', 'jobTitle'], kind: 'string'},
    {path: ['sections', '*', 'people', '*', 'subtitle'], kind: 'string'},
    {path: ['sections', '*', 'people', '*', 'image', 'alt'], kind: 'string'},
  ],
  kegiatan: [
    {path: ['yangAkanDatang', 'images', '*', 'alt'], kind: 'string'},
    {path: ['kegiatanTerlaksana', '*', 'title'], kind: 'string'},
    {path: ['kegiatanTerlaksana', '*', 'description'], kind: 'portableText'},
    {path: ['kegiatanTerlaksana', '*', 'images', '*', 'alt'], kind: 'string'},
  ],
  lokusSai: [
    {path: ['description'], kind: 'portableText'},
    {path: ['gallery', '*', 'alt'], kind: 'string'},
  ],
  sahabatSai: [
    {path: ['description'], kind: 'portableText'},
    {path: ['gallery', '*', 'alt'], kind: 'string'},
    {path: ['partners', '*', 'image', 'alt'], kind: 'string'},
  ],
  unitUsaha: [
    {path: ['description'], kind: 'portableText'},
    {path: ['units', '*', 'name'], kind: 'string'},
    {path: ['units', '*', 'image', 'alt'], kind: 'string'},
  ],
  alumni: [
    {path: ['description'], kind: 'portableText'},
    {path: ['gallery', '*', 'alt'], kind: 'string'},
    {path: ['alumni', '*', 'journey'], kind: 'string'},
    {path: ['alumni', '*', 'image', 'alt'], kind: 'string'},
  ],
  berita: [
    {path: ['title'], kind: 'string'},
    {path: ['body'], kind: 'portableText'},
  ],
  artikel: [
    {path: ['title'], kind: 'string'},
    {path: ['body'], kind: 'portableText'},
  ],
  opini: [
    {path: ['title'], kind: 'string'},
    {path: ['body'], kind: 'portableText'},
  ],
  blog: [
    {path: ['title'], kind: 'string'},
    {path: ['body'], kind: 'portableText'},
  ],
  program: [
    {path: ['name'], kind: 'string'},
    {path: ['title'], kind: 'string'},
    {path: ['description'], kind: 'portableText'},
    {path: ['gallery', '*', 'alt'], kind: 'string'},
  ],
  karya: [
    {path: ['title'], kind: 'string'},
    {path: ['description'], kind: 'portableText'},
    {path: ['image', 'alt'], kind: 'string'},
    {path: ['karyas', '*', 'title'], kind: 'string'},
  ],
  guruYangMenginspirasi: [
    {path: ['description'], kind: 'portableText'},
    {path: ['gallery', '*', 'alt'], kind: 'string'},
  ],
} as const satisfies Record<
  string,
  ReadonlyArray<{path: readonly string[]; kind: 'string' | 'portableText'}>
>
