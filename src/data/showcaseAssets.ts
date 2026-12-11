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

export const SHOWCASE_PRODUCTS: ShowcaseProduct[] = PRODUCT_ASSETS.filter(
  (asset) => !asset.duplicateOf && WEBP_BY_ID[asset.id],
).map((asset, idx) => ({
  id: asset.id,
  indexLabel: String(idx + 1).padStart(2, '0'),
  name: asset.labelFromFilename,
  webpSrc: WEBP_BY_ID[asset.id],
  width: asset.width,
  height: asset.height,
  aspectRatio: asset.aspectRatio,
}));
