const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const ease = 'cubic-bezier(.18,.75,.19,1)'
const number = n => String(n).padStart(2, '0')
const modal = $('dialog')

const products = {
  salsiccia: {
    name: 'Salsicce', label: 'La Salsiccia',
    position: '62%'
  },
  luganega: {
    name: 'Luganega', label: 'La luganega',
    position: '76%'
  },
  hamburger: {
    name: 'Hamburger', label: 'Gli hamburger',
    position: '49%'
  },
  spiedini: {
    name: 'Spiedini', label: 'Gli spiedini',
    position: '61%'
  },
  rolle: {
    name: 'Rollè', label: 'Il rollè',
    position: '59%'
  }
}
const slides = all('.piece')
const ids = slides.map(slide => slide.dataset.id)
const step = (index, direction) => (index + direction + ids.length) % ids.length

function play(element, frames, duration = 650) {
  if (!motion.matches) element.animate(frames, { duration, easing: ease })
}

// Vetrina
const home = $('#home')
const stage = $('.stage')
const food = $('.food')
const autoplay = $('.autoplay')
let current = 0
let paused = motion.matches
let timer

const points = Array.from({ length: 60 }, (_, i) => {
  const angle = i * Math.PI / 30
  const radius = i % 2 ? 74 : 80
  return [80 + Math.cos(angle) * radius, 80 + Math.sin(angle) * radius].join(',')
})
$('.scallop').setAttribute('d', 'M' + points.join('L') + 'Z')
const pepper = [
  [1,24,2.4,.4], [-8,40,1.3,1], [6,33,1.1,0], [83,95,2.5,1],
  [89,90,1.5,0], [68,109,1.25,0], [97,14,1.9,.4], [91,6,1.1,.4], [10,104,2.3,1]
]
pepper.forEach(([x, y, d, blur]) => {
  const grain = document.createElement('i')
  grain.style.cssText = 'left:' + x + '%;top:' + y + '%;--w:' + d + '%;--blur:' + blur + 'px'
  $('.seasoning').append(grain)
})

// L’anello del comando segue il tempo effettivo, anche dopo una pausa.
function syncTimer() {
  const inactive = document.documentElement.classList.contains('loading') || document.hidden || modal.open || home.classList.contains('departing') || home.getBoundingClientRect().bottom < innerHeight / 3
  const inspecting = home.querySelector('.piece:focus-visible, .note:focus-visible') ||
    (matchMedia('(hover:hover)').matches && home.querySelector('.piece:hover, .note:hover'))
  if (paused || inactive || inspecting) timer.pause()
  else timer.play()
}
function resetTimer() {
  timer?.cancel()
  timer = $('.timer').animate([{strokeDashoffset:1}, {strokeDashoffset:0}], 6800)
  timer.onfinish = () => change(1)
  syncTimer()
}
function setPaused(value) {
  paused = value
  autoplay.classList.toggle('paused', paused)
  autoplay.setAttribute('aria-label', paused ? 'Avvia carosello' : 'Pausa carosello')
  $('.note span').setAttribute('aria-live', paused ? 'polite' : 'off')
  syncTimer()
}
function change(direction) {
  const previous = slides[current]
  const focused = document.activeElement === previous
  current = step(current, direction)
  const next = slides[current]
  previous.classList.remove('showing')
  previous.inert = true
  next.inert = false
  next.classList.add('showing')
  if (focused) next.focus({preventScroll:true})
  for (const slide of slides) slide.getAnimations().forEach(animation => animation.cancel())
  play(previous, [
    {opacity:1, transform:'none'},
    {opacity:0, transform:'translateX(' + direction * -68 + '%) rotate(' + direction * -24 + 'deg) scale(.5)'}
  ], 420)
  play(next, [
    {opacity:0, transform:'translateX(' + direction * 68 + '%) rotate(' + direction * 24 + 'deg) scale(.58)'},
    {opacity:1, transform:'none'}
  ])
  $('.note span').textContent = products[ids[current]].label
  $('.counter b').textContent = number(current + 1)
  $('.counter span').style.setProperty('--pos', current * 100 + '%')
  drawLabel()
  play($('.seal'), [{transform:'rotate(-65deg) scale(.3)'}, {transform:'rotate(5deg) scale(1.05)',offset:.7}, {transform:'none'}])
  all('.seasoning i').forEach((el,i) => play(el, [
    {translate:(i % 2 ? 60 : -60) + 'px ' + (i % 3 ? 80 : -80) + 'px',opacity:0},
    {translate:'0 0',opacity:1}
  ], 550 + i * 40))
  resetTimer()
}

function drawLabel() {
  play($('.note path'), [{strokeDashoffset:1}, {strokeDashoffset:0}], 950)
  play($('.note span'), [{opacity:0,translate:'0 12px'}, {opacity:1,translate:'0 0'}])
}

