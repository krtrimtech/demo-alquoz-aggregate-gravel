/* =============================================
   AL QUOZ AGGREGATE & GRAVEL YARD
   Premium B2B Landing Page Scripts
   Three.js 3D Particles + GSAP Animations
   ============================================= */

// ============================================
// 1. THREE.JS - 3D ROTATING AGGREGATE PARTICLES
// ============================================
(function initHeroScene() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 30;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // --- Earth-tone colors for gravel/aggregate particles ---
  const earthColors = [
    0xc4a87c, // sandstone
    0x8b6b4a, // earth brown
    0xe8a838, // amber
    0x9a8e82, // warm grey
    0xb07850, // clay
    0xa05030, // rust
    0x6a5040, // dark stone
    0xd4be96, // light sand
    0x7a6858, // boulder grey
    0x5a4838  // deep earth
  ];

  // --- PARTICLE SYSTEM: Aggregate chunks ---
  const particleCount = 600;
  const particleGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);
  const velocities = [];

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    // Spread particles in a dome / sphere shape
    const radius = 15 + Math.random() * 25;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI;

    positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta) - 5;
    positions[i3 + 2] = radius * Math.cos(phi) - 10;

    const color = new THREE.Color(earthColors[Math.floor(Math.random() * earthColors.length)]);
    colors[i3] = color.r;
    colors[i3 + 1] = color.g;
    colors[i3 + 2] = color.b;

    sizes[i] = 0.3 + Math.random() * 1.8;

    velocities.push({
      x: (Math.random() - 0.5) * 0.008,
      y: (Math.random() - 0.5) * 0.006,
      z: (Math.random() - 0.5) * 0.008,
      rotSpeed: (Math.random() - 0.5) * 0.02
    });
  }

  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  // Custom shader material for rocky/angular particles
  const particleMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMouseX: { value: 0 },
      uMouseY: { value: 0 }
    },
    vertexShader: `
      attribute float size;
      varying vec3 vColor;
      varying float vAlpha;
      uniform float uTime;
      uniform float uMouseX;
      uniform float uMouseY;
      
      void main() {
        vColor = color;
        
        vec3 pos = position;
        pos.x += sin(uTime * 0.5 + position.y * 0.1) * 0.5;
        pos.y += cos(uTime * 0.3 + position.x * 0.1) * 0.3;
        pos.z += sin(uTime * 0.4 + position.z * 0.1) * 0.4;
        
        // Mouse interaction offset
        pos.x += uMouseX * 2.0;
        pos.y += uMouseY * 2.0;
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = size * (200.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
        
        // Distance-based alpha
        float dist = length(mvPosition.xyz);
        vAlpha = smoothstep(50.0, 10.0, dist) * 0.8;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      
      void main() {
        // Create angular / rocky shape instead of round circle
        vec2 center = gl_PointCoord - vec2(0.5);
        float dist = length(center);
        
        // Create faceted look
        float angle = atan(center.y, center.x);
        float facets = 0.45 + 0.08 * sin(angle * 6.0);
        
        if (dist > facets) discard;
        
        // Subtle lighting / depth
        float light = 1.0 - dist * 1.2;
        vec3 col = vColor * light;
        
        // Add a subtle edge glow
        float edge = smoothstep(facets, facets - 0.1, dist);
        col += vColor * 0.3 * (1.0 - edge);
        
        gl_FragColor = vec4(col, vAlpha * edge);
      }
    `,
    transparent: true,
    vertexColors: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  // --- FLOATING ROCK MESHES (3D aggregate chunks) ---
  const rockGroup = new THREE.Group();
  const rockCount = 25;
  const rockGeometries = [
    new THREE.DodecahedronGeometry(1, 0),
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.OctahedronGeometry(1, 0),
    new THREE.TetrahedronGeometry(1, 0)
  ];

  const rockData = [];

  for (let i = 0; i < rockCount; i++) {
    const geo = rockGeometries[Math.floor(Math.random() * rockGeometries.length)];
    const color = earthColors[Math.floor(Math.random() * earthColors.length)];

    const mat = new THREE.MeshPhongMaterial({
      color: color,
      flatShading: true,
      transparent: true,
      opacity: 0.35 + Math.random() * 0.3,
      shininess: 20
    });

    const mesh = new THREE.Mesh(geo, mat);
    const scale = 0.3 + Math.random() * 1.2;
    mesh.scale.set(scale, scale * (0.6 + Math.random() * 0.6), scale * (0.7 + Math.random() * 0.5));

    const spread = 22;
    mesh.position.set(
      (Math.random() - 0.5) * spread * 2,
      (Math.random() - 0.5) * spread * 1.5,
      (Math.random() - 0.5) * spread - 5
    );

    mesh.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );

    rockGroup.add(mesh);
    rockData.push({
      mesh,
      rotSpeed: {
        x: (Math.random() - 0.5) * 0.01,
        y: (Math.random() - 0.5) * 0.01,
        z: (Math.random() - 0.5) * 0.008
      },
      floatSpeed: 0.3 + Math.random() * 0.7,
      floatAmp: 0.5 + Math.random() * 1.5,
      baseY: mesh.position.y
    });
  }
  scene.add(rockGroup);

  // --- LIGHTING ---
  const ambientLight = new THREE.AmbientLight(0xc4a87c, 0.4);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xe8a838, 0.8);
  dirLight.position.set(10, 15, 10);
  scene.add(dirLight);

  const pointLight = new THREE.PointLight(0xe8a838, 0.5, 50);
  pointLight.position.set(-10, 5, 15);
  scene.add(pointLight);

  // --- DUST PARTICLES (tiny floating specks) ---
  const dustCount = 300;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  const dustSizes = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 60;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 40;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 40 - 5;
    dustSizes[i] = 0.05 + Math.random() * 0.15;
  }

  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('size', new THREE.BufferAttribute(dustSizes, 1));

  const dustMat = new THREE.PointsMaterial({
    color: 0xc4a87c,
    size: 0.1,
    transparent: true,
    opacity: 0.25,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const dustParticles = new THREE.Points(dustGeo, dustMat);
  scene.add(dustParticles);

  // --- MOUSE TRACKING ---
  let mouseX = 0, mouseY = 0;
  let targetMouseX = 0, targetMouseY = 0;

  document.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMouseY = -(e.clientY / window.innerHeight - 0.5) * 2;
  });

  // --- ANIMATION LOOP ---
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    // Smooth mouse follow
    mouseX += (targetMouseX - mouseX) * 0.05;
    mouseY += (targetMouseY - mouseY) * 0.05;

    // Update particle shader uniforms
    particleMaterial.uniforms.uTime.value = elapsed;
    particleMaterial.uniforms.uMouseX.value = mouseX * 0.5;
    particleMaterial.uniforms.uMouseY.value = mouseY * 0.5;

    // Rotate entire particle system slowly
    particles.rotation.y = elapsed * 0.05 + mouseX * 0.3;
    particles.rotation.x = Math.sin(elapsed * 0.03) * 0.1 + mouseY * 0.15;

    // Animate floating rocks
    rockData.forEach((rock) => {
      rock.mesh.rotation.x += rock.rotSpeed.x;
      rock.mesh.rotation.y += rock.rotSpeed.y;
      rock.mesh.rotation.z += rock.rotSpeed.z;
      rock.mesh.position.y = rock.baseY + Math.sin(elapsed * rock.floatSpeed) * rock.floatAmp;
    });

    // Slowly rotate rock group
    rockGroup.rotation.y = elapsed * 0.03 + mouseX * 0.2;
    rockGroup.rotation.x = mouseY * 0.1;

    // Animate dust
    dustParticles.rotation.y = elapsed * 0.02;
    const dustPositions = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3 + 1] += 0.005;
      if (dustPositions[i * 3 + 1] > 20) {
        dustPositions[i * 3 + 1] = -20;
      }
    }
    dustGeo.attributes.position.needsUpdate = true;

    // Move point light
    pointLight.position.x = Math.sin(elapsed * 0.5) * 15;
    pointLight.position.z = Math.cos(elapsed * 0.5) * 15;

    renderer.render(scene, camera);
  }

  animate();

  // --- RESIZE HANDLER ---
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();


