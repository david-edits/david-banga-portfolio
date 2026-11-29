export const PORTFOLIO_NICHES = [
  'All',
  'Real Estate',
  'Commercial Ad',
  'Cinema Ads',
  'Health & Dietitian',
  'Products',
  'Luxury Tiles',
  'Marketing & Campaigns',
  'Cinematic & Storytelling',
];

const NICHE_CYCLE = [
  { niche: 'Real Estate', videoSrc: '/videos/real-estate-1.mp4' },
  { niche: 'Real Estate', videoSrc: '/videos/real-estate-2.mp4' },
  { niche: 'Products', videoSrc: '/videos/product-1.mp4' },
  { niche: 'Cinematic & Storytelling', videoSrc: '/videos/cinematic-1.mp4' },
  { niche: 'Commercial Ad', videoSrc: '/demo-reel.mp4' },
  { niche: 'Cinema Ads', videoSrc: '/videos/cinematic-1.mp4' },
  { niche: 'Luxury Tiles', videoSrc: '/videos/real-estate-1.mp4' },
  { niche: 'Health & Dietitian', videoSrc: '/demo-reel.mp4' },
  { niche: 'Marketing & Campaigns', videoSrc: '/videos/product-1.mp4' },
  { niche: 'Real Estate', videoSrc: '/videos/real-estate-2.mp4' },
];

// 30 ready-to-swap portfolio video tiles across all niches
export const PORTFOLIO_VIDEOS = Array.from({ length: 30 }, (_, idx) => {
  const item = NICHE_CYCLE[idx % NICHE_CYCLE.length];
  return {
    id: `pv-${idx + 1}`,
    niche: item.niche,
    videoSrc: item.videoSrc,
  };
});
