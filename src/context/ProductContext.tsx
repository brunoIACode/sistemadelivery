import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  popular?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  created_at?: string;
}

export interface Order {
  id: number;
  customer_name: string;
  customer_phone?: string;
  customer_address?: string;
  items: OrderItem[];
  total_amount: number;
  status: 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  payment_method?: string;
  payment_status: 'pending' | 'paid' | 'refunded';
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface OrderItem {
  product_id: number;
  product_name: string;
  quantity: number;
  price: number;
  total: number;
}

interface ProductContextType {
  products: Product[];
  categories: Category[];
  orders: Order[];
  loading: boolean;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: number, product: Omit<Product, 'id'>) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: number, category: Omit<Category, 'id'>) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;
  addOrder: (order: Omit<Order, 'id'>) => Promise<void>;
  updateOrder: (id: number, order: Partial<Order>) => Promise<void>;
  deleteOrder: (id: number) => Promise<void>;
  getProductsByCategory: (category: string) => Product[];
  resetToDefaults: () => void;
}

const ProductContext = createContext<ProductContextType | null>(null);

const DEFAULT_PRODUCTS: Product[] = [
  // Pizzas Clássicas
  {
    id: 1,
    name: "Pizza Margherita",
    description: "Molho de tomate, mozzarella fresca, manjericão e azeite extra virgem",
    price: 35.90,
    image: "https://images.pexels.com/photos/3624433/pexels-photo-3624433.jpeg?auto=compress&cs=tinysrgb&w=500",
    rating: 4.9,
    category: "Pizzas Clássicas",
    popular: true
  },
  {
    id: 2,
    name: "Pizza Calabresa",
    description: "Calabresa fatiada, cebola, mozzarella e molho de tomate artesanal",
    price: 38.90,
    image: "https://images.pexels.com/photos/7014366/pexels-photo-7014366.jpeg?auto=compress&cs=tinysrgb&w=500",
    rating: 4.8,
    category: "Pizzas Clássicas"
  },
  {
    id: 3,
    name: "Pizza Vegetariana",
    description: "Tomate, cogumelos, cebola, pimentão, azeitona e mozzarella fresca",
    price: 36.90,
    image: "https://images.pexels.com/photos/5947995/pexels-photo-5947995.jpeg?auto=compress&cs=tinysrgb&w=500",
    rating: 4.7,
    category: "Pizzas Clássicas"
  },
  {
    id: 4,
    name: "Pizza Frango com Bacon",
    description: "Frango desfiado, bacon crocante, mozzarella e molho barbecue",
    price: 40.90,
    image: "https://images.pexels.com/photos/7575430/pexels-photo-7575430.jpeg?auto=compress&cs=tinysrgb&w=500",
    rating: 4.8,
    category: "Pizzas Clássicas"
  },
  // Pizzas Gourmet
  {
    id: 5,
    name: "Pizza Quattro Formaggi",
    description: "Mozzarella, gorgonzola, parmesão e requeijão - uma explosão de sabores",
    price: 42.90,
    image: "https://images.pexels.com/photos/2830929/pexels-photo-2830929.jpeg?auto=compress&cs=tinysrgb&w=500",
    rating: 4.9,
    category: "Pizzas Gourmet"
  },
  {
    id: 6,
    name: "Pizza Prosciutto com Rúcula",
    description: "Presunto cru, rúcula fresca, parmesão e mozzarella de búfala",
    price: 44.90,
    image: "https://images.pexels.com/photos/5756082/pexels-photo-5756082.jpeg?auto=compress&cs=tinysrgb&w=500",
    rating: 4.9,
    category: "Pizzas Gourmet"
  },
  {
    id: 7,
    name: "Pizza Trufa Negra",
    description: "Molho trufa, cogumelos Paris, queijo brie e mozzarella",
    price: 49.90,
    image: "https://images.pexels.com/photos/7974393/pexels-photo-7974393.jpeg?auto=compress&cs=tinysrgb&w=500",
    rating: 5.0,
    category: "Pizzas Gourmet",
    popular: true
  },
  {
    id: 8,
    name: "Pizza de Camarão",
    description: "Camarão fresco, alho, cebola roxa, mozzarella e tempero especial",
    price: 47.90,
    image: "https://images.pexels.com/photos/3962288/pexels-photo-3962288.jpeg?auto=compress&cs=tinysrgb&w=500",
    rating: 4.8,
    category: "Pizzas Gourmet"
  },
  // Bebidas
  {
    id: 9,
    name: "Refrigerante Lata",
    description: "Coca-Cola, Guaraná, Fanta - 350ml",
    price: 4.90,
    image: "https://images.pexels.com/photos/50593/coca-cola-cold-drink-soft-drink-coke-50593.jpeg?auto=compress&cs=tinysrgb&w=500",
    rating: 4.5,
    category: "Bebidas"
  },
  {
    id: 10,
    name: "Suco Natural",
    description: "Laranja, Limão, Maracujá - 500ml",
    price: 8.90,
    image: "https://images.pexels.com/photos/96974/pexels-photo-96974.jpeg?auto=compress&cs=tinysrgb&w=500",
    rating: 4.7,
    category: "Bebidas"
  },
  {
    id: 11,
    name: "Água Mineral",
    description: "Água mineral sem gás - 500ml",
    price: 3.90,
    image: "https://images.pexels.com/photos/327090/pexels-photo-327090.jpeg?auto=compress&cs=tinysrgb&w=500",
    rating: 4.3,
    category: "Bebidas"
  }
];

