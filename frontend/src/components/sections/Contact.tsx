import { useState, type FormEvent } from "react"
import { BlurFade } from "@/components/magic/blur-fade"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Send, MessageCircle, Loader2 } from "lucide-react"

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
)
const InstagramIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
)

const API_URL = import.meta.env.VITE_CONTACT_API_URL || ""

export function Contact() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus("sending")
    const fd = new FormData(e.currentTarget)
    const body = Object.fromEntries(fd)

    try {
      if (!API_URL) throw new Error("API não configurada")
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error()
      setStatus("sent")
      ;(e.target as HTMLFormElement).reset()
    } catch {
      setStatus("error")
    }
    setTimeout(() => setStatus("idle"), 5000)
  }

  return (
    <section id="contato" className="bg-muted/50 py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-16 text-center">
          <BlurFade delay={0.1} inView>
            <Badge variant="outline" className="mb-4 border-gold-500/30 text-gold-500">
              Contato
            </Badge>
          </BlurFade>
          <BlurFade delay={0.2} inView>
            <h2 className="text-3xl font-bold md:text-4xl">
              Vamos <span className="text-gold-500">conversar</span>
            </h2>
          </BlurFade>
          <BlurFade delay={0.3} inView>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Entre em contato para agendar uma consulta ou tirar suas dúvidas.
            </p>
          </BlurFade>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <BlurFade delay={0.3} inView>
            <Card className="h-full">
              <CardContent className="pt-6">
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="name" className="mb-1.5 block text-sm font-medium">Nome</label>
                      <Input id="name" name="name" placeholder="Seu nome" required />
                    </div>
                    <div>
                      <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
                      <Input id="email" name="email" type="email" placeholder="seu@email.com" required />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="phone" className="mb-1.5 block text-sm font-medium">Telefone</label>
                    <Input id="phone" name="phone" type="tel" placeholder="(11) 99999-9999" />
                  </div>
                  <div>
                    <label htmlFor="message" className="mb-1.5 block text-sm font-medium">Mensagem</label>
                    <Textarea id="message" name="message" placeholder="Descreva brevemente como posso ajudar..." rows={4} required />
                  </div>
                  <Button
                    type="submit"
                    disabled={status === "sending"}
                    className="gap-2 bg-gold-500 text-navy-900 hover:bg-gold-600 font-semibold"
                  >
                    {status === "sending" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                    {status === "sending" ? "Enviando..." : "Enviar Mensagem"}
                  </Button>
                  {status === "sent" && <p className="text-sm text-green-600">Mensagem enviada com sucesso!</p>}
                  {status === "error" && <p className="text-sm text-red-500">Erro ao enviar. Tente pelo WhatsApp.</p>}
                </form>
              </CardContent>
            </Card>
          </BlurFade>

          <BlurFade delay={0.4} inView direction="right">
            <div className="flex flex-col gap-6">
              <Card className="group transition-all hover:shadow-lg">
                <CardContent className="flex items-center gap-4 pt-6">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-green-500/10 group-hover:animate-heartbeat">
                    <MessageCircle className="size-6 text-green-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold">WhatsApp</h3>
                    <a
                      href="https://wa.me/5511981531519?text=Ol%C3%A1%2C%20gostaria%20de%20agendar%20uma%20consulta."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-muted-foreground hover:text-gold-500 transition-colors"
                    >
                      +55 (11) 98153-1519
                    </a>
                  </div>
                </CardContent>
              </Card>

              <Card className="group transition-all hover:shadow-lg">
                <CardContent className="flex items-center gap-4 pt-6">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-blue-500/10 group-hover:animate-heartbeat">
                    <LinkedinIcon className="size-6 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold">LinkedIn</h3>
                    <a
                      href="https://www.linkedin.com/in/caiopaulista/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-muted-foreground hover:text-gold-500 transition-colors"
                    >
                      /in/caiopaulista
                    </a>
                  </div>
                </CardContent>
              </Card>

              <Card className="group transition-all hover:shadow-lg">
                <CardContent className="flex items-center gap-4 pt-6">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-pink-500/10 group-hover:animate-heartbeat">
                    <InstagramIcon className="size-6 text-pink-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Instagram</h3>
                    <a
                      href="https://www.instagram.com/caio.paulista/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-muted-foreground hover:text-gold-500 transition-colors"
                    >
                      @caio.paulista
                    </a>
                  </div>
                </CardContent>
              </Card>
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  )
}
