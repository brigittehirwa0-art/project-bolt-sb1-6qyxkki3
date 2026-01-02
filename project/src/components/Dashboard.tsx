import { useEffect, useState, useMemo } from 'react';
import { 
  Package, Truck, CheckCircle, Clock, TrendingUp, Users, 
  AlertCircle, MapPin, Calendar, DollarSign, BarChart3,
  RefreshCw, Filter, Download, Eye, Search, Bell
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Delivery, Conveyor } from '../lib/supabase';

type Stats = {
  totalDeliveries: number;
  activeDeliveries: number;
  completedDeliveries: number;
  totalConvoyors: number;
  availableConvoyors: number;
  busyConvoyors: number;
  pendingDeliveries: number;
  cancelledDeliveries: number;
  urgentDeliveries: number;
  totalRevenue: number;
  averageDeliveryTime: number;
};

type DeliveryWithDetails = Delivery & {
  convoyor_name?: string;
  convoyor_phone?: string;
  estimated_time?: string;
  tracking_number?: string;
};

export function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalDeliveries: 0,
    activeDeliveries: 0,
    completedDeliveries: 0,
    totalConvoyors: 0,
    availableConvoyors: 0,
    busyConvoyors: 0,
    pendingDeliveries: 0,
    cancelledDeliveries: 0,
    urgentDeliveries: 0,
    totalRevenue: 0,
    averageDeliveryTime: 0,
  });
  const [recentDeliveries, setRecentDeliveries] = useState<DeliveryWithDetails[]>([]);
  const [urgentDeliveries, setUrgentDeliveries] = useState<DeliveryWithDetails[]>([]);
  const [availableConvoyors, setAvailableConvoyors] = useState<Conveyor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [timeFilter, setTimeFilter] = useState('today'); // today, week, month
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'warning', message: '3 livraisons urgentes en attente', time: '10 min' },
    { id: 2, type: 'info', message: '2 convoyeurs disponibles', time: '30 min' },
    { id: 3, type: 'success', message: '15 livraisons complétées aujourd\'hui', time: '1h' },
  ]);

  useEffect(() => {
    loadData();
    // Simuler des mises à jour en temps réel
    const interval = setInterval(() => {
      loadData();
    }, 30000); // Actualiser toutes les 30 secondes

    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [deliveriesResult, convoyorsResult] = await Promise.all([
        supabase
          .from('deliveries')
          .select(`
            *,
            convoyeurs(name, phone)
          `)
          .order('created_at', { ascending: false }),
        supabase.from('convoyeurs').select('*')
      ]);

      if (deliveriesResult.data) {
        const deliveries = deliveriesResult.data;
        const urgent = deliveries.filter(d => d.priority === 'urgent' && d.status !== 'delivered');
        const today = new Date().toISOString().split('T')[0];
        const todayDeliveries = deliveries.filter(d => 
          d.created_at?.toString().includes(today)
        );

        // Calculer le revenu total (exemple)
        const totalRevenue = deliveries
          .filter(d => d.status === 'delivered')
          .reduce((sum, d) => sum + (d.amount || 0), 0);

        setStats(prev => ({
          ...prev,
          totalDeliveries: deliveries.length,
          activeDeliveries: deliveries.filter(d => d.status === 'in_transit').length,
          completedDeliveries: deliveries.filter(d => d.status === 'delivered').length,
          pendingDeliveries: deliveries.filter(d => d.status === 'pending').length,
          cancelledDeliveries: deliveries.filter(d => d.status === 'cancelled').length,
          urgentDeliveries: urgent.length,
          totalRevenue: totalRevenue,
          averageDeliveryTime: calculateAverageDeliveryTime(deliveries),
        }));

        // Enrichir les données avec les noms des convoyeurs
        const deliveriesWithDetails = deliveries.map(delivery => ({
          ...delivery,
          convoyor_name: delivery.convoyeurs?.name || 'Non assigné',
          convoyor_phone: delivery.convoyeurs?.phone || '',
          estimated_time: calculateEstimatedTime(delivery.created_at),
        }));

        setRecentDeliveries(deliveriesWithDetails.slice(0, 6));
        setUrgentDeliveries(urgent.slice(0, 3));
      }

      if (convoyorsResult.data) {
        const convoyors = convoyorsResult.data;
        const available = convoyors.filter(c => c.status === 'available');
        setAvailableConvoyors(available.slice(0, 4));
        
        setStats(prev => ({
          ...prev,
          totalConvoyors: convoyors.length,
          availableConvoyors: available.length,
          busyConvoyors: convoyors.filter(c => c.status === 'busy').length,
        }));
      }
    } catch (error) {
      console.error('Error loading data:', error);
      // Ajouter une notification d'erreur
      setNotifications(prev => [{
        id: Date.now(),
        type: 'error',
        message: 'Erreur de chargement des données',
        time: 'Maintenant'
      }, ...prev.slice(0, 4)]);
    } finally {
      setLoading(false);
    }
  };

  const calculateAverageDeliveryTime = (deliveries: Delivery[]): number => {
    const completed = deliveries.filter(d => d.status === 'delivered');
    if (completed.length === 0) return 0;
    
    const totalTime = completed.reduce((sum, d) => {
      const created = new Date(d.created_at || '').getTime();
      const delivered = new Date(d.updated_at || '').getTime();
      return sum + (delivered - created) / (1000 * 60 * 60); // Convertir en heures
    }, 0);
    
    return Math.round(totalTime / completed.length);
  };

  const calculateEstimatedTime = (createdAt: string | null): string => {
    if (!createdAt) return 'N/A';
    const created = new Date(createdAt);
    const estimated = new Date(created.getTime() + 2 * 60 * 60 * 1000); // +2 heures
    return estimated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Filtrer les livraisons récentes
  const filteredDeliveries = useMemo(() => {
    return recentDeliveries.filter(delivery => {
      const matchesSearch = searchTerm === '' || 
        delivery.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        delivery.tracking_number?.toLowerCase().includes(searchTerm.toLowerCase());
      
      let matchesTime = true;
      if (timeFilter !== 'all') {
        const deliveryDate = new Date(delivery.created_at || '');
        const now = new Date();
        
        switch(timeFilter) {
          case 'today':
            matchesTime = deliveryDate.toDateString() === now.toDateString();
            break;
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            matchesTime = deliveryDate >= weekAgo;
            break;
          // Ajouter d'autres filtres si nécessaire
        }
      }
      
      return matchesSearch && matchesTime;
    });
  }, [recentDeliveries, searchTerm, timeFilter]);

  const statCards = [
    {
      title: 'Livraisons Totales',
      value: stats.totalDeliveries,
      icon: Package,
      color: 'from-blue-700 to-blue-800',
      trend: '+12%',
      trendUp: true,
      subtitle: 'Ce mois-ci'
    },
    {
      title: 'En Transit',
      value: stats.activeDeliveries,
      icon: Truck,
      color: 'from-orange-600 to-orange-700',
      trend: '+5%',
      trendUp: true,
      subtitle: 'Actuellement'
    },
    {
      title: 'Livrées',
      value: stats.completedDeliveries,
      icon: CheckCircle,
      color: 'from-green-600 to-green-700',
      trend: '+18%',
      trendUp: true,
      subtitle: 'Aujourd\'hui'
    },
    {
      title: 'Revenu Total',
      value: `$${stats.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'from-emerald-600 to-emerald-700',
      trend: '+22%',
      trendUp: true,
      subtitle: 'Ce mois-ci'
    },
    {
      title: 'Urgentes',
      value: stats.urgentDeliveries,
      icon: AlertCircle,
      color: 'from-red-600 to-red-700',
      trend: 'À traiter',
      trendUp: false,
      subtitle: 'En attente'
    },
    {
      title: 'Temps Moyen',
      value: `${stats.averageDeliveryTime}h`,
      icon: Clock,
      color: 'from-purple-600 to-purple-700',
      trend: '-15%',
      trendUp: true,
      subtitle: 'Livraison'
    },
  ];

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
      in_transit: 'bg-blue-100 text-blue-800 border border-blue-200',
      delivered: 'bg-green-100 text-green-800 border border-green-200',
      cancelled: 'bg-red-100 text-red-800 border border-red-200',
    };
    const labels = {
      pending: 'En attente',
      in_transit: 'En transit',
      delivered: 'Livrée',
      cancelled: 'Annulée',
    };
    return (
      <div className="flex items-center gap-1">
        <div className={`w-2 h-2 rounded-full ${
          status === 'delivered' ? 'bg-green-500' :
          status === 'in_transit' ? 'bg-blue-500' :
          status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
        }`}></div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${badges[status as keyof typeof badges]}`}>
          {labels[status as keyof typeof labels]}
        </span>
      </div>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const badges = {
      low: 'bg-gray-100 text-gray-800 border border-gray-200',
      medium: 'bg-green-100 text-green-800 border border-green-200',
      high: 'bg-orange-100 text-orange-800 border border-orange-200',
      urgent: 'bg-red-100 text-red-800 border border-red-200',
    };
    const labels = {
      low: 'Basse',
      medium: 'Moyenne',
      high: 'Haute',
      urgent: 'Urgente',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${badges[priority as keyof typeof badges]}`}>
        {labels[priority as keyof typeof labels]}
      </span>
    );
  };

  const handleExportData = () => {
    // Simuler l'export de données
    const dataStr = JSON.stringify(recentDeliveries, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = 'livraisons_' + new Date().toISOString().split('T')[0] + '.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleAssignConvoyor = (deliveryId: string, convoyorId: string) => {
    // Logique d'assignation
    console.log(`Assigner livraison ${deliveryId} à convoyeur ${convoyorId}`);
    // Mettre à jour l'UI
    setNotifications(prev => [{
      id: Date.now(),
      type: 'info',
      message: `Livraison assignée au convoyeur`,
      time: 'Maintenant'
    }, ...prev]);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-green-700"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Truck className="w-8 h-8 text-green-700" />
          </div>
        </div>
        <p className="text-gray-600 font-medium">Chargement des données en cours...</p>
        <p className="text-sm text-gray-500">Mise à jour en temps réel activée</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* En-tête avec barre de recherche et actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Tableau de Bord</h1>
          <p className="text-gray-600 mt-1">Surveillance en temps réel de vos opérations</p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Barre de recherche */}
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Rechercher une livraison..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent w-full md:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              className="p-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
              title="Actualiser"
            >
              <RefreshCw size={20} />
            </button>
            
            <button
              onClick={handleExportData}
              className="p-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg transition-colors flex items-center gap-2"
            >
              <Download size={20} />
              <span className="hidden md:inline">Exporter</span>
            </button>
          </div>
        </div>
      </div>

      {/* Notifications rapides */}
      {notifications.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {notifications.slice(0, 3).map(notification => (
            <div 
              key={notification.id}
              className={`p-4 rounded-lg border ${
                notification.type === 'warning' ? 'bg-yellow-50 border-yellow-200' :
                notification.type === 'error' ? 'bg-red-50 border-red-200' :
                notification.type === 'success' ? 'bg-green-50 border-green-200' :
                'bg-blue-50 border-blue-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell size={16} className={
                    notification.type === 'warning' ? 'text-yellow-600' :
                    notification.type === 'error' ? 'text-red-600' :
                    notification.type === 'success' ? 'text-green-600' : 'text-blue-600'
                  } />
                  <span className="font-medium text-sm">{notification.message}</span>
                </div>
                <span className="text-xs text-gray-500">{notification.time}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cartes de statistiques améliorées */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((stat, index) => (
          <div 
            key={index} 
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} bg-opacity-10`}>
                <stat.icon className={`w-6 h-6 bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`} />
              </div>
              <div className={`text-xs font-medium px-2 py-1 rounded-full ${
                stat.trendUp 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {stat.trend}
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
            <p className="text-sm font-medium text-gray-700">{stat.title}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.subtitle}</p>
            <div className={`mt-4 h-1 rounded-full bg-gradient-to-r ${stat.color}`}></div>
          </div>
        ))}
      </div>

      {/* Grille principale avec deux colonnes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne de gauche - Livraisons récentes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section Livraisons Récentes avec filtres */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Package className="w-5 h-5 text-green-700" />
                    Livraisons Récentes
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">Suivi en temps réel</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="flex bg-gray-100 p-1 rounded-lg">
                    {['today', 'week', 'month'].map((filter) => (
                      <button
                        key={filter}
                        onClick={() => setTimeFilter(filter)}
                        className={`px-3 py-1 text-sm rounded-md transition-colors ${
                          timeFilter === filter 
                            ? 'bg-white text-green-700 shadow-sm' 
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {filter === 'today' ? 'Aujourd\'hui' : 
                         filter === 'week' ? 'Semaine' : 'Mois'}
                      </button>
                    ))}
                  </div>
                  <button className="p-2 text-gray-500 hover:text-gray-700">
                    <Filter size={20} />
                  </button>
                </div>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      N° Suivi
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Client
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Convoyeur
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredDeliveries.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center">
                          <Package className="w-16 h-16 text-gray-300 mb-3" />
                          <p className="text-gray-500 font-medium">Aucune livraison trouvée</p>
                          <p className="text-sm text-gray-400 mt-1">Modifiez vos critères de recherche</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredDeliveries.map((delivery) => (
                      <tr key={delivery.id} className="hover:bg-green-50/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="font-mono font-bold text-gray-900">
                              {delivery.tracking_number || 'N/A'}
                            </div>
                            {delivery.priority === 'urgent' && (
                              <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                                URGENT
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(delivery.created_at || '').toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-gray-900">{delivery.customer_name}</div>
                          <div className="text-sm text-gray-500 flex items-center gap-1">
                            <MapPin size={12} />
                            {delivery.delivery_address?.substring(0, 30)}...
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{delivery.convoyor_name}</div>
                          <div className="text-sm text-gray-500">{delivery.convoyor_phone || 'Non assigné'}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            {getStatusBadge(delivery.status)}
                            {delivery.estimated_time && (
                              <div className="text-xs text-gray-500 flex items-center gap-1">
                                <Clock size={10} />
                                Est: {delivery.estimated_time}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button 
                              className="p-2 text-gray-500 hover:text-green-700 hover:bg-green-50 rounded-lg transition-colors"
                              title="Voir détails"
                            >
                              <Eye size={16} />
                            </button>
                            {delivery.status === 'pending' && availableConvoyors.length > 0 && (
                              <select 
                                className="text-xs border border-gray-300 rounded-lg px-2 py-1"
                                onChange={(e) => handleAssignConvoyor(delivery.id, e.target.value)}
                                defaultValue=""
                              >
                                <option value="">Assigner</option>
                                {availableConvoyors.map(convoyor => (
                                  <option key={convoyor.id} value={convoyor.id}>
                                    {convoyor.name}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  Affichage de <span className="font-semibold">{filteredDeliveries.length}</span> livraisons
                </div>
                <button className="text-green-700 hover:text-green-800 font-medium text-sm transition-colors hover:underline flex items-center gap-1">
                  Voir toutes les livraisons
                  <TrendingUp size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Graphique de performance */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-green-700" />
                  Performance des Livraisons
                </h3>
                <p className="text-sm text-gray-600">Taux de réussite par jour</p>
              </div>
              <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option>7 derniers jours</option>
                <option>30 derniers jours</option>
                <option>Ce mois-ci</option>
              </select>
            </div>
            
            {/* Graphique simplifié */}
            <div className="space-y-4">
              {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day, index) => {
                const value = Math.floor(Math.random() * 100);
                return (
                  <div key={day} className="flex items-center gap-3">
                    <div className="w-12 text-sm text-gray-600">{day}</div>
                    <div className="flex-1">
                      <div className="h-8 rounded-lg overflow-hidden bg-gray-100">
                        <div 
                          className="h-full bg-gradient-to-r from-green-500 to-green-600"
                          style={{ width: `${value}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="w-12 text-right text-sm font-semibold">{value}%</div>
                  </div>
                );
              })}
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-700">94%</div>
                  <div className="text-xs text-green-600">Taux de réussite</div>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-700">2.3h</div>
                  <div className="text-xs text-blue-600">Temps moyen</div>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-700">98%</div>
                  <div className="text-xs text-orange-600">Satisfaction client</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Colonne de droite - Sidebar */}
        <div className="space-y-6">
          {/* Livraisons Urgentes */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-5 bg-gradient-to-r from-red-50 to-orange-50 border-b border-red-100">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                Livraisons Urgentes
                <span className="ml-auto bg-red-600 text-white text-xs px-2 py-1 rounded-full">
                  {urgentDeliveries.length}
                </span>
              </h3>
            </div>
            
            <div className="divide-y divide-gray-100">
              {urgentDeliveries.length === 0 ? (
                <div className="p-6 text-center">
                  <CheckCircle className="w-12 h-12 text-green-300 mx-auto mb-3" />
                  <p className="text-gray-500">Aucune livraison urgente</p>
                </div>
              ) : (
                urgentDeliveries.map((delivery) => (
                  <div key={delivery.id} className="p-4 hover:bg-red-50/30 transition-colors">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-semibold text-gray-900">{delivery.customer_name}</div>
                        <div className="text-sm text-gray-600 mt-1">{delivery.delivery_address}</div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                            {delivery.priority}
                          </span>
                          <span className="text-xs text-gray-500">
                            {delivery.estimated_time}
                          </span>
                        </div>
                      </div>
                      <button className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors">
                        <AlertCircle size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Convoyeurs Disponibles */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-5 bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-100">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-green-700" />
                Convoyeurs Disponibles
              </h3>
            </div>
            
            <div className="divide-y divide-gray-100">
              {availableConvoyors.length === 0 ? (
                <div className="p-6 text-center">
                  <Truck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Aucun convoyeur disponible</p>
                </div>
              ) : (
                availableConvoyors.map((convoyor) => (
                  <div key={convoyor.id} className="p-4 hover:bg-green-50/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white font-bold">
                        {convoyor.name?.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">{convoyor.name}</div>
                        <div className="text-sm text-gray-600">{convoyor.phone}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs rounded-full">
                            Disponible
                          </span>
                          <span className="text-xs text-gray-500">
                            {convoyor.vehicle_type}
                          </span>
                        </div>
                      </div>
                      <button className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors">
                        <Truck size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Statistiques Rapides */}
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl shadow-lg p-6 text-white">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Résumé du Jour
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Livraisons du jour</span>
                <span className="font-bold">{stats.completedDeliveries}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Convoyeurs actifs</span>
                <span className="font-bold">{stats.availableConvoyors}/{stats.totalConvoyors}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Taux de réussite</span>
                <span className="font-bold text-green-400">94%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Retards</span>
                <span className="font-bold text-red-400">2</span>
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-700">
              <div className="text-center">
                <div className="text-2xl font-bold">Optimisé</div>
                <div className="text-sm text-gray-400 mt-1">Système opérationnel à 100%</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pied de page avec métriques */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">24/7</div>
            <div className="text-sm text-gray-600">Support disponible</div>
          </div>
          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">99.9%</div>
            <div className="text-sm text-gray-600">Uptime système</div>
          </div>
          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">30min</div>
            <div className="text-sm text-gray-600">Réponse moyenne</div>
          </div>
          <div className="text-center p-4 border border-gray-200 rounded-lg">
            <div className="text-2xl font-bold text-gray-900">1000+</div>
            <div className="text-sm text-gray-600">Livraisons mensuelles</div>
          </div>
        </div>
      </div>
    </div>
  );
}