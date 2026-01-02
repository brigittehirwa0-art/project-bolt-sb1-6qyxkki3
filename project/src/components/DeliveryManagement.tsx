import { useState, useEffect, useMemo } from 'react';
import { 
  Package, Plus, Edit2, Trash2, MapPin, User, Calendar, 
  Search, Filter, X, Eye, Clock, Download, RefreshCw, 
  CheckCircle, Truck, AlertCircle, Copy, ExternalLink,
  MessageSquare, FileText, Mail, Phone, Printer, Share2,
  QrCode, Map, Navigation, Camera, Bell, Shield
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Delivery, Conveyor } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

// Composant Modal de confirmation
function ConfirmationModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message 
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          >
            Confirmer
          </button>
        </div>
      </div>
    </div>
  );
}

// Composant Modal de détails
function DeliveryDetailsModal({ 
  isOpen, 
  onClose, 
  delivery,
  conveyor 
}: {
  isOpen: boolean;
  onClose: () => void;
  delivery: Delivery | null;
  conveyor: Conveyor | null;
}) {
  if (!isOpen || !delivery) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
          <h3 className="text-xl font-bold text-gray-900">Détails de la Livraison</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-6 space-y-6">
          {/* En-tête */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-sm text-blue-600 font-medium">Client</div>
              <div className="text-lg font-semibold mt-1">{delivery.customer_name}</div>
              <div className="text-sm text-gray-600">{delivery.customer_phone}</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-sm text-green-600 font-medium">Statut</div>
              <div className="text-lg font-semibold mt-1">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  delivery.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  delivery.status === 'in_transit' ? 'bg-blue-100 text-blue-800' :
                  delivery.status === 'delivered' ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {delivery.status === 'pending' ? 'En attente' :
                   delivery.status === 'in_transit' ? 'En transit' :
                   delivery.status === 'delivered' ? 'Livrée' : 'Annulée'}
                </span>
              </div>
              <div className="text-sm text-gray-600 mt-1">
                Créé le {new Date(delivery.created_at).toLocaleDateString()}
              </div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-sm text-purple-600 font-medium">Priorité</div>
              <div className="text-lg font-semibold mt-1">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  delivery.priority === 'low' ? 'bg-gray-100 text-gray-800' :
                  delivery.priority === 'medium' ? 'bg-green-100 text-green-800' :
                  delivery.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {delivery.priority === 'low' ? 'Basse' :
                   delivery.priority === 'medium' ? 'Moyenne' :
                   delivery.priority === 'high' ? 'Haute' : 'Urgente'}
                </span>
              </div>
              <div className="text-sm text-gray-600 mt-1">
                Date prévue: {new Date(delivery.scheduled_date).toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Trajet */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Navigation size={18} />
              Itinéraire de Livraison
            </h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center mt-1">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-700">Point d'enlèvement</div>
                  <div className="text-gray-900 mt-1">{delivery.pickup_address}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center mt-1">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-700">Point de livraison</div>
                  <div className="text-gray-900 mt-1">{delivery.delivery_address}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Informations supplémentaires */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Informations du Colis</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Description:</span>
                  <span className="font-medium">{delivery.package_description || 'Non spécifiée'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Poids estimé:</span>
                  <span className="font-medium">--</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Dimensions:</span>
                  <span className="font-medium">--</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Convoyeur Assigné</h4>
              {conveyor ? (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Nom:</span>
                    <span className="font-medium">{conveyor.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Téléphone:</span>
                    <span className="font-medium">{conveyor.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Véhicule:</span>
                    <span className="font-medium">{conveyor.vehicle_type}</span>
                  </div>
                </div>
              ) : (
                <div className="text-gray-500 italic">Non assigné</div>
              )}
            </div>
          </div>

          {/* Notes */}
          {delivery.notes && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <FileText size={16} />
                Notes
              </h4>
              <p className="text-gray-700">{delivery.notes}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2">
              <Truck size={16} />
              Suivre en temps réel
            </button>
            <button className="px-4 py-2 border border-gray-300 hover:bg-gray-50 rounded-lg flex items-center gap-2">
              <MessageSquare size={16} />
              Contacter le client
            </button>
            <button className="px-4 py-2 border border-gray-300 hover:bg-gray-50 rounded-lg flex items-center gap-2">
              <Printer size={16} />
              Imprimer la fiche
            </button>
            <button className="px-4 py-2 border border-gray-300 hover:bg-gray-50 rounded-lg flex items-center gap-2">
              <Share2 size={16} />
              Partager
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DeliveryManagement() {
  const { user } = useAuth();
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [convoyors, setConvoyors] = useState<Conveyor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deliveryToDelete, setDeliveryToDelete] = useState<string | null>(null);
  
  // États pour la recherche et le filtrage
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [conveyorFilter, setConveyorFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDeliveries, setSelectedDeliveries] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<string>('');

  // États pour les statistiques
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inTransit: 0,
    delivered: 0,
    cancelled: 0,
    urgent: 0,
  });

  type FormData = {
    conveyor_id: string;
    pickup_address: string;
    delivery_address: string;
    customer_name: string;
    customer_phone: string;
    package_description: string;
    weight: string;
    dimensions: string;
    status: Delivery['status'];
    priority: 'low' | 'medium' | 'high' | 'urgent';
    scheduled_date: string;
    notes: string;
    estimated_delivery_time: string;
  };

  const [formData, setFormData] = useState<FormData>({
    conveyor_id: '',
    pickup_address: '',
    delivery_address: '',
    customer_name: '',
    customer_phone: '',
    package_description: '',
    weight: '',
    dimensions: '',
    status: 'pending',
    priority: 'medium',
    scheduled_date: new Date().toISOString().slice(0, 16),
    notes: '',
    estimated_delivery_time: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString().slice(0, 16),
  });

  useEffect(() => {
    loadData();
    // Polling pour mise à jour automatique
    const interval = setInterval(() => {
      loadData();
    }, 30000); // Toutes les 30 secondes

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Mettre à jour les statistiques quand les livraisons changent
    const stats = {
      total: deliveries.length,
      pending: deliveries.filter(d => d.status === 'pending').length,
      inTransit: deliveries.filter(d => d.status === 'in_transit').length,
      delivered: deliveries.filter(d => d.status === 'delivered').length,
      cancelled: deliveries.filter(d => d.status === 'cancelled').length,
      urgent: deliveries.filter(d => d.priority === 'urgent').length,
    };
    setStats(stats);
  }, [deliveries]);

  const loadData = async () => {
    try {
      const [deliveriesResult, convoyorsResult] = await Promise.all([
        supabase
          .from('deliveries')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('convoyeurs')
          .select('*')
          .order('name')
      ]);

      if (deliveriesResult.data) {
        setDeliveries(deliveriesResult.data);
      }
      if (convoyorsResult.data) {
        setConvoyors(convoyorsResult.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDeliveries = useMemo(() => {
    let result = deliveries;

    // Filtre par terme de recherche
    if (searchTerm) {
      result = result.filter(delivery =>
        delivery.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        delivery.customer_phone.includes(searchTerm) ||
        delivery.pickup_address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        delivery.delivery_address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        delivery.package_description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        delivery.notes?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtre par statut
    if (statusFilter !== 'all') {
      result = result.filter(delivery => delivery.status === statusFilter);
    }

    // Filtre par priorité
    if (priorityFilter !== 'all') {
      result = result.filter(delivery => delivery.priority === priorityFilter);
    }

    // Filtre par convoyeur
    if (conveyorFilter !== 'all') {
      result = result.filter(delivery =>
        conveyorFilter === 'unassigned'
          ? !delivery.conveyor_id
          : delivery.conveyor_id === conveyorFilter
      );
    }

    // Filtre par date
    if (dateFilter !== 'all') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      result = result.filter(delivery => {
        const deliveryDate = new Date(delivery.scheduled_date);
        deliveryDate.setHours(0, 0, 0, 0);

        switch (dateFilter) {
          case 'today':
            return deliveryDate.getTime() === today.getTime();
          case 'tomorrow':
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            return deliveryDate.getTime() === tomorrow.getTime();
          case 'week':
            const weekEnd = new Date(today);
            weekEnd.setDate(weekEnd.getDate() + 7);
            return deliveryDate >= today && deliveryDate <= weekEnd;
          case 'overdue':
            return deliveryDate < today && delivery.status !== 'delivered';
          default:
            return true;
        }
      });
    }

    return result;
  }, [deliveries, searchTerm, statusFilter, priorityFilter, conveyorFilter, dateFilter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const dataToSave = {
        ...formData,
        conveyor_id: formData.conveyor_id || null,
        created_by: user?.id,
        updated_at: new Date().toISOString(),
      };

      if (editingId) {
        const { error } = await supabase
          .from('deliveries')
          .update(dataToSave)
          .eq('id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('deliveries')
          .insert([{
            ...dataToSave,
            tracking_number: `TRK${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
          }]);
        if (error) throw error;
      }
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error saving delivery:', error);
    }
  };

  const handleEdit = (delivery: Delivery) => {
    setFormData({
      conveyor_id: delivery.conveyor_id || '',
      pickup_address: delivery.pickup_address,
      delivery_address: delivery.delivery_address,
      customer_name: delivery.customer_name,
      customer_phone: delivery.customer_phone,
      package_description: delivery.package_description || '',
      weight: '',
      dimensions: '',
      status: delivery.status,
      priority: delivery.priority,
      scheduled_date: new Date(delivery.scheduled_date).toISOString().slice(0, 16),
      notes: delivery.notes || '',
      estimated_delivery_time: new Date(delivery.scheduled_date).toISOString().slice(0, 16),
    });
    setEditingId(delivery.id);
    setShowForm(true);
  };

  const handleDuplicate = async (delivery: Delivery) => {
    try {
      const { data, error } = await supabase
        .from('deliveries')
        .insert([{
          ...delivery,
          id: undefined,
          customer_name: `${delivery.customer_name} (Copie)`,
          status: 'pending',
          tracking_number: `TRK${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }])
        .select();

      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error duplicating delivery:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from('deliveries').delete().eq('id', id);
      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error deleting delivery:', error);
    }
  };

  const handleQuickStatusUpdate = async (id: string, status: Delivery['status']) => {
    try {
      const { error } = await supabase
        .from('deliveries')
        .update({ 
          status,
          updated_at: new Date().toISOString(),
          ...(status === 'delivered' && { delivered_at: new Date().toISOString() })
        })
        .eq('id', id);
      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedDeliveries.length === 0) return;

    try {
      const updates: Record<string, any> = {};
      
      switch (bulkAction) {
        case 'assign_conveyor':
          // Logique d'assignation en masse
          break;
        case 'update_status':
          // Logique de changement de statut en masse
          break;
        case 'delete':
          const { error } = await supabase
            .from('deliveries')
            .delete()
            .in('id', selectedDeliveries);
          if (error) throw error;
          break;
      }

      setSelectedDeliveries([]);
      setBulkAction('');
      loadData();
    } catch (error) {
      console.error('Error performing bulk action:', error);
    }
  };

  const exportToCSV = () => {
    const headers = [
      'ID', 'Client', 'Téléphone', 'Adresse Enlèvement', 'Adresse Livraison',
      'Statut', 'Priorité', 'Date prévue', 'Convoyeur', 'Notes'
    ];
    
    const csvData = filteredDeliveries.map(delivery => [
      delivery.id,
      delivery.customer_name,
      delivery.customer_phone,
      delivery.pickup_address,
      delivery.delivery_address,
      delivery.status,
      delivery.priority,
      new Date(delivery.scheduled_date).toLocaleDateString(),
      convoyors.find(c => c.id === delivery.conveyor_id)?.name || 'Non assigné',
      delivery.notes || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `livraisons_${new Date().toISOString().slice(0, 10)}.csv`);
    link.click();
  };

  const resetForm = () => {
    setFormData({
      conveyor_id: '',
      pickup_address: '',
      delivery_address: '',
      customer_name: '',
      customer_phone: '',
      package_description: '',
      weight: '',
      dimensions: '',
      status: 'pending',
      priority: 'medium',
      scheduled_date: new Date().toISOString().slice(0, 16),
      notes: '',
      estimated_delivery_time: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString().slice(0, 16),
    });
    setEditingId(null);
    setShowForm(false);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setConveyorFilter('all');
    setDateFilter('all');
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
      in_transit: 'bg-blue-100 text-blue-800 border border-blue-200',
      delivered: 'bg-green-100 text-green-800 border border-green-200',
      cancelled: 'bg-red-100 text-red-800 border border-red-200',
    };
    return colors[status as keyof typeof colors];
  };

  const getStatusIcon = (status: string) => {
    const icons = {
      pending: Clock,
      in_transit: Truck,
      delivered: CheckCircle,
      cancelled: X,
    };
    return icons[status as keyof typeof icons];
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      low: 'bg-gray-100 text-gray-800 border border-gray-200',
      medium: 'bg-green-100 text-green-800 border border-green-200',
      high: 'bg-orange-100 text-orange-800 border border-orange-200',
      urgent: 'bg-red-100 text-red-800 border border-red-200',
    };
    return colors[priority as keyof typeof colors];
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="text-gray-600">Chargement des livraisons...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={() => deliveryToDelete && handleDelete(deliveryToDelete)}
        title="Confirmer la suppression"
        message="Êtes-vous sûr de vouloir supprimer cette livraison ? Cette action est irréversible."
      />

      {/* Détails Modal */}
      <DeliveryDetailsModal
        isOpen={showDetails}
        onClose={() => setShowDetails(false)}
        delivery={selectedDelivery}
        conveyor={selectedDelivery ? convoyors.find(c => c.id === selectedDelivery.conveyor_id) || null : null}
      />

      {/* En-tête avec statistiques */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Package className="w-7 h-7 text-blue-600" />
              Gestion des Livraisons
            </h1>
            <p className="text-gray-600 mt-1">Gérez et suivez toutes vos livraisons en temps réel</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={loadData}
              className="p-2 border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
              title="Actualiser"
            >
              <RefreshCw size={20} />
            </button>
            <button
              onClick={exportToCSV}
              className="p-2 border border-gray-300 hover:bg-gray-50 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Download size={20} />
              <span className="hidden md:inline">Exporter CSV</span>
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Plus size={20} />
              Nouvelle Livraison
            </button>
          </div>
        </div>

        {/* Statistiques rapides */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
          <div className="bg-gray-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">Total</div>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-yellow-700">{stats.pending}</div>
            <div className="text-sm text-yellow-600">En attente</div>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-blue-700">{stats.inTransit}</div>
            <div className="text-sm text-blue-600">En transit</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-green-700">{stats.delivered}</div>
            <div className="text-sm text-green-600">Livrées</div>
          </div>
          <div className="bg-red-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-red-700">{stats.cancelled}</div>
            <div className="text-sm text-red-600">Annulées</div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-orange-700">{stats.urgent}</div>
            <div className="text-sm text-orange-600">Urgentes</div>
          </div>
        </div>

        {/* Barre de recherche et filtres */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher par client, téléphone, adresse, notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Filter size={18} />
                Filtres avancés
                {showFilters && <X size={16} className="ml-1" />}
              </button>
              
              {(searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' || conveyorFilter !== 'all' || dateFilter !== 'all') && (
                <button
                  onClick={resetFilters}
                  className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  Réinitialiser
                </button>
              )}
            </div>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Statut
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="pending">En attente</option>
                  <option value="in_transit">En transit</option>
                  <option value="delivered">Livrée</option>
                  <option value="cancelled">Annulée</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priorité
                </label>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Toutes les priorités</option>
                  <option value="low">Basse</option>
                  <option value="medium">Moyenne</option>
                  <option value="high">Haute</option>
                  <option value="urgent">Urgente</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Convoyeur
                </label>
                <select
                  value={conveyorFilter}
                  onChange={(e) => setConveyorFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Tous les convoyeurs</option>
                  <option value="unassigned">Non assigné</option>
                  {convoyors.map((conveyor) => (
                    <option key={conveyor.id} value={conveyor.id}>
                      {conveyor.name} - {conveyor.vehicle_type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date
                </label>
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Toutes dates</option>
                  <option value="today">Aujourd'hui</option>
                  <option value="tomorrow">Demain</option>
                  <option value="week">Cette semaine</option>
                  <option value="overdue">En retard</option>
                </select>
              </div>
            </div>
          )}
          
          {/* Résumé des résultats */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm text-gray-600">
              {filteredDeliveries.length === deliveries.length ? (
                <span>{deliveries.length} livraison(s) au total</span>
              ) : (
                <span>{filteredDeliveries.length} résultat(s) sur {deliveries.length}</span>
              )}
            </div>
            
            {selectedDeliveries.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">
                  {selectedDeliveries.length} sélectionné(s)
                </span>
                <select
                  value={bulkAction}
                  onChange={(e) => setBulkAction(e.target.value)}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-1"
                >
                  <option value="">Actions groupées</option>
                  <option value="assign_conveyor">Assigner un convoyeur</option>
                  <option value="update_status">Changer le statut</option>
                  <option value="delete">Supprimer</option>
                </select>
                <button
                  onClick={handleBulkAction}
                  className="text-sm bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700"
                  disabled={!bulkAction}
                >
                  Appliquer
                </button>
                <button
                  onClick={() => setSelectedDeliveries([])}
                  className="text-sm text-gray-600 hover:text-gray-800"
                >
                  Annuler
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Formulaire de création/édition */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-gray-900">
              {editingId ? 'Modifier la Livraison' : 'Nouvelle Livraison'}
            </h3>
            <button
              onClick={resetForm}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Section Client */}
              <div className="md:col-span-2 lg:col-span-3">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <User size={18} />
                  Informations du Client
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nom du client *
                    </label>
                    <input
                      type="text"
                      value={formData.customer_name}
                      onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Téléphone *
                    </label>
                    <input
                      type="tel"
                      value={formData.customer_phone}
                      onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Section Trajet */}
              <div className="md:col-span-2 lg:col-span-3">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <MapPin size={18} />
                  Détails du Trajet
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Adresse d'enlèvement *
                    </label>
                    <input
                      type="text"
                      value={formData.pickup_address}
                      onChange={(e) => setFormData({ ...formData, pickup_address: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Adresse de livraison *
                    </label>
                    <input
                      type="text"
                      value={formData.delivery_address}
                      onChange={(e) => setFormData({ ...formData, delivery_address: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Section Colis */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description du colis
                </label>
                <input
                  type="text"
                  value={formData.package_description}
                  onChange={(e) => setFormData({ ...formData, package_description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Documents importants..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Poids (kg)
                </label>
                <input
                  type="number"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0.0"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Dimensions (L×l×H)
                </label>
                <input
                  type="text"
                  value={formData.dimensions}
                  onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: 30×20×15 cm"
                />
              </div>

              {/* Section Configuration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Convoyeur assigné
                </label>
                <select
                  value={formData.conveyor_id}
                  onChange={(e) => setFormData({ ...formData, conveyor_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Sélectionner un convoyeur</option>
                  {convoyors.map((conveyor) => (
                    <option key={conveyor.id} value={conveyor.id}>
                      {conveyor.name} ({conveyor.vehicle_type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date prévue *
                </label>
                <input
                  type="datetime-local"
                  value={formData.scheduled_date}
                  onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priorité *
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="low">Basse</option>
                  <option value="medium">Moyenne</option>
                  <option value="high">Haute</option>
                  <option value="urgent">Urgente</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Statut *
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="pending">En attente</option>
                  <option value="in_transit">En transit</option>
                  <option value="delivered">Livrée</option>
                  <option value="cancelled">Annulée</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Heure estimée
                </label>
                <input
                  type="datetime-local"
                  value={formData.estimated_delivery_time}
                  onChange={(e) => setFormData({ ...formData, estimated_delivery_time: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Notes */}
              <div className="md:col-span-2 lg:col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes supplémentaires
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Instructions spéciales, détails importants..."
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                {editingId ? 'Mettre à jour' : 'Créer la livraison'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tableau des livraisons */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-8">
                  <input
                    type="checkbox"
                    checked={selectedDeliveries.length === filteredDeliveries.length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedDeliveries(filteredDeliveries.map(d => d.id));
                      } else {
                        setSelectedDeliveries([]);
                      }
                    }}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trajet
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date/Heure
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredDeliveries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <Package className="w-16 h-16 text-gray-300 mb-3" />
                      <p className="text-gray-500 font-medium">
                        {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' || conveyorFilter !== 'all' 
                          ? 'Aucune livraison ne correspond à vos critères de recherche'
                          : 'Aucune livraison pour le moment'}
                      </p>
                      {(searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' || conveyorFilter !== 'all') && (
                        <button
                          onClick={resetFilters}
                          className="mt-2 text-blue-600 hover:text-blue-800 text-sm"
                        >
                          Réinitialiser les filtres
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredDeliveries.map((delivery) => {
                  const conveyor = convoyors.find(c => c.id === delivery.conveyor_id);
                  const StatusIcon = getStatusIcon(delivery.status);
                  
                  return (
                    <tr 
                      key={delivery.id} 
                      className={`hover:bg-gray-50 transition-colors ${
                        delivery.priority === 'urgent' ? 'bg-red-50/30' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={selectedDeliveries.includes(delivery.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedDeliveries([...selectedDeliveries, delivery.id]);
                            } else {
                              setSelectedDeliveries(selectedDeliveries.filter(id => id !== delivery.id));
                            }
                          }}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                            {delivery.customer_name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{delivery.customer_name}</div>
                            <div className="text-sm text-gray-500 flex items-center gap-1">
                              <Phone size={12} />
                              {delivery.customer_phone}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm">
                            <div className="w-2 h-2 rounded-full bg-green-500"></div>
                            <span className="text-gray-700 truncate max-w-[150px]">
                              {delivery.pickup_address}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <div className="w-2 h-2 rounded-full bg-red-500"></div>
                            <span className="text-gray-700 truncate max-w-[150px]">
                              {delivery.delivery_address}
                            </span>
                          </div>
                        </div>
                        {delivery.package_description && (
                          <div className="mt-2 text-xs text-gray-500">
                            📦 {delivery.package_description}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <div className="text-sm font-medium text-gray-900">
                            {new Date(delivery.scheduled_date).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock size={12} />
                            {new Date(delivery.scheduled_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          {delivery.priority === 'urgent' && (
                            <div className="text-xs px-2 py-0.5 bg-red-100 text-red-800 rounded-full inline-block">
                              ⚡ Urgent
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <StatusIcon size={16} />
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(delivery.status)}`}>
                              {delivery.status === 'pending' ? 'En attente' :
                               delivery.status === 'in_transit' ? 'En transit' :
                               delivery.status === 'delivered' ? 'Livrée' : 'Annulée'}
                            </span>
                          </div>
                          <div className="flex gap-1">
                            {delivery.status !== 'delivered' && delivery.status !== 'cancelled' && (
                              <>
                                <button
                                  onClick={() => handleQuickStatusUpdate(delivery.id, 'in_transit')}
                                  className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded hover:bg-blue-200"
                                >
                                  Transit
                                </button>
                                <button
                                  onClick={() => handleQuickStatusUpdate(delivery.id, 'delivered')}
                                  className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded hover:bg-green-200"
                                >
                                  Livrée
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setSelectedDelivery(delivery);
                              setShowDetails(true);
                            }}
                            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Voir détails"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleEdit(delivery)}
                            className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Modifier"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDuplicate(delivery)}
                            className="p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                            title="Dupliquer"
                          >
                            <Copy size={16} />
                          </button>
                          <button
                            onClick={() => {
                              setDeliveryToDelete(delivery.id);
                              setShowDeleteModal(true);
                            }}
                            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 size={16} />
                          </button>
                          {conveyor && (
                            <button
                              onClick={() => window.open(`tel:${conveyor.phone}`, '_blank')}
                              className="p-2 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                              title="Appeler le convoyeur"
                            >
                              <Phone size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pied de tableau avec pagination */}
        {filteredDeliveries.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="text-sm text-gray-600">
                Affichage de <span className="font-semibold">{filteredDeliveries.length}</span> livraisons
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                  ← Précédent
                </button>
                <span className="text-sm text-gray-600">Page 1 sur 1</span>
                <button className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                  Suivant →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}