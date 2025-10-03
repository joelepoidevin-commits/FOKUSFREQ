import { useState } from "react";
import { Link } from "wouter";
import { useStore } from "@/lib/store";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, Lock, Layers, Edit2, Check, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Category, Task, Session } from "@/../../shared/schema";

export default function Categories() {
  const { categories, addCategory, renameCategory, deleteCategory, toggleProtected, tasks, sessions } = useStore();
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryColor, setNewCategoryColor] = useState("#3b82f6");
  const [newCategoryProtected, setNewCategoryProtected] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const topCategories = categories.filter((c: Category) => !c.parentId);

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      addCategory(newCategoryName.trim(), newCategoryColor, null, newCategoryProtected);
      setNewCategoryName("");
      setNewCategoryColor("#3b82f6");
      setNewCategoryProtected(false);
      setShowAddCategory(false);
    }
  };

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setEditName(category.name);
    setEditColor(category.color || "#3b82f6");
  };

  const saveEdit = (categoryId: string) => {
    if (editName.trim()) {
      renameCategory(categoryId, editName.trim());
      setEditingId(null);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditColor("");
  };

  const getCategoryStats = (categoryId: string) => {
    const categoryTasks = tasks.filter((t: Task) => t.categoryId === categoryId);
    const categorySessions = sessions.filter((s: Session) => {
      const task = tasks.find((t: Task) => t.id === s.taskId);
      return task?.categoryId === categoryId;
    });
    const completedSessions = categorySessions.filter((s: Session) => s.status === "done");
    
    return {
      taskCount: categoryTasks.length,
      sessionCount: categorySessions.length,
      completedCount: completedSessions.length,
      totalHours: categorySessions.reduce((acc: number, s: Session) => {
        const duration = (new Date(s.end).getTime() - new Date(s.start).getTime()) / (1000 * 60 * 60);
        return acc + duration;
      }, 0),
    };
  };

  const colorPresets = [
    "#ef4444", "#f59e0b", "#10b981", "#3b82f6", 
    "#8b5cf6", "#ec4899", "#06b6d4", "#6b7280"
  ];

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-8 pb-40 md:pb-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                <Layers className="w-8 h-8 text-primary" />
                Categories
              </h1>
              <p className="text-muted-foreground mt-2">
                Organize your tasks with categories
              </p>
            </div>
            <Button
              onClick={() => setShowAddCategory(!showAddCategory)}
              data-testid="button-create-category"
            >
              <Plus className="mr-2 h-4 w-4" />
              New Category
            </Button>
          </div>

          {showAddCategory && (
            <Card className="p-6 mb-6" data-testid="card-add-category">
              <h3 className="text-lg font-semibold mb-4">Create New Category</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Category Name</label>
                  <Input
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="e.g., Work, Personal, Health"
                    data-testid="input-new-category-name"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Color</label>
                  <div className="flex gap-2 mb-3">
                    {colorPresets.map((color) => (
                      <button
                        key={color}
                        onClick={() => setNewCategoryColor(color)}
                        className={`w-8 h-8 rounded-full border-2 transition ${
                          newCategoryColor === color ? "border-foreground scale-110" : "border-transparent"
                        }`}
                        style={{ backgroundColor: color }}
                        data-testid={`color-preset-${color}`}
                      />
                    ))}
                  </div>
                  <Input
                    type="color"
                    value={newCategoryColor}
                    onChange={(e) => setNewCategoryColor(e.target.value)}
                    className="w-full h-10"
                    data-testid="input-new-category-color"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="protected"
                    checked={newCategoryProtected}
                    onCheckedChange={setNewCategoryProtected}
                    data-testid="switch-new-category-protected"
                  />
                  <Label htmlFor="protected" className="flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    Protected (resist time redistribution)
                  </Label>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleAddCategory} data-testid="button-save-new-category">
                    Add Category
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddCategory(false);
                      setNewCategoryName("");
                      setNewCategoryColor("#3b82f6");
                      setNewCategoryProtected(false);
                    }}
                    data-testid="button-cancel-new-category"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          )}

          <div className="grid gap-4">
            {topCategories.length === 0 ? (
              <Card className="p-8 text-center text-muted-foreground">
                <Layers className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No categories yet. Create one to organize your tasks!</p>
              </Card>
            ) : (
              topCategories.map((category: Category) => {
                const stats = getCategoryStats(category.id);
                const isEditing = editingId === category.id;

                return (
                  <Card key={category.id} className="p-6 hover:bg-muted/30 transition" data-testid={`category-card-${category.id}`}>
                    <Link href={`/categories/${category.id}`}>
                      <div className="flex items-center justify-between cursor-pointer" onClick={(e) => {
                        if (isEditing) e.preventDefault();
                      }}>
                        <div className="flex items-center gap-4 flex-1">
                        {isEditing ? (
                          <>
                            <Input
                              type="color"
                              value={editColor}
                              onChange={(e) => setEditColor(e.target.value)}
                              className="w-16 h-10"
                              disabled
                              data-testid={`input-edit-color-${category.id}`}
                            />
                            <Input
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="flex-1"
                              data-testid={`input-edit-name-${category.id}`}
                            />
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => saveEdit(category.id)}
                              data-testid={`button-save-edit-${category.id}`}
                            >
                              <Check className="h-4 w-4 text-green-600" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={cancelEdit}
                              data-testid={`button-cancel-edit-${category.id}`}
                            >
                              <X className="h-4 w-4 text-muted-foreground" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <div
                              className="w-8 h-8 rounded-full"
                              style={{ backgroundColor: category.color || "#6b7280" }}
                            />
                            <div className="flex-1">
                              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                                {category.name}
                                {category.protected && (
                                  <Lock className="h-4 w-4 text-muted-foreground" />
                                )}
                              </h3>
                              <div className="flex gap-4 mt-1 text-sm text-muted-foreground">
                                <span>{stats.taskCount} tasks</span>
                                <span>{stats.completedCount}/{stats.sessionCount} sessions</span>
                                <span>{stats.totalHours.toFixed(1)}h total</span>
                              </div>
                            </div>
                          </>
                        )}
                        </div>
                        
                        {!isEditing && (
                          <div className="flex gap-2" onClick={(e) => e.preventDefault()}>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                startEdit(category);
                              }}
                              data-testid={`button-edit-category-${category.id}`}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setDeleteConfirm(category.id);
                              }}
                              data-testid={`button-delete-category-${category.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </Link>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      </main>

      <AlertDialog open={deleteConfirm !== null} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Category?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this category. Tasks in this category will become uncategorized.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteConfirm) deleteCategory(deleteConfirm);
                setDeleteConfirm(null);
              }}
              data-testid="button-confirm-delete"
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
