import { useState, useEffect, useRef } from 'react'
import './App.css'
import { Sparkles, Wand2, Star, Zap, Rocket, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'

interface Particle {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  icon: string
  rotation: number
  rotationSpeed: number
}

function App() {
  const [particles, setParticles] = useState<Particle[]>([])
  const [isPlaying, setIsPlaying] = useState(true)
  const [gravity, setGravity] = useState([0.5])
  const [particleCount, setParticleCount] = useState([50])
  const [colorMode, setColorMode] = useState<'rainbow' | 'pastel' | 'neon' | 'cosmic'>('rainbow')
  const [isDarkMode, setIsDarkMode] = useState(true)
  const canvasRef = useRef<HTMLDivElement>(null)
  const particleIdRef = useRef(0)

  const icons = ['✨', '⭐', '💫', '🌟', '💖', '🚀', '🎵', '🌙', '☀️', '🔥', '🎨', '🦄', '🌈']
  
  const colorSchemes = {
    rainbow: ['#FF0080', '#FF8C00', '#FFD700', '#00FF00', '#00CED1', '#4169E1', '#8A2BE2'],
    pastel: ['#FFB3BA', '#FFDFBA', '#FFFFBA', '#BAFFC9', '#BAE1FF', '#E0BBE4', '#FFC8DD'],
    neon: ['#FF006E', '#FB5607', '#FFBE0B', '#8338EC', '#3A86FF', '#06FFA5', '#FF1654'],
    cosmic: ['#1A0B2E', '#533483', '#7A4988', '#C060A1', '#E574BC', '#F898E4', '#FFDCF5']
  }

  const getRandomColor = () => {
    const colors = colorSchemes[colorMode]
    return colors[Math.floor(Math.random() * colors.length)]
  }

  const createParticle = (x: number, y: number) => {
    const angle = Math.random() * Math.PI * 2
    const speed = Math.random() * 3 + 2
    return {
      id: particleIdRef.current++,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: Math.random() * 20 + 10,
      color: getRandomColor(),
      icon: icons[Math.floor(Math.random() * icons.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10
    }
  }

  const initializeParticles = () => {
    const newParticles: Particle[] = []
    for (let i = 0; i < particleCount[0]; i++) {
      newParticles.push(createParticle(
        Math.random() * window.innerWidth,
        Math.random() * window.innerHeight
      ))
    }
    setParticles(newParticles)
  }

  useEffect(() => {
    initializeParticles()
  }, [particleCount[0], colorMode])

  useEffect(() => {
    if (!isPlaying) return

    const interval = setInterval(() => {
      setParticles(prevParticles => 
        prevParticles.map(particle => {
          let newX = particle.x + particle.vx
          let newY = particle.y + particle.vy
          let newVx = particle.vx
          let newVy = particle.vy + gravity[0] * 0.1

          if (newX < 0 || newX > window.innerWidth) {
            newVx = -newVx * 0.8
            newX = newX < 0 ? 0 : window.innerWidth
          }
          if (newY < 0 || newY > window.innerHeight) {
            newVy = -newVy * 0.8
            newY = newY < 0 ? 0 : window.innerHeight
          }

          return {
            ...particle,
            x: newX,
            y: newY,
            vx: newVx,
            vy: newVy,
            rotation: particle.rotation + particle.rotationSpeed
          }
        })
      )
    }, 16)

    return () => clearInterval(interval)
  }, [isPlaying, gravity])

  const handleCanvasClick = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (rect) {
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      
      const burstParticles: Particle[] = []
      for (let i = 0; i < 10; i++) {
        burstParticles.push(createParticle(x, y))
      }
      setParticles(prev => [...prev, ...burstParticles])
      
      setTimeout(() => {
        setParticles(prev => prev.slice(10))
      }, 3000)
    }
  }

  const explode = () => {
    const explosionParticles: Particle[] = []
    const centerX = window.innerWidth / 2
    const centerY = window.innerHeight / 2
    
    for (let i = 0; i < 100; i++) {
      explosionParticles.push(createParticle(centerX, centerY))
    }
    setParticles(explosionParticles)
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-slate-900' : 'bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100'} transition-colors duration-500`}>
      <div 
        ref={canvasRef}
        className="fixed inset-0 overflow-hidden cursor-pointer"
        onClick={handleCanvasClick}
      >
        {particles.map(particle => (
          <div
            key={particle.id}
            className="absolute pointer-events-none transition-all duration-100"
            style={{
              left: `${particle.x}px`,
              top: `${particle.y}px`,
              fontSize: `${particle.size}px`,
              color: particle.color,
              transform: `translate(-50%, -50%) rotate(${particle.rotation}deg)`,
              textShadow: `0 0 10px ${particle.color}`,
              filter: 'drop-shadow(0 0 5px currentColor)'
            }}
          >
            {particle.icon}
          </div>
        ))}
      </div>

      <div className="relative z-10 p-4 md:p-8 flex flex-col gap-4">
        <Card className={`${isDarkMode ? 'bg-slate-800/90 text-white border-purple-500' : 'bg-white/90'} backdrop-blur-sm shadow-2xl`}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-3xl md:text-4xl">
              <Sparkles className="text-yellow-400" />
              Cosmic Particle Playground
              <Wand2 className="text-purple-400" />
            </CardTitle>
            <CardDescription className={isDarkMode ? 'text-slate-300' : 'text-slate-600'}>
              Click anywhere to create magical particle bursts! Adjust the controls below to customize your experience.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-3">
              <Button 
                onClick={() => setIsPlaying(!isPlaying)}
                variant={isPlaying ? "default" : "secondary"}
                className="flex items-center gap-2"
              >
                {isPlaying ? <Zap className="w-4 h-4" /> : <Star className="w-4 h-4" />}
                {isPlaying ? 'Pause' : 'Play'}
              </Button>
              <Button 
                onClick={explode}
                variant="destructive"
                className="flex items-center gap-2"
              >
                <Rocket className="w-4 h-4" />
                Explode!
              </Button>
              <Button 
                onClick={initializeParticles}
                className="flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Reset
              </Button>
              <Button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                variant="outline"
                className="flex items-center gap-2"
              >
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {isDarkMode ? 'Light' : 'Dark'}
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Gravity: {gravity[0].toFixed(1)}
                </label>
                <Slider
                  value={gravity}
                  onValueChange={setGravity}
                  min={-2}
                  max={2}
                  step={0.1}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Particle Count: {particleCount[0]}
                </label>
                <Slider
                  value={particleCount}
                  onValueChange={setParticleCount}
                  min={10}
                  max={200}
                  step={10}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Color Scheme
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['rainbow', 'pastel', 'neon', 'cosmic'] as const).map(scheme => (
                    <Button
                      key={scheme}
                      onClick={() => setColorMode(scheme)}
                      variant={colorMode === scheme ? "default" : "outline"}
                      size="sm"
                      className="capitalize"
                    >
                      {scheme}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            <div className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} space-y-1`}>
              <p>🎨 <strong>Tip:</strong> Click anywhere on the screen to create particle bursts!</p>
              <p>✨ <strong>Experiment:</strong> Try negative gravity for floating particles!</p>
              <p>🚀 <strong>Fun:</strong> Hit "Explode!" for a spectacular show!</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default App
