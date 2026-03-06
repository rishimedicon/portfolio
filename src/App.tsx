import { useEffect, useRef, useState } from 'react'
import './App.css'
import {
  Code2,
  Database,
  Globe,
  Mail,
  Github,
  Linkedin,
  ChevronDown,
  ExternalLink,
  Award,
  Briefcase,
  User,
  Send,
  Menu,
  X,
  ArrowUp,
} from 'lucide-react'

/* ───────── hook: animate on scroll ───────── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect() } },
      { threshold }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return { ref, visible }
}

/* ───────── Animated Section wrapper ───────── */
function Section({
  children,
  className = '',
  id,
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  id?: string
  delay?: number
}) {
  const { ref, visible } = useInView()
  return (
    <div
      ref={ref}
      id={id}
      className={`transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

/* ───────── Typing animation ───────── */
function TypingText({ texts }: { texts: string[] }) {
  const [idx, setIdx] = useState(0)
  const [displayed, setDisplayed] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const current = texts[idx]
    const speed = deleting ? 40 : 80
    if (!deleting && displayed === current) {
      const t = setTimeout(() => setDeleting(true), 1800)
      return () => clearTimeout(t)
    }
    if (deleting && displayed === '') {
      setDeleting(false)
      setIdx((i) => (i + 1) % texts.length)
      return
    }
    const t = setTimeout(() => {
      setDisplayed(deleting ? current.slice(0, displayed.length - 1) : current.slice(0, displayed.length + 1))
    }, speed)
    return () => clearTimeout(t)
  }, [displayed, deleting, idx, texts])

  return (
    <span className="text-cyan-400">
      {displayed}
      <span className="animate-pulse">|</span>
    </span>
  )
}

/* ───────── Particle canvas background ───────── */
function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number
    const particles: { x: number; y: number; vx: number; vy: number; size: number; opacity: number }[] = []

    function resize() {
      if (!canvas) return
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
      })
    }

    function draw() {
      if (!ctx || !canvas) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(6,182,212,${p.opacity})`
        ctx.fill()
      }
      // draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 120) {
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.strokeStyle = `rgba(6,182,212,${0.08 * (1 - dist / 120)})`
            ctx.stroke()
          }
        }
      }
      animId = requestAnimationFrame(draw)
    }
    draw()
    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />
}

