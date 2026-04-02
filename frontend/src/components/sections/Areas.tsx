import { BlurFade } from "@/components/magic/blur-fade"
import { BorderBeam } from "@/components/magic/border-beam"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Shield, FileSignature, Scale, Building2, ShieldCheck, Landmark } from "lucide-react"

const AREAS = [
  {
    icon: Shield,
    title: "Direito Previdenciário",
    description: "Aposentadorias, benefícios por incapacidade, pensão por morte, BPC/LOAS e revisões de benefícios junto ao INSS.",
  },
  {
    icon: FileSignature,
    title: "Contratos",
    description: "Elaboração, revisão e negociação de contratos civis e empresariais com segurança jurídica.",
  },
  {
    icon: Scale,
    title: "Litígios Cíveis",
    description: "Representação em ações cíveis, indenizações, cobranças, responsabilidade civil e defesa de direitos.",
  },
  {
    icon: Building2,
    title: "Juizados Especiais",
    description: "Atuação ágil em causas de menor complexidade, relações de consumo e demandas do dia a dia.",
  },
  {
    icon: ShieldCheck,
    title: "Compliance Empresarial",
    description: "Implementação de programas de compliance, governança corporativa e adequação regulatória.",
  },
  {
    icon: Landmark,
    title: "Elisão Fiscal",
    description: "Planejamento tributário legal para otimização da carga fiscal de pessoas físicas e jurídicas.",
  },
]

export function Areas() {
  return (
    <section id="areas" className="bg-muted/50 py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-16 text-center">
          <BlurFade delay={0.1} inView>
            <Badge variant="outline" className="mb-4 border-gold-500/30 text-gold-500">
              Áreas de Atuação
            </Badge>
          </BlurFade>
          <BlurFade delay={0.2} inView>
            <h2 className="text-3xl font-bold md:text-4xl">
              Como posso te <span className="text-gold-500">ajudar</span>
            </h2>
          </BlurFade>
          <BlurFade delay={0.3} inView>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Atuo em diversas áreas do Direito com foco em estratégia, resultado e atendimento humanizado.
            </p>
          </BlurFade>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {AREAS.map((area, i) => (
            <BlurFade key={i} delay={0.2 + i * 0.1} inView>
              <Card className="group relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 h-full">
                <CardHeader>
                  <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-gold-500/10 transition-colors group-hover:bg-gold-500/20">
                    <area.icon className="size-6 text-gold-500" />
                  </div>
                  <CardTitle className="text-lg">{area.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">
                    {area.description}
                  </CardDescription>
                </CardContent>
                <BorderBeam size={80} duration={8} delay={i * 2} colorFrom="#c9a227" colorTo="#0f2744" />
              </Card>
            </BlurFade>
          ))}
        </div>
      </div>
    </section>
  )
}
