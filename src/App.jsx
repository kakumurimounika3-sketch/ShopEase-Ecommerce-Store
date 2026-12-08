
import './App.css'
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useParams
} from 'react-router-dom'
import { useEffect, useState } from 'react'

const API = 'https://dummyjson.com/products?limit=0'

function App() {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('shopease-cart')) || []
    } catch {
      return []
    }
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('default')

  useEffect(() => {
    fetch(API)
      .then(response => {
        if (!response.ok) throw new Error('Failed to load products')
        return response.json()
      })
      .then(data => setProducts(data.products || []))
      .catch(() => setError('Unable to load products. Please try again.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    localStorage.setItem('shopease-cart', JSON.stringify(cart))
  }, [cart])

  function addToCart(product) {
    setCart(previous => {
      const existing = previous.find(item => item.id === product.id)

      if (existing) {
        return previous.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [...previous, { ...product, quantity: 1 }]
    })
  }

  function changeQuantity(id, amount) {
    setCart(previous =>
      previous
        .map(item =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter(item => item.quantity > 0)
    )
  }

  function removeFromCart(id) {
    setCart(previous => previous.filter(item => item.id !== id))
  }

  const categories = [...new Set(products.map(item => item.category))].sort()

  let filteredProducts = products.filter(product => {
    const keyword = search.toLowerCase().trim()

    const matchesSearch =
      product.title.toLowerCase().includes(keyword) ||
      product.description.toLowerCase().includes(keyword)

    const matchesCategory =
      category === 'all' || product.category === category

    return matchesSearch && matchesCategory
  })

  if (sort === 'low') {
    filteredProducts.sort((a, b) => a.price - b.price)
  } else if (sort === 'high') {
    filteredProducts.sort((a, b) => b.price - a.price)
  } else if (sort === 'rating') {
    filteredProducts.sort((a, b) => b.rating - a.rating)
  }

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity, 0
  )

  return (
    <BrowserRouter>
      <div className="app">
        <nav className="navbar">
          <Link to="/" className="logo">
            Shop<span>Ease.</span>
          </Link>

          <div className="nav-links">
            <Link to="/">Home</Link>
            <Link to="/products">Products</Link>
            <Link to="/cart">Cart 🛒 ({cartCount})</Link>
          </div>
        </nav>

        <Routes>
          <Route
            path="/"
            element={
              <Home
                products={products}
                loading={loading}
                error={error}
                addToCart={addToCart}
              />
            }
          />

          <Route
            path="/products"
            element={
              <Products
                products={filteredProducts}
                categories={categories}
                search={search}
                setSearch={setSearch}
                category={category}
                setCategory={setCategory}
                sort={sort}
                setSort={setSort}
                loading={loading}
                error={error}
                addToCart={addToCart}
              />
            }
          />

          <Route
            path="/product/:id"
            element={<ProductDetails addToCart={addToCart} />}
          />

          <Route
            path="/cart"
            element={
              <Cart
                cart={cart}
                changeQuantity={changeQuantity}
                removeFromCart={removeFromCart}
              />
            }
          />

          <Route
            path="*"
            element={<h2 className="message">404 - Page Not Found</h2>}
          />
        </Routes>

        <footer>
          © 2026 ShopEase. All rights reserved.
        </footer>
      </div>
    </BrowserRouter>
  )
}

function Home({ products, loading, error, addToCart }) {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <p className="tagline">NEW COLLECTION 2026</p>
          <h1>Discover Your<br />Perfect Style.</h1>
          <p>Find your favourite products at amazing prices.</p>
          <Link to="/products" className="shop-btn">Shop Now →</Link>
        </div>
        <div className="hero-icon">🛍️</div>
      </section>

      <section className="products">
        <h2>Featured Products</h2>
        <p className="subtitle">Explore our latest collection</p>

        {loading && <p className="message">Loading products...</p>}
        {error && <p className="message">{error}</p>}

        <div className="product-grid">
          {products.slice(0, 8).map(product => (
            <ProductCard
              key={product.id}
              product={product}
              addToCart={addToCart}
            />
          ))}
        </div>

        <Link to="/products" className="shop-btn">View All Products</Link>
      </section>
    </>
  )
}

function Products({
  products, categories, search, setSearch,
  category, setCategory, sort, setSort,
  loading, error, addToCart
}) {
  return (
    <section className="products">
      <h2>Our Products</h2>
      <p className="subtitle">Find something you love</p>

      <div className="filters">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        <select
          value={category}
          onChange={event => setCategory(event.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map(item => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <select
          value={sort}
          onChange={event => setSort(event.target.value)}
        >
          <option value="default">Sort By</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {loading && <p className="message">Loading products...</p>}
      {error && <p className="message">{error}</p>}

      {!loading && !error && (
        <>
          <p className="result-count">
            Showing {products.length} products
          </p>

          <div className="product-grid">
            {products.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                addToCart={addToCart}
              />
            ))}
          </div>

          {products.length === 0 && (
            <p className="message">No products found. Try another search.</p>
          )}
        </>
      )}
    </section>
  )
}

function ProductCard({ product, addToCart }) {
  return (
    <div className="product-card">
      <Link to={`/product/${product.id}`} className="product-link">
        <img src={product.thumbnail} alt={product.title} />
        <h3>{product.title}</h3>
      </Link>

      <p className="rating">⭐ {product.rating}</p>
      <h3>${product.price}</h3>

      <button onClick={() => addToCart(product)}>
        Add to Cart
      </button>
    </div>
  )
}

function ProductDetails({ addToCart }) {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setProduct(null)
    setError('')

    fetch(`https://dummyjson.com/products/${id}`)
      .then(response => {
        if (!response.ok) throw new Error('Product not found')
        return response.json()
      })
      .then(setProduct)
      .catch(() => setError('Unable to load product details.'))
  }, [id])

  if (error) return <p className="message">{error}</p>
  if (!product) return <p className="message">Loading product...</p>

  return (
    <section className="details">
      <img src={product.thumbnail} alt={product.title} />

      <div className="details-info">
        <p className="tagline">PRODUCT DETAILS</p>
        <h2>{product.title}</h2>
        <p>{product.description}</p>
        <p className="rating">⭐ {product.rating} / 5</p>
        <h2>${product.price}</h2>
        <p>Category: {product.category}</p>
        <button onClick={() => addToCart(product)}>
          Add to Cart
        </button>
        <Link to="/products" className="back-link">
          ← Back to Products
        </Link>
      </div>
    </section>
  )
}

