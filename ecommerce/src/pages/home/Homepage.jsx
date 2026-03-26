import "./Homepage.css";
import axios from "axios";
import { useEffect, useState } from "react";
import { Header } from "../../components/Header";
import { Product } from "./productCart";
import { useSearchParams } from "react-router";

export function HomePage({ cart, loadCart }) {
  const [products, setProducts] = useState([]);
   const [searchParams] = useSearchParams();
  const search = searchParams.get("search");

  useEffect(() => {
    const getHomeData = async () => {
      const urlPath = search
        ? `/api/products?search=${search}`
        : "/api/products";

      const response = await axios.get(urlPath);
      setProducts(response.data);
    };
    getHomeData();
  }, [search]);

 

  return (
    <>
      <title>Ecommerce-project</title>
      <link rel="icon" type="image/svg+xml" href="home-favicon.png" />

      <Header cart={cart} />

      <div className="home-page">
        <div className="products-grid">
          {products.map((product) => {
            return (
              <Product key={product.id} product={product} loadCart={loadCart} />
            );
          })}
        </div>
      </div>
    </>
  );
}
