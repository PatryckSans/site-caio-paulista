import { MessageCircle } from "lucide-react"
import { useDarkMode } from "@/hooks/use-dark-mode"
import { Header } from "@/components/sections/Header"
import { Hero } from "@/components/sections/Hero"
import { About } from "@/components/sections/About"
import { Areas } from "@/components/sections/Areas"
import { Diferenciais } from "@/components/sections/Diferenciais"
import { Contact } from "@/components/sections/Contact"
import { Footer } from "@/components/sections/Footer"

export default function App() {
  const [dark, toggleDark] = useDarkMode()

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header dark={dark} toggleDark={toggleDark} />
      <main>
        <Hero dark={dark} />
        <About />
        <Areas />
        <Diferenciais />
        <Contact />
      </main>
      <Footer />

      {/* WhatsApp Floating Button */}
      <a
        href="https://wa.me/5511981531519?text=Ol%C3%A1%2C%20gostaria%20de%20agendar%20uma%20consulta."
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 flex size-14 items-center justify-center rounded-full bg-green-500 text-white shadow-lg transition-transform hover:scale-110 animate-heartbeat"
        aria-label="Contato via WhatsApp"
      >
        <MessageCircle className="size-6" />
      </a>
    </div>
  )
}