const DEFAULT_CATEGORIES: Category[] = [
  { id: 1, name: 'Pizzas Clássicas', description: 'Pizzas tradicionais' },
  { id: 2, name: 'Pizzas Gourmet', description: 'Pizzas especiais' },
  { id: 3, name: 'Bebidas', description: 'Refrigerantes e sucos' }
];

export const ProductProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Carregar dados do Supabase ao inicializar
  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('Carregando dados do Supabase...');

        // Carregar produtos
        const { data: productsData, error: productsError } = await supabase
          .from('products')
          .select('*')
          .order('id');

        if (productsError) {
          console.error('Erro ao carregar produtos:', productsError);
          setProducts(DEFAULT_PRODUCTS);
        } else {
          setProducts(productsData || DEFAULT_PRODUCTS);
        }

        // Carregar categorias
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('categories')
          .select('*')
          .order('name');

        if (categoriesError) {
          console.error('Erro ao carregar categorias:', categoriesError);
          setCategories(DEFAULT_CATEGORIES);
        } else {
          setCategories(categoriesData || DEFAULT_CATEGORIES);
        }

        // Carregar pedidos
        const { data: ordersData, error: ordersError } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });

        if (ordersError) {
          console.error('Erro ao carregar pedidos:', ordersError);
          setOrders([]);
        } else {
          setOrders(ordersData || []);
        }

      } catch (error) {
        console.error('Erro ao conectar com Supabase:', error);
        // Fallback para dados padrão
        setProducts(DEFAULT_PRODUCTS);
        setCategories([
          { id: 1, name: 'Pizzas Clássicas', description: 'Pizzas tradicionais' },
          { id: 2, name: 'Pizzas Gourmet', description: 'Pizzas especiais' },
          { id: 3, name: 'Bebidas', description: 'Refrigerantes e sucos' }
        ]);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Funções CRUD para Categorias
  const isCategoriesTableMissing = (error: any) => {
    const message = String(error?.message || error?.details || error || '');
    return message.includes('public.categories') || message.includes('Could not find the table');
  };

  const addCategory = async (category: Omit<Category, 'id'>) => {
    try {
      console.log('Adicionando categoria:', category);
      const { data, error } = await supabase
        .from('categories')
        .insert([category])
        .select();

      if (error) {
        console.error('Erro ao adicionar categoria:', error);
        if (isCategoriesTableMissing(error)) {
          setCategories(prevCategories => [
            ...prevCategories,
            { id: Math.max(0, ...prevCategories.map(c => c.id)) + 1, ...category }
          ]);
          window.dispatchEvent(new Event('productsChanged'));
          return;
        }
        throw error;
      }

      console.log('Categoria adicionada:', data);
      setCategories(prevCategories => [...prevCategories, ...data]);
      window.dispatchEvent(new Event('productsChanged'));
    } catch (error) {
      console.error('Erro ao adicionar categoria:', error);
      throw error;
    }
  };

  const updateCategory = async (id: number, category: Omit<Category, 'id'>) => {
    try {
      console.log('Atualizando categoria ID:', id, 'com:', category);
      const { data, error } = await supabase
        .from('categories')
        .update(category)
        .eq('id', id)
        .select();

      if (error) {
        console.error('Erro ao atualizar categoria:', error);
        if (isCategoriesTableMissing(error)) {
          setCategories(prevCategories => prevCategories.map(c => c.id === id ? { ...c, ...category } : c));
          window.dispatchEvent(new Event('productsChanged'));
          return;
        }
        throw error;
      }

      console.log('Categoria atualizada:', data);
      setCategories(prevCategories => prevCategories.map(c => c.id === id ? data[0] : c));
      window.dispatchEvent(new Event('productsChanged'));
    } catch (error) {
      console.error('Erro ao atualizar categoria:', error);
      throw error;
    }
  };

  const deleteCategory = async (id: number) => {
    try {
      console.log('Deletando categoria ID:', id);
      const { data, error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id)
        .select();

      if (error) {
        console.error('Erro ao deletar categoria:', error);
        if (isCategoriesTableMissing(error)) {
          setCategories(prevCategories => prevCategories.filter(c => c.id !== id));
          window.dispatchEvent(new Event('productsChanged'));
          return;
        }
        throw error;
      }

      if (!data || data.length === 0) {
        const notFoundError = new Error('Categoria não encontrada ou já foi removida.');
        console.error('Categoria não encontrada:', id);
        throw notFoundError;
      }

      console.log('Categoria deletada:', data);
      setCategories(prevCategories => prevCategories.filter(c => c.id !== id));
      window.dispatchEvent(new Event('productsChanged'));
    } catch (error) {
      console.error('Erro ao deletar categoria:', error);
      throw error;
    }
  };

  // Funções CRUD para Pedidos
  const addOrder = async (order: Omit<Order, 'id'>) => {
    try {
      console.log('Adicionando pedido:', order);
      const { data, error } = await supabase
        .from('orders')
        .insert([order])
        .select();

      if (error) {
        console.error('Erro ao adicionar pedido:', error);
        throw error;
      } else {
        console.log('Pedido adicionado:', data);
        setOrders([...orders, ...data]);
        window.dispatchEvent(new Event('productsChanged'));
      }
    } catch (error) {
      console.error('Erro ao adicionar pedido:', error);
      throw error;
    }
  };

  const updateOrder = async (id: number, orderUpdate: Partial<Order>) => {
    try {
      console.log('Atualizando pedido ID:', id, 'com:', orderUpdate);
      const { data, error } = await supabase
        .from('orders')
        .update(orderUpdate)
        .eq('id', id)
        .select();

      if (error) {
        console.error('Erro ao atualizar pedido:', error);
        throw error;
      } else {
        console.log('Pedido atualizado:', data);
        setOrders(orders.map(o => o.id === id ? data[0] : o));
        window.dispatchEvent(new Event('productsChanged'));
      }
    } catch (error) {
      console.error('Erro ao atualizar pedido:', error);
      throw error;
    }
  };

  const deleteOrder = async (id: number) => {
    try {
      console.log('Deletando pedido ID:', id);
      const { error } = await supabase
        .from('orders')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Erro ao deletar pedido:', error);
        throw error;
      } else {
        console.log('Pedido deletado');
        setOrders(orders.filter(o => o.id !== id));
        window.dispatchEvent(new Event('productsChanged'));
      }
    } catch (error) {
      console.error('Erro ao deletar pedido:', error);
      throw error;
    }
  };

  // Sincronizar com mudanças de outras abas (apenas storage event)
  useEffect(() => {
    const handleStorageChange = () => {
      const savedProducts = localStorage.getItem('forno_products');
      if (savedProducts) {
        try {
          const parsedProducts = JSON.parse(savedProducts);
          // Só atualizar se os produtos forem diferentes para evitar loops
          if (JSON.stringify(parsedProducts) !== JSON.stringify(products)) {
            setProducts(parsedProducts);
          }
        } catch (error) {
          console.error('Erro ao sincronizar produtos:', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []); // Removida dependência [products] para evitar recriação desnecessária

  const addProduct = async (product: Omit<Product, 'id'>) => {
    try {
      const newId = Math.max(...products.map(p => p.id), 0) + 1;
      const newProduct = { ...product, id: newId };

      console.log('Adicionando produto no Supabase:', newProduct);

      const { data, error } = await supabase
        .from('products')
        .insert([newProduct])
        .select();

      if (error) {
        console.error('Erro ao adicionar no Supabase:', error);
        // Fallback para localStorage
        setProducts([...products, newProduct]);
        localStorage.setItem('forno_products', JSON.stringify([...products, newProduct]));
      } else {
        console.log('Produto adicionado com sucesso:', data);
        setProducts([...products, ...data]);
      }

      // Disparar evento para sincronizar componentes
      window.dispatchEvent(new Event('productsChanged'));
    } catch (error) {
      console.error('Erro ao adicionar produto:', error);
      // Fallback completo
      const newId = Math.max(...products.map(p => p.id), 0) + 1;
      const newProduct = { ...product, id: newId };
      setProducts([...products, newProduct]);
      window.dispatchEvent(new Event('productsChanged'));
    }
  };

  const updateProduct = async (id: number, product: Omit<Product, 'id'>) => {
    try {
      console.log('Atualizando produto no Supabase ID:', id, 'com:', product);

      const { data, error } = await supabase
        .from('products')
        .update(product)
        .eq('id', id)
        .select();

      if (error) {
        console.error('Erro ao atualizar no Supabase:', error);
        // Fallback para localStorage
        setProducts(products.map(p => p.id === id ? { ...product, id } : p));
        localStorage.setItem('forno_products', JSON.stringify(products.map(p => p.id === id ? { ...product, id } : p)));
      } else {
        console.log('Produto atualizado com sucesso:', data);
        setProducts(products.map(p => p.id === id ? data[0] : p));
      }

      // Disparar evento para sincronizar componentes
      window.dispatchEvent(new Event('productsChanged'));
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      // Fallback completo
      setProducts(products.map(p => p.id === id ? { ...product, id } : p));
      window.dispatchEvent(new Event('productsChanged'));
    }
  };

  const deleteProduct = async (id: number) => {
    try {
      console.log('Deletando produto no Supabase ID:', id);

      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Erro ao deletar no Supabase:', error);
        // Fallback para localStorage
        setProducts(products.filter(p => p.id !== id));
        localStorage.setItem('forno_products', JSON.stringify(products.filter(p => p.id !== id)));
      } else {
        console.log('Produto deletado com sucesso');
        setProducts(products.filter(p => p.id !== id));
      }

      // Disparar evento para sincronizar componentes
      window.dispatchEvent(new Event('productsChanged'));
    } catch (error) {
      console.error('Erro ao deletar produto:', error);
      // Fallback completo
      setProducts(products.filter(p => p.id !== id));
      window.dispatchEvent(new Event('productsChanged'));
    }
  };

  const getProductsByCategory = (category: string) => {
    if (category === 'Todos') return products;
    return products.filter(p => p.category === category);
  };

  const resetToDefaults = () => {
    setProducts(DEFAULT_PRODUCTS);
    localStorage.setItem('forno_products', JSON.stringify(DEFAULT_PRODUCTS));
    // Disparar evento para sincronizar componentes
    window.dispatchEvent(new Event('productsChanged'));
  };

  return (
    <ProductContext.Provider value={{
      products,
      categories,
      orders,
      loading,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      addOrder,
      updateOrder,
      deleteOrder,
      getProductsByCategory,
      resetToDefaults
    }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts deve ser usado dentro de ProductProvider');
  }
  return context;
};
