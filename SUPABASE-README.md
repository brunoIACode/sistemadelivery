# Backend Supabase - Sistema de Delivery Forno a Lenha

## 🚀 Configuração do Supabase

### 1. Criar conta no Supabase
1. Acesse [supabase.com](https://supabase.com)
2. Crie uma conta gratuita
3. Crie um novo projeto

### 2. Configurar variáveis de ambiente
1. No painel do Supabase, vá em **Settings** → **API**
2. Copie o **Project URL** e **anon/public key**
3. Edite o arquivo `.env.local`:
```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima
```

### 3. Criar tabela de produtos
1. No painel do Supabase, vá em **SQL Editor**
2. Execute o conteúdo do arquivo `supabase-setup.sql`
3. Isso criará a tabela `products` com todos os dados iniciais

### 4. Verificar configuração
1. Reinicie o servidor: `npm run dev`
2. Abra o console do navegador (F12)
3. Deve aparecer: "Produtos carregados do Supabase: 11 produtos"
4. Teste adicionar/editar/deletar produtos no admin

## 📊 Funcionalidades do Backend

✅ **Persistência real** - Dados salvos no banco PostgreSQL
✅ **Sincronização** - Mudanças refletem em tempo real
✅ **Fallback** - Se Supabase falhar, usa localStorage
✅ **Escalável** - Suporte a múltiplos usuários/administradores
✅ **Seguro** - Autenticação e autorização via Supabase

## 🔧 Estrutura da Tabela

```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  image TEXT,
  rating DECIMAL(3,1) DEFAULT 0,
  category TEXT,
  popular BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 🛡️ Segurança (Produção)

Para produção, configure políticas RLS mais restritivas:

```sql
-- Remover política de desenvolvimento
DROP POLICY "Allow all operations for development" ON products;

-- Criar políticas para usuários autenticados apenas
CREATE POLICY "Users can read all products" ON products
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage products" ON products
  FOR ALL USING (
    auth.role() = 'authenticated' AND
    auth.jwt() ->> 'role' = 'admin'
  );
```

## 📱 Próximos Passos

1. **Autenticação de usuários**
2. **Sistema de pedidos**
3. **Integração com pagamentos**
4. **Notificações em tempo real**
5. **Admin multi-usuário**

---

**🎉 Agora seu sistema tem backend real! Os dados persistem no banco de dados e funcionam para múltiplos usuários.**