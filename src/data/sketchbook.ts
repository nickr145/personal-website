export type SketchImage = {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
};

export const sketchImages: SketchImage[] = [
  { id: 'IMG_7574', src: '/images/sketches/IMG_7574.jpg', alt: 'Sketch IMG_7574', caption: '', width: 435, height: 600 },
  { id: 'IMG_7610', src: '/images/sketches/IMG_7610.jpg', alt: 'Sketch IMG_7610', caption: '', width: 2024, height: 2697 },
  { id: 'IMG_7806', src: '/images/sketches/IMG_7806.jpg', alt: 'Sketch IMG_7806', caption: '', width: 2285, height: 3177 },
  { id: 'IMG_8446', src: '/images/sketches/IMG_8446.jpg', alt: 'Sketch IMG_8446', caption: '', width: 1978, height: 1873 },
  { id: 'IMG_8787', src: '/images/sketches/IMG_8787.jpg', alt: 'Sketch IMG_8787', caption: '', width: 1819, height: 2554 },
];
