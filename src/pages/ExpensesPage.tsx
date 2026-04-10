import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Download } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import * as api from '@/services/api';

interface ExpensesPageProps { email: string; }

const ExpensesPage = ({ email }: ExpensesPageProps) => {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [features, setFeatures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', amount: '', category: '', date: '' });

  const load = () => {
    setLoading(true);
    Promise.all([api.getExpenses(email), api.getFeatures(email)])
      .then(([e, f]) => { setExpenses(e.data); setFeatures(f.data); })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [email]);

  const openAdd = () => { setEditing(null); setForm({ title: '', amount: '', category: '', date: new Date().toISOString().split('T')[0] }); setDialogOpen(true); };
  const openEdit = (exp: any) => { setEditing(exp); setForm({ title: exp.title, amount: String(exp.amount), category: exp.category, date: exp.date?.split('T')[0] || '' }); setDialogOpen(true); };

  const handleSave = async () => {
    if (!form.title || !form.amount || !form.category || !form.date) { toast.error('All fields required'); return; }
    try {
      if (editing) {
        await api.updateExpense(editing._id, { ...form, amount: Number(form.amount) });
        toast.success('Expense updated');
      } else {
        await api.addExpense({ ...form, amount: Number(form.amount), userEmail: email });
        toast.success('Expense added');
      }
      setDialogOpen(false);
      load();
    } catch { toast.error('Failed to save'); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try { await api.deleteExpense(deleteId); toast.success('Deleted'); load(); } catch { toast.error('Failed'); }
    setDeleteId(null);
  };

  const exportCSV = () => {
    const rows = [['Title', 'Amount', 'Category', 'Date'], ...expenses.map(e => [e.title, e.amount, e.category, new Date(e.date).toLocaleDateString()])];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'expenses.csv'; a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV downloaded');
  };

  if (loading) return <div className="space-y-4 p-6"><Skeleton className="h-10" /><Skeleton className="h-64" /></div>;

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">Expenses</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportCSV}><Download className="mr-1 h-4 w-4" />CSV</Button>
          <Button size="sm" onClick={openAdd}><Plus className="mr-1 h-4 w-4" />Add Expense</Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead><TableHead>Amount</TableHead><TableHead>Category</TableHead><TableHead>Date</TableHead><TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No expenses yet</TableCell></TableRow>}
              {expenses.map(e => (
                <TableRow key={e._id}>
                  <TableCell className="font-medium">{e.title}</TableCell>
                  <TableCell>₹{e.amount.toLocaleString()}</TableCell>
                  <TableCell>{e.category}</TableCell>
                  <TableCell>{new Date(e.date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(e)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteId(e._id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Expense' : 'Add Expense'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <Input type="number" placeholder="Amount" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
            <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
              <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                {features.map(f => <SelectItem key={f._id} value={f.name}>{f.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
            <Button className="w-full" onClick={handleSave}>{editing ? 'Update' : 'Add'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete expense?</AlertDialogTitle><AlertDialogDescription>This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ExpensesPage;