// ============================================
// 2. GSAP SCROLL ANIMATIONS
// ============================================
gsap.registerPlugin(ScrollTrigger);

// Reveal-up elements
function initScrollReveals() {
  const reveals = document.querySelectorAll('.reveal-up');

  reveals.forEach((el, i) => {
    gsap.fromTo(el, 
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        },
        delay: (i % 4) * 0.1
      }
    );
  });
}

// Hero animations
function initHeroAnimations() {
  const tl = gsap.timeline({ delay: 0.5 });

  tl.fromTo('.hero-badge', 
    { opacity: 0, y: 30, scale: 0.9 },
    { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'back.out(1.5)' }
  )
  .fromTo('.hero-title span',
    { opacity: 0, y: 50 },
    { opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out' },
    '-=0.4'
  )
  .fromTo('.hero-desc',
    { opacity: 0, y: 30 },
    { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
    '-=0.3'
  )
  .fromTo('.stat-item',
    { opacity: 0, y: 30, scale: 0.8 },
    { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.12, ease: 'back.out(1.5)' },
    '-=0.3'
  )
  .fromTo('.stat-divider',
    { opacity: 0, scaleY: 0 },
    { opacity: 1, scaleY: 1, duration: 0.4, stagger: 0.1 },
    '-=0.4'
  )
  .fromTo('.hero-actions .btn',
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: 'power3.out' },
    '-=0.2'
  )
  .fromTo('.hero-scroll',
    { opacity: 0 },
    { opacity: 1, duration: 1 },
    '-=0.2'
  );
}


// ============================================
// 3. COUNTER ANIMATION
// ============================================
function animateCounters() {
  const counters = document.querySelectorAll('[data-count]');
  
  counters.forEach(counter => {
    const target = parseInt(counter.dataset.count);
    const duration = 2;

    ScrollTrigger.create({
      trigger: counter,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to({ val: 0 }, {
          val: target,
          duration: duration,
          ease: 'power2.out',
          onUpdate: function() {
            counter.textContent = Math.floor(this.targets()[0].val).toLocaleString();
          }
        });
      }
    });
  });
}


