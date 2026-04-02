import { BlurFade } from "@/components/magic/blur-fade"
import { Badge } from "@/components/ui/badge"
import { Wrench, Monitor, PenTool, UserCheck } from "lucide-react"

const ITEMS = [
  {
    icon: Wrench,
    title: "Perfil Multidisciplinar",
    description: "Formação em Automação Industrial e Direito — raciocínio analítico e técnico aplicado à advocacia.",
  },
  {
    icon: Monitor,
    title: "Tecnologia Aplicada ao Direito",
    description: "Domínio de sistemas jurídicos (ESAJ, EPROC, PJE) e ferramentas de gestão (Astrea, Projuris).",
  },
  {
    icon: PenTool,
    title: "Excelência em Redação Jurídica",
    description: "Petições iniciais, contestações, recursos para segunda instância e tribunais superiores.",
  },
  {
    icon: UserCheck,
    title: "Atendimento Personalizado",
    description: "Cada caso é único. Estratégia individualizada com acompanhamento próximo e transparente.",
  },
]

export function Diferenciais() {
  return (
    <section id="diferenciais" className="py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-16 text-center">
          <BlurFade delay={0.1} inView>
            <Badge variant="outline" className="mb-4 border-gold-500/30 text-gold-500">
              Diferenciais
            </Badge>
          </BlurFade>
          <BlurFade delay={0.2} inView>
            <h2 className="text-3xl font-bold md:text-4xl">
              Por que escolher <span className="text-gold-500">Caio Paulista</span>
            </h2>
          </BlurFade>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          {ITEMS.map((item, i) => (
            <BlurFade key={i} delay={0.2 + i * 0.15} inView>
              <div className="group flex gap-5 rounded-xl border bg-card p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold-500/20 to-navy-900/10 transition-all group-hover:animate-heartbeat">
                  <item.icon className="size-7 text-gold-500" />
                </div>
                <div>
                  <h3 className="mb-2 text-lg font-semibold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              </div>
            </BlurFade>
          ))}
        </div>
      </div>
    </section>
  )
}
