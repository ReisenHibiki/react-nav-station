"use client"

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type ProfileFieldProps = {
  label: string;
  field: "username" | "bio";
  value: string | null;
  multiline?: boolean;
};

export default function ProfileField({
  label,
  field,
  value,
  multiline = false
}: ProfileFieldProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [inputValue, setInputValue] = useState(value ?? "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
  setInputValue(value ?? "");
  }, [value]);


  async function save() {
    try {
      setLoading(true);

      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          [field]: inputValue,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error);
        return;
      }

      setEditing(false);
      router.refresh();
    } catch {
      alert("网络错误，请稍后再试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-1">
      <p className="text-sm text-gray-500">{label}</p>

      {editing ? (
        <div className="flex flex-col gap-2">
          {multiline ? (
            <textarea
              className="w-full border rounded-lg p-2 resize-y min-h-20 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 
             transition-all duration-200 bg-gray-50 hover:bg-white"
              value={inputValue}
              onChange={e =>
                setInputValue(
                  field === "username"
                    ? e.target.value.replace(/[^a-zA-Z0-9_]/g, "")
                    : e.target.value
                )
              }
              rows={3}
            />
          ) : (
            <input
              className="w-full max-w-md border rounded-lg p-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 
             transition-all duration-200 bg-gray-50 hover:bg-white"
              value={inputValue}
              onChange={e =>
                setInputValue(
                  field === "username"
                    ? e.target.value.replace(/[^a-zA-Z0-9_]/g, "")
                    : e.target.value
                )
              }
              placeholder="请输入正版游戏ID(注意大小写)"
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="off"
            />
          )}

          <div className="flex gap-2">
            <button
              className="bg-black text-white px-3 py-1 rounded hover:bg-gray-800 disabled:opacity-50"
              disabled={loading}
              onClick={save}
            >
              {loading ? "保存中..." : "保存"}
            </button>

            <button
              className="border px-3 py-1 rounded hover:bg-gray-50"
              onClick={() => {
                setEditing(false);
                setInputValue(value ?? "");
              }}
            >
              取消
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <p className="font-medium break-all">{value ?? "暂无"}</p>
          <button
            className="hover:bg-gray-100 p-1 rounded transition-colors"
            onClick={() => setEditing(true)}
          >
            ✏️
          </button>
        </div>
      )}
    </div>
  );
}