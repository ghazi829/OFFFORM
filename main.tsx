import { useEffect, useId, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { Instagram, ArrowDown, Menu, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import ClothingRailHero, { GarmentPreview } from './components/ui/product-rail-gallery';
import { collection } from './catalog';
import './styles.css';

const theme = createTheme({
  palette: { primary: { main: '#dfff72', contrastText: '#171914' } },
  typography: { fontFamily: 'DM Sans, Arial, sans-serif', button: { textTransform: 'none', fontWeight: 700 } },
  shape: { borderRadius: 4 },
});
const featured = [collection[0], collection[3], collection[4], collection[2]];
const storageKey = 'offform-bag';
const price = (tag?: string) => Number(tag?.replace('$', '') ?? 0);

const sizes = ['XS', 'S', 'M', 'L', 'XL'];
const variants = collection.flatMap(item => sizes.map(size => ({ ...item, size, id: item.id + '/' + size })));

function readBag(): Record<string, number> {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    const restored: Record<string, number> = {};
    for (const { id } of variants) {
      const quantity = saved[id] ?? (id.endsWith('/M') ? saved[id.split('/')[0]] : 0);
      if (Number.isSafeInteger(quantity) && quantity > 0) restored[id] = quantity;
    }
    return restored;
  } catch { return {}; }
}

function Purchase({ item, add }: { item: typeof collection[number], add: (id: string) => void }) {
  const [size, setSize] = useState('');
  return <fieldset className="purchase"><legend>Available sizes</legend>
    <div>{sizes.map(value => <button type="button" key={value} aria-pressed={size === value} onClick={() => setSize(value)}>{value}</button>)}</div>
    <Button variant="contained" disabled={!size} onClick={() => add(item.id + '/' + size)}>Add to bag · {item.tag}</Button>
  </fieldset>;
}
function App() {
  const [bag, setBag] = useState(readBag);
  const [drawer, setDrawer] = useState<'bag' | 'menu' | 'checkout' | 'confirmed' | 'size' | null>(null);
  const [selected, setSelected] = useState(collection[0]);
  const [receipt, setReceipt] = useState("");
  const reduceMotion = useReducedMotion();
  const drawerTitle = useId();
  const count = Object.values(bag).reduce((total, quantity) => total + quantity, 0);
  const bagItems = variants.filter(({ id }) => bag[id]);
  const subtotal = bagItems.reduce((total, item) => total + bag[item.id] * price(item.tag), 0);

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(bag)); } catch { /* Private browsing may restrict storage. */ }
  }, [bag]);

  function adjust(id: string, amount: number) {
    setBag((current) => {
      const next = { ...current };
      const quantity = (next[id] ?? 0) + amount;
      if (quantity > 0) next[id] = quantity;
      else delete next[id];
      return next;
    });
  }

  const links = [
    { href: '#collection', label: 'New arrivals' },
    { href: '#rail', label: 'The rail' },
    { href: '#studio', label: 'Studio' },
  ];

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="announcement"><span /> THE EVERYDAY EDIT IS HERE</div>
      <header className="site-header">
        <IconButton className="mobile-menu" aria-label="Open navigation" onClick={() => setDrawer('menu')}><Menu size={23} /></IconButton>
        <a href="#" className="wordmark" aria-label="Offform Studio home">OFFFORM<span>.</span></a>
        <nav aria-label="Main navigation">{links.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}</nav>
        <button className="bag-trigger" aria-label={`Open bag, ${count} items`} onClick={() => setDrawer('bag')}>
          <ShoppingBag size={19} strokeWidth={1.65} /><span>Bag</span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={count} className="bag-count" initial={reduceMotion ? false : { opacity: 0, y: -7 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: 7 }}>{count}</motion.span>
          </AnimatePresence>
        </button>
      </header>
      <main id="main">
        <section className="hero" aria-labelledby="hero-heading">
          <img className="campaign" src="/images/campaign.jpg" alt="Two models wearing oversized streetwear in an olive-toned studio" fetchPriority="high" />
          <div className="hero-inner">
            <p className="eyebrow"><span /> OFFFORM STUDIO / THE EVERYDAY EDIT</p>
            <h1 id="hero-heading" aria-label="Good clothes. No rules.">
              {['Good clothes.', 'No rules.'].map((line, index) => (
                <motion.span key={line} aria-hidden="true"
                  initial={reduceMotion ? false : { opacity: 0, filter: 'blur(9px)', y: 14 }}
                  animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                  transition={{ duration: 0.65, delay: reduceMotion ? 0 : index * 0.14 }}
                >{line}</motion.span>
              ))}
            </h1>
            <p className="intro">Easy layers and everyday staples. Wear them your way.</p>
            <Button className="shop-button" variant="contained" disableElevation href="#collection">Shop the edit</Button>
          </div>
          <a className="scroll-link" href="#rail" aria-label="Explore the clothing rail"><ArrowDown size={20} /></a>
        </section>

        <section id="rail" className="rail-section" aria-labelledby="rail-heading">
          <div className="rail-heading">
            <p className="eyebrow"><span /> THE FITTING ROOM</p>
            <h2 id="rail-heading">On the rail.</h2>
            <p>Slide the hangers, or select a piece to see it up close.</p>
          </div>
          <ClothingRailHero items={collection} renderPurchase={(item, close) => <Purchase key={item.id} item={item} add={id => { close(); adjust(id, 1); setDrawer("bag"); }} />} hanger="none" caption="Explore the everyday edit" />
        </section>

        <section id="collection" className="collection-section" aria-labelledby="collection-heading">
          <div className="section-heading">
            <div><p className="eyebrow"><span /> THE EVERYDAY EDIT</p><h2 id="collection-heading">New arrivals.</h2></div>
            <a className="text-link" href="#rail">Browse the full rail</a>
          </div>
          <div className="product-grid">
            {featured.map((item) => (
              <article className="product-card" key={item.id}>
                <div className="product-image"><GarmentPreview item={item} />
                  <IconButton className="quick-add" aria-label={`Add ${item.name} to bag`} onClick={() => { setSelected(item); setDrawer('size'); }}><Plus size={21} /></IconButton>
                </div>
                <div className="product-meta"><h3>{item.name}</h3><span>{item.tag}</span></div>
              </article>
            ))}
          </div>
        </section>
        <section className="fit-guide"><h2>Fit &amp; sizing</h2><details><summary>How should I choose a fit?</summary><p>Open a garment on the rail to check its cut. Regular-fit pieces follow the body more closely. Oversized cuts give you extra room for layering.</p></details><details><summary>How can I compare pieces?</summary><p>Turn each garment to inspect its front and back. Check the product notes for fabric weight, shoulder shape and finishing details before choosing a size.</p></details></section>
        <section id="social" className="social-section" aria-labelledby="social-heading">
          <div><h2 id="social-heading">Follow OFFFORM.</h2>
            <p>Find outfit reels, collection photos, and styling videos on our social channels.</p>
          </div>
          <ul className="social-profiles">
            {[
              { name: 'Instagram', content: 'Reels & lookbook photos', url: import.meta.env.VITE_INSTAGRAM_PROFILE },
              { name: 'Facebook', content: 'Collection photos & updates', url: import.meta.env.VITE_FACEBOOK_PROFILE },
              { name: 'TikTok', content: 'Styling videos & outfit ideas', url: import.meta.env.VITE_TIKTOK_PROFILE },
            ].map(({ name, content, url }) => (
              <li key={name}><h3 className="social-title">{name === 'Instagram' ? <Instagram size={24} aria-hidden="true" /> : <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d={name === 'Facebook' ? 'M24 12a12 12 0 1 0-13.875 11.855v-8.386H7.078V12h3.047V9.356c0-3.007 1.792-4.669 4.533-4.669 1.313 0 2.686.235 2.686.235v2.953h-1.513c-1.491 0-1.956.925-1.956 1.874V12h3.328l-.532 3.469h-2.796v8.386A12.003 12.003 0 0 0 24 12Z' : 'M16.7 1c.3 3.1 2.1 5.1 5.3 5.4v4a10 10 0 0 1-5.3-1.6v7.6a7.5 7.5 0 1 1-6.5-7.4v4.1a3.5 3.5 0 1 0 2.4 3.3V1Z'} /></svg>}{name}</h3><p>{content}</p>
                {url ? <a href={url} target="_blank" rel="noopener noreferrer">Follow on {name}</a> : <small>Profile coming soon</small>}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer id="studio">
        <div><a href="#" className="wordmark">OFFFORM<span>.</span></a><p>Everyday streetwear and easy layers.</p></div>
        <a className="text-link" href="#collection">Explore the collection</a>
      </footer>

      <Drawer open={drawer !== null} anchor={drawer === 'menu' ? 'left' : 'right'} onClose={() => setDrawer(null)}
        slotProps={{ paper: { role: 'dialog', 'aria-modal': true, 'aria-labelledby': drawerTitle } }}>
        <div className="drawer-inner">
          <div className="drawer-top"><h2 id={drawerTitle}>{drawer === 'menu' ? 'Menu' : drawer === 'checkout' ? 'Checkout' : drawer === 'confirmed' ? 'Order confirmation' : drawer === 'size' ? selected.name : 'Your bag'}</h2>
            <IconButton aria-label="Close panel" onClick={() => setDrawer(null)}><X size={22} /></IconButton></div>
          {drawer === 'size' ? <Purchase key={selected.id} item={selected} add={id => { adjust(id, 1); setDrawer('bag'); }} /> :
          drawer === 'confirmed' ? <div className="empty-bag"><strong>Demo order placed</strong><p>{receipt}</p><p>No payment was collected. This demo does not ship products.</p><Button color="inherit" href="#collection" onClick={() => setDrawer(null)}>Continue shopping</Button></div> :
          drawer === 'checkout' ? <form className="checkout" onSubmit={event => { event.preventDefault(); setReceipt('Order ' + crypto.randomUUID().slice(0,8).toUpperCase() + ' · ' + count + ' item(s) · $' + subtotal.toFixed(2)); setBag({}); setDrawer('confirmed'); }}>
            <p>Test checkout using sample delivery details. No payment is required.</p>
            {['Full name','Email','Street address','City','Postal code'].map(label => <label key={label}>{label}<input required type={label === 'Email' ? 'email' : 'text'} /></label>)}
            <p>Delivery · Free demo shipping</p><strong>Total · ${subtotal.toFixed(2)}</strong>
            <Button type="submit" variant="contained">Place demo order</Button><Button color="inherit" onClick={() => setDrawer('bag')}>Back to bag</Button>
          </form> : drawer === 'menu' ? (
            <nav className="drawer-nav" aria-label="Mobile navigation">{links.map(({ href, label }) => <a key={href} href={href} onClick={() => setDrawer(null)}>{label}</a>)}</nav>
          ) : bagItems.length === 0 ? (
            <div className="empty-bag"><p>Your bag is empty.</p><Button variant="contained" disableElevation onClick={() => setDrawer(null)} href="#collection">Explore the edit</Button></div>
          ) : (
            <>
              <ul className="bag-items">{bagItems.map((item) => (
                <li key={item.id}>
                  <div><strong>{item.name}</strong><p>Size {item.size} · {item.tag} each</p></div>
                  <div className="quantity">
                    <IconButton size="small" aria-label={`Remove one ${item.name}`} onClick={() => adjust(item.id, -1)}><Minus size={16} /></IconButton>
                    <span>{bag[item.id]}</span>
                    <IconButton size="small" aria-label={`Add one ${item.name}`} onClick={() => adjust(item.id, 1)}><Plus size={16} /></IconButton>
                  </div>
                </li>
              ))}</ul>
              <div className="subtotal"><strong>Subtotal</strong><span>{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(subtotal)}</span></div>
              <Button variant="contained" fullWidth onClick={() => setDrawer("checkout")}>Continue to checkout</Button>
            </>
          )}
        </div>
      </Drawer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<ThemeProvider theme={theme}><App /></ThemeProvider>);









