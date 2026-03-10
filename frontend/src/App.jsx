import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './index.css';

// API Service
const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Components
function Login({ setToken, setUser }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', { username, password });
      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data);
      navigate('/products');
    } catch (err) {
      alert('Login failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/register', { username, password });
      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data);
      navigate('/products');
    } catch (err) {
      alert('Registration failed: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="card" style={{ maxWidth: '400px', margin: '40px auto' }}>
      <h2>Login / Register</h2>
      <form>
        <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleLogin}>Login</button>
          <button onClick={handleRegister} style={{ background: '#2ecc71' }}>Register</button>
        </div>
      </form>
    </div>
  );
}

function ProductList({ addToCart }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get('/products').then(res => setProducts(res.data)).catch(console.error);
  }, []);

  return (
    <div>
      <h2>Products</h2>
      <div className="product-grid">
        {products.map(p => (
          <div key={p.id} className="card">
            <h3>{p.name}</h3>
            <p>{p.description}</p>
            <p><strong>${p.price}</strong></p>
            <button onClick={() => addToCart(p)}>Add to Cart</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Cart({ cart, checkout }) {
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  return (
    <div className="card">
      <h2>Your Cart</h2>
      {cart.length === 0 ? <p>Cart is empty</p> : (
        <>
          <ul>
            {cart.map((item, idx) => (
              <li key={idx}>{item.name} - ${item.price} x {item.quantity}</li>
            ))}
          </ul>
          <h3>Total: ${total.toFixed(2)}</h3>
          <button onClick={checkout} style={{ background: '#e74c3c' }}>Checkout</button>
        </>
      )}
    </div>
  );
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { productId: product.id, name: product.name, price: product.price, quantity: 1 }];
    });
  };

  const checkout = async () => {
    try {
      await api.post('/orders', { items: cart });
      alert('Order placed successfully!');
      setCart([]);
    } catch (err) {
      alert('Checkout failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <Router>
      <header>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1>Cyber Range Lab</h1>
          <nav>
            {token ? (
              <ul style={{ display: 'flex', gap: '15px', listStyle: 'none' }}>
                <li><Link to="/products" style={{ color: 'white', textDecoration: 'none' }}>Products</Link></li>
                <li><Link to="/cart" style={{ color: 'white', textDecoration: 'none' }}>Cart ({cart.length})</Link></li>
                <li><button onClick={logout} style={{ background: 'transparent', border: '1px solid white' }}>Logout</button></li>
              </ul>
            ) : (
              <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>Login</Link>
            )}
          </nav>
        </div>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={!token ? <Login setToken={setToken} setUser={setUser} /> : <Navigate to="/products" />} />
          <Route path="/products" element={token ? <ProductList addToCart={addToCart} /> : <Navigate to="/" />} />
          <Route path="/cart" element={token ? <Cart cart={cart} checkout={checkout} /> : <Navigate to="/" />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
