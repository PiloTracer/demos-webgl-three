# 🌌 Cosmic Galaxy Explorer v2.0 - ENHANCED

An **IMPRESSIVE** interactive WebGL Three.js demonstration featuring:
- **Realistic 3D planets with PBR materials**
- **Procedurally generated asteroid belt**
- **Animated space station with rotating components**
- **Central sun with lens flare effects**
- **60,000+ stars in a spiral galaxy**
- **8,000 particle nebula clouds**
- **Advanced lighting and shadow systems**
- **Complete luminosity control**
- **Post-processing bloom effects**

![WebGL](https://img.shields.io/badge/WebGL-2.0-red)
![Three.js](https://img.shields.io/badge/Three.js-v0.160.0-blue)
![Docker](https://img.shields.io/badge/Docker-Ready-brightgreen)
![Version](https://img.shields.io/badge/Version-2.0-yellow)

---

## 🚀 Quick Start

```bash
# Build and run the container
docker-compose -f docker-compose.dev.yml up --build

# Access the demo
http://localhost:6969
```

---

## ✨ NEW FEATURES v2.0

### 🪐 **Realistic 3D Objects**

- **Central Sun** with lens flare, emissive materials, rotation
- **4 Unique Planets** with atmospheres, rings, PBR materials, shadows
- **300 Asteroids** in orbital belt with metallic materials
- **Animated Space Station** with rotating rings and solar panels

### 💡 **Advanced Lighting**

- Ambient, Directional, and Point lights
- Real-time shadow mapping (PCF soft shadows)
- Pulsing accent lights for atmosphere
- Complete control over all light intensities

### 🎨 **Complete Luminosity Control**

**9 Real-Time Adjustable Parameters:**
- Rotation Speed
- Ambient Light Intensity
- Sun Light Intensity
- Planet Emissive Glow
- Star Luminosity
- Nebula Luminosity
- Exposure Level
- Bloom Intensity
- Particle Density

All with live value displays!

---

## 🎮 Controls

| Control | Action |
|---------|--------|
| Left Drag | Orbit Camera |
| Right Drag | Pan View |
| Scroll | Zoom |
| Space | Pause/Resume |

---

## 📊 Object Counts

- 60,000 Galaxy Stars
- 8,000 Nebula Particles
- 300 Asteroids
- 4 Planets
- 1 Space Station
- 1 Sun

**Total: 68,000+ rendered objects!**

---

## 🎯 What Makes This Impressive?

✅ **PBR Materials** - Metalness, roughness, emissive properties
✅ **Real Shadows** - Dynamic shadow casting/receiving
✅ **Lens Flare** - Realistic camera effects
✅ **Atmospheric Glow** - Shader-based planet atmospheres
✅ **Orbital Mechanics** - Realistic planet/asteroid movement
✅ **Post-Processing** - Bloom, tone mapping, fog
✅ **60 FPS** - Optimized for performance
✅ **Full Control** - Adjust every visual parameter

---

## 🐳 Docker

```bash
# Start
docker-compose -f docker-compose.dev.yml up --build

# Stop
docker-compose -f docker-compose.dev.yml down

# Health check
curl http://localhost:6969/health
```

---

**Enjoy the cosmos!** 🌟✨🚀🪐
