import { Routes, Route } from 'react-router'
import { HomePage } from './pages/home/Homepage'
import { CheckoutPage } from './pages/checkout/CheckoutPage'
import { OrdersPage } from './pages/orders/OrdersPage'
import {TrackingPage} from './pages/tracking/TrackingPage'
import axios from "axios";
import { useEffect, useState } from "react";


import './App.css'

function App() {
   const [cart, setCart] = useState([]);

     useEffect(() => {
       const fetchAppData = async () => {
          const response = await axios.get('/api/cart-items?expand=product')
          setCart(response.data);
       }
       fetchAppData()
     }, []);


  return (
    <Routes>
      <Route index element={<HomePage cart={cart} />} />
      <Route path="checkout" element={<CheckoutPage cart={cart} />} />
      <Route path="orders" element={<OrdersPage cart={cart} />} />
      <Route path="tracking" element={<TrackingPage />} />
    </Routes>
  )
}

export default App
