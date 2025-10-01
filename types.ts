export enum Tab {
  Describe = 'Describe',
  Generate = 'Generate',
  Fusion = 'Fusion',
  Upscale = 'Upscale',
}

export interface GeneratedImage {
  src: string;
  angle: string;
}
