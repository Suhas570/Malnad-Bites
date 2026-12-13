import malnadLogo from '../assets/webp/malnad2-logo.webp';
import product01 from '../../product-photos/product-01-chaat-masala-katori.jpeg';
import product02 from '../../product-photos/product-02-animals.jpeg';
import product03 from '../../product-photos/product-03-masala-fingers.jpg';
import product04 from '../../product-photos/product-04-moong-dal.jpg';
import product05 from '../../product-photos/product-05-masala-peanut.jpg';
import product06 from '../../product-photos/product-06-masala-noodles.jpg';
import product07 from '../../product-photos/product-07-masala-boondi.jpg';
import product08 from '../../product-photos/product-08-karum-kurum.jpg';
import product09 from '../../product-photos/product-09-karum-kurum-classic-masala.jpg';
import product10 from '../../product-photos/product-10-soya-sticks-chatpata-masale.jpg';
import product11 from '../../product-photos/product-11-banana-chips-classic-salt.jpg';
import product12 from '../../product-photos/product-12-pipe-kashmir-masala.jpg';
import product13 from '../../product-photos/product-13-special-bhel.jpg';
import product14 from '../../product-photos/product-14-special-mixture.jpg';
import product15 from '../../product-photos/product-15-salted-pipe.jpg';
import product16 from '../../product-photos/product-16-classic-masala-kareche.jpg';
import product17 from '../../product-photos/product-17-party-mix-masti-masala.jpg';
import product18 from '../../product-photos/product-18-pani-puri-mumbai-mint-masala.jpg';
import product19 from '../../product-photos/product-19-triangle-desi-masala.jpg';

export interface ProductAsset {
  id: string;
  index: number;
  filename: string;
  extension: 'jpeg' | 'jpg';
  src: string;
  width: number;
  height: number;
  aspectRatio: number;
  labelFromFilename: string;
  duplicateOf?: string;
}

export const BRAND_LOGO = {
  filename: 'malnad2-logo.webp',
  src: malnadLogo,
} as const;

function createProductAsset(
  index: number,
  filename: string,
  src: string,
  width: number,
  height: number,
  duplicateOf?: string,
): ProductAsset {
  const dotIndex = filename.lastIndexOf('.');
  const extension = filename.slice(dotIndex + 1) as 'jpeg' | 'jpg';
  const stem = filename.slice(0, dotIndex);
  const id = `product-${String(index).padStart(2, '0')}`;
  const labelFromFilename = stem
    .replace(/^product-\d{2}-/, '')
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return {
    id,
    index,
    filename,
    extension,
    src,
    width,
    height,
    aspectRatio: Number((width / height).toFixed(4)),
    labelFromFilename,
    ...(duplicateOf ? { duplicateOf } : {}),
  };
}

export const PRODUCT_ASSETS: ProductAsset[] = [
  createProductAsset(1, 'product-01-chaat-masala-katori.jpeg', product01, 1120, 955),
  createProductAsset(2, 'product-02-animals.jpeg', product02, 843, 1264),
  createProductAsset(3, 'product-03-masala-fingers.jpg', product03, 844, 1264),
  createProductAsset(4, 'product-04-moong-dal.jpg', product04, 944, 1131),
  createProductAsset(5, 'product-05-masala-peanut.jpg', product05, 896, 1195),
  createProductAsset(6, 'product-06-masala-noodles.jpg', product06, 896, 1198),
  createProductAsset(7, 'product-07-masala-boondi.jpg', product07, 928, 1149),
  createProductAsset(8, 'product-08-karum-kurum.jpg', product08, 1086, 1448),
  createProductAsset(
    9,
    'product-09-karum-kurum-classic-masala.jpg',
    product09,
    1086,
    1448,
    'product-08',
  ),
  createProductAsset(10, 'product-10-soya-sticks-chatpata-masale.jpg', product10, 1108, 944),
  createProductAsset(11, 'product-11-banana-chips-classic-salt.jpg', product11, 896, 1195),
  createProductAsset(12, 'product-12-pipe-kashmir-masala.jpg', product12, 1024, 1536),
  createProductAsset(13, 'product-13-special-bhel.jpg', product13, 896, 1195),
  createProductAsset(14, 'product-14-special-mixture.jpg', product14, 896, 1195),
  createProductAsset(15, 'product-15-salted-pipe.jpg', product15, 1024, 1536),
  createProductAsset(16, 'product-16-classic-masala-kareche.jpg', product16, 960, 1280),
  createProductAsset(17, 'product-17-party-mix-masti-masala.jpg', product17, 826, 1280),
  createProductAsset(18, 'product-18-pani-puri-mumbai-mint-masala.jpg', product18, 1010, 1557),
  createProductAsset(19, 'product-19-triangle-desi-masala.jpg', product19, 1009, 1559),
];
