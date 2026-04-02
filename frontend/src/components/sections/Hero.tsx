import { ArrowDown, MessageCircle } from "lucide-react"
import { BlurFade } from "@/components/magic/blur-fade"
import { Particles } from "@/components/magic/particles"
import { ShimmerButton } from "@/components/magic/shimmer-button"
import { Button } from "@/components/ui/button"
import heroImg from "@/assets/hero.jpg"

interface HeroProps {
  dark: boolean
}

export function Hero({ dark }: HeroProps) {
  return (
    <section id="inicio" className="relative flex min-h-screen items-center overflow-hidden pt-16">
      <Particles
        className="absolute inset-0"
        quantity={80}
        color={dark ? "#c9a227" : "#0f2744"}
        size={0.6}
      />

      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-20 md:grid-cols-2 md:items-center">
        <div className="flex flex-col gap-6">
          <BlurFade delay={0.1} inView>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-xs font-medium text-gold-500">
              OAB/SP • 6 anos de atuação
            </span>
          </BlurFade>

          <BlurFade delay={0.2} inView>
            <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl lg:text-6xl">
              Advocacia moderna para{" "}
              <span className="text-gold-500">soluções reais</span>
            </h1>
          </BlurFade>

          <BlurFade delay={0.35} inView>
            <p className="max-w-lg text-lg text-muted-foreground">
              Especialista em Direito Previdenciário, Contratos, Litígios Cíveis,
              Juizados Especiais, Compliance Empresarial e Elisão Fiscal.
            </p>
          </BlurFade>

          <BlurFade delay={0.5} inView>
            <div className="flex flex-wrap gap-4">
              <a
                href="https://wa.me/5511981531519?text=Ol%C3%A1%2C%20gostaria%20de%20agendar%20uma%20consulta."
                target="_blank"
                rel="noopener noreferrer"
              >
                <ShimmerButton
                  shimmerColor="#c9a227"
                  background="rgba(15, 39, 68, 0.95)"
                  className="gap-2 text-base font-semibold"
                >
                  <MessageCircle className="size-4" />
                  Agende uma Consulta
                </ShimmerButton>
              </a>
              <a href="#sobre">
                <Button variant="outline" size="lg" className="gap-2">
                  Saiba Mais <ArrowDown className="size-4" />
                </Button>
              </a>
            </div>
          </BlurFade>
        </div>

        <BlurFade delay={0.3} inView direction="right">
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-4 rounded-2xl bg-gradient-to-br from-gold-500/20 via-navy-900/10 to-gold-500/20 blur-2xl animate-breathe" />
            <img
              src={heroImg}
              alt="Caio Paulista — Advogado"
              className="relative rounded-2xl object-cover shadow-2xl ring-1 ring-border"
            />
          </div>
        </BlurFade>
      </div>
    </section>
  )
}
