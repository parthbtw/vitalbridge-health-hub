import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Activity } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="relative min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50/30 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute top-1/2 -left-20 h-60 w-60 rounded-full bg-teal-400/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Navigation */}
        <nav className="flex items-center justify-between py-6">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-lg">
              V
            </div>
            <span className="text-xl font-bold text-foreground">VitalBridge</span>
          </div>
          <div className="hidden sm:flex items-center gap-4">
            <Link to="/auth?role=doctor">
              <Button variant="ghost" size="sm">Doctor Login</Button>
            </Link>
          </div>
        </nav>

        {/* Hero Content */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center pt-12 lg:pt-20 pb-20">
          {/* Left: Text Content */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
              <Activity className="h-4 w-4" />
              <span>Clinical-Grade Monitoring</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-tight">
              VitalBridge AI:{' '}
              <span className="text-primary">The Future</span> of Post-Operative Monitoring
            </h1>
            
            <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0">
              Continuous, clinical-grade heart monitoring powered by Neural AI. 
              Designed for the UAE's healthcare ecosystem.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link to="/auth?role=patient">
                <Button size="lg" className="w-full sm:w-auto text-base px-8 py-6 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all">
                  Launch Patient Demo
                </Button>
              </Link>
              <Link to="/auth?role=doctor">
                <Button variant="outline" size="lg" className="w-full sm:w-auto text-base px-8 py-6 rounded-xl border-2 hover:bg-accent">
                  Doctor Portal Access
                </Button>
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="mt-10 flex items-center gap-6 justify-center lg:justify-start text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
                <span>HIPAA Compliant</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
                <span>Real-time Sync</span>
              </div>
            </div>
          </div>

          {/* Right: 3D Dashboard Mockup */}
          <div className="relative lg:pl-8">
            <div 
              className="relative mx-auto max-w-lg lg:max-w-none"
              style={{
                perspective: '1000px',
              }}
            >
              {/* Floating elements */}
              <div className="absolute -top-4 -left-4 h-20 w-20 rounded-2xl bg-white shadow-xl border border-border p-4 animate-bounce z-10" style={{ animationDuration: '3s' }}>
                <div className="text-2xl font-bold text-primary">72</div>
                <div className="text-xs text-muted-foreground">BPM</div>
              </div>
              
              <div className="absolute -bottom-4 -right-4 h-20 w-20 rounded-2xl bg-white shadow-xl border border-border p-4 animate-bounce z-10" style={{ animationDuration: '4s', animationDelay: '1s' }}>
                <div className="text-2xl font-bold text-success">98%</div>
                <div className="text-xs text-muted-foreground">SpO₂</div>
              </div>

              {/* Main Dashboard Mockup */}
              <div 
                className="rounded-2xl bg-white shadow-2xl border border-border overflow-hidden transform transition-transform hover:scale-[1.02]"
                style={{
                  transform: 'rotateY(-8deg) rotateX(5deg)',
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Browser chrome */}
                <div className="bg-slate-100 px-4 py-3 flex items-center gap-2 border-b border-border">
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-red-400" />
                    <div className="h-3 w-3 rounded-full bg-yellow-400" />
                    <div className="h-3 w-3 rounded-full bg-green-400" />
                  </div>
                  <div className="flex-1 mx-4">
                    <div className="h-6 bg-white rounded-md border border-border px-3 flex items-center">
                      <span className="text-xs text-muted-foreground">vitalbridge.health/dashboard</span>
                    </div>
                  </div>
                </div>

                {/* Dashboard Content */}
                <div className="p-6 bg-slate-50">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">V</div>
                      <span className="font-semibold text-foreground">Dashboard</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-slate-200" />
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="bg-white rounded-xl p-3 border border-border">
                      <div className="text-xs text-muted-foreground mb-1">Heart Rate</div>
                      <div className="text-lg font-bold text-foreground">72 <span className="text-xs font-normal text-muted-foreground">bpm</span></div>
                    </div>
                    <div className="bg-white rounded-xl p-3 border border-border">
                      <div className="text-xs text-muted-foreground mb-1">SpO₂</div>
                      <div className="text-lg font-bold text-foreground">98<span className="text-xs font-normal text-muted-foreground">%</span></div>
                    </div>
                    <div className="bg-white rounded-xl p-3 border border-border">
                      <div className="text-xs text-muted-foreground mb-1">Score</div>
                      <div className="text-lg font-bold text-primary">85</div>
                    </div>
                  </div>

                  {/* Chart Placeholder */}
                  <div className="bg-white rounded-xl p-4 border border-border">
                    <div className="text-sm font-medium text-foreground mb-3">Real-Time Monitoring</div>
                    <svg viewBox="0 0 300 80" className="w-full h-16">
                      <defs>
                        <linearGradient id="heroChartGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="hsl(175.4, 84.3%, 32.4%)" stopOpacity="0.3" />
                          <stop offset="100%" stopColor="hsl(175.4, 84.3%, 32.4%)" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0,50 Q30,30 60,45 T120,35 T180,50 T240,30 T300,45 L300,80 L0,80 Z"
                        fill="url(#heroChartGradient)"
                      />
                      <path
                        d="M0,50 Q30,30 60,45 T120,35 T180,50 T240,30 T300,45"
                        fill="none"
                        stroke="hsl(175.4, 84.3%, 32.4%)"
                        strokeWidth="2"
                      />
                      <circle cx="300" cy="45" r="4" fill="hsl(175.4, 84.3%, 32.4%)" className="animate-pulse" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
