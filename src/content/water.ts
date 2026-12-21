export const waterSource = 'https://vutivibusiness.co.za/business/water-entrepreneur-restoring-dignity-through-local-innovation/';

export const bottleDetails = {
  silhouette: { name: 'Silhouette', description: 'A clear body, angular shoulders and a navy cap define the approved exhibition bottle. This render does not represent a listed size or SKU.', aim: 1.68, zoom: 1, crop: 50 },
  shoulder: { name: 'Cap & shoulders', description: 'A ribbed navy cap and sharply profiled shoulders catch the light. These are details of the illustration, not packaging specifications.', aim: 2.85, zoom: 2.3, crop: 11 },
  waterline: { name: 'Waterline', description: 'The surface of the water sits below the neck. Look for the fine line where air, liquid and the transparent wall meet.', aim: 2.52, zoom: 2, crop: 29 },
} as const;

export type BottleDetail = keyof typeof bottleDetails;
