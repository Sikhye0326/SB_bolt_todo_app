import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase, type Category, type Todo } from '../lib/supabase';
import {
  Plus,
  Trash2,
  LogOut,
  Loader2,
  X,
  Tag,
  Check,
  ListChecks,
  AlertCircle,
} from 'lucide-react';

export default function Dashboard() {
  const { user, signOut } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);

  const [newCategory, setNewCategory] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);

  const [newTodo, setNewTodo] = useState('');
  const [newTodoCategory, setNewTodoCategory] = useState<number | ''>('');
  const [addingTodo, setAddingTodo] = useState(false);

  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');
  const [filterCategory, setFilterCategory] = useState<number | 'all'>('all');
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setError(null);
    const [{ data: cats, error: catErr }, { data: tds, error: todoErr }] = await Promise.all([
      supabase.from('categories').select('id, user_id, name').order('id', { ascending: true }),
      supabase.from('todos').select('id, created_at, title, is_done, user_id, category_id').order('created_at', { ascending: false }),
    ]);
    if (catErr || todoErr) {
      setError(catErr?.message ?? todoErr?.message ?? null);
    } else {
      setCategories(cats ?? []);
      setTodos(tds ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const categoryMap = useMemo(() => {
    const m = new Map<number, string>();
    categories.forEach((c) => m.set(c.id, c.name));
    return m;
  }, [categories]);

  const addCategory = async (e: FormEvent) => {
    e.preventDefault();
    const name = newCategory.trim();
    if (!name) return;
    setAddingCategory(true);
    setError(null);
    const { data, error } = await supabase
      .from('categories')
      .insert({ name })
      .select('id, user_id, name')
      .single();
    setAddingCategory(false);
    if (error) {
      setError(error.message);
      return;
    }
    setCategories((prev) => [...prev, data]);
    setNewCategory('');
  };

  const deleteCategory = async (id: number) => {
    setError(null);
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) {
      setError(error.message);
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setTodos((prev) => prev.map((t) => (t.category_id === id ? { ...t, category_id: null } : t)));
    if (filterCategory === id) setFilterCategory('all');
    if (newTodoCategory === id) setNewTodoCategory('');
  };

  const addTodo = async (e: FormEvent) => {
    e.preventDefault();
    const title = newTodo.trim();
    if (!title) return;
    setAddingTodo(true);
    setError(null);
    const payload: { title: string; category_id: number | null } = {
      title,
      category_id: newTodoCategory === '' ? null : Number(newTodoCategory),
    };
    const { data, error } = await supabase
      .from('todos')
      .insert(payload)
      .select('id, created_at, title, is_done, user_id, category_id')
      .single();
    setAddingTodo(false);
    if (error) {
      setError(error.message);
      return;
    }
    setTodos((prev) => [data, ...prev]);
    setNewTodo('');
    setNewTodoCategory('');
  };

  const toggleTodo = async (todo: Todo) => {
    setError(null);
    const next = !todo.is_done;
    setTodos((prev) => prev.map((t) => (t.id === todo.id ? { ...t, is_done: next } : t)));
    const { error } = await supabase.from('todos').update({ is_done: next }).eq('id', todo.id);
    if (error) {
      setError(error.message);
      setTodos((prev) => prev.map((t) => (t.id === todo.id ? { ...t, is_done: !next } : t)));
    }
  };

  const deleteTodo = async (id: string) => {
    setError(null);
    const { error } = await supabase.from('todos').delete().eq('id', id);
    if (error) {
      setError(error.message);
      return;
    }
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const filteredTodos = useMemo(() => {
    return todos.filter((t) => {
      if (filter === 'active' && t.is_done) return false;
      if (filter === 'done' && !t.is_done) return false;
      if (filterCategory !== 'all' && t.category_id !== filterCategory) return false;
      return true;
    });
  }, [todos, filter, filterCategory]);

  const activeCount = todos.filter((t) => !t.is_done).length;
  const doneCount = todos.length - activeCount;

  return (
    <div className="min-h-screen bg-[#f7f5f1] text-[#1a1a1a]">
      <div className="mx-auto max-w-6xl px-6 py-12 lg:px-10">
        {/* Header */}
        <header className="mb-12 flex items-end justify-between border-b border-[#e0dcd3] pb-8">
          <div>
            <h1 className="font-serif text-4xl font-medium tracking-[0.03em]">MAISON</h1>
            <p className="mt-1.5 text-xs tracking-[0.3em] text-[#9a948a] uppercase">
              Task Atelier
            </p>
          </div>
          <div className="flex items-center gap-5">
            <span className="hidden text-sm text-[#6b665e] sm:block">{user?.email}</span>
            <button
              onClick={signOut}
              className="flex items-center gap-2 rounded-sm border border-[#e0dcd3] bg-white/60 px-4 py-2.5 text-xs font-medium tracking-wide text-[#6b665e] transition-all duration-300 hover:border-[#1a1a1a] hover:text-[#1a1a1a]"
            >
              <LogOut className="h-3.5 w-3.5" />
              로그아웃
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-6 flex items-start gap-2 rounded-sm border border-[#e0dcd3] bg-white px-4 py-3 text-xs text-[#8a6d3b]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-[#c4bfb4]" />
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
            {/* Sidebar — Categories */}
            <aside className="space-y-8">
              <section>
                <div className="mb-5 flex items-center gap-2">
                  <Tag className="h-3.5 w-3.5 text-[#9a948a]" />
                  <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b665e]">
                    카테고리
                  </h2>
                </div>

                <form onSubmit={addCategory} className="mb-5 flex gap-2">
                  <input
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="새 카테고리"
                    className="w-full rounded-sm border border-[#e0dcd3] bg-white/60 px-3.5 py-2.5 text-sm text-[#1a1a1a] placeholder-[#c4bfb4] outline-none transition-all focus:border-[#1a1a1a] focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={addingCategory}
                    className="flex shrink-0 items-center justify-center rounded-sm bg-[#1a1a1a] px-3.5 text-white transition-all hover:bg-[#333] disabled:opacity-50"
                  >
                    {addingCategory ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  </button>
                </form>

                <ul className="space-y-0.5">
                  <li>
                    <button
                      onClick={() => setFilterCategory('all')}
                      className={`flex w-full items-center justify-between rounded-sm px-3.5 py-2.5 text-sm transition-all ${
                        filterCategory === 'all'
                          ? 'bg-[#1a1a1a] text-white'
                          : 'text-[#6b665e] hover:bg-white/60 hover:text-[#1a1a1a]'
                      }`}
                    >
                      <span>전체</span>
                      <span className="text-xs opacity-60">{todos.length}</span>
                    </button>
                  </li>
                  {categories.map((c) => {
                    const count = todos.filter((t) => t.category_id === c.id).length;
                    const active = filterCategory === c.id;
                    return (
                      <li key={c.id} className="group flex items-center">
                        <button
                          onClick={() => setFilterCategory(c.id)}
                          className={`flex flex-1 items-center justify-between rounded-sm px-3.5 py-2.5 text-sm transition-all ${
                            active
                              ? 'bg-[#1a1a1a] text-white'
                              : 'text-[#6b665e] hover:bg-white/60 hover:text-[#1a1a1a]'
                          }`}
                        >
                          <span className="truncate">{c.name}</span>
                          <span className="text-xs opacity-60">{count}</span>
                        </button>
                        <button
                          onClick={() => deleteCategory(c.id)}
                          className="ml-1 rounded-sm p-1.5 text-[#c4bfb4] opacity-0 transition-all hover:text-[#a06056] group-hover:opacity-100"
                          title="카테고리 삭제"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    );
                  })}
                  {categories.length === 0 && (
                    <li className="px-3.5 py-4 text-center text-xs text-[#c4bfb4]">
                      카테고리가 없습니다
                    </li>
                  )}
                </ul>
              </section>

              {/* Stats */}
              <section className="rounded-sm border border-[#e0dcd3] bg-white/50 p-5">
                <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#6b665e]">
                  현황
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-serif text-3xl font-medium text-[#1a1a1a]">{activeCount}</p>
                    <p className="mt-1 text-[11px] tracking-wide text-[#9a948a]">진행 중</p>
                  </div>
                  <div>
                    <p className="font-serif text-3xl font-medium text-[#9a948a]">{doneCount}</p>
                    <p className="mt-1 text-[11px] tracking-wide text-[#9a948a]">완료</p>
                  </div>
                </div>
              </section>
            </aside>

            {/* Main — Todos */}
            <main className="space-y-8">
              {/* Add todo */}
              <section className="rounded-sm border border-[#e0dcd3] bg-white/60 p-6">
                <form onSubmit={addTodo} className="space-y-4">
                  <div className="flex gap-2">
                    <input
                      value={newTodo}
                      onChange={(e) => setNewTodo(e.target.value)}
                      placeholder="새 할 일을 입력하세요"
                      className="w-full rounded-sm border border-[#e0dcd3] bg-white/80 px-4 py-3 text-sm text-[#1a1a1a] placeholder-[#c4bfb4] outline-none transition-all focus:border-[#1a1a1a]"
                    />
                    <button
                      type="submit"
                      disabled={addingTodo}
                      className="flex shrink-0 items-center gap-2 rounded-sm bg-[#1a1a1a] px-5 py-3 text-sm font-medium text-white transition-all hover:bg-[#333] disabled:opacity-50"
                    >
                      {addingTodo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                      추가
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="text-xs font-medium tracking-wide text-[#9a948a]">
                      카테고리
                    </label>
                    <select
                      value={newTodoCategory}
                      onChange={(e) => setNewTodoCategory(e.target.value === '' ? '' : Number(e.target.value))}
                      className="flex-1 rounded-sm border border-[#e0dcd3] bg-white/80 px-3.5 py-2 text-sm text-[#1a1a1a] outline-none transition-all focus:border-[#1a1a1a]"
                    >
                      <option value="">카테고리 없음</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </form>
              </section>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2">
                {([
                  { key: 'all', label: '전체' },
                  { key: 'active', label: '진행 중' },
                  { key: 'done', label: '완료' },
                ] as const).map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition-all ${
                      filter === f.key
                        ? 'bg-[#1a1a1a] text-white'
                        : 'border border-[#e0dcd3] text-[#6b665e] hover:border-[#1a1a1a] hover:text-[#1a1a1a]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
                {filterCategory !== 'all' && (
                  <button
                    onClick={() => setFilterCategory('all')}
                    className="flex items-center gap-1.5 rounded-full border border-[#1a1a1a] bg-[#1a1a1a]/5 px-4 py-1.5 text-xs font-medium text-[#1a1a1a] transition-all hover:bg-[#1a1a1a]/10"
                  >
                    {categoryMap.get(filterCategory) ?? '알 수 없음'}
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              {/* Todo list */}
              <section className="space-y-2">
                {filteredTodos.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-[#e0dcd3] py-20 text-center">
                    <ListChecks className="mb-3 h-9 w-9 text-[#d4cfc6]" strokeWidth={1.5} />
                    <p className="text-sm text-[#9a948a]">
                      {todos.length === 0 ? '할 일이 없습니다. 위에서 추가해보세요.' : '조건에 맞는 할 일이 없습니다.'}
                    </p>
                  </div>
                ) : (
                  filteredTodos.map((todo) => {
                    const catName = todo.category_id ? categoryMap.get(todo.category_id) : null;
                    return (
                      <div
                        key={todo.id}
                        className="group flex items-center gap-4 rounded-sm border border-[#e0dcd3] bg-white/60 px-5 py-4 transition-all duration-300 hover:border-[#c4bfb4] hover:bg-white"
                      >
                        <button
                          onClick={() => toggleTodo(todo)}
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border transition-all duration-200 ${
                            todo.is_done
                              ? 'border-[#1a1a1a] bg-[#1a1a1a] text-white'
                              : 'border-[#c4bfb4] text-transparent hover:border-[#1a1a1a]'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </button>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm transition-all ${
                              todo.is_done ? 'text-[#c4bfb4] line-through' : 'text-[#1a1a1a]'
                            }`}
                          >
                            {todo.title}
                          </p>
                          <span className="mt-1.5 inline-block rounded-sm bg-[#f7f5f1] px-2.5 py-0.5 text-[11px] tracking-wide text-[#9a948a]">
                            {catName ?? '카테고리 없음'}
                          </span>
                        </div>

                        <button
                          onClick={() => deleteTodo(todo.id)}
                          className="shrink-0 rounded-sm p-2 text-[#d4cfc6] opacity-0 transition-all duration-300 hover:text-[#a06056] group-hover:opacity-100"
                          title="삭제"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </section>
            </main>
          </div>
        )}

        <footer className="mt-16 border-t border-[#e0dcd3] pt-6 text-center text-[10px] uppercase tracking-[0.3em] text-[#c4bfb4]">
          MAISON · Refined Task Management
        </footer>
      </div>
    </div>
  );
}
