import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import * as api from '@/services/api';

interface FeaturesPageProps { email: string; }

const FeaturesPage = ({ email }: FeaturesPageProps) => {
  const [features, setFeatures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api.getFeatures(email).then(r => setFeatures(r.data)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [email]);

  const handleAdd = async () => {
    if (!newName.trim()) { toast.error('Name required'); return; }
    try { await api.addFeature({ name: newName.trim(), userEmail: email }); setNewName(''); toast.success('Feature added'); load(); } catch { toast.error('Failed'); }
  };

  const handleUpdate = async () => {
    if (!editId || !editName.trim()) return;
    try { await api.updateFeature(editId, { name: editName.trim() }); setEditId(null); toast.success('Updated'); load(); } catch { toast.error('Failed'); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try { await api.deleteFeature(deleteId); toast.success('Deleted'); load(); } catch { toast.error('Failed'); }
    setDeleteId(null);
  };

  if (loading) return <div className="space-y-4 p-6"><Skeleton className="h-10" /><Skeleton className="h-64" /></div>;

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4">
      <h2 className="text-xl font-bold text-foreground">Manage Features / Categories</h2>
      <Card>
        <CardHeader><CardTitle className="text-base">Add New Feature</CardTitle></CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input placeholder="e.g. Gaming, Medical..." value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAdd()} />
            <Button onClick={handleAdd}><Plus className="mr-1 h-4 w-4" />Add</Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="divide-y p-0">
          {features.length === 0 && <p className="py-8 text-center text-muted-foreground">No features yet</p>}
          {features.map(f => (
            <div key={f._id} className="flex items-center justify-between px-4 py-3">
              {editId === f._id ? (
                <div className="flex flex-1 items-center gap-2">
                  <Input value={editName} onChange={e => setEditName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleUpdate()} className="h-8" />
                  <Button variant="ghost" size="icon" onClick={handleUpdate}><Check className="h-4 w-4 text-primary" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => setEditId(null)}><X className="h-4 w-4" /></Button>
                </div>
              ) : (
                <>
                  <span className="font-medium text-foreground">{f.name}</span>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => { setEditId(f._id); setEditName(f.name); }}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteId(f._id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete feature?</AlertDialogTitle><AlertDialogDescription>This cannot be undone. Existing expenses with this category will keep their label.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default FeaturesPage;
