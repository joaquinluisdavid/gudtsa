/// <reference types="vite/client" />

import { useState, type MouseEvent } from 'react'

type MenuFilter = 'All' | 'Iced' | 'Hot'
type ShopFilter = 'All' | 'Blends' | 'Bundles'

const navigation = [
  { label: 'The menu', href: '#menu' },
  { label: 'Our story', href: '#story' },
]

const assetPath = (path: string) => `${import.meta.env.BASE_URL}${path}`

const menuItems: {
  name: string
  description: string
  price: string
  kind: Exclude<MenuFilter, 'All'>
  number: string
}[] = [
  {
    name: 'Calamansi Daydream',
    description: 'A bright, citrus-inspired tea for sunny afternoons.',
    price: '₱145',
    kind: 'Iced',
    number: '01',
  },
  {
    name: 'Cacao Comfort',
    description: 'A gently rich, cacao-inspired cup made for slowing down.',
    price: '₱155',
    kind: 'Hot',
    number: '02',
  },
  {
    name: 'Avocado Afternoon',
    description: 'A smooth, mellow tea with a familiar local flavor.',
    price: '₱165',
    kind: 'Iced',
    number: '03',
  },
  {
    name: 'A Simple Steep',
    description: 'A quiet, classic cup of loose-leaf tea, simply prepared.',
    price: '₱125',
    kind: 'Hot',
    number: '04',
  },
]

const shopItems = [
  {
    name: 'Calamansi Daydream',
    detail: 'Bright citrus tea blend · 30g',
    price: '₱420',
    category: 'Blends' as const,
    image: assetPath('images/gudtsa-calamansi-tin.png'),
    tone: 'product-citrus',
  },
  {
    name: 'Cacao Comfort',
    detail: 'Toasty cacao tea blend · 30g',
    price: '₱450',
    category: 'Blends' as const,
    image: assetPath('images/gudtsa-cacao-tin.png'),
    tone: 'product-cacao',
  },
  {
    name: 'Avocado Afternoon',
    detail: 'Smooth green tea blend · 30g',
    price: '₱460',
    category: 'Blends' as const,
    image: assetPath('images/gudtsa-avocado-tin.png'),
    tone: 'product-avocado',
  },
  {
    name: 'Afternoon Trio',
    detail: 'Three local-inspired blends',
    price: '₱1,180',
    category: 'Bundles' as const,
    image: assetPath('images/gudtsa-afternoon-trio.png'),
    tone: 'product-bundle',
  },
]

let anchorScrollFrame: number | null = null

