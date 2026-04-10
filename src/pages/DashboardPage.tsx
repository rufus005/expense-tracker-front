import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { getExpenses } from '@/services/api';
import { Skeleton } from '@/components/ui/skeleton';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--destructive))', '#f59e0b', '#10b981', '#6366f1', '#ec4899', '#14b8a6', '#8b5cf6'];

interface DashboardPageProps { email: string; }

const DashboardPage = ({ email }: DashboardPageProps) => {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getExpenses(email).then(r => setExpenses(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [email]);

  const total = expenses.reduce((s, e) => s + e.amount, 0);

  // Monthly data
  const monthlyMap: Record<string, number> = {};
  expenses.forEach(e => {
    const m = new Date(e.date).toLocaleString('default', { month: 'short', year: '2-digit' });
    monthlyMap[m] = (monthlyMap[m] || 0) + e.amount;
  });
  const monthlyData = Object.entries(monthlyMap).map(([name, amount]) => ({ name, amount }));

  // Category data
  const catMap: Record<string, number> = {};
  expenses.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + e.amount; });
  const catData = Object.entries(catMap).map(([name, value]) => ({ name, value }));

  if (loading) return <div className="space-y-4 p-6"><Skeleton className="h-32" /><Skeleton className="h-64" /></div>;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4">
      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total Expenses</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold text-foreground">₹{total.toLocaleString()}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Transactions</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold text-foreground">{expenses.length}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Categories</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold text-foreground">{catData.length}</p></CardContent></Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Monthly Expenses</CardTitle></CardHeader>
          <CardContent className="h-72">
            {monthlyData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4,4,0,0]} /></BarChart>
              </ResponsiveContainer>
            ) : <p className="flex h-full items-center justify-center text-muted-foreground">No data yet</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Category Breakdown</CardTitle></CardHeader>
          <CardContent className="h-72">
            {catData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart><Pie data={catData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}>
                  {catData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie><Legend /><Tooltip /></PieChart>
              </ResponsiveContainer>
            ) : <p className="flex h-full items-center justify-center text-muted-foreground">No data yet</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
