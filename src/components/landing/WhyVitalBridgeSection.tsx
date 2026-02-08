import { Activity, Brain, Stethoscope } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const features = [
  {
    icon: Activity,
    title: 'Real-Time Triage',
    description: 'Bridging the gap between hospital discharge and patient recovery.',
    gradient: 'from-teal-500 to-cyan-500',
  },
  {
    icon: Brain,
    title: 'Guardian AI',
    description: 'Neural networks that predict cardiac events before they happen.',
    gradient: 'from-violet-500 to-purple-500',
  },
  {
    icon: Stethoscope,
    title: 'Clinical Command',
    description: "Direct data uplink to Dubai's leading cardiologists.",
    gradient: 'from-rose-500 to-pink-500',
  },
];

export function WhyVitalBridgeSection() {
  return (
    <section className="relative py-24 bg-slate-900 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            Why VitalBridge?
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Revolutionizing post-operative care with cutting-edge AI technology
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <Card 
              key={index}
              className="group relative bg-slate-800/50 border-slate-700 backdrop-blur-sm overflow-hidden transition-all duration-300 hover:scale-105 hover:bg-slate-800/80 hover:border-slate-600"
            >
              {/* Hover glow effect */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
              
              <CardContent className="relative p-8">
                {/* Icon */}
                <div className={`inline-flex items-center justify-center h-14 w-14 rounded-xl bg-gradient-to-br ${feature.gradient} mb-6 shadow-lg`}>
                  <feature.icon className="h-7 w-7 text-white" />
                </div>

                {/* Title */}
                <h3 className="text-xl font-semibold text-white mb-3">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-slate-400 leading-relaxed">
                  {feature.description}
                </p>

                {/* Decorative corner */}
                <div className={`absolute top-0 right-0 h-20 w-20 bg-gradient-to-bl ${feature.gradient} opacity-5 rounded-bl-[100px]`} />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
