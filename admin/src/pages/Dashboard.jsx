import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { FaRupeeSign, FaShoppingCart, FaUsers, FaBoxOpen, FaClock, FaExclamationTriangle } from 'react-icons/fa';
import Loader from '../components/common/Loader';
import { useGetStatsQuery, useGetSalesAnalyticsQuery } from '../features/dashboard/dashboardApi';

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="rounded-2xl border border-herb-100 bg-white p-5">
      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-full ${accent}`}>
        <Icon className="text-white" size={16} />
      </div>
      <p className="text-2xl font-bold text-herb-900">{value}</p>
      <p className="text-sm text-herb-500">{label}</p>
    </div>
  );
}

export default function Dashboard() {
  const { data, isLoading } = useGetStatsQuery();
  const { data: analytics } = useGetSalesAnalyticsQuery();

  if (isLoading) return <Loader />;

  const stats = data?.data;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-herb-900">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={FaRupeeSign} label="Total Sales" value={`₹${Number(stats.total_sales).toLocaleString('en-IN')}`} accent="bg-herb-600" />
        <StatCard icon={FaRupeeSign} label="Total Revenue" value={`₹${Number(stats.total_revenue).toLocaleString('en-IN')}`} accent="bg-turmeric-500" />
        <StatCard icon={FaShoppingCart} label="Total Orders" value={stats.total_orders} accent="bg-blue-500" />
        <StatCard icon={FaUsers} label="Total Customers" value={stats.total_customers} accent="bg-purple-500" />
        <StatCard icon={FaClock} label="Pending Orders" value={stats.pending_orders} accent="bg-terracotta-500" />
        <StatCard icon={FaExclamationTriangle} label="Low Stock" value={stats.low_stock_products} accent="bg-red-500" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-herb-100 bg-white p-6">
          <p className="mb-4 font-semibold text-herb-900">Revenue (Last 30 Days)</p>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={analytics?.data || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2ecdd" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#476d38" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-herb-100 bg-white p-6">
          <p className="mb-4 font-semibold text-herb-900">Top Selling Products</p>
          <div className="space-y-3">
            {(stats.top_selling_products || []).map((p, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-herb-700">{p.product_name}</span>
                <span className="font-semibold text-herb-900">{p.total_sold} sold</span>
              </div>
            ))}
            {(!stats.top_selling_products || stats.top_selling_products.length === 0) && (
              <p className="text-sm text-herb-400">No sales data yet.</p>
            )}
          </div>
          <div className="mt-6 flex items-center gap-2 rounded-lg bg-herb-50 p-3 text-sm text-herb-700">
            <FaBoxOpen /> {stats.todays_orders} orders placed today
          </div>
        </div>
      </div>
    </div>
  );
}