/* ───────── Skill Card ───────── */
function SkillCard({ icon, name, level, delay }: { icon: React.ReactNode; name: string; level: number; delay: number }) {
  const { ref, visible } = useInView()
  return (
    <div
      ref={ref}
      className={`group relative bg-gray-800/60 backdrop-blur border border-gray-700/50 rounded-xl p-6 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10 transition-all duration-500 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="text-cyan-400 group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
        <h3 className="text-white font-semibold text-lg">{name}</h3>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-1000 ease-out"
          style={{ width: visible ? `${level}%` : '0%', transitionDelay: `${delay + 300}ms` }}
        />
      </div>
      <span className="text-gray-400 text-sm mt-2 block">{level}%</span>
    </div>
  )
}

/* ───────── Certificate Card ───────── */
function CertCard({ title, image, delay }: { title: string; image: string; delay: number }) {
  const { ref, visible } = useInView()
  const [imgError, setImgError] = useState(false)
  return (
    <div
      ref={ref}
      className={`group bg-gray-800/60 backdrop-blur border border-gray-700/50 rounded-xl overflow-hidden hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10 transition-all duration-500 ${visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="relative overflow-hidden">
        <img
          src={imgError ? 'https://placehold.co/600x400/1e293b/06b6d4/png?text=Certificate' : image}
          alt={title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
          onError={() => setImgError(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
          <a href={image} target="_blank" rel="noopener noreferrer" className="text-cyan-400 flex items-center gap-1 text-sm hover:underline">
            View Certificate <ExternalLink size={14} />
          </a>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center gap-2">
          <Award size={18} className="text-cyan-400 shrink-0" />
          <h3 className="text-white font-medium">{title}</h3>
        </div>
        <p className="text-gray-400 text-sm mt-1">Udemy Certification</p>
      </div>
    </div>
  )
}

/* ───────── MAIN APP ───────── */
function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 50)
      setShowTop(window.scrollY > 500)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navLinks = [
    { label: 'About', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Experience', href: '#experience' },
    { label: 'Certifications', href: '#certifications' },
    { label: 'Contact', href: '#contact' },
  ]

  const skills = [
    { icon: <Code2 size={24} />, name: 'React.js', level: 90 },
    { icon: <Globe size={24} />, name: 'HTML & CSS', level: 95 },
    { icon: <Code2 size={24} />, name: 'JavaScript', level: 88 },
    { icon: <Code2 size={24} />, name: 'Python', level: 85 },
    { icon: <Database size={24} />, name: 'Data Analytics', level: 82 },
    { icon: <Code2 size={24} />, name: 'Problem Solving', level: 90 },
  ]

  const certifications = [
    { title: 'jQuery UI', image: 'https://udemy-certificate.s3.amazonaws.com/image/UC-a89863e5-4429-42cd-9053-43739a6fbfd6.jpg' },
    { title: 'jQuery & Modern PHP', image: 'https://udemy-certificate.s3.amazonaws.com/image/UC-26ad3360-21af-4b8d-a2e4-6a5ad90a205a.jpg' },
    { title: 'MySQL for Data Analytics', image: 'https://udemy-certificate.s3.amazonaws.com/image/UC-d7b7d0de-ed52-4170-9024-63da5484e190.jpg' },
    { title: 'Modern JavaScript', image: 'https://udemy-certificate.s3.amazonaws.com/image/UC-fe6e4a2c-431c-4a61-b31e-e382f086787d.jpg' },
  ]

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans overflow-x-hidden">
      {/* ── Navbar ── */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-gray-950/90 backdrop-blur shadow-lg shadow-black/20 py-3' : 'bg-transparent py-5'}`}
      >
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <a href="#" className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent hover:from-cyan-300 hover:to-blue-400 transition-all duration-300">
            RV
          </a>
          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-gray-300 hover:text-cyan-400 transition-colors duration-200 text-sm font-medium tracking-wide"
              >
                {l.label}
              </a>
            ))}
            <a
              href="#contact"
              className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold px-5 py-2 rounded-full hover:shadow-lg hover:shadow-cyan-500/25 transition-all duration-300 hover:scale-105"
            >
              Hire Me
            </a>
          </div>
          {/* Mobile hamburger */}
          <button className="md:hidden text-gray-300" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden bg-gray-950/95 backdrop-blur border-t border-gray-800 animate-in slide-in-from-top duration-300">
            <div className="flex flex-col p-6 gap-4">
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="text-gray-300 hover:text-cyan-400 transition-colors text-lg"
                  onClick={() => setMenuOpen(false)}
                >
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden">
        <ParticleBackground />
        {/* Gradient orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

        <div className="relative z-10 text-center max-w-4xl">
          <div className="inline-block mb-6 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/5 text-cyan-400 text-sm font-medium animate-bounce" style={{ animationDuration: '3s' }}>
            Welcome to my portfolio
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
            <span className="text-white">Hi, I'm </span>
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-500 bg-clip-text text-transparent">
              Rishi Vardhan
            </span>
          </h1>
          <div className="text-xl md:text-2xl text-gray-400 mb-8 h-8">
            <TypingText texts={['Full Stack Developer', 'Data Analyst', 'Problem Solver', 'React.js Enthusiast']} />
          </div>
          <p className="text-gray-400 max-w-2xl mx-auto mb-10 text-lg leading-relaxed">
            Passionate about crafting exceptional digital experiences through clean code, innovative solutions, and data-driven insights.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <a
              href="#contact"
              className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold px-8 py-3 rounded-full hover:shadow-xl hover:shadow-cyan-500/25 transition-all duration-300 hover:scale-105 flex items-center gap-2"
            >
              <Send size={18} /> Get In Touch
            </a>
            <a
              href="#about"
              className="border border-gray-600 text-gray-300 font-semibold px-8 py-3 rounded-full hover:border-cyan-500/50 hover:text-cyan-400 transition-all duration-300 hover:scale-105"
            >
              Learn More
            </a>
          </div>
          {/* Social links */}
          <div className="flex items-center justify-center gap-5 mt-10">
            <a href="https://github.com/ClassicRishi" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-cyan-400 transition-all duration-300 hover:scale-125">
              <Github size={22} />
            </a>
            <a href="https://www.linkedin.com/in/rishi-vardhan-8919723a2" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-cyan-400 transition-all duration-300 hover:scale-125">
              <Linkedin size={22} />
            </a>
            <a href="mailto:rishi.kaveri037@gmail.com" className="text-gray-500 hover:text-cyan-400 transition-all duration-300 hover:scale-125">
              <Mail size={22} />
            </a>
          </div>
        </div>

        {/* Scroll indicator */}
        <a href="#about" className="absolute bottom-10 left-1/2 -translate-x-1/2 text-gray-500 animate-bounce">
          <ChevronDown size={28} />
        </a>
      </section>

      {/* ── About Section ── */}
      <section id="about" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <Section>
            <div className="text-center mb-16">
              <span className="text-cyan-400 text-sm font-semibold uppercase tracking-widest">About Me</span>
              <h2 className="text-4xl md:text-5xl font-bold text-white mt-3">Who I Am</h2>
              <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-blue-500 mx-auto mt-4 rounded-full" />
            </div>
          </Section>
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <Section delay={200}>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity duration-500" />
                <div className="relative bg-gray-800/60 backdrop-blur border border-gray-700/50 rounded-2xl p-8 hover:border-cyan-500/30 transition-all duration-500">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-cyan-500/20">
                      RV
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">Rishi Vardhan</h3>
                      <p className="text-cyan-400 text-sm">Full Stack Developer & Data Analyst</p>
                    </div>
                  </div>
                  <div className="space-y-3 text-gray-300 leading-relaxed">
                    <p>
                      I am a dedicated Full Stack Web Developer and Data Analyst with a strong passion for building dynamic, user-focused applications and uncovering actionable insights from data.
                    </p>
                    <p>
                      I excel in modern technologies like <span className="text-cyan-400 font-medium">React.js</span>, <span className="text-cyan-400 font-medium">JavaScript</span>, <span className="text-cyan-400 font-medium">Python</span>, and <span className="text-cyan-400 font-medium">Data Analytics</span>, and I'm always eager to learn new tools and frameworks.
                    </p>
                  </div>
                </div>
              </div>
            </Section>

            <Section delay={400}>
              <div className="space-y-6">
                <div className="flex items-start gap-4 group">
                  <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-cyan-500/20 transition-colors duration-300">
                    <User size={22} className="text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="text-white font-semibold text-lg">Full Stack Development</h4>
                    <p className="text-gray-400 mt-1">Building responsive, performant web applications from frontend to backend using modern frameworks and best practices.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 group">
                  <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-cyan-500/20 transition-colors duration-300">
                    <Database size={22} className="text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="text-white font-semibold text-lg">Data Analytics</h4>
                    <p className="text-gray-400 mt-1">Transforming raw data into meaningful insights through analysis, visualization, and data-driven decision making.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 group">
                  <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-cyan-500/20 transition-colors duration-300">
                    <Code2 size={22} className="text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="text-white font-semibold text-lg">Problem Solving</h4>
                    <p className="text-gray-400 mt-1">Tackling complex challenges with creative, efficient solutions and a systematic, analytical approach.</p>
                  </div>
                </div>
              </div>
            </Section>
          </div>
        </div>
      </section>

      {/* ── Skills Section ── */}
      <section id="skills" className="py-24 px-6 bg-gray-900/50">
        <div className="max-w-6xl mx-auto">
          <Section>
            <div className="text-center mb-16">
              <span className="text-cyan-400 text-sm font-semibold uppercase tracking-widest">My Expertise</span>
              <h2 className="text-4xl md:text-5xl font-bold text-white mt-3">Skills & Technologies</h2>
              <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-blue-500 mx-auto mt-4 rounded-full" />
            </div>
          </Section>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {skills.map((s, i) => (
              <SkillCard key={s.name} icon={s.icon} name={s.name} level={s.level} delay={i * 100} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Experience Section ── */}
      <section id="experience" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <Section>
            <div className="text-center mb-16">
              <span className="text-cyan-400 text-sm font-semibold uppercase tracking-widest">My Journey</span>
              <h2 className="text-4xl md:text-5xl font-bold text-white mt-3">Experience</h2>
              <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-blue-500 mx-auto mt-4 rounded-full" />
            </div>
          </Section>

          <Section delay={200}>
            <div className="max-w-3xl mx-auto">
              {/* Timeline line */}
              <div className="relative border-l-2 border-cyan-500/30 ml-6 md:ml-0 md:mx-auto pl-8 md:pl-12">
                <div className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/30 flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full" />
                </div>
                <div className="group bg-gray-800/60 backdrop-blur border border-gray-700/50 rounded-xl p-6 md:p-8 hover:border-cyan-500/30 transition-all duration-500 hover:shadow-lg hover:shadow-cyan-500/5">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Briefcase size={20} className="text-cyan-400" />
                        Unified Mentor Internship Program
                      </h3>
                      <p className="text-cyan-400 font-medium mt-1">Full Stack Web Development Intern</p>
                    </div>
                    <span className="text-gray-400 text-sm bg-gray-700/50 px-3 py-1 rounded-full w-fit">1 Month</span>
                  </div>
                  <ul className="text-gray-300 space-y-2 list-none">
                    <li className="flex items-start gap-2">
                      <span className="text-cyan-400 mt-1.5 shrink-0">&#9670;</span>
                      Gained hands-on experience in building and deploying full stack web applications.
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-cyan-400 mt-1.5 shrink-0">&#9670;</span>
                      Worked with modern tools and frameworks to deliver production-ready solutions.
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-cyan-400 mt-1.5 shrink-0">&#9670;</span>
                      Collaborated with mentors and team members on real-world projects.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </Section>
        </div>
      </section>

      {/* ── Certifications Section ── */}
      <section id="certifications" className="py-24 px-6 bg-gray-900/50">
        <div className="max-w-6xl mx-auto">
          <Section>
            <div className="text-center mb-16">
              <span className="text-cyan-400 text-sm font-semibold uppercase tracking-widest">Achievements</span>
              <h2 className="text-4xl md:text-5xl font-bold text-white mt-3">Certifications</h2>
              <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-blue-500 mx-auto mt-4 rounded-full" />
            </div>
          </Section>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {certifications.map((c, i) => (
              <CertCard key={c.title} title={c.title} image={c.image} delay={i * 100} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact Section ── */}
      <section id="contact" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <Section>
            <div className="text-center mb-16">
              <span className="text-cyan-400 text-sm font-semibold uppercase tracking-widest">Get In Touch</span>
              <h2 className="text-4xl md:text-5xl font-bold text-white mt-3">Contact Me</h2>
              <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-blue-500 mx-auto mt-4 rounded-full" />
            </div>
          </Section>

          <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
            <Section delay={200}>
              <div className="space-y-8">
                <p className="text-gray-300 text-lg leading-relaxed">
                  I'm always open to discussing new projects, creative ideas, or opportunities to be part of your vision. Feel free to reach out!
                </p>
                <div className="space-y-5">
                  <a href="mailto:rishi.kaveri037@gmail.com" className="flex items-center gap-4 group">
                    <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center group-hover:bg-cyan-500/20 transition-colors duration-300">
                      <Mail size={22} className="text-cyan-400" />
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Email</p>
                      <p className="text-white group-hover:text-cyan-400 transition-colors">rishi.kaveri037@gmail.com</p>
                    </div>
                  </a>
                  <a href="https://www.linkedin.com/in/rishi-vardhan-8919723a2" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 group">
                    <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center group-hover:bg-cyan-500/20 transition-colors duration-300">
                      <Linkedin size={22} className="text-cyan-400" />
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">LinkedIn</p>
                      <p className="text-white group-hover:text-cyan-400 transition-colors">Rishi Vardhan</p>
                    </div>
                  </a>
                  <a href="https://github.com/ClassicRishi" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 group">
                    <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center group-hover:bg-cyan-500/20 transition-colors duration-300">
                      <Github size={22} className="text-cyan-400" />
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">GitHub</p>
                      <p className="text-white group-hover:text-cyan-400 transition-colors">ClassicRishi</p>
                    </div>
                  </a>
                </div>
              </div>
            </Section>

            <Section delay={400}>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  window.location.href = 'mailto:rishi.kaveri037@gmail.com'
                }}
                className="space-y-5"
              >
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    className="w-full bg-gray-800/60 border border-gray-700/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/25 transition-all duration-300"
                  />
                </div>
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Email</label>
                  <input
                    type="email"
                    required
                    placeholder="your@email.com"
                    className="w-full bg-gray-800/60 border border-gray-700/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/25 transition-all duration-300"
                  />
                </div>
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Message</label>
                  <textarea
                    required
                    rows={5}
                    placeholder="Your message..."
                    className="w-full bg-gray-800/60 border border-gray-700/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/25 transition-all duration-300 resize-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold py-3 rounded-full hover:shadow-lg hover:shadow-cyan-500/25 transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
                >
                  <Send size={18} /> Send Message
                </button>
              </form>
            </Section>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-800 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} Rishi Vardhan. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <a href="https://github.com/ClassicRishi" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-cyan-400 transition-colors duration-300">
              <Github size={18} />
            </a>
            <a href="https://www.linkedin.com/in/rishi-vardhan-8919723a2" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-cyan-400 transition-colors duration-300">
              <Linkedin size={18} />
            </a>
            <a href="mailto:rishi.kaveri037@gmail.com" className="text-gray-500 hover:text-cyan-400 transition-colors duration-300">
              <Mail size={18} />
            </a>
          </div>
        </div>
      </footer>

      {/* ── Scroll to top button ── */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed bottom-8 right-8 w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg shadow-cyan-500/20 hover:shadow-xl hover:shadow-cyan-500/30 transition-all duration-300 z-50 ${showTop ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'}`}
      >
        <ArrowUp size={20} className="text-white" />
      </button>
    </div>
  )
}

export default App
