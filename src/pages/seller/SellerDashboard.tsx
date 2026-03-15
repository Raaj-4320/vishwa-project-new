import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ClipboardList, 
  TrendingUp, 
  AlertTriangle, 
  Clock,
  CheckCircle,
  ArrowUpRight,
  Loader2
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { useAuth } from '../../AuthContext';
import { db } from '../../firebase';
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { Order, SellerMedicine } from '../../types';

const SellerDashboard: React.FC = () => {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    lowStock: 0,
    todayRevenue: 0
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!profile) return;
      try {
        // Find pharmacy owned by this seller
        const pharmQuery = query(collection(db, 'pharmacies'), where('sellerId', '==', profile.uid));
        const pharmSnap = await getDocs(pharmQuery);
        if (pharmSnap.empty) {
          setLoading(false);
          return;
        }
        const pharmacyId = pharmSnap.docs[0].id;

        // Fetch orders for this pharmacy
        const ordersQuery = query(
          collection(db, 'orders'),
          where('pharmacyId', '==', pharmacyId),
          orderBy('createdAt', 'desc')
        );
        const ordersSnap = await getDocs(ordersQuery);
        const orders = ordersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
        
        // Fetch inventory for low stock alerts
        const invQuery = query(collection(db, 'sellerMedicines'), where('pharmacyId', '==', pharmacyId));
        const invSnap = await getDocs(invQuery);
        const lowStockCount = invSnap.docs.filter(d => d.data().stock < 20).length;

        setStats({
          totalOrders: orders.length,
          pendingOrders: orders.filter(o => o.status === 'pending').length,
          lowStock: lowStockCount,
          todayRevenue: orders.reduce((acc, o) => acc + o.totalAmount, 0) // Simplified
        });

        setRecentOrders(orders.slice(0, 5));
      } catch (err) {
        console.error('Error fetching seller stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [profile]);

  const chartData = [
    { name: '08:00', sales: 1200 },
    { name: '10:00', sales: 2100 },
    { name: '12:00', sales: 1800 },
    { name: '14:00', sales: 3400 },
    { name: '16:00', sales: 2800 },
    { name: '18:00', sales: 4200 },
    { name: '20:00', sales: 3100 },
  ];

  if (loading) return <div className="flex items-center justify-center h-full"><Loader2 className="w-8 h-8 animate-spin text-emerald-600" /></div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pharmacy Dashboard</h1>
        <p className="text-slate-500 text-sm">Manage your store operations and sales</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><ClipboardList className="w-6 h-6" /></div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">+8%</span>
          </div>
          <p className="text-slate-500 text-sm font-medium">Total Orders</p>
          <h3 className="text-2xl font-bold text-slate-900">{stats.totalOrders}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Clock className="w-6 h-6" /></div>
            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">Urgent</span>
          </div>
          <p className="text-slate-500 text-sm font-medium">Pending Orders</p>
          <h3 className="text-2xl font-bold text-slate-900">{stats.pendingOrders}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-red-50 text-red-600 rounded-lg"><AlertTriangle className="w-6 h-6" /></div>
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full">Refill</span>
          </div>
          <p className="text-slate-500 text-sm font-medium">Low Stock Items</p>
          <h3 className="text-2xl font-bold text-slate-900">{stats.lowStock}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><TrendingUp className="w-6 h-6" /></div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">Today</span>
          </div>
          <p className="text-slate-500 text-sm font-medium">Revenue</p>
          <h3 className="text-2xl font-bold text-slate-900">₹{stats.todayRevenue}</h3>
        </div>
      </div>

      {/* Sales Chart */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-lg font-bold text-slate-900">Sales Performance</h3>
          <select className="text-sm border-none bg-slate-50 rounded-lg px-3 py-1 font-semibold text-slate-600 focus:ring-0">
            <option>Today</option>
            <option>Last 7 Days</option>
          </select>
        </div>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
              <Tooltip 
                contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
              />
              <Area type="monotone" dataKey="sales" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Recent Orders</h3>
          <button className="text-emerald-600 text-sm font-semibold hover:underline">View All Orders</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Order ID</th>
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold">Amount</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">#{order.id.slice(-6)}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{order.customerId.slice(0, 8)}...</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">₹{order.totalAmount}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                      order.status === 'pending' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                    }`}>
                      {order.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button className="text-emerald-600 hover:text-emerald-700 font-bold text-sm">Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