function animateScrollTo(targetY: number) {
  if (anchorScrollFrame !== null) {
    window.cancelAnimationFrame(anchorScrollFrame)
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, targetY)
    return
  }

  const startY = window.scrollY
  const distance = targetY - startY
  const duration = Math.min(320, Math.max(80, Math.abs(distance) * 0.18))
  const startTime = performance.now()

  const animate = (currentTime: number) => {
    const progress = Math.min(1, (currentTime - startTime) / duration)
    const easedProgress =
      progress < 0.5
        ? 2 * progress * progress
        : 1 - ((-2 * progress + 2) ** 2) / 2

    window.scrollTo(0, startY + distance * easedProgress)

    if (progress < 1) {
      anchorScrollFrame = window.requestAnimationFrame(animate)
    } else {
      anchorScrollFrame = null
    }
  }

  anchorScrollFrame = window.requestAnimationFrame(animate)
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [shopFilter, setShopFilter] = useState<ShopFilter>('All')
  const [cartOpen, setCartOpen] = useState(false)
  const [cartItems, setCartItems] = useState<Record<string, number>>({})
  const [highlightedSection, setHighlightedSection] = useState<string | null>(
    null,
  )
  const cartCount = Object.values(cartItems).reduce(
    (total, quantity) => total + quantity,
    0,
  )
  const cartProducts = shopItems.filter((item) => cartItems[item.name])
  const cartSubtotal = cartProducts.reduce(
    (total, item) =>
      total +
      Number(item.price.replace(/[₱,]/g, '')) * (cartItems[item.name] ?? 0),
    0,
  )

  const addToBag = (name: string) => {
    setCartItems((items) => ({
      ...items,
      [name]: (items[name] ?? 0) + 1,
    }))
  }

  const updateCartItem = (name: string, change: number) => {
    setCartItems((items) => {
      const nextQuantity = (items[name] ?? 0) + change
      const nextItems = { ...items }
      if (nextQuantity > 0) {
        nextItems[name] = nextQuantity
      } else {
        delete nextItems[name]
      }
      return nextItems
    })
  }

  const scrollToSection = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (!href.startsWith('#')) return

    const target = document.querySelector<HTMLElement>(href)
    if (!target) return

    event.preventDefault()
    const header = document.querySelector<HTMLElement>('.site-header')
    const headerOffset = header?.getBoundingClientRect().height ?? 0
    const targetY = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY - headerOffset,
    )

    animateScrollTo(targetY)

    window.history.replaceState(null, '', href)
    const sectionId = href.slice(1)
    setHighlightedSection(sectionId)
    window.setTimeout(() => setHighlightedSection(null), 1100)
    setMenuOpen(false)
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <div className="concept-notice">
        <span className="notice-dot" aria-hidden="true" />
        A concept website for Gudtsâ.
      </div>

      <header className="site-header">
        <a
          className="wordmark"
          href="#top"
          aria-label="Gudtsâ Tea Blends, back to top"
          onClick={(event) => scrollToSection(event, '#top')}
        >
          <img
            src={assetPath('images/gudtsa-calligraphy-logo.png')}
            alt="Gudtsâ Tea Blends"
          />
        </a>

        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>

        <nav
          className={`primary-navigation${menuOpen ? ' is-open' : ''}`}
          id="primary-navigation"
          aria-label="Main navigation"
          onKeyDown={(event) => {
            if (event.key === 'Escape') setMenuOpen(false)
          }}
        >
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(event) => scrollToSection(event, item.href)}
            >
              {item.label}
            </a>
          ))}
          <a className="nav-cta" href="#shop" onClick={(event) => scrollToSection(event, '#shop')}>
            Shop now <span aria-hidden="true">↗</span>
          </a>
        </nav>
        <button
          className="cart-link"
          type="button"
          aria-label={`Open shopping bag with ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
          aria-expanded={cartOpen}
          aria-controls="cart-drawer"
          onClick={() => setCartOpen(true)}
        >
          <svg
            className="cart-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M5.5 8.5h13l-1 12h-11l-1-12Z" />
            <path d="M9 9V6.5a3 3 0 0 1 6 0V9" />
          </svg>
          <span>{cartCount}</span>
        </button>
      </header>

      {cartOpen && (
        <>
          <button
            className="cart-overlay"
            type="button"
            aria-label="Close shopping bag"
            onClick={() => setCartOpen(false)}
          />
          <aside
            className="cart-drawer"
            id="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
          >
            <div className="cart-drawer-header">
              <div>
                <p className="eyebrow">Your selection</p>
                <h2 id="cart-title">Your bag</h2>
              </div>
              <button
                className="cart-close"
                type="button"
                aria-label="Close shopping bag"
                onClick={() => setCartOpen(false)}
              >
                ×
              </button>
            </div>
            {cartCount === 0 ? (
              <div className="cart-empty">
                <p>Your bag is waiting for a little love.</p>
                <button
                  className="button button-dark"
                  type="button"
                  onClick={() => {
                    setCartOpen(false)
                    document.querySelector('#shop')?.scrollIntoView({
                      behavior: 'smooth',
                    })
                  }}
                >
                  Browse the blends <span aria-hidden="true">↗</span>
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cartProducts.map((item) => (
                    <article className="cart-item" key={item.name}>
                      <img src={item.image} alt="" />
                      <div className="cart-item-copy">
                        <div className="cart-item-heading">
                          <h3>{item.name}</h3>
                          <strong>{item.price}</strong>
                        </div>
                        <p>{item.detail}</p>
                        <div className="quantity-control">
                          <button
                            type="button"
                            aria-label={`Remove one ${item.name}`}
                            onClick={() => updateCartItem(item.name, -1)}
                          >
                            −
                          </button>
                          <span>{cartItems[item.name]}</span>
                          <button
                            type="button"
                            aria-label={`Add one ${item.name}`}
                            onClick={() => updateCartItem(item.name, 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="cart-summary">
                  <div>
                    <span>Subtotal</span>
                    <strong>₱{cartSubtotal.toLocaleString('en-PH')}</strong>
                  </div>
                  <p>Shipping and taxes calculated at checkout.</p>
                  <button className="button button-dark" type="button">
                    Continue to checkout <span aria-hidden="true">↗</span>
                  </button>
                </div>
              </>
            )}
          </aside>
        </>
      )}

      <main id="main-content">
        <section
          className={`hero${highlightedSection === 'top' ? ' section-is-target' : ''}`}
          id="top"
          aria-labelledby="hero-title"
        >
          <div className="hero-visual">
            <video
              className="hero-video"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              aria-label="Green tea swirling in a Gudtsâ cup"
            >
              <source src={assetPath('videos/green-tea-swirling.mp4')} type="video/mp4" />
            </video>
          </div>
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-line" aria-hidden="true" />
              A Kapampangan tea brand
            </p>
            <h1 id="hero-title">
              A little love
              <br />
              in every <em>cup.</em>
            </h1>
            <p className="hero-description">
              Inspired by local flavors and the simple joy of sharing tea.
              Come imagine a little moment with Gudtsâ.
            </p>
          </div>
        </section>

        <section
          className={`shop-section section-pad${highlightedSection === 'shop' ? ' section-is-target' : ''}`}
          id="shop"
          aria-labelledby="shop-title"
        >
          <div className="shop-heading">
            <div>
              <p className="eyebrow">Take a little love home</p>
              <h2 id="shop-title" className="section-title">
                Find your <em>favorite.</em>
              </h2>
            </div>
            <p className="shop-intro">
              Thoughtfully blended in small batches, inspired by the flavors
              that feel like home.
            </p>
          </div>
          <div className="shop-toolbar">
            <div className="shop-filters" role="group" aria-label="Filter products">
              {(['All', 'Blends', 'Bundles'] as ShopFilter[]).map((filter) => (
                <button
                  className={shopFilter === filter ? 'is-active' : ''}
                  key={filter}
                  type="button"
                  aria-pressed={shopFilter === filter}
                  onClick={() => setShopFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
            <span className="shop-count">
              {shopItems.filter((item) => shopFilter === 'All' || item.category === shopFilter).length} products
            </span>
          </div>
          <div className="product-grid">
            {shopItems
              .filter((item) => shopFilter === 'All' || item.category === shopFilter)
              .map((item) => (
                <article className="product-card" key={item.name}>
                  <div className={`product-image ${item.tone}`}>
                    <span className="product-badge">{item.category}</span>
                    <img src={item.image} alt={`${item.name} Gudtsâ tea packaging`} loading="lazy" />
                  </div>
                  <div className="product-card-info">
                    <div>
                      <h3>{item.name}</h3>
                      <p>{item.detail}</p>
                    </div>
                    <strong>{item.price}</strong>
                  </div>
                  <button className="add-button" type="button" onClick={() => addToBag(item.name)}>
                    Add to bag <span aria-hidden="true">+</span>
                  </button>
                </article>
              ))}
          </div>
        </section>

        <section
          className={`menu-section section-pad${highlightedSection === 'menu' ? ' section-is-target' : ''}`}
          id="menu"
        >
          <div className="menu-heading">
            <div>
              <p className="eyebrow">Choose your kind of pause</p>
              <h2 className="section-title">
                Brew it <em>your way.</em>
              </h2>
            </div>
            <p>
              Come by for a cup prepared just for the moment: bright and
              chilled, or warm and slow.
            </p>
          </div>
          <div className="menu-layout">
            <div className="menu-list">
              <div className="menu-items" aria-live="polite">
                {menuItems.map((item) => (
                  <article className="menu-item" key={item.number}>
                    <span className="menu-number">{item.number}</span>
                    <div className="menu-item-copy">
                      <div className="menu-item-heading">
                        <h3>
                          {item.kind === 'Iced' ? 'Over ice · ' : 'Steeped hot · '}
                          {item.name}
                        </h3>
                        <span className="menu-price">{item.price}</span>
                      </div>
                      <p>{item.description}</p>
                      <span className="menu-kind">{item.kind} · Sample</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
            <figure className="menu-art">
              <img
                src={assetPath('images/gudtsa-cup.png')}
                alt="Gudtsâ tea cup with a local leaf illustration"
                loading="lazy"
              />
            </figure>
          </div>
        </section>

        <section
          className={`story-section section-pad${highlightedSection === 'story' ? ' section-is-target' : ''}`}
          id="story"
        >
          <div className="story-grid">
            <div className="story-intro">
              <p className="eyebrow">There’s a little story in our name</p>
              <h2 className="section-title">
                Love and tea.
                <br />
                <em>Better together.</em>
              </h2>
              <p>
                Gudtsâ brings together two Kapampangan words: <em>lugud</em>,
                meaning love, and <em>tsâ</em>, meaning tea. A simple name for a
                simple idea: sharing the things we love.
              </p>
            </div>
            <div className="name-equation" aria-label="Lugud, love, plus tsâ, tea, equals Gudtsâ">
              <div>
                <span className="name-word">lugud</span>
                <span className="name-translation">love</span>
              </div>
              <span className="name-plus" aria-hidden="true">+</span>
              <div>
                <span className="name-word">tsâ</span>
                <span className="name-translation">tea</span>
              </div>
              <span className="name-equals" aria-hidden="true">=</span>
              <span className="name-result">gudtsâ</span>
            </div>
          </div>
        </section>

      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div>
            <img
              className="footer-wordmark"
              src={assetPath('images/gudtsa-calligraphy-logo.png')}
              alt="Gudtsâ Tea Blends"
            />
            <p>A little love for tea.</p>
          </div>
          <div className="footer-credit">
            <span>Credits</span>
            <p>
              Full brand identity by Pau Llaneta.
            </p>
            <a
              href="https://www.behance.net/paullaneta"
              target="_blank"
              rel="noreferrer"
            >
              Explore Pau’s work on Behance <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>Gudtsâ Tea Blends</span>
          <a href="#top" onClick={(event) => scrollToSection(event, '#top')}>
            Back to top ↑
          </a>
        </div>
      </footer>
    </>
  )
}

export default App
