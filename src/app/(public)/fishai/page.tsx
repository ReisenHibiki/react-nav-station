
import ChatContainer from "@/components/ai/ChatContainer";
import UploadContainer from "@/components/ai/UploadContainer";
import { db } from "@/db";
import { ragFiles } from "@/db/schema";
import { desc } from "drizzle-orm";

export default async function FishAI() {

  const files = await db
    .select({
      id: ragFiles.id,
      file_name: ragFiles.file_name,
      createdAt: ragFiles.createdAt
    })
    .from(ragFiles)
    .orderBy(desc(ragFiles.createdAt));

  return (
    <div className="h-[90dvh] bg-gray-50 overflow-hidden">
      <div className="flex flex-row h-full w-full">

        {/* 左侧上传区 */}
        <div className="w-1/3 h-full border-r border-gray-200 bg-white p-6">
          <h2 className="text-md font-semibold text-gray-700 mb-4">
            RAG
          </h2>

            <div className="space-y-2">
              {files.length === 0 ? (
                <p className="text-xs text-gray-400">
                  暂无上传文件
                </p>
              ) : (
                files.map(file => (
                  <div
                    key={file.id}
                    className="text-sm text-gray-600 bg-gray-50 rounded-md p-2 truncate"
                  >
                    {file.file_name}
                  </div>
                ))
              )}
            </div>
          <div className="mt-4">
            <UploadContainer />            
          </div>


        </div>

        {/* 右侧聊天区 */}
        <div className="w-2/3 h-full bg-white flex flex-col">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-base font-semibold text-gray-800">
              AI小鱼助手
            </h1>
          </div>

          <div className="flex-1 overflow-hidden">
            <ChatContainer />
          </div>
        </div>

      </div>
    </div>
  );
}
