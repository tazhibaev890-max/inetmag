import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Heart, Minus, Plus, Rotate3D, ShoppingBag, Truck, Undo2 } from 'lucide-react'

const finishes = [
  { name: 'Натуральный ясень', tone: '#c49a6c', cloth: '#d8d0c2' },
  { name: 'Тёмный орех', tone: '#684737', cloth: '#c7b9a7' },
  { name: 'Чёрный дуб', tone: '#262521', cloth: '#d2c8b8' },
]

function ProductViewer({ finish }: { finish: number }) {
  const mountRef = useRef<HTMLDivElement>(null)
  const modelRef = useRef<THREE.Group | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const host = mountRef.current
    if (!host) return
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#f0eee8')
    const camera = new THREE.PerspectiveCamera(34, host.clientWidth / host.clientHeight, 0.1, 1000)
    camera.position.set(58, 44, 72)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(host.clientWidth, host.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    host.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight(0xffffff, 0xb3a995, 2.1))
    const key = new THREE.DirectionalLight(0xfff5e8, 3.2)
    key.position.set(70, 100, 60)
    scene.add(key)
    const fill = new THREE.DirectionalLight(0xe2e9ff, 1.4)
    fill.position.set(-60, 45, -60)
    scene.add(fill)
    const floor = new THREE.Mesh(new THREE.CircleGeometry(70, 80), new THREE.MeshBasicMaterial({ color: '#f0eee8' }))
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -0.5
    scene.add(floor)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.07
    controls.minDistance = 46
    controls.maxDistance = 145
    controls.maxPolarAngle = Math.PI * 0.49
    controls.target.set(0, 26, 0)
    controls.update()
    const resetView = () => {
      camera.position.set(58, 44, 72)
      controls.target.set(0, 26, 0)
      controls.update()
    }
    window.addEventListener('reset-chair-view', resetView)

    new OBJLoader().load('/models/chair.obj', (object) => {
      object.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.material = new THREE.MeshStandardMaterial({ color: finishes[finish].tone, roughness: 0.72, metalness: 0.02 })
        }
      })
      // Source mesh is millimetres and Z-up; orient it upright and center it for the viewer.
      object.rotation.x = -Math.PI / 2
      const box = new THREE.Box3().setFromObject(object)
      const center = box.getCenter(new THREE.Vector3())
      object.position.sub(center)
      object.position.y += 28
      modelRef.current = object
      scene.add(object)
      setReady(true)
    }, undefined, (error) => console.error('Не удалось загрузить OBJ-модель кресла', error))

    let frame = 0
    const render = () => { frame = requestAnimationFrame(render); controls.update(); renderer.render(scene, camera) }
    render()
    const resize = () => {
      if (!host) return
      camera.aspect = host.clientWidth / host.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(host.clientWidth, host.clientHeight)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      controls.dispose()
      window.removeEventListener('reset-chair-view', resetView)
      renderer.dispose()
      host.removeChild(renderer.domElement)
    }
  }, [])

  useEffect(() => {
    modelRef.current?.traverse((child) => {
      if (child instanceof THREE.Mesh) (child.material as THREE.MeshStandardMaterial).color.set(finishes[finish].tone)
    })
  }, [finish])

  return <div className="viewer" ref={mountRef}>
    {!ready && <div className="loading">Готовим модель<span className="loading-dot">…</span></div>}
    <div className="viewer-badge"><span className="live-dot" /> 3D-ПРОСМОТР</div>
    <div className="viewer-hint"><Rotate3D size={15} /> Перетаскивайте, чтобы вращать</div>
    <button className="reset-view" title="Вид спереди" onClick={() => window.dispatchEvent(new Event('reset-chair-view'))}><Undo2 size={17} /></button>
  </div>
}

