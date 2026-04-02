import { BlurFade } from "@/components/magic/blur-fade"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { GraduationCap, Briefcase, Monitor, FileText } from "lucide-react"
import aboutImg from "@/assets/about.jpg"

const HIGHLIGHTS = [
  { icon: GraduationCap, text: "Pós-graduação em Direito Previdenciário e Ciências Jurídicas" },
  { icon: Briefcase, text: "6 anos de experiência no mercado jurídico" },
  { icon: Monitor, text: "Domínio de tecnologia aplicada ao Direito" },
  { icon: FileText, text: "Excelência em redação jurídica — de petições a recursos superiores" },
]

export function About() {
  return (
    <section id="sobre" className="py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid gap-12 md:grid-cols-2 md:items-center">
          <BlurFade delay={0.1} inView direction="left">
            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -inset-4 rounded-2xl bg-gradient-to-tr from-gold-500/20 to-navy-900/10 blur-2xl animate-breathe" />
              <img
                src={aboutImg}
                alt="Caio Paulista"
                className="relative rounded-2xl object-cover shadow-2xl ring-1 ring-border"
              />
            </div>
          </BlurFade>

          <div className="flex flex-col gap-6">
            <BlurFade delay={0.1} inView>
              <Badge variant="outline" className="w-fit border-gold-500/30 text-gold-500">
                Sobre
              </Badge>
            </BlurFade>

            <BlurFade delay={0.2} inView>
              <h2 className="text-3xl font-bold md:text-4xl">
                Quem é <span className="text-gold-500">Caio Paulista</span>
              </h2>
            </BlurFade>

            <BlurFade delay={0.3} inView>
              <p className="text-muted-foreground leading-relaxed">
                Com formação multidisciplinar — técnico em Automação Industrial e bacharel em Direito,
                aprovado no 43º Exame da OAB — trago uma visão única que combina raciocínio analítico
                com expertise jurídica. Possuo especializações em Contratos, Compliance Empresarial,
                Holding e Inventários, e atualmente curso pós-graduação em Direito Previdenciário e
                Planejamento, além de Ciências Jurídicas para Jovem Advocacia.
              </p>
            </BlurFade>

            <BlurFade delay={0.4} inView>
              <p className="text-muted-foreground leading-relaxed">
                Domino ferramentas tecnológicas aplicadas ao trabalho jurídico, incluindo sistemas
                como ESAJ, EPROC, PJE e plataformas de gestão como Astrea e Projuris. Minha
                redação jurídica abrange desde petições iniciais até recursos para tribunais superiores,
                sempre com foco em estratégia e resultado.
              </p>
            </BlurFade>

            <Separator className="my-2" />

            <div className="grid gap-4 sm:grid-cols-2">
              {HIGHLIGHTS.map((h, i) => (
                <BlurFade key={i} delay={0.5 + i * 0.1} inView>
                  <div className="flex items-start gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gold-500/10">
                      <h.icon className="size-4 text-gold-500" />
                    </div>
                    <p className="text-sm text-muted-foreground">{h.text}</p>
                  </div>
                </BlurFade>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