// ============================================
// 4. TILT EFFECT ON CARDS
// ============================================
function initTiltEffects() {
  const cards = document.querySelectorAll('[data-tilt]');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = (y - centerY) / centerY * -5;
      const rotateY = (x - centerX) / centerX * 5;

      gsap.to(card, {
        rotateX: rotateX,
        rotateY: rotateY,
        transformPerspective: 1000,
        duration: 0.4,
        ease: 'power2.out'
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.6,
        ease: 'elastic.out(1, 0.5)'
      });
    });
  });
}


// ============================================
// 5. NAVBAR SCROLL
// ============================================
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Mobile toggle
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    mobileMenu.classList.toggle('active');
  });

  // Close mobile menu on link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      mobileMenu.classList.remove('active');
    });
  });
}


// ============================================
// 6. FORM HANDLING
// ============================================
function initForm() {
  const form = document.getElementById('quoteForm');
  const modal = document.getElementById('successModal');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Animate button
    const btn = form.querySelector('button[type="submit"]');
    const originalContent = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = originalContent;
      btn.disabled = false;
      modal.classList.add('active');
      form.reset();

      // Auto-close modal after 5 seconds
      setTimeout(() => {
        modal.classList.remove('active');
      }, 5000);
    }, 1500);
  });
}


// ============================================
// 7. SMOOTH SCROLL
// ============================================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}


// ============================================
// 8. PARALLAX SECTIONS
// ============================================
function initParallax() {
  gsap.to('.dust-overlay', {
    yPercent: 20,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1
    }
  });
}


// ============================================
// 9. MATERIAL CARD HOVER EFFECTS
// ============================================
function initCardEffects() {
  const materialCards = document.querySelectorAll('.material-card');

  materialCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      gsap.to(card, {
        y: -8,
        duration: 0.3,
        ease: 'power2.out'
      });
      gsap.to(card.querySelector('.card-icon-wrap'), {
        scale: 1.1,
        rotation: 5,
        duration: 0.4,
        ease: 'back.out(2)'
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        y: 0,
        duration: 0.4,
        ease: 'power2.out'
      });
      gsap.to(card.querySelector('.card-icon-wrap'), {
        scale: 1,
        rotation: 0,
        duration: 0.4,
        ease: 'power2.out'
      });
    });
  });
}


// ============================================
// 10. PRICING CARD ANIMATIONS
// ============================================
function initPricingEffects() {
  const pricingCards = document.querySelectorAll('.pricing-card');

  pricingCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      gsap.to(card, {
        y: -6,
        duration: 0.3,
        ease: 'power2.out'
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        y: 0,
        duration: 0.4,
        ease: 'power2.out'
      });
    });
  });
}


// ============================================
// 11. LOADER
// ============================================
function initLoader() {
  const loader = document.getElementById('loader');

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      initHeroAnimations();
    }, 800);
  });

  // Fallback - force hide after 3s
  setTimeout(() => {
    loader.classList.add('hidden');
  }, 3000);
}


// ============================================
// INIT ALL
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initNavbar();
  initSmoothScroll();
  initForm();

  // Delay these to allow DOM paint
  setTimeout(() => {
    initScrollReveals();
    animateCounters();
    initTiltEffects();
    initCardEffects();
    initPricingEffects();
    initParallax();
  }, 100);
});