function App() {
  const [finish, setFinish] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [saved, setSaved] = useState(false)
  const [added, setAdded] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [activeTab, setActiveTab] = useState('Описание')

  return <main>
    <div className="announcement"><span>ДОСТАВКА ПО ВСЕЙ РОССИИ — БЕСПЛАТНО ОТ 50 000 ₽</span><ArrowRight size={14} /></div>
    <header className="site-header">
      <a className="wordmark" href="#top">FORMA<span className="wordmark-dot">.</span></a>
      <nav className="main-nav"><a href="#catalog">Каталог</a><a href="#story">О бренде</a><a href="#journal">Журнал</a></nav>
      <div className="header-actions"><button className="icon-button wishlist-head" aria-label="Избранное"><Heart size={20} /></button><button className="icon-button bag-button" aria-label="Корзина"><ShoppingBag size={20} /><span>Корзина</span>{cartCount > 0 && <i>{cartCount}</i>}</button><button className="menu-toggle">Меню</button></div>
    </header>

    <div className="breadcrumbs"><a href="#home">Главная</a><span>/</span><a href="#catalog">Мебель</a><span>/</span><a href="#chairs">Кресла</a><span>/</span><strong>Luma</strong></div>

    <section className="product-layout" id="top">
      <div className="visual-column">
        <div className="viewer-shell"><ProductViewer finish={finish} /><div className="image-index"><span>01</span><i /> 03</div><div className="vertical-note">ПРЕДМЕТЫ, КОТОРЫЕ ОСТАЮТСЯ</div></div>
        <div className="thumb-row"><button className="thumb active"><span className="thumb-chair chair-a" /><span>01</span></button><button className="thumb"><span className="thumb-chair chair-b" /><span>02</span></button><button className="thumb"><span className="thumb-chair chair-c" /><span>03</span></button><div className="thumb-caption">ДЕТАЛИ В КАЖДОМ УГЛЕ</div></div>
      </div>

      <section className="details">
        <div className="eyebrow"><span>КОЛЛЕКЦИЯ 2025</span><span className="stock"><i /> В НАЛИЧИИ</span></div>
        <p className="product-code">АРТИКУЛ F-2048</p>
        <h1>Luma<span> Lounge Chair</span></h1>
        <p className="subtitle">Тихая архитектура для вашего отдыха.</p>
        <div className="rating"><span className="stars">★★★★★</span><span>4.9</span><a href="#reviews">12 отзывов <ArrowDown size={12} /></a></div>
        <div className="price-row"><strong>84 900 ₽</strong><del>99 900 ₽</del><span className="discount">−15%</span></div>
        <p className="installment">от 7 075 ₽ / мес. при оплате частями</p>
        <div className="rule" />
        <div className="option-heading"><span>Отделка дерева</span><span className="option-current">{finishes[finish].name}</span></div>
        <div className="swatches">{finishes.map((item, i) => <button key={item.name} aria-label={item.name} title={item.name} className={`swatch ${finish === i ? 'selected' : ''}`} style={{ '--swatch': item.tone } as React.CSSProperties} onClick={() => setFinish(i)}>{finish === i && <Check size={15} />}</button>)}</div>
        <p className="fabric-note"><span className="fabric-chip" /> Обивка: букле «Тёплый мел» <button>Изменить</button></p>
        <div className="purchase-row"><div className="quantity"><button aria-label="Уменьшить" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={15} /></button><span>{quantity}</span><button aria-label="Увеличить" onClick={() => setQuantity(quantity + 1)}><Plus size={15} /></button></div><button className={`add-button ${added ? 'added' : ''}`} onClick={() => { setAdded(true); setCartCount(cartCount + quantity); window.setTimeout(() => setAdded(false), 1800) }}>{added ? <><Check size={17} /> Добавлено</> : <>В корзину <ArrowRight size={17} /></>}</button><button className={`favorite-button ${saved ? 'is-saved' : ''}`} aria-label="В избранное" onClick={() => setSaved(!saved)}><Heart size={19} fill={saved ? 'currentColor' : 'none'} /></button></div>
        <div className="delivery"><Truck size={18} /><span><strong>Бесплатная доставка</strong><small>Привезём 14–18 декабря</small></span><ArrowUpRight size={15} className="delivery-arrow" /></div>
        <div className="benefits"><div><span className="benefit-icon">01</span><span>Сделано вручную<br />в России</span></div><div><span className="benefit-icon">02</span><span>Гарантия<br />3 года</span></div><div><span className="benefit-icon">03</span><span>Возврат в течение<br />30 дней</span></div></div>
      </section>
    </section>

    <section className="below-fold" id="story"><div className="section-heading"><div><p className="eyebrow-text">МЕДЛЕННЫЙ ДИЗАЙН · 2025</p><h2>Простота, которую<br />чувствуешь.</h2></div><p>Создано для долгих вечеров, хороших книг<br />и моментов, когда никуда не нужно спешить.</p></div>
      <div className="product-tabs">{['Описание', 'Характеристики', 'Доставка и возврат', 'Отзывы (12)'].map(tab => <button key={tab} className={activeTab === tab ? 'tab-active' : ''} onClick={() => setActiveTab(tab)}>{tab}</button>)}</div>
      <div className="tab-content"><p>{activeTab === 'Характеристики' ? 'Каркас: массив ясеня. Высота: 78 см. Ширина: 68 см. Глубина: 74 см. Высота сиденья: 42 см.' : activeTab === 'Доставка и возврат' ? 'Доставим бесплатно до двери. Если кресло не подойдёт, его можно вернуть в течение 30 дней.' : activeTab.startsWith('Отзывы') ? 'Покупатели отмечают продуманную форму, мягкую посадку и качество отделки.' : 'Luma — кресло с выразительным силуэтом и спокойным характером. Каркас из массива ясеня поддерживает мягкое сиденье, обитое фактурным букле. Каждая деталь создана вручную в небольшой мастерской.'}</p><a href="#more">Узнать больше <ArrowRight size={15} /></a></div>
    </section>
    <footer><a className="wordmark" href="#top">FORMA<span className="wordmark-dot">.</span></a><span>Предметы для жизни</span><a href="#top">Наверх ↑</a></footer>
  </main>
}

export default App
