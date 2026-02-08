const partners = [
  { name: 'Dubai Health', initials: 'DH' },
  { name: 'Future Foundation', initials: 'FF' },
  { name: 'TechMed', initials: 'TM' },
  { name: 'CardioAI Labs', initials: 'CL' },
  { name: 'UAE MedTech', initials: 'UM' },
];

export function SocialProofSection() {
  return (
    <section className="py-16 bg-slate-100 border-y border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm font-medium text-muted-foreground uppercase tracking-wider mb-8">
          Trusted by leading healthcare institutions
        </p>

        {/* Logo Strip */}
        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16">
          {partners.map((partner, index) => (
            <div 
              key={index}
              className="flex items-center gap-2 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-200 text-slate-600 font-bold text-sm">
                {partner.initials}
              </div>
              <span className="text-lg font-semibold text-slate-600 hidden sm:inline">
                {partner.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
