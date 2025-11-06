# 🎙️ EchoVerse - AI-Powered Text-to-Speech Platform

## 🌟 Beautiful Modern UI with Advanced Authentication

A stunning, production-ready TTS platform built with React, Tailwind CSS, Framer Motion, and Supabase authentication. Features include email/password login, Google OAuth, and a modern animated interface.

## 🚀 Features

### 🔐 Authentication System
- **Email/Password Authentication** - Secure user registration and login
- **Google OAuth** - One-click sign-in with Google
- **GitHub OAuth** - Alternative social login option
- **Password Reset** - Email-based password recovery
- **Session Management** - Persistent sessions with Supabase
- **Protected Routes** - Automatic authentication checks

### 🎨 UI Components
- **Animated Navigation Bar** - Glassmorphism effect with user menu
- **Hero Section** - Animated text, gradient effects, CTAs
- **Feature Cards** - Interactive hover effects
- **Model Showcase** - Tab-based AI model selector
- **Pricing Cards** - Beautiful pricing tiers
- **TTS Generator** - Real-time text-to-speech interface
- **Particle Background** - Interactive canvas particles
- **Glowing Orbs** - Animated background elements

### ⚙️ Technologies
- **React 18** - Modern React with hooks
- **Vite** - Lightning fast build tool
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Production-ready animations
- **Supabase** - Authentication and backend
- **Lucide Icons** - Beautiful icon library

## 📦 Installation & Setup

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the frontend directory:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Start Development Server
```bash
npm run dev
```

The app will open at http://localhost:5173

### 4. Start Backend (Optional for TTS)
```bash
cd ../backend
npm install
npm start
```

Backend runs on http://localhost:8000

## 🎨 Design System

### Colors
- **Primary**: Purple to Pink gradient (#7c3aed → #ec4899)
- **Background**: Pure black (#000000)
- **Glass Effect**: rgba(255, 255, 255, 0.05) with blur
- **Borders**: Subtle gray (#27272a)

### Animations
- **Fade In**: Smooth opacity transitions
- **Float**: Elements floating up and down
- **Glow**: Pulsing glow effects
- **Shimmer**: Gradient shimmer on buttons
- **Particle Network**: Connected particles in background

### Components Structure
```
src/
├── components/
│   ├── Navbar.jsx          # Navigation with glass effect
│   ├── Hero.jsx            # Main hero section
│   ├── Features.jsx        # Feature grid
│   ├── FeatureCard.jsx     # Individual feature card
│   ├── ModelShowcase.jsx   # AI models display
│   ├── Pricing.jsx         # Pricing tiers
│   ├── Footer.jsx          # Footer with newsletter
│   ├── AnimatedText.jsx    # Text animation component
│   ├── GradientButton.jsx  # Reusable gradient button
│   ├── ParticleBackground.jsx # Canvas particles
│   └── GlowingOrbs.jsx     # Animated orbs
├── styles/
│   └── globals.css         # Global styles and animations
└── App.jsx                 # Main app component
```

## 🔐 Authentication Guide

### Sign Up (New Users)
1. Click **"Sign Up Free"** button
2. Choose your method:
   - **Email**: Enter email and password
   - **Google**: Click "Sign up with Google"
   - **GitHub**: Click "Sign up with GitHub"
3. If using email, check your inbox for confirmation

### Sign In (Existing Users)
1. Click **"Sign In"** button
2. Enter credentials or use social login
3. You'll be redirected to the dashboard

### Troubleshooting

**Email not confirmed error:**
- Check your email inbox for confirmation link
- Or disable email confirmation in Supabase Dashboard:
  - Go to Authentication → Providers → Email
  - Turn OFF "Confirm email"

**Google Sign-In not working:**
- Configure Google OAuth in Supabase Dashboard
- Add authorized redirect URLs

## 🎯 Key Features

### 1. Animated Hero Section
- Staggered text animations
- Gradient text effects
- Floating badges
- Interactive stats

### 2. Interactive Feature Cards
- Hover effects with scale
- Gradient borders on hover
- Icon rotation animations
- Progress indicators

### 3. Model Showcase
- Tab-based selection
- Animated transitions
- Real-time stats display
- Feature comparison

### 4. Pricing Section
- Popular badge animation
- Check/X icons for features
- Gradient CTA buttons
- Hover effects

### 5. Background Effects
- Particle network with connections
- Floating gradient orbs
- Glassmorphism throughout
- Smooth parallax effects

## 🛠️ Customization

### Change Colors
Edit `src/styles/globals.css`:
```css
:root {
  --primary: #7c3aed;  /* Change primary color */
  --accent: #8b5cf6;   /* Change accent color */
}
```

### Modify Animations
Edit animation duration and effects in components:
```jsx
// In any component
transition={{ duration: 0.6 }}  // Change animation speed
whileHover={{ scale: 1.05 }}    // Change hover effect
```

### Add New Sections
1. Create new component in `src/components/`
2. Import in `App.jsx`
3. Add to render method

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints:
  - sm: 640px
  - md: 768px
  - lg: 1024px
  - xl: 1280px

## 🔧 Build for Production

```bash
# Build the app
npm run build

# Preview production build
npm run preview
```

## 🔗 Connect to Backend

The frontend is configured to proxy API calls to the backend:
```javascript
// vite.config.js
proxy: {
  '/api': {
    target: 'http://localhost:8501',  // Streamlit backend
    changeOrigin: true,
  }
}
```

## 📚 Component Examples

### Using GradientButton
```jsx
import GradientButton from './components/GradientButton';

<GradientButton 
  size="lg" 
  icon={<Zap />}
  onClick={handleClick}
>
  Click Me
</GradientButton>
```

### Using AnimatedText
```jsx
import AnimatedText from './components/AnimatedText';

<AnimatedText 
  text="Your animated text here" 
  className="text-5xl font-bold"
  delay={0.3}
/>
```

### Using FeatureCard
```jsx
import FeatureCard from './components/FeatureCard';

<FeatureCard
  icon={<Globe />}
  title="Global Reach"
  description="Support for 100+ languages"
  gradient="from-blue-500 to-cyan-500"
/>
```

## 🎭 Animation Patterns

### Stagger Children
```jsx
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};
```

### Hover Effects
```jsx
whileHover={{ 
  scale: 1.05,
  transition: { duration: 0.2 }
}}
```

### Scroll Animations
```jsx
initial={{ opacity: 0, y: 20 }}
whileInView={{ opacity: 1, y: 0 }}
viewport={{ once: true }}
```

## 🌟 Best Practices

1. **Performance**: Use `React.memo` for expensive components
2. **Animations**: Keep animations under 60fps
3. **Images**: Use WebP format with lazy loading
4. **Code Splitting**: Dynamic imports for large components
5. **Accessibility**: ARIA labels and keyboard navigation

## 🐛 Troubleshooting

### Tailwind not working
- Ensure `postcss.config.js` and `tailwind.config.js` exist
- Check that CSS imports are correct

### Animations laggy
- Reduce particle count in ParticleBackground
- Use `will-change` CSS property
- Optimize with `useMemo` and `useCallback`

### Build errors
- Clear node_modules and reinstall
- Check for missing dependencies
- Verify Node version (16+)

## 📄 License

MIT License - Feel free to use in your projects!

---

Built with ❤️ using React, Tailwind CSS, and Framer Motion
