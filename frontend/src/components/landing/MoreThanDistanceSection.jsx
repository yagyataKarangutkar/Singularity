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
    <section className="border-t border-[#DDD5CA] bg-[#F6F1EA] py-24 text-[#171717] sm:py-32">
      <div className="mx-auto max-w-6xl space-y-14 px-5">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="space-y-3 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
              Real Mumbai Conditions
            </p>
            <h2 className="font-display text-[clamp(36px,4.8vw,64px)] font-bold uppercase leading-[0.98] tracking-[-0.02em] text-[#171717]">
              <SplitText text={'MORE THAN\nDISTANCE.'} triggerOnScroll stagger={0.055} />
            </h2>
          </div>
          <p className="text-base text-[#65615B] lg:col-span-5">
            More than availability. More than proximity.
          </p>
        </div>

        {/* Three editorial photographic panels */}
        <div className="gh-stagger-group grid gap-6 md:grid-cols-3">
          {PANELS.map((panel) => (
            <article
              key={panel.num}
              className="gh-stagger-item gh-clip-reveal group overflow-hidden rounded-[20px] border border-[#DDD5CA] bg-[#FFFCF7] shadow-[0_10px_28px_rgba(23,23,23,0.04)] transition hover:-translate-y-0.5"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE4DA]">
                <img
                  src={panel.image}
                  alt={panel.alt}
                  width={864}
                  height={1152}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              <div className="space-y-1.5 p-6">
                <span className="text-xs font-bold tracking-[0.14em] text-[#E8590C]">
                  {panel.num}
                </span>
                <h3 className="font-display text-2xl font-bold text-[#171717]">
                  {panel.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#65615B]">{panel.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
