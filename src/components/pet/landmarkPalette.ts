export interface LandmarkPalette {
  /** Palace vermilion / red pillars & gates */
  vermilion: string;
  /** Glazed imperial gold / dome accents */
  gold: string;
  /** Glazed green / jade roofs & towers */
  jade: string;
  /** Glass curtain wall / coastal sea blue */
  blue: string;
  /** Pearl / Canton tower muted rose-mauve */
  rose: string;
  /** Sandstone / ancient brick / timber ochre */
  ochre: string;
  /** Terracotta brick / red tiled roofs */
  terracotta: string;
  /** Marble / whitewashed Jiangnan wall / yurt felt */
  cream: string;
  /** Slate tile / steel truss / stone wall */
  slate: string;
  /** Soft shadow tint for depth planes */
  slateSoft: string;
  /** Bamboo / palm / willow greenery */
  leaf: string;
  /** Sakura / warm blossom accent */
  blush: string;
  /** Soft architectural ink outline */
  ink: string;
  /** Warm night window / lantern / beacon glow */
  glow: string;
}

export function getLandmarkPalette(isNight: boolean): LandmarkPalette {
  if (isNight) {
    return {
      vermilion: '#9D5D4E',
      gold: '#BA9858',
      jade: '#55756A',
      blue: '#5E7C91',
      rose: '#9E707A',
      ochre: '#9A7C5D',
      terracotta: '#965D4B',
      cream: '#BEB9B1',
      slate: '#5D6973',
      slateSoft: 'rgba(130, 146, 160, 0.28)',
      leaf: '#59785D',
      blush: '#A97E86',
      ink: 'rgba(238, 230, 218, 0.36)',
      glow: '#F2D28E',
    };
  }
  return {
    vermilion: '#C87866',
    gold: '#DFBA6E',
    jade: '#719688',
    blue: '#84A4B8',
    rose: '#C98E97',
    ochre: '#C9A47C',
    terracotta: '#C4775E',
    cream: '#F3ECE1',
    slate: '#77838C',
    slateSoft: 'rgba(122, 134, 144, 0.24)',
    leaf: '#81A382',
    blush: '#E0AAB0',
    ink: 'rgba(66, 56, 48, 0.5)',
    glow: '#E6B86A',
  };
}
