import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import * as THREE from 'three'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { ArrowDown, ArrowRight, Check, Heart, Minus, Plus, Rotate3D, ShoppingBag, Truck, Undo2 } from 'lucide-react'

const finishes = [
  { name: 'Светлый ясень', tone: '#b58c64' },
  { name: 'Тёмный орех', tone: '#684737' },
  { name: 'Чёрный дуб', tone: '#262521' },
]
const tabs = ['Описание', 'Характеристики', 'Доставка']

function ProductViewer({ finish }: { finish: number }) {
  const mountRef = useRef<HTMLDivElement>(null)
  const modelRef = useRef<THREE.Group | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const host = mountRef.current
    if (!host) return
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#e9e6df')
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
        if (child instanceof THREE.Mesh) child.material = new THREE.MeshStandardMaterial({ color: finishes[finish].tone, roughness: 0.72, metalness: 0.02 })
      })
      object.rotation.x = -Math.PI / 2
      const box = new THREE.Box3().setFromObject(object)
      const center = box.getCenter(new THREE.Vector3())
      object.position.sub(center)
      object.position.y += 28
      modelRef.current = object
      scene.add(object)
      setReady(true)
    }, undefined, (error) => console.error('Не удалось загрузить 3D-модель кресла', error))
    let frame = 0
    const render = () => { frame = requestAnimationFrame(render); controls.update(); renderer.render(scene, camera) }
    render()
    const resize = () => {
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
      if (renderer.domElement.parentElement === host) host.removeChild(renderer.domElement)
    }
  }, [])

  useEffect(() => {
    modelRef.current?.traverse((child) => {
      if (child instanceof THREE.Mesh) (child.material as THREE.MeshStandardMaterial).color.set(finishes[finish].tone)
    })
  }, [finish])

  return <div className="viewer" ref={mountRef}>
    {!ready && <div className="loading">Загружаем модель…</div>}
    <div className="viewer-label"><span /> Luma · 3D-модель</div>
    <div className="viewer-hint"><Rotate3D size={15} /> Перетащите, чтобы повернуть</div>
    <button className="reset-view" title="Вернуть исходный вид" aria-label="Вернуть исходный вид" onClick={() => window.dispatchEvent(new Event('reset-chair-view'))}><Undo2 size={17} /></button>
  </div>
}

function App() {
  const [finish, setFinish] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [saved, setSaved] = useState(false)
  const [added, setAdded] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [activeTab, setActiveTab] = useState(tabs[0])

  const tabContent = activeTab === 'Характеристики'
    ? 'Каркас — массив ясеня. Высота — 78 см, ширина — 68 см, глубина — 74 см. Высота сиденья — 42 см.'
    : activeTab === 'Доставка'
      ? 'Доставляем до двери. Срок и стоимость зависят от города — уточните их при оформлении заказа.'
      : 'Кресло Luma с деревянным каркасом и мягким сиденьем. Выберите оттенок дерева, чтобы посмотреть его на модели.'

  return <main>
    <div className="announcement">Доставка по России · условия зависят от адреса</div>
    <header className="site-header">
      <a className="wordmark" href="#top">FORMA<span>.</span></a>
      <nav className="main-nav"><a href="#catalog">Каталог</a><a href="#story">О кресле</a><a href="#details">Характеристики</a></nav>
      <div className="header-actions"><button className={`icon-button wishlist-head ${saved ? 'is-saved' : ''}`} aria-label="В избранное" onClick={() => setSaved(!saved)}><Heart size={19} fill={saved ? 'currentColor' : 'none'} /></button><button className="icon-button bag-button" aria-label="Корзина"><ShoppingBag size={19} /><span>Корзина</span>{cartCount > 0 && <i>{cartCount}</i>}</button><button className="menu-toggle">Меню</button></div>
    </header>

    <div className="breadcrumbs"><a href="#top">Главная</a><span>/</span><a href="#catalog">Мебель</a><span>/</span><strong>Кресло Luma</strong></div>

    <section className="product-layout" id="top">
      <div className="visual-column">
        <div className="viewer-shell"><ProductViewer finish={finish} /><div className="image-index">Вращайте модель мышью</div></div>
        <p className="visual-caption">Модель в оттенке «{finishes[finish].name.toLowerCase()}»</p>
      </div>

      <section className="details" id="catalog">
        <p className="product-code">КРЕСЛО · FORMA 01</p>
        <h1>Luma</h1>
        <p className="subtitle">Кресло для чтения и долгих вечеров дома.</p>
        <div className="price-row"><strong>84 900 ₽</strong></div>
        <div className="rule" />
        <div className="option-heading"><span>Оттенок дерева</span><span className="option-current">{finishes[finish].name}</span></div>
        <div className="swatches">{finishes.map((item, i) => <button key={item.name} aria-label={item.name} title={item.name} className={`swatch ${finish === i ? 'selected' : ''}`} style={{ '--swatch': item.tone } as CSSProperties} onClick={() => setFinish(i)}>{finish === i && <Check size={14} />}</button>)}</div>
        <div className="purchase-row"><div className="quantity"><button aria-label="Уменьшить количество" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={15} /></button><span>{quantity}</span><button aria-label="Увеличить количество" onClick={() => setQuantity(quantity + 1)}><Plus size={15} /></button></div><button className={`add-button ${added ? 'added' : ''}`} onClick={() => { setAdded(true); setCartCount(cartCount + quantity); window.setTimeout(() => setAdded(false), 1600) }}>{added ? <><Check size={17} /> Добавлено</> : <>Добавить в корзину <ArrowRight size={17} /></>}</button><button className={`favorite-button ${saved ? 'is-saved' : ''}`} aria-label="В избранное" onClick={() => setSaved(!saved)}><Heart size={19} fill={saved ? 'currentColor' : 'none'} /></button></div>
        <div className="delivery"><Truck size={18} /><span><strong>Доставка до двери</strong><small>Срок и стоимость — при оформлении</small></span><ArrowRight size={15} className="delivery-arrow" /></div>
        <p className="small-note">Массив ясеня · мягкое сиденье · 3 оттенка</p>
      </section>
    </section>

    <section className="below-fold" id="story"><div className="section-heading"><div><p className="eyebrow-text">ФОРМА И МАТЕРИАЛЫ</p><h2>Кресло Luma</h2></div><p>Спокойный силуэт и прочный деревянный каркас.<br />Посмотрите модель со всех сторон.</p></div>
      <div className="product-tabs" id="details">{tabs.map(tab => <button key={tab} className={activeTab === tab ? 'tab-active' : ''} onClick={() => setActiveTab(tab)}>{tab}</button>)}</div>
      <div className="tab-content"><p>{tabContent}</p><a href="#top">К модели <ArrowDown size={14} /></a></div>
    </section>
    <footer><a className="wordmark" href="#top">FORMA<span>.</span></a><span>Мебель для дома</span><a href="#top">Наверх ↑</a></footer>
  </main>
}

export default App
