"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type Todo = {
  id: number;
  text: string;
  done: boolean;
};

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);

  // 페이지 열릴 때 DB에서 목록 가져오기
  useEffect(() => {
    async function fetchTodos() {
      const { data } = await supabase.from("todos").select("*").order("id");
      if (data) setTodos(data);
      setLoading(false);
    }
    fetchTodos();
  }, []);

  async function addTodo() {
    if (!input.trim()) return;
    const { data } = await supabase
      .from("todos")
      .insert({ text: input.trim(), done: false })
      .select()
      .single();
    if (data) setTodos([...todos, data]);
    setInput("");
  }

  async function toggleTodo(todo: Todo) {
    await supabase.from("todos").update({ done: !todo.done }).eq("id", todo.id);
    setTodos(todos.map((t) => (t.id === todo.id ? { ...t, done: !t.done } : t)));
  }

  async function deleteTodo(id: number) {
    await supabase.from("todos").delete().eq("id", id);
    setTodos(todos.filter((t) => t.id !== id));
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center pt-20 px-4">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">할 일 목록</h1>

        <div className="flex gap-2 mb-6">
          <input
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="할 일을 입력하세요"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
          />
          <button
            onClick={addTodo}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            추가
          </button>
        </div>

        {loading ? (
          <p className="text-center text-gray-400 py-10">불러오는 중...</p>
        ) : (
          <ul className="space-y-2">
            {todos.length === 0 && (
              <p className="text-center text-gray-400 py-10">
                할 일을 추가해보세요!
              </p>
            )}
            {todos.map((todo) => (
              <li
                key={todo.id}
                className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-sm"
              >
                <input
                  type="checkbox"
                  checked={todo.done}
                  onChange={() => toggleTodo(todo)}
                  className="w-4 h-4 accent-blue-500 cursor-pointer"
                />
                <span
                  className={`flex-1 text-gray-800 ${todo.done ? "line-through text-gray-400" : ""}`}
                >
                  {todo.text}
                </span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors text-sm"
                >
                  삭제
                </button>
              </li>
            ))}
          </ul>
        )}

        {todos.length > 0 && (
          <p className="text-right text-sm text-gray-400 mt-4">
            {todos.filter((t) => t.done).length} / {todos.length} 완료
          </p>
        )}
      </div>
    </div>
  );
}
