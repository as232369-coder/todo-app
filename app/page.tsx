"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "./supabase";

type Todo = {
  id: number;
  text: string;
  done: boolean;
  image_url: string | null;
};

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function fetchTodos() {
      const { data } = await supabase.from("todos").select("*").order("id");
      if (data) setTodos(data);
      setLoading(false);
    }
    fetchTodos();
  }, []);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function uploadImage(file: File): Promise<string | null> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    if (!res.ok) {
      console.error("업로드 실패:", await res.text());
      return null;
    }
    const { url } = await res.json();
    return url;
  }

  async function addTodo() {
    if (!input.trim()) return;

    let image_url = null;
    if (imageFile) {
      image_url = await uploadImage(imageFile);
    }

    const { data } = await supabase
      .from("todos")
      .insert({ text: input.trim(), done: false, image_url })
      .select()
      .single();

    if (data) setTodos([...todos, data]);
    setInput("");
    setImageFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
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

        {/* 입력창 */}
        <div className="flex gap-2 mb-3">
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

        {/* 이미지 첨부 */}
        <div className="mb-6">
          <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-500 hover:text-blue-500 transition-colors w-fit">
            <span>📎 이미지 첨부 (선택)</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </label>
          {preview && (
            <div className="mt-2 relative w-fit">
              <img src={preview} alt="미리보기" className="h-20 rounded-lg border border-gray-200 object-cover" />
              <button
                onClick={() => { setImageFile(null); setPreview(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        {/* 할 일 목록 */}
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
                className="bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-sm"
              >
                <div className="flex items-center gap-3">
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
                </div>
                {todo.image_url && (
                  <img
                    src={todo.image_url}
                    alt="첨부 이미지"
                    className="mt-2 rounded-lg max-h-40 object-cover border border-gray-100"
                  />
                )}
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
