import React, { useState } from 'react';
import { Plus, Edit, Trash2, X, Save, Package, FolderOpen, ShoppingCart, BarChart3, DollarSign, Users, TrendingUp } from 'lucide-react';
import { useProducts, Product, Category, Order } from '../context/ProductContext';
import { useCart } from '../context/CartContext';

const AdminDashboard = () => {
  const {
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
    deleteOrder
  } = useProducts();
  const { dispatch } = useCart();

  const showAdminNotification = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    dispatch({
      type: 'SHOW_NOTIFICATION',
      payload: {
        id: Date.now().toString(),
        message,
        type
      }
    });
  };

  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'orders' | 'dashboard'>('products');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [dashboardPeriod, setDashboardPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');

  // Form states
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: 0,
    image: '',
    category: 'Pizzas Clássicas',
    popular: false
  });

  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: ''
  });

  const [orderForm, setOrderForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_address: '',
    items: [] as any[],
    total_amount: 0,
    status: 'pending' as const,
    payment_method: '',
    payment_status: 'pending' as const,
    notes: ''
  });

  const tabs = [
    { id: 'products', label: 'Produtos', icon: Package },
    { id: 'categories', label: 'Categorias', icon: FolderOpen },
    { id: 'orders', label: 'Pedidos', icon: ShoppingCart },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 }
  ];

  // Reset forms
  const resetForms = () => {
    setProductForm({
      name: '',
      description: '',
      price: 0,
      image: '',
      category: 'Pizzas Clássicas',
      popular: false
    });
    setCategoryForm({
      name: '',
      description: ''
    });
    setOrderForm({
      customer_name: '',
      customer_phone: '',
      customer_address: '',
      items: [],
      total_amount: 0,
      status: 'pending',
      payment_method: '',
      payment_status: 'pending',
      notes: ''
    });
  };

  // Product handlers
  const handleOpenProductForm = (product?: Product) => {
    if (product) {
      setEditingId(product.id);
      setProductForm({
        name: product.name,
        description: product.description,
        price: product.price,
        image: product.image,
        category: product.category,
        popular: product.popular || false
      });
    } else {
      resetForms();
      setEditingId(null);
    }
    setShowForm(true);
  };

  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!productForm.name || !productForm.image || productForm.price <= 0) {
      alert('Preencha todos os campos obrigatórios!');
      return;
    }

    try {
      if (editingId) {
        await updateProduct(editingId, productForm);
        showAdminNotification('Produto atualizado com sucesso! ✨', 'success');
      } else {
        await addProduct(productForm);
        showAdminNotification('Produto adicionado com sucesso! 🎉', 'success');
      }
      setShowForm(false);
      resetForms();
    } catch (error) {
      alert('Erro ao salvar produto. Tente novamente.');
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (confirm('Tem certeza que deseja deletar este produto?')) {
      try {
        await deleteProduct(id);
        alert('Produto deletado com sucesso!');
      } catch (error) {
        alert('Erro ao deletar produto. Tente novamente.');
      }
    }
  };

  // Category handlers
  const handleOpenCategoryForm = (category?: Category) => {
    if (category) {
      setEditingId(category.id);
      setCategoryForm({
        name: category.name,
        description: category.description || ''
      });
    } else {
      resetForms();
      setEditingId(null);
    }
    setShowForm(true);
  };

  const handleSubmitCategory = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!categoryForm.name) {
      alert('Nome da categoria é obrigatório!');
      return;
    }

    try {
      if (editingId) {
        await updateCategory(editingId, categoryForm);
        showAdminNotification('Categoria atualizada com sucesso! ✨', 'success');
      } else {
        await addCategory(categoryForm);
        showAdminNotification('Categoria criada com sucesso! 🎉', 'success');
      }
      setShowForm(false);
      resetForms();
    } catch (error) {
      alert('Erro ao salvar categoria. Tente novamente.');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (confirm('Tem certeza que deseja deletar esta categoria?')) {
      try {
        await deleteCategory(id);
        showAdminNotification('Categoria removida com sucesso! ✅', 'success');
      } catch (error: any) {
        const detail = error?.message || 'Tente novamente mais tarde.';
        showAdminNotification(`Não foi possível deletar a categoria. ${detail}`, 'error');
      }
    }
  };

  // Order handlers
  const handleOpenOrderForm = (order?: Order) => {
    if (order) {
      setEditingId(order.id);
      setOrderForm({
        customer_name: order.customer_name || '',
        customer_phone: order.customer_phone || '',
        customer_address: order.customer_address || '',
        items: order.items || [],
        total_amount: order.total_amount || 0,
        status: order.status || 'pending',
        payment_method: order.payment_method || '',
        payment_status: order.payment_status || 'pending',
        notes: order.notes || ''
      });
    } else {
      resetForms();
      setEditingId(null);
    }
    setShowForm(true);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!orderForm.customer_name || orderForm.total_amount <= 0) {
      alert('Cliente e valor total são obrigatórios!');
      return;
    }

    try {
      if (editingId) {
        await updateOrder(editingId, orderForm);
        alert('Pedido atualizado com sucesso!');
      } else {
        await addOrder(orderForm);
        alert('Pedido adicionado com sucesso!');
      }
      setShowForm(false);
      resetForms();
    } catch (error) {
      alert('Erro ao salvar pedido. Tente novamente.');
    }
  };

  const handleDeleteOrder = async (id: number) => {
    if (confirm('Tem certeza que deseja deletar este pedido?')) {
      try {
        await deleteOrder(id);
        showAdminNotification('Pedido removido com sucesso! ✅', 'success');
      } catch (error: any) {
        showAdminNotification(`Não foi possível deletar o pedido. ${error?.message || 'Tente novamente.'}`, 'error');
      }
    }
  };

  // Dashboard calculations
  const getFilteredOrders = () => {
    const now = new Date();
    const startDate = new Date();

    switch (dashboardPeriod) {
      case 'daily':
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'weekly':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'monthly':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'yearly':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    return orders.filter(order => {
      const orderDate = new Date(order.created_at || '');
      return orderDate >= startDate;
    });
  };

  const dashboardData = () => {
    const filteredOrders = getFilteredOrders();

    const totalRevenue = filteredOrders
      .filter(order => order.payment_status === 'paid')
      .reduce((sum, order) => sum + order.total_amount, 0);

    const totalOrders = filteredOrders.length;
    const pendingOrders = filteredOrders.filter(order => order.status === 'pending').length;
    const completedOrders = filteredOrders.filter(order => order.status === 'delivered').length;

    return {
      totalRevenue,
      totalOrders,
      pendingOrders,
      completedOrders,
      averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0
    };
  };

  const filteredProducts = products.filter(product => {
    const categoryMatch = selectedCategory === 'Todos' || product.category === selectedCategory;
    const searchMatch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    return categoryMatch && searchMatch;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold" style={{ color: '#342419' }}>
            Painel Administrativo - Forno a Lenha
          </h1>
          <p className="text-gray-600 mt-2">Gerencie produtos, categorias, pedidos e visualize relatórios</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Navigation Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                      activeTab === tab.id
                        ? 'border-orange-500 text-orange-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Content based on active tab */}
        {activeTab === 'products' && (
          <div>
            {/* Products Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Produtos</h2>
              <button
                onClick={() => handleOpenProductForm()}
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Adicionar Produto</span>
              </button>
            </div>

            {/* Filters */}
            <div className="mb-6 flex space-x-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="Todos">Todas as Categorias</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Buscar produtos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 flex-1"
              />
            </div>

            {/* Products Table */}
            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Produto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Categoria
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Preço
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Popular
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredProducts.map((product) => (
                    <tr key={product.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <img className="h-10 w-10 rounded-full object-cover" src={product.image} alt={product.name} />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{product.name}</div>
                            <div className="text-sm text-gray-500 truncate max-w-xs">{product.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {product.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        R$ {product.price.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {product.popular && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Popular
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleOpenProductForm(product)}
                          className="text-indigo-600 hover:text-indigo-900 mr-4"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div>
            {/* Categories Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Categorias</h2>
              <button
                onClick={() => handleOpenCategoryForm()}
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Adicionar Categoria</span>
              </button>
            </div>

            {/* Categories Table */}
            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nome
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Descrição
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {categories.map((category) => (
                    <tr key={category.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {category.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {category.description}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleOpenCategoryForm(category)}
                          className="text-indigo-600 hover:text-indigo-900 mr-4"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(category.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            {/* Orders Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Pedidos</h2>
              <button
                onClick={() => handleOpenOrderForm()}
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Adicionar Pedido</span>
              </button>
            </div>

            {/* Orders Table */}
            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Pagamento
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{order.customer_name}</div>
                        <div className="text-sm text-gray-500">{order.customer_phone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        R$ {order.total_amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                          order.status === 'preparing' ? 'bg-yellow-100 text-yellow-800' :
                          order.status === 'ready' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {order.status === 'pending' ? 'Pendente' :
                           order.status === 'preparing' ? 'Preparando' :
                           order.status === 'ready' ? 'Pronto' : 'Entregue'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          order.payment_status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {order.payment_status === 'paid' ? 'Pago' : 'Pendente'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleOpenOrderForm(order)}
                          className="text-indigo-600 hover:text-indigo-900 mr-4"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteOrder(order.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div>
            {/* Dashboard Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Dashboard Financeiro</h2>
              <select
                value={dashboardPeriod}
                onChange={(e) => setDashboardPeriod(e.target.value as any)}
                className="border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="daily">Hoje</option>
                <option value="weekly">Última Semana</option>
                <option value="monthly">Último Mês</option>
                <option value="yearly">Último Ano</option>
              </select>
            </div>

            {/* Dashboard Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <DollarSign className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Receita Total</p>
                    <p className="text-2xl font-bold text-gray-900">
                      R$ {dashboardData().totalRevenue.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <ShoppingCart className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total de Pedidos</p>
                    <p className="text-2xl font-bold text-gray-900">{dashboardData().totalOrders}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <Users className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Pedidos Pendentes</p>
                    <p className="text-2xl font-bold text-gray-900">{dashboardData().pendingOrders}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Ticket Médio</p>
                    <p className="text-2xl font-bold text-gray-900">
                      R$ {dashboardData().averageOrderValue.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white shadow-sm rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Pedidos Recentes</h3>
              <div className="space-y-4">
                {orders.slice(0, 5).map((order) => (
                  <div key={order.id} className="flex items-center justify-between border-b border-gray-200 pb-4">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{order.customer_name}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(order.created_at || '').toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        R$ {order.total_amount.toFixed(2)}
                      </p>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'preparing' ? 'bg-yellow-100 text-yellow-800' :
                        order.status === 'ready' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.status === 'pending' ? 'Pendente' :
                         order.status === 'preparing' ? 'Preparando' :
                         order.status === 'ready' ? 'Pronto' : 'Entregue'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Modal Form */}
        {showForm && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {activeTab === 'products' && (editingId ? 'Editar Produto' : 'Adicionar Produto')}
                  {activeTab === 'categories' && (editingId ? 'Editar Categoria' : 'Adicionar Categoria')}
                  {activeTab === 'orders' && (editingId ? 'Editar Pedido' : 'Adicionar Pedido')}
                </h3>
                <button
                  onClick={() => setShowForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={
                activeTab === 'products' ? handleSubmitProduct :
                activeTab === 'categories' ? handleSubmitCategory :
                handleSubmitOrder
              }>
                {activeTab === 'products' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Nome</label>
                      <input
                        type="text"
                        value={productForm.name}
                        onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Descrição</label>
                      <textarea
                        value={productForm.description}
                        onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                        rows={3}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Preço</label>
                        <input
                          type="number"
                          step="0.01"
                          value={productForm.price}
                          onChange={(e) => setProductForm({...productForm, price: parseFloat(e.target.value)})}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Categoria</label>
                        <select
                          value={productForm.category}
                          onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                        >
                          {categories.map((category) => (
                            <option key={category.id} value={category.name}>
                              {category.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">URL da Imagem</label>
                      <input
                        type="url"
                        value={productForm.image}
                        onChange={(e) => setProductForm({...productForm, image: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                        required
                      />
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={productForm.popular}
                        onChange={(e) => setProductForm({...productForm, popular: e.target.checked})}
                        className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                      />
                      <label className="ml-2 block text-sm text-gray-900">
                        Produto Popular
                      </label>
                    </div>
                  </div>
                )}

                {activeTab === 'categories' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Nome da Categoria</label>
                      <input
                        type="text"
                        value={categoryForm.name}
                        onChange={(e) => setCategoryForm({...categoryForm, name: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Descrição</label>
                      <textarea
                        value={categoryForm.description}
                        onChange={(e) => setCategoryForm({...categoryForm, description: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                        rows={3}
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'orders' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Nome do Cliente</label>
                        <input
                          type="text"
                          value={orderForm.customer_name}
                          onChange={(e) => setOrderForm({...orderForm, customer_name: e.target.value})}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Telefone</label>
                        <input
                          type="tel"
                          value={orderForm.customer_phone}
                          onChange={(e) => setOrderForm({...orderForm, customer_phone: e.target.value})}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Endereço</label>
                      <textarea
                        value={orderForm.customer_address}
                        onChange={(e) => setOrderForm({...orderForm, customer_address: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                        rows={2}
                      />
                    </div>

                    {/* Items Section */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Itens do Pedido</label>
                      <div className="space-y-2">
                        {orderForm.items.map((item: any, index: number) => (
                          <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                            <span className="flex-1 text-sm">{item.product_name || item.name} x{item.quantity || 1}</span>
                            <span className="text-sm font-medium">R$ {item.total || item.price || 0}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const newItems = orderForm.items.filter((_, i) => i !== index);
                                setOrderForm({...orderForm, items: newItems});
                              }}
                              className="text-red-500 hover:text-red-700"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                        <div className="text-sm text-gray-500">
                          {orderForm.items.length === 0 && "Nenhum item adicionado ainda."}
                        </div>
                      </div>

                      {/* Add Item Form */}
                      <div className="mt-3 p-3 border border-gray-200 rounded">
                        <div className="grid grid-cols-3 gap-2">
                          <select
                            className="border border-gray-300 rounded px-2 py-1 text-sm"
                            onChange={(e) => {
                              const selectedProduct = products.find(p => p.id === parseInt(e.target.value));
                              if (selectedProduct) {
                                const newItem = {
                                  product_id: selectedProduct.id,
                                  product_name: selectedProduct.name,
                                  quantity: 1,
                                  price: selectedProduct.price,
                                  total: selectedProduct.price
                                };
                                setOrderForm({
                                  ...orderForm,
                                  items: [...orderForm.items, newItem],
                                  total_amount: orderForm.total_amount + selectedProduct.price
                                });
                              }
                            }}
                          >
                            <option value="">Selecionar produto...</option>
                            {products.map((product) => (
                              <option key={product.id} value={product.id}>
                                {product.name} - R$ {product.price}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Valor Total</label>
                        <input
                          type="number"
                          step="0.01"
                          value={orderForm.total_amount}
                          onChange={(e) => setOrderForm({...orderForm, total_amount: parseFloat(e.target.value) || 0})}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Status do Pedido</label>
                        <select
                          value={orderForm.status}
                          onChange={(e) => setOrderForm({...orderForm, status: e.target.value as any})}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                        >
                          <option value="pending">Pendente</option>
                          <option value="preparing">Preparando</option>
                          <option value="ready">Pronto</option>
                          <option value="delivered">Entregue</option>
                          <option value="cancelled">Cancelado</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Status do Pagamento</label>
                        <select
                          value={orderForm.payment_status}
                          onChange={(e) => setOrderForm({...orderForm, payment_status: e.target.value as any})}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                        >
                          <option value="pending">Pendente</option>
                          <option value="paid">Pago</option>
                          <option value="refunded">Reembolsado</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Método de Pagamento</label>
                      <select
                        value={orderForm.payment_method}
                        onChange={(e) => setOrderForm({...orderForm, payment_method: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                      >
                        <option value="">Selecione...</option>
                        <option value="cash">Dinheiro</option>
                        <option value="card">Cartão</option>
                        <option value="pix">PIX</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Observações</label>
                      <textarea
                        value={orderForm.notes}
                        onChange={(e) => setOrderForm({...orderForm, notes: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                        rows={3}
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-orange-500 border border-transparent rounded-md text-sm font-medium text-white hover:bg-orange-600 flex items-center space-x-2"
                  >
                    <Save className="h-4 w-4" />
                    <span>Salvar</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;