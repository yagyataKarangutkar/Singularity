import urbanTrafficPhoto from '../../assets/urban-traffic.webp';
import monsoonFloodPhoto from '../../assets/monsoon-flood.webp';
import roadBlockagePhoto from '../../assets/road-blockage.webp';
import SplitText from '../reactbits/SplitText.jsx';

const PANELS = [
  {
    num: '01',
    title: 'Urban Rush',
    desc: 'Traffic congestion changes the real journey time.',
    image: urbanTrafficPhoto,
    alt: 'Mumbai rush-hour traffic congestion on elevated highway',
  },
  {
    num: '02',
    title: 'Flood Zones',
    desc: 'Monsoon waterlogging adds delays to affected routes.',
    image: monsoonFloodPhoto,
    alt: 'Vehicles driving through Mumbai monsoon waterlogged street',
  },
  {
    num: '03',
    title: 'Road Blockages',
    desc: 'Crew-reported closures influence route selection.',
    image: roadBlockagePhoto,
    alt: 'Mumbai traffic police officer directing traffic at orange road barricades',
  },
];

export default function MoreThanDistanceSection() {
  return (
    <section className="bg-[#191A1D] py-24 text-[#F6F1EA] sm:py-32">
      <div className="mx-auto max-w-6xl px-5 space-y-14">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="space-y-3 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
              Real Mumbai Conditions
            </p>
            <h2 className="font-display text-[clamp(36px,4.8vw,64px)] font-bold uppercase leading-[0.98] tracking-[-0.02em] text-[#F6F1EA]">
              <SplitText
                text={'MORE THAN\nDISTANCE.'}
                triggerOnScroll
                stagger={0.055}
              />
            </h2>
          </div>
          <p className="text-base text-[#8A8D93] lg:col-span-5">
            More than availability. More than proximity.
          </p>
        </div>

        {/* Three editorial photographic panels */}
        <div className="gh-stagger-group grid gap-6 md:grid-cols-3">
          {PANELS.map((panel) => (
            <article
              key={panel.num}
              className="gh-stagger-item gh-clip-reveal group relative overflow-hidden rounded-[20px] bg-[#0E0F12]"
            >
              <div className="aspect-[3/4] w-full overflow-hidden">
                <img
                  src={panel.image}
                  alt={panel.alt}
                  width={864}
                  height={1152}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(14,15,18,0.08) 35%, rgba(14,15,18,0.90) 100%)',
                }}
                aria-hidden="true"
              />

              <div className="absolute inset-x-0 bottom-0 p-6 space-y-1.5">
                <span className="text-xs font-bold tracking-[0.12em] text-[#E8590C]">
                  {panel.num}
                </span>
                <h3 className="font-display text-2xl font-bold text-[#F6F1EA]">
                  {panel.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#EAE5DE]/80">
                  {panel.desc}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
