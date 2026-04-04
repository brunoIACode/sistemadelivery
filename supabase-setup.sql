-- Criar tabela de categorias
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela de pedidos
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  customer_address TEXT,
  items JSONB NOT NULL, -- Array de produtos com quantidades
  total_amount DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, preparing, ready, delivered, cancelled
  payment_method TEXT, -- cash, card, pix, etc.
  payment_status TEXT DEFAULT 'pending', -- pending, paid, refunded
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela de produtos (já existente, mas vamos garantir)
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  image TEXT,
  category TEXT,
  popular BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Políticas para categorias
CREATE POLICY "Allow public read access on categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Allow all operations on categories for development" ON categories FOR ALL USING (true);

-- Políticas para pedidos
CREATE POLICY "Allow public read access on orders" ON orders FOR SELECT USING (true);
CREATE POLICY "Allow all operations on orders for development" ON orders FOR ALL USING (true);

-- Políticas para produtos
CREATE POLICY "Allow public read access on products" ON products FOR SELECT USING (true);
CREATE POLICY "Allow all operations on products for development" ON products FOR ALL USING (true);

-- Inserir categorias padrão
INSERT INTO categories (name, description) VALUES
  ('Pizzas Clássicas', 'Pizzas tradicionais com sabores conhecidos'),
  ('Pizzas Gourmet', 'Pizzas especiais com ingredientes premium'),
  ('Bebidas', 'Refrigerantes, sucos e outras bebidas')
ON CONFLICT (name) DO NOTHING;

-- Inserir produtos padrão
INSERT INTO products (id, name, description, price, image, category, popular) VALUES
  (1, 'Pizza Margherita', 'Molho de tomate, mozzarella fresca, manjericão e azeite extra virgem', 35.90, 'https://images.pexels.com/photos/3624433/pexels-photo-3624433.jpeg?auto=compress&cs=tinysrgb&w=500', 'Pizzas Clássicas', true),
  (2, 'Pizza Calabresa', 'Calabresa fatiada, cebola, mozzarella e molho de tomate artesanal', 38.90, 'https://images.pexels.com/photos/7014366/pexels-photo-7014366.jpeg?auto=compress&cs=tinysrgb&w=500', 'Pizzas Clássicas', false),
  (3, 'Pizza Vegetariana', 'Tomate, cogumelos, cebola, pimentão, azeitona e mozzarella fresca', 36.90, 'https://images.pexels.com/photos/1146760/pexels-photo-1146760.jpeg?auto=compress&cs=tinysrgb&w=500', 'Pizzas Clássicas', false),
  (4, 'Pizza Frango com Bacon', 'Frango desfiado, bacon crocante, catupiry e mozzarella', 42.90, 'https://images.pexels.com/photos/315755/pexels-photo-315755.jpeg?auto=compress&cs=tinysrgb&w=500', 'Pizzas Clássicas', false),
  (5, 'Pizza Quatro Queijos', 'Mozzarella, gorgonzola, parmesão, provolone e molho especial', 45.90, 'https://images.pexels.com/photos/825661/pexels-photo-825661.jpeg?auto=compress&cs=tinysrgb&w=500', 'Pizzas Gourmet', true),
  (6, 'Pizza Prosciutto com Rúcula', 'Presunto parma, rúcula fresca, mozzarella de búfala e azeite trufado', 48.90, 'https://images.pexels.com/photos/2147491/pexels-photo-2147491.jpeg?auto=compress&cs=tinysrgb&w=500', 'Pizzas Gourmet', false),
  (7, 'Pizza Trufa Negra', 'Mozzarella, trufa negra, parmesão, rúcula e azeite trufado', 52.90, 'https://images.pexels.com/photos/905847/pexels-photo-905847.jpeg?auto=compress&cs=tinysrgb&w=500', 'Pizzas Gourmet', true),
  (8, 'Pizza Camarão', 'Camarão fresco, catupiry, mozzarella, cebola roxa e molho especial', 49.90, 'https://images.pexels.com/photos/2097090/pexels-photo-2097090.jpeg?auto=compress&cs=tinysrgb&w=500', 'Pizzas Gourmet', false),
  (9, 'Refrigerante Lata', 'Coca-Cola, Guaraná, Fanta - 350ml', 4.90, 'https://images.pexels.com/photos/50593/coca-cola-cold-drink-soft-drink-coke-50593.jpeg?auto=compress&cs=tinysrgb&w=500', 'Bebidas', false),
  (10, 'Suco Natural', 'Laranja, Limão, Maracujá - 500ml', 8.90, 'https://images.pexels.com/photos/96974/pexels-photo-96974.jpeg?auto=compress&cs=tinysrgb&w=500', 'Bebidas', false),
  (11, 'Cerveja Artesanal', 'Chope artesanal da casa - 300ml', 12.90, 'https://images.pexels.com/photos/1552630/pexels-photo-1552630.jpeg?auto=compress&cs=tinysrgb&w=500', 'Bebidas', false)
ON CONFLICT (id) DO NOTHING;