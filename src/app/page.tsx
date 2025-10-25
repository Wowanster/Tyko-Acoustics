"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import tyko from "../../public/tyko.jpg";
import Image from "next/image";

type Product = {
  id: string;
  category: string;
  title: string;
  price: number;
  desc: string;
  features: string[];
  img: string;
  long?: string;
};
type CartItem = Product & { qty: number };

const LOCAL_KEY = "tyko_cart_v1";

export default function Home() {
  const router = useRouter();

  const initialProducts: Product[] = [
    {
      id: "bass-trap-01",
      category: "Bass traps",
      title: "Corner Bass Trap — Pro 60",
      price: 79,
      desc:
        "Глибока бас-ловушка для контролю низьких частот у кутах кімнати — зменшує резонанси та вирівнює низький діапазон.",
      features: ["Піна високої щільності", "Розміри: 30×30×60 см", "2 шт. в упаковці"],
      img: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=60",
      long:
        "Corner Bass Trap — Pro 60 розроблена спеціально для поглинання енергії низьких частот у кутах. Рекомендовано для невеликих та середніх студій. Матеріали: щільна акустична піна, міцна тканинна обкладинка. Монтаж — кріплення в кути, легко знімні чохли для чищення.",
    },
    {
      id: "absorb-panel-01",
      category: "Absorbers",
      title: "Absorb 50 — Flat Panel",
      price: 45,
      desc:
        "Універсальні поглинаючі панелі для середніх/високих частот — покращують інтеліґібіліті мови та зменшують першу відбиту хвилю.",
      features: ["Товщина: 5 см", "Клас NRC 0.75", "Тканинне покриття"],
      img: "https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?auto=format&fit=crop&w=1200&q=60",
      long:
        "Absorb 50 — тонкі панелі для розміщення на стінах у зоні першого відбиття. Матеріал: акустична вата покрита декоративною тканиною, широка палітра кольорів. Використання: студії, конференц-зали, домашні кінотеатри. Монтаж: кріплення на гак/шпильку.",
    },
    {
      id: "diffuser-01",
      category: "Diffusers",
      title: "Diffuse Q — Wooden Quadrant",
      price: 59,
      desc:
        "Стратегічний розсіювач, що зберігає живість звуку і робить його просторим.",
      features: ["Матеріал: MDF дерево", "Розмір: 30×30 см", "Естетичне оздоблення"],
      img: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=60",
      long:
        "Diffuse Q — розсіювач на основі геометричних елементів, що розбиває енергію відбитого звуку, зберігаючи живість звучання. Ідеальний для концертних залів та домашніх кімнат аудіофілів. Дерев'яне оздоблення доступне в декількох відтінках.",
    },
  ];

  // Оновлені приклади робіт (about-gallery)
  const galleryItems = [
    {
      id: "g1",
      title: "Studio install — warm wood",
      img: "https://images.unsplash.com/photo-1485579149621-3123dd979885?auto=format&fit=crop&w=1400&q=60",
    },
    {
      id: "g2",
      title: "Modern office treatment",
      img: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1400&q=60",
    },
    {
      id: "g3",
      title: "Home cinema panels",
      img: "https://images.unsplash.com/photo-1485579149621-3123dd979885?auto=format&fit=crop&w=1400&q=60",
    },
    {
      id: "g4",
      title: "Podcast booth detail",
      img: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1400&q=60",
    },
  ];

  const [products] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // modal for product details
  const [modal, setModal] = useState<{ open: boolean; product?: Product }>({ open: false });

  // tabs: products + about
  const [activeTab, setActiveTab] = useState<"products" | "about">("products");

  // gallery lightbox inside About
  const [lightbox, setLightbox] = useState<{ open: boolean; index: number }>({ open: false, index: 0 });

  // checkout form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // small toast for added item
  const [toast, setToast] = useState<string | null>(null);

  // hero pulse
  const [accentPulse, setAccentPulse] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setAccentPulse((s) => !s), 1500);
    return () => clearInterval(id);
  }, []);

  // --- localStorage: load cart on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) {
        const parsed: Array<{ id: string; qty: number }> = JSON.parse(raw);
        // rebuild CartItem array by matching ids with initialProducts
        const restored: CartItem[] = parsed
          .map((p) => {
            const found = initialProducts.find((prod) => prod.id === p.id);
            if (!found) return null;
            return { ...found, qty: p.qty };
          })
          .filter(Boolean) as CartItem[];
        if (restored.length) setCart(restored);
      }
    } catch (err) {
      console.warn("Failed to read cart from localStorage", err);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // save cart to localStorage on change
  useEffect(() => {
    try {
      const serial = cart.map((c) => ({ id: c.id, qty: c.qty }));
      localStorage.setItem(LOCAL_KEY, JSON.stringify(serial));
    } catch (err) {
      console.warn("Failed to save cart to localStorage", err);
    }
  }, [cart]);

  // clear toast after timeout
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(id);
  }, [toast]);

  function openModalForProduct(p: Product) {
    setModal({ open: true, product: p });
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    setModal({ open: false });
    document.body.style.overflow = "";
  }

  function addToCart(product: Product) {
    setCart((prev) => {
      const existing = prev.find((p) => p.id === product.id);
      let next;
      if (existing) {
        next = prev.map((p) => (p.id === product.id ? { ...p, qty: p.qty + 1 } : p));
      } else {
        next = [...prev, { ...product, qty: 1 }];
      }
      // toast
      setToast(`${product.title} додано в корзину`);
      return next;
    });
    setDrawerOpen(true);
  }

  function removeFromCart(id: string) {
    setCart((prev) => prev.filter((p) => p.id !== id));
  }

  function changeQty(id: string, delta: number) {
    setCart((prev) =>
      prev
        .map((p) => (p.id === id ? { ...p, qty: Math.max(1, p.qty + delta) } : p))
        .filter(Boolean)
    );
  }

  // totals
  const totalItems = cart.reduce((s, p) => s + p.qty, 0);
  const subtotal = cart.reduce((s, p) => s + p.price * p.qty, 0);

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || cart.length === 0) {
      setMessage("Заповніть ім'я, пошту, телефон і додайте хоча б один товар.");
      return;
    }

    const payload = {
      customer: { name: name.trim(), email: email.trim(), phone: phone.trim(), address: address.trim() },
      items: cart.map((i) => ({ id: i.id, title: i.title, price: i.price, qty: i.qty })),
      total: subtotal,
    };

    try {
      setSending(true);
      setMessage(null);
      const res = await fetch("/api/send-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setCart([]);
        localStorage.removeItem(LOCAL_KEY);
        router.push("/thank-you");
      } else {
        const err = await res.json().catch(() => null);
        setMessage(err?.error || "Сталася помилка при відправці замовлення.");
      }
    } catch (err) {
      setMessage("Помилка мережі. Спробуйте пізніше.");
    } finally {
      setSending(false);
    }
  }

  // gallery helpers
  function openLightbox(index: number) {
    setLightbox({ open: true, index });
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    setLightbox({ open: false, index: 0 });
    document.body.style.overflow = "";
  }
  function nextLightbox() {
    setLightbox((s) => ({ open: true, index: (s.index + 1) % galleryItems.length }));
  }
  function prevLightbox() {
    setLightbox((s) => ({ open: true, index: (s.index - 1 + galleryItems.length) % galleryItems.length }));
  }

  return (
    <div className="tyko-root">
      <header className="tyko-header">
        <div className="tyko-header-inner container">
          <a className="tyko-brand" href="/">Tyko Acoustics</a>

          <nav className="tyko-nav" role="navigation">
            <button className={`tab-btn ${activeTab === "products" ? "active" : ""}`} onClick={() => setActiveTab("products")}>Товари</button>
            <button className={`tab-btn ${activeTab === "about" ? "active" : ""}`} onClick={() => setActiveTab("about")}>Про нас</button>
          </nav>

          <div className="tyko-actions">
            <a className="contact-link" href="https://instagram.com/tyko.acoustics" target="_blank" rel="noreferrer">INSTAGRAM</a>
            <a className="contact-link" href="tel:+380501234567">+380 50 123 4567</a>
            <button className="cart-btn" onClick={() => setDrawerOpen(true)} aria-label="Відкрити корзину">
              🛒 <span className="cart-count">{totalItems}</span>
            </button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="tyko-hero">
        <div className="container hero-inner">
          <div className="hero-left">
            <h1 className={`hero-title ${accentPulse ? "pulse" : ""}`}>Tyko Acoustics — <span>точна акустика</span> для будь-яких просторів</h1>
            <p className="hero-sub">Проєктуємо та виготовляємо акустичні панелі: бас-ловушки, поглинаючі панелі та розсіювачі — для студій, офісів, кінотеатрів і дому.</p>

            <div className="hero-cta">
              <button className="btn primary" onClick={() => setActiveTab("products")}>Переглянути товари</button>
            </div>

            {/* Interesting facts */}
            <div className="facts">
              <h4>Цікаві факти</h4>
              <ul>
                <li><strong>Бас-ловушки</strong> особливо ефективні в кутах — там низькі частоти накопичуються найсильніше.</li>
                <li><strong>НRC</strong> (Noise Reduction Coefficient) — індекс, який показує, скільки звуку панель поглинає; 0.7+ вважається хорошим для студій.</li>
                <li><strong>Розсіювачі</strong> зберігають живість простору, корисні в кімнатах для прослуховування музики.</li>
              </ul>
            </div>
          </div>

          <div className="hero-right">
            <div className="hero-visual">
              <Image src={tyko} alt="Acoustic visual" ></Image>
            </div>
          </div>
        </div>
      </section>

      <main className="container main-content">
        {activeTab === "products" && (
          <>
            <section id="products" className="products-grid">
              {products.map((p) => (
                <article
                  key={p.id}
                  className="product-card vibrant clickable"
                  onClick={() => openModalForProduct(p)}
                >
                  <img src={p.img} alt={p.title} />
                  <div className="product-body">
                    <div className="product-top">
                      <h3>{p.title}</h3>
                      <div className="price">${p.price}</div>
                    </div>

                    <p className="desc">{p.desc}</p>

                    <ul className="features">
                      {p.features.map((f, i) => <li key={i}>{f}</li>)}
                    </ul>

                    <div className="product-actions">
                      <button
                        className="btn primary"
                        onClick={(e) => { e.stopPropagation(); addToCart(p); }}
                      >
                        Додати в корзину
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <section className="education-section">
              <h2>Для чого потрібні акустичні панелі?</h2>
              <div className="education-grid">
                <article className="edu-card">
                  <h4>Поліпшення розбірливості</h4>
                  <p>Панелі поглинають небажані відбиття, що робить мову та вокал чіткішими — це критично для студій, подкастів та переговорних кімнат.</p>
                </article>

                <article className="edu-card">
                  <h4>Контроль низьких частот</h4>
                  <p>Бас-ловушки вирівнюють частоти, що дозволяє отримати більш коректний та прозорий бас у міксі або під час прослуховування.</p>
                </article>

                <article className="edu-card">
                  <h4>Створення простору</h4>
                  <p>Розсіювачі зберігають природну атмосферу кімнати, уникаючи «мертвого» звучання та допомагаючи досягти приємної сцени звуку.</p>
                </article>
              </div>
            </section>
          </>
        )}

        {activeTab === "about" && (
          <section id="about" className="about-section" aria-labelledby="about-title">
            <h2 id="about-title">Про Tyko Acoustics</h2>

            {/* HISTORY */}
            <article className="about-history">
              <h3>Коротка історія звукозапису</h3>
              <p>
                Від перших фонографів до сучасних цифрових студій — технологія звукозапису пройшла величезний шлях.
                З розвитком мікрофонів і записуючої апаратури зросла і вимога до акустики приміщень: правильне звучання тепер починається зі стін.
                Саме акустичні рішення дозволяють отримати чистий, контрольований звук без дорогого пост-продакшну.
              </p>
            </article>

            {/* BENEFITS + URGENCY CTA */}
            <article className="about-benefits">
              <h3>Чому варто встановити акустичні панелі зараз</h3>
              <ul>
                <li><strong>Кращі результати вже за перший день</strong> — відчуєте різницю у чіткості мови та балансі баса.</li>
                <li><strong>Економія часу і грошей</strong> — менше корекцій в міксі і дорожнього монтажу.</li>
                <li><strong>Перевага для професіоналів</strong> — чистий звук підвищує якість контенту та імідж студії.</li>
              </ul>
              <p className="urgent">Акція: безкоштовна консультація та знижка на монтаж при замовленні пакету з 4+ панелей. Обмежена пропозиція.</p>
            </article>

            {/* GALLERY INSIDE ABOUT (lightbox should work) */}
            <h3>Приклади робіт</h3>
            <section className="gallery-grid about-gallery">
              {galleryItems.map((g, i) => (
                <div key={g.id} className="gallery-card" onClick={() => openLightbox(i)}>
                  <img src={g.img} alt={g.title} />
                  <div className="gallery-caption">{g.title}</div>
                </div>
              ))}
            </section>

            {/* NOTE: contacts available only in header + footer */}
            <div className="note-box">
              <p>Щоб зв'язатися — пишіть нам в Instagram або телефонуйте.</p>
            </div>
          </section>
        )}
      </main>

      {/* Product modal */}
      {modal.open && modal.product && (
        <div className="modal-overlay" role="dialog" aria-modal="true" onClick={closeModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>✕</button>
            <div className="modal-grid">
              <div className="modal-media">
                <img src={modal.product.img} alt={modal.product.title} />
              </div>
              <div className="modal-body"> 
                <h3>{modal.product.title}</h3>
                <p className="muted">{modal.product.desc}</p>
                <p>{modal.product.long}</p>

                <h4>Характеристики</h4>
                <ul>
                  {modal.product.features.map((f, i) => <li key={i}>{f}</li>)}
                </ul>

                <div className="modal-actions">
                  <div className="modal-price">Ціна: <strong>${modal.product.price}</strong></div>
                  <div className="modal-buttons">
                    <button
                      className="btn primary"
                      onClick={() => { addToCart(modal.product!); closeModal(); }}
                    >
                      Додати в корзину
                    </button>
                    <button className="btn" onClick={closeModal}>Закрити</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox for gallery */}
      {lightbox.open && (
        <div className="lightbox-overlay" role="dialog" aria-modal="true" onClick={closeLightbox}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button className="lb-close" onClick={closeLightbox}>✕</button>
            <img src={galleryItems[lightbox.index].img} alt={galleryItems[lightbox.index].title} />
            <div className="lb-controls">
              <button onClick={prevLightbox} className="btn">←</button>
              <div className="lb-title">{galleryItems[lightbox.index].title}</div>
              <button onClick={nextLightbox} className="btn">→</button>
            </div>
          </div>
        </div>
      )}

      {/* Cart drawer — persisted in localStorage */}
      <aside className={`cart-drawer ${drawerOpen ? "open" : ""}`} aria-hidden={!drawerOpen}>
        <div className="cart-head">
          <h4>Корзина</h4>
          <button className="btn" onClick={() => setDrawerOpen(false)}>Закрити</button>
        </div>

        <div className="cart-summary">
          <div className="cart-summary-left">Товарів: <strong>{totalItems}</strong></div>
          <div className="cart-summary-right">Разом: <strong>${subtotal.toFixed(2)}</strong></div>
        </div>

        <div className="cart-content">
          {cart.length === 0 && <div className="empty">Корзина порожня</div>}

          {cart.map((item) => (
            <div key={item.id} className="cart-item nice">
              <img className="cart-thumb" src={item.img} alt={item.title} />
              <div className="cart-main">
                <div className="cart-title">{item.title}</div>
                <div className="cart-price-small">${item.price} each</div>

                <div className="qty-row">
                  <button className="qty-btn" onClick={() => changeQty(item.id, -1)} aria-label="Зменшити">−</button>
                  <div className="qty-count">{item.qty}</div>
                  <button className="qty-btn" onClick={() => changeQty(item.id, 1)} aria-label="Збільшити">+</button>
                </div>
              </div>

              <div className="cart-line-sum">${(item.price * item.qty).toFixed(2)}</div>

              <button className="btn remove small" onClick={() => removeFromCart(item.id)}>✕</button>
            </div>
          ))}

          {cart.length > 0 && (
            <form onSubmit={handleSubmitOrder} className="checkout-form">
              <h4>Дані покупця</h4>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Ім'я" required />
              <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" type="email" required />
              <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Телефон" required />
              <input value={address} onChange={e => setAddress(e.target.value)} placeholder="Адреса (необов'язково)" />
              <div className="subtotal">Сума: <strong>${subtotal.toFixed(2)}</strong></div>
              <button className="btn primary" type="submit" disabled={sending}>{sending ? "Надсилаємо..." : "Надіслати замовлення"}</button>
            </form>
          )}

          {message && <div className="cart-message">{message}</div>}
        </div>
      </aside>

      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}

      {/* Footer with contacts */}
      <footer className="tyko-footer">
        <div className="container footer-inner">
          <div>© Tyko.Acoustics</div>
          <div className="footer-contacts contact-card">
            <a href="https://instagram.com/tyko.acoustics" target="_blank" rel="noreferrer">@tyko.acoustics</a>
            <a href="tel:+380501234567">+380 50 123 4567</a>
            <a href="mailto:info@tykoacoustics.com">info@tykoacoustics.com</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