resetTimer()
setPaused(paused)
autoplay.onclick = () => setPaused(!paused)
motion.onchange = () => setPaused(motion.matches)
document.addEventListener('visibilitychange', syncTimer)
new IntersectionObserver(syncTimer, {threshold:[0, .35, .5]}).observe(home)
for (const el of [food, $('.note')]) {
  for (const event of ['pointerenter', 'pointerleave', 'focusin', 'focusout']) {
    el.addEventListener(event, () => requestAnimationFrame(syncTimer))
  }
}
$('.controls .prev').onclick = () => change(-1)
$('.controls .next').onclick = () => change(1)
$('.note').onclick = () => openProduct(ids[current])

let start = null
let dx = 0
function position(x, y, r) {
  if (motion.matches) return
  stage.style.setProperty('--x', x + 'px')
  stage.style.setProperty('--y', y + 'px')
  stage.style.setProperty('--r', r + 'deg')
}
home.onpointermove = event => {
  if (start !== null) {
    dx = event.clientX - start
    position(dx * .7, 0, dx * .055)
  } else if (event.pointerType === 'mouse') {
    const x = event.clientX / innerWidth - .5
    position(x * 26, (event.clientY / innerHeight - .5) * 24, x * 5)
  }
}
home.onpointerleave = () => { if (start === null) position(0,0,0) }
food.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0) return
  start = event.clientX
  dx = 0
  event.target.setPointerCapture(event.pointerId)
  food.classList.add('held')
}
food.onpointerup = food.onpointercancel = event => {
  if (start === null) return
  if (event.type === 'pointerup' && Math.abs(dx) > 40) change(dx < 0 ? 1 : -1)
  start = null
  food.classList.remove('held')
  position(0,0,0)
}
food.onclick = event => {
  if (!event.detail || Math.abs(dx) < 9) openProduct(ids[current])
}

// Schede
// Ogni scheda ha una foto indipendente, con il ritaglio già impostato.
const portraits = new Map()
function productPhoto(id, priority) {
  let photo = portraits.get(id)
  if (!photo) {
    photo = new Image()
    const source = slides[ids.indexOf(id)].querySelector('img')
    photo.alt = source.alt
    photo.hidden = true
    photo.onload = () => {
      photo.hidden = false
      if (photo.isConnected) $('.portrait .loader')?.remove()
    }
    photo.style.objectPosition = 'center ' + products[id].position
    photo.onerror = () => {
      portraits.delete(id)
      photo.onerror = photo.onload
      photo.style.objectFit = 'contain'
      photo.src = source.src
    }
    photo.fetchPriority = priority
    photo.src = 'assets/scheda-' + id + '.webp'
    portraits.set(id, photo)
  }
  return photo
}

const photoLoader = $('.loader').cloneNode(true)
photoLoader.hidden = false
let loaderTimer
let opened = 0
function showProduct(index) {
  opened = index
  const id = ids[opened]
  const product = products[id]
  const frame = $('.portrait')
  const photo = productPhoto(id, 'high')
  clearTimeout(loaderTimer)
  frame.replaceChildren(photo)
  // Evita un lampo del logo per le foto già in cache.
  if (photo.hidden) {
    loaderTimer = setTimeout(() => {
      if (modal.open && photo.hidden && frame.contains(photo)) frame.append(photoLoader)
    }, 150)
  }
  $('#product-name').textContent = product.name
  for (const text of all('dialog [data-product]')) text.hidden = text.dataset.product !== id
  $('.browse span').textContent = number(index + 1) + ' / ' + number(ids.length)
  $('dialog a').href = 'mailto:info@adriasal.it?subject=' + encodeURIComponent('Informazioni su ' + product.name)
  modal.scrollTop = 0
  play($('.description'), [{opacity:0,translate:'0 10px'}, {opacity:1,translate:'0 0'}], 420)
}
function openProduct(id) {
  showProduct(ids.indexOf(id))
  modal.showModal()
  syncTimer()
  play(modal, [{opacity:0,transform:'translateY(35px) scale(.97)'}, {opacity:1,transform:'none'}], 400)
}
$('dialog .prev').onclick = () => showProduct(step(opened,-1))
$('dialog .next').onclick = () => showProduct(step(opened,1))
$('.close').onclick = () => modal.close()
modal.onclose = () => {
  selectCut(null)
  syncTimer()
}
modal.onclick = event => {
  if (event.target !== modal) return
  const rect = modal.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.close()
}

