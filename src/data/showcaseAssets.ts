import { PRODUCT_ASSETS } from './assets';
import webp01 from '../assets/webp/product-01-chaat-masala-katori.webp';
import webp02 from '../assets/webp/product-02-animals.webp';
import webp03 from '../assets/webp/product-03-masala-fingers.webp';
import webp04 from '../assets/webp/product-04-moong-dal.webp';
import webp05 from '../assets/webp/product-05-masala-peanut.webp';
import webp06 from '../assets/webp/product-06-masala-noodles.webp';
import webp07 from '../assets/webp/product-07-masala-boondi.webp';
import webp08 from '../assets/webp/product-08-karum-kurum.webp';
import webp10 from '../assets/webp/product-10-soya-sticks-chatpata-masale.webp';
import webp11 from '../assets/webp/product-11-banana-chips-classic-salt.webp';
import webp12 from '../assets/webp/product-12-pipe-kashmir-masala.webp';
import webp13 from '../assets/webp/product-13-special-bhel.webp';
import webp14 from '../assets/webp/product-14-special-mixture.webp';
import webp15 from '../assets/webp/product-15-salted-pipe.webp';
import webp16 from '../assets/webp/product-16-classic-masala-kareche.webp';
import webp17 from '../assets/webp/product-17-party-mix-masti-masala.webp';
import webp18 from '../assets/webp/product-18-pani-puri-mumbai-mint-masala.webp';
import webp19 from '../assets/webp/product-19-triangle-desi-masala.webp';

export interface ShowcaseProduct {
  id: string;
  indexLabel: string;
  name: string;
  webpSrc: string;
  width: number;
  height: number;
  aspectRatio: number;
  dominantPalette: {
    primary: [number, number, number];
    secondary: [number, number, number];
  };
}

interface IsolatedMeta {
  width: number;
  height: number;
  aspectRatio: number;
  dominantPalette: {
    primary: [number, number, number];
    secondary: [number, number, number];
  };
}

const WEBP_BY_ID: Record<string, string> = {
  'product-01': webp01,
  'product-02': webp02,
  'product-03': webp03,
  'product-04': webp04,
  'product-05': webp05,
  'product-06': webp06,
  'product-07': webp07,
  'product-08': webp08,
  'product-10': webp10,
  'product-11': webp11,
  'product-12': webp12,
  'product-13': webp13,
  'product-14': webp14,
  'product-15': webp15,
  'product-16': webp16,
  'product-17': webp17,
  'product-18': webp18,
  'product-19': webp19,
};

const ISOLATED_META_BY_ID: Record<string, IsolatedMeta> = {
  'product-01': {
    width: 330,
    height: 466,
    aspectRatio: 0.7082,
    dominantPalette: { primary: [20, 155, 90], secondary: [250, 222, 3] },
  },
  'product-02': {
    width: 627,
    height: 850,
    aspectRatio: 0.7376,
    dominantPalette: { primary: [186, 210, 75], secondary: [146, 173, 57] },
  },
  'product-03': {
    width: 640,
    height: 958,
    aspectRatio: 0.6681,
    dominantPalette: { primary: [248, 218, 2], secondary: [249, 238, 170] },
  },
  'product-04': {
    width: 446,
    height: 656,
    aspectRatio: 0.6799,
    dominantPalette: { primary: [252, 227, 2], secondary: [9, 133, 200] },
  },
  'product-05': {
    width: 444,
    height: 651,
    aspectRatio: 0.682,
    dominantPalette: { primary: [251, 226, 2], secondary: [130, 74, 28] },
  },
  'product-06': {
    width: 640,
    height: 856,
    aspectRatio: 0.7477,
    dominantPalette: { primary: [246, 219, 2], secondary: [8, 136, 40] },
  },
  'product-07': {
    width: 640,
    height: 725,
    aspectRatio: 0.8828,
    dominantPalette: { primary: [246, 220, 1], secondary: [8, 138, 59] },
  },
  'product-08': {
    width: 474,
    height: 701,
    aspectRatio: 0.6762,
    dominantPalette: { primary: [227, 21, 66], secondary: [254, 237, 4] },
  },
  'product-10': {
    width: 359,
    height: 515,
    aspectRatio: 0.6971,
    dominantPalette: { primary: [250, 227, 2], secondary: [8, 147, 68] },
  },
  'product-11': {
    width: 444,
    height: 753,
    aspectRatio: 0.5896,
    dominantPalette: { primary: [252, 232, 2], secondary: [75, 165, 39] },
  },
  'product-12': {
    width: 618,
    height: 849,
    aspectRatio: 0.7279,
    dominantPalette: { primary: [74, 186, 20], secondary: [2, 36, 101] },
  },
  'product-13': {
    width: 472,
    height: 669,
    aspectRatio: 0.7055,
    dominantPalette: { primary: [250, 226, 2], secondary: [51, 38, 123] },
  },
  'product-14': {
    width: 445,
    height: 753,
    aspectRatio: 0.591,
    dominantPalette: { primary: [248, 221, 1], secondary: [215, 5, 13] },
  },
  'product-15': {
    width: 636,
    height: 948,
    aspectRatio: 0.6709,
    dominantPalette: { primary: [254, 211, 4], secondary: [250, 92, 3] },
  },
  'product-16': {
    width: 529,
    height: 807,
    aspectRatio: 0.6555,
    dominantPalette: { primary: [234, 19, 23], secondary: [184, 1, 1] },
  },
  'product-17': {
    width: 640,
    height: 992,
    aspectRatio: 0.6452,
    dominantPalette: { primary: [217, 2, 5], secondary: [251, 60, 69] },
  },
  'product-18': {
    width: 632,
    height: 911,
    aspectRatio: 0.6937,
    dominantPalette: { primary: [8, 85, 6], secondary: [70, 181, 3] },
  },
  'product-19': {
    width: 640,
    height: 989,
    aspectRatio: 0.6471,
    dominantPalette: { primary: [228, 228, 228], secondary: [2, 157, 245] },
  },
};

const FALLBACK_PALETTE: IsolatedMeta['dominantPalette'] = {
  primary: [212, 168, 83],
  secondary: [168, 122, 42],
};

export const SHOWCASE_PRODUCTS: ShowcaseProduct[] = PRODUCT_ASSETS.filter(
  (asset) => !asset.duplicateOf && WEBP_BY_ID[asset.id],
).map((asset, idx) => {
  const meta = ISOLATED_META_BY_ID[asset.id];
  return {
    id: asset.id,
    indexLabel: String(idx + 1).padStart(2, '0'),
    name: asset.labelFromFilename,
    webpSrc: WEBP_BY_ID[asset.id],
    width: meta?.width ?? asset.width,
    height: meta?.height ?? asset.height,
    aspectRatio: meta?.aspectRatio ?? asset.aspectRatio,
    dominantPalette: meta?.dominantPalette ?? FALLBACK_PALETTE,
  };
});
