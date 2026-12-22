import ChatContainer from "@/components/ai/ChatContainer";

export default function FishAI() {
  return (
    <div className="h-[90dvh] bg-gray-50 overflow-hidden">
      <div className="flex flex-row h-full w-full">
        {/* 左侧上传区 */}
        <div className="w-1/3 h-full border-r border-gray-200 bg-white p-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">RAG</h2>
          <div className="h-[calc(100%-2rem)] rounded-xl border border-dashed border-gray-300 bg-gray-50/50 flex items-center justify-center text-sm text-gray-400">
            仅限管理员上传文件
          </div>
        </div>

        {/* 右侧聊天区 */}
        <div className="w-2/3 h-full bg-white flex flex-col">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-base font-semibold text-gray-800">AI小鱼助手</h1>
          </div>
          <div className="flex-1 overflow-hidden">
            <ChatContainer />
          </div>
        </div>
      </div>
    </div>
  );
}