// Tagliere. Le aree sensibili restano ferme, si muovono solo le copie ritagliate.
const board = $('.board')
const cuts = {
  salsiccia: [662,890],
  piccante: [254,736],
  luganega: [679,165],
  hamburger: [302,397],
  spiedini: [1172,777],
  rolle: [745,498],
  fegatini: [1202,352]
}
const labels = {salsiccia:'Salsiccia classica', piccante:'Salsiccia piccante', fegatini:'Fegatini'}
const choices = new Map()
const zones = new Map()
let selected = null
const cardFor = id => id === 'piccante' ? 'salsiccia' : id
const nameFor = id => labels[id] || products[id].name

function selectCut(id, preview = false) {
  $('.selection').classList.toggle('preview', preview)
  if (selected === id) return
  selected = id
  board.classList.toggle('exploring', !!id)
  for (const [key, {zone, lift}] of zones) {
    lift.classList.remove('landing')
    zone.classList.toggle('active', key === id)
    lift.classList.toggle('active', key === id)
    zone.setAttribute('aria-pressed', key === id)
  }
  for (const [key, button] of choices) button.classList.toggle('active', key === cardFor(id))
  $('#hint').hidden = !!id
  $('.selection').hidden = !id
  if (!id) return
  $('.selection span').textContent = nameFor(id)
  $('.action-hint').textContent = id === 'fegatini' ? 'Clicca per informazioni' : 'Clicca sul prodotto per la scheda'
  $('.details').hidden = id === 'fegatini'
  $('.ask').hidden = id !== 'fegatini'
}
function svgChild(parent, tag, attrs) {
  const child = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [key, value] of Object.entries(attrs)) child.setAttribute(key, value)
  parent.append(child)
  return child
}
for (const [id, [x, y]] of Object.entries(cuts)) {
  const href = '#cut-' + id
  const clip = svgChild($('#cuts'), 'clipPath', {id:'mask-' + id})
  svgChild(clip, 'use', {href})
  const lift = svgChild($('.lifts'), 'g', {class:'lift'})
  lift.style.transformOrigin = x + 'px ' + y + 'px'
  lift.style.setProperty('--tx', (724 - x) * .14 + 'px')
  lift.style.setProperty('--ty', (543 - y) * .14 + 'px')
  svgChild(lift, 'use', {href:'#tagliere', 'clip-path':'url(#mask-' + id + ')'})
  const zone = svgChild($('.zones'), 'g', {
    class:'zone', role:'button', tabindex:0, 'aria-label':nameFor(id), 'aria-pressed':false
  })
  svgChild(zone, 'use', {href})
  svgChild(zone, 'use', {href:'#mark', x, y, class:'marker'})
  zones.set(id, {zone, lift})
  zone.onpointermove = event => {
    if (event.pointerType === 'mouse' && document.activeElement !== $('.ask')) selectCut(id, true)
  }
  zone.onfocus = () => { if (zone.matches(':focus-visible')) selectCut(id) }
  zone.onclick = () => {
    if (selected !== id) selectCut(id)
    else if (id === 'fegatini') {
      selectCut(id)
      $('.ask').focus({preventScroll:true})
    }
    else openProduct(cardFor(id))
  }
  zone.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      zone.onclick()
    }
  }
}
board.onclick = event => { if (event.target.id === 'tagliere') selectCut(null) }
$('figure').onpointerleave = event => {
  if (event.pointerType === 'mouse' && !modal.open) selectCut(null)
}
$('.details').onclick = () => openProduct(cardFor(selected))
$('.reset').onclick = () => selectCut(null)

// I link funzionano anche senza JavaScript e in una nuova scheda.
for (const link of all('.choices a')) {
  const id = link.dataset.id
  link.onpointermove = event => { if (event.pointerType === 'mouse') selectCut(id, true) }
  link.onfocus = () => { if (link.matches(':focus-visible')) selectCut(id) }
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0 || !modal.showModal) return
    event.preventDefault()
    selectCut(id)
    openProduct(id)
  }
  choices.set(id, link)
}
$('.choices').onpointerleave = event => {
  if (event.pointerType === 'mouse' && !modal.open) selectCut(null)
}
$('.catalog').onfocusout = event => {
  if (event.relatedTarget && !$('.catalog').contains(event.relatedTarget) && !modal.open) selectCut(null)
}

function menu(open) {
  $('#menu').setAttribute('aria-expanded', open)
  $('#links').classList.toggle('open', open)
}
$('#menu').onclick = () => menu(!$('#links').classList.contains('open'))
document.addEventListener('click', event => {
  if (!event.target.closest('#menu')) menu(false)
  if (!event.target.closest('.catalog,dialog')) selectCut(null)
})
document.addEventListener('keydown', event => {
  if (document.documentElement.classList.contains('loading')) return
  if (event.key === 'Escape' && !modal.open) {
    if ($('#links').classList.contains('open')) $('#menu').focus()
    menu(false)
    selectCut(null)
  }
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
  const direction = event.key === 'ArrowRight' ? 1 : -1
  if (modal.open) showProduct(step(opened, direction))
  else if (scrollY < home.offsetHeight / 2 && !$('.catalog').contains(document.activeElement)) change(direction)
})