function Cart({ cart, changeQuantity, removeFromCart }) {
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  )

  if (cart.length === 0) {
    return (
      <section className="cart-section">
        <h2>Your Shopping Cart 🛒</h2>
        <p className="message">Your cart is empty.</p>
        <Link to="/products" className="shop-btn">
          Continue Shopping
        </Link>
      </section>
    )
  }

  return (
    <section className="cart-section">
      <h2>Your Shopping Cart 🛒</h2>

      {cart.map(item => (
        <div className="cart-item" key={item.id}>
          <img src={item.thumbnail} alt={item.title} />

          <div className="cart-info">
            <h3>{item.title}</h3>
            <p>Price: ${item.price}</p>

            <div className="quantity">
              <button onClick={() => changeQuantity(item.id, -1)}>−</button>
              <span>{item.quantity}</span>
              <button onClick={() => changeQuantity(item.id, 1)}>+</button>
            </div>

            <button
              className="remove-btn"
              onClick={() => removeFromCart(item.id)}
            >
              Remove
            </button>
          </div>

          <h3>${(item.price * item.quantity).toFixed(2)}</h3>
        </div>
      ))}

      <h2 className="total">Total: ${total.toFixed(2)}</h2>

      <Link to="/products" className="shop-btn">
        Continue Shopping
      </Link>
    </section>
  )
}

export default App
