import { Watch, Sparkles, Building2 } from 'lucide-react';

const steps = [
  {
    icon: Watch,
    title: 'Wearable Sync',
    description: 'Your Apple Watch continuously streams vital signs',
  },
  {
    icon: Sparkles,
    title: 'AI Analysis',
    description: 'Neural networks process data in real-time',
  },
  {
    icon: Building2,
    title: 'Doctor Alert',
    description: 'Instant notifications to your care team',
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-24 bg-gradient-to-b from-slate-50 to-white overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            How It Works
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            From your wrist to your doctor's dashboard in milliseconds
          </p>
        </div>

        {/* Steps Flow */}
        <div className="relative">
          {/* Desktop: Horizontal Flow */}
          <div className="hidden md:block">
            {/* Animated Dotted Line */}
            <div className="absolute top-16 left-[16%] right-[16%] h-0.5">
              <div 
                className="h-full border-t-2 border-dashed border-primary/40"
                style={{
                  backgroundImage: 'linear-gradient(90deg, hsl(var(--primary)) 0%, hsl(var(--primary)) 50%, transparent 50%)',
                  backgroundSize: '20px 2px',
                  animation: 'flowLine 2s linear infinite',
                }}
              />
            </div>

            <div className="grid grid-cols-3 gap-8">
              {steps.map((step, index) => (
                <div key={index} className="relative text-center">
                  {/* Icon Circle */}
                  <div className="relative inline-flex mb-6">
                    <div className="relative z-10 flex h-32 w-32 items-center justify-center rounded-full bg-white border-2 border-primary/20 shadow-xl">
                      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal-400">
                        <step.icon className="h-10 w-10 text-white" />
                      </div>
                    </div>
                    {/* Pulse ring */}
                    <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping" style={{ animationDuration: '2s' }} />
                  </div>

                  {/* Step Number */}
                  <div className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground text-sm font-bold mb-4">
                    {index + 1}
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="text-muted-foreground max-w-xs mx-auto">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile: Vertical Flow */}
          <div className="md:hidden space-y-8">
            {steps.map((step, index) => (
              <div key={index} className="relative flex items-start gap-6">
                {/* Vertical Line */}
                {index < steps.length - 1 && (
                  <div className="absolute left-10 top-24 bottom-0 w-0.5 border-l-2 border-dashed border-primary/40" />
                )}

                {/* Icon */}
                <div className="relative flex-shrink-0">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal-400 shadow-lg">
                    <step.icon className="h-10 w-10 text-white" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-white border-2 border-primary text-primary text-sm font-bold">
                    {index + 1}
                  </div>
                </div>

                {/* Content */}
                <div className="pt-2">
                  <h3 className="text-lg font-semibold text-foreground mb-1">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CSS for animated line */}
      <style>{`
        @keyframes flowLine {
          0% { background-position: 0 0; }
          100% { background-position: 40px 0; }
        }
      `}</style>
    </section>
  );
}