const landscape = $('.land')
const panorama = $('.panorama')

// Il volo segue lo scorrimento nativo del link. Se viene interrotto, si torna alla vetrina.
function flyToBoard(event) {
  if (motion.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || $('.flight')) return
  const start = food.getBoundingClientRect()
  const boardBox = board.getBoundingClientRect()
  const remaining = $('#prodotti').getBoundingClientRect().top
  const id = ids[current]
  const [x, y] = cuts[id]
  const targetX = boardBox.left + x * boardBox.width / 1448
  const targetY = boardBox.top - remaining + y * boardBox.height / 1086
  if (start.top < 0 || targetY > innerHeight || remaining <= 0) return

  const flight = document.createElement('div')
  flight.className = 'piece flight'
  flight.dataset.id = id
  flight.append(slides[current].querySelector('img').cloneNode())
  document.body.append(flight)
  const scale = zones.get(id).zone.getBBox().width * boardBox.width / 1448 / start.width
  const dx = targetX - start.left - start.width / 2
  const dy = targetY - start.top - start.height / 2
  flight.style.cssText = 'left:' + start.left + 'px;top:' + start.top + 'px;width:' + start.width + 'px;height:' + start.height + 'px'
  home.classList.add('departing')
  syncTimer()

  const startY = scrollY
  let timeout
  function finish() {
    clearTimeout(timeout)
    window.removeEventListener('scroll', follow)
    flight.remove()
    home.classList.remove('departing')
    syncTimer()
  }
  function follow() {
    clearTimeout(timeout)
    const t = Math.max(0, Math.min(1, (scrollY - startY) / remaining))
    const arc = Math.sin(t * Math.PI)
    flight.style.translate = dx * t + 'px ' + (dy * t - arc * 84) + 'px'
    flight.style.rotate = arc * -18 + 'deg'
    flight.style.scale = 1 + (scale - 1) * t
    flight.style.opacity = Math.min(1, (1 - t) * 4)
    if (t >= .995) {
      finish()
      if (!selected) {
        const {lift} = zones.get(id)
        lift.classList.add('landing')
        setTimeout(() => lift.classList.remove('landing'), 520)
      }
    } else timeout = setTimeout(finish, 180)
  }
  window.addEventListener('scroll', follow, {passive:true})
  timeout = setTimeout(finish, 800)
}
all('a[href="#prodotti"]').forEach(link => link.addEventListener('click', flyToBoard))

function scrollFrame() {
  if (motion.matches) return
  const pos = landscape.getBoundingClientRect().top / innerHeight
  if (pos > -1 && pos < 1.5) panorama.style.transform = 'translateX(' + (pos - .5) * 4 + 'vw)'
  if (scrollY <= home.offsetHeight) {
    $('h1').style.transform = 'translateY(' + scrollY * .18 + 'px)'
    food.style.rotate = scrollY * -.022 + 'deg'
  }
}
window.addEventListener('scroll', scrollFrame, {passive:true})
scrollFrame()

// Su una connessione lenta tieni il prodotto in posizione anche dopo il limite del loader.
async function preparePhoto(photo) {
  const preview = photo.cloneNode()
  function showPreview() {
    preview.src = 'assets/anteprima-salsiccia.webp'
    photo.replaceWith(preview)
  }
  const slow = setTimeout(showPreview, 1600)
  try {
    await photo.decode()
    if (preview.isConnected) preview.replaceWith(photo)
  } catch {
    if (photo.isConnected) showPreview()
    await preview.decode()
  } finally {
    clearTimeout(slow)
  }
}

async function revealHome() {
  const root = document.documentElement
  if (!root.classList.contains('loading')) return
  // Attendi solo le risorse della prima schermata. Un singolo errore non blocca le altre.
  await Promise.allSettled([
    document.fonts.load('800 100px "Abhaya Libre"'),
    document.fonts.load('23px Anton'),
    document.fonts.load('800 16px DM'),
    document.fonts.load('27px Hand'),
    preparePhoto($('.piece.showing img')),
    $('.loader img').decode(),
    ...$('.loader').getAnimations({subtree:true}).map(animation => animation.finished)
  ])
  if (root.classList.contains('loading')) {
    root.classList.remove('loading')
    drawLabel()
  }
  syncTimer()
}
revealHome().then(() => {
  if (navigator.connection?.saveData) return
  for (const id of ids) productPhoto(id, 'low')
})

const underline = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      play(entry.target, [{clipPath:'inset(0 100% 0 0)'}, {clipPath:'inset(0)'}], 1050)
      underline.unobserve(entry.target)
    }
  }
})
all('.under svg').forEach(stroke => underline.observe(stroke))
