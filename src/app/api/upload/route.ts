
import { NextRequest, NextResponse } from "next/server";
import { WebPDFLoader } from "@langchain/community/document_loaders/web/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Document } from "@langchain/core/documents";
import { pc } from "@/lib/pinecone/pinecone";
import { Md5 } from "ts-md5";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/db";
import { ragFiles } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

// 允许上传的用户 UUID
const ALLOWED_USER_ID = process.env.ADMIN_USER_ID || "2bc447d4-c0e7-43bc-a8d4-2efe961ccce5";

// 验证用户权限
const checkPermission = async () => {
    const supabase = await createClient();

    const {
        data: { user },
        error
    } = await supabase.auth.getUser();

    if (error || !user) {
        return {
            authorized: false,
            status: 401
        };
    }

    if (user.id !== ALLOWED_USER_ID) {
        return {
            authorized: false,
            status: 403
        };
    }

    return {
        authorized: true,
        status: 200
    };
};

// 获取已上传文件
export async function GET() {
    try {

        const files = await db
            .select({
                id: ragFiles.id,
                file_name: ragFiles.file_name,
                createdAt: ragFiles.createdAt
            })
            .from(ragFiles)
            .orderBy(desc(ragFiles.createdAt));

        return NextResponse.json({ files });

    } catch (error) {
        console.error("Get RAG Files Error:", error);

        return NextResponse.json(
            { message: "获取文件列表失败" },
            { status: 500 }
        );
    }
}

// 上传 PDF
export async function POST(req: NextRequest) {
    try {
        // 1. 验证权限
        const permission = await checkPermission();

        if (!permission.authorized) {
            return NextResponse.json(
                { message: "没有权限" },
                { status: permission.status }
            );
        }

        // 2. 获取文件
        const formData = await req.formData();
        const file = formData.get("file");

        if (!(file instanceof File) || file.type !== "application/pdf") {
            return NextResponse.json(
                { error: "Invalid PDF file" },
                { status: 400 }
            );
        }

        console.log(file.name);

        // 3. 计算文件 Hash
        const buffer = await file.arrayBuffer();
        const fileHash = Md5.hashStr(
            Array.from(new Uint8Array(buffer)).join(",")
        );

        // 4. 分割 PDF
        const blob = new Blob([buffer], {
            type: "application/pdf"
        });

        const loader = new WebPDFLoader(blob);
        const docs = await loader.load();

        const splitDocs = await Promise.all(
            docs.map(doc => splitDoc(doc))
        );

        // 5. 上传 Pinecone
        await Promise.all(
            splitDocs.map(chunk => embedChunks(chunk, file))
        );

        // 6. 保存文件信息到 Supabase PostgreSQL
        await db
            .insert(ragFiles)
            .values({
                file_name: file.name,
                file_hash: fileHash
            });

        return NextResponse.json({
            message: "File uploaded successfully"
        });

    } catch (error) {
        console.error("PDF upload failed:", error);

        return NextResponse.json(
            { error: "Failed to process PDF" },
            { status: 500 }
        );
    }
}

// 分割文档
const splitDoc = async (doc: Document) => {
    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 500,
        chunkOverlap: 50
    });

    return await splitter.splitDocuments([doc]);
};

// 上传向量数据库
const embedChunks = async (chunks: Document[], file: File) => {
    const documents = chunks.map(doc => ({
        _id: Md5.hashStr(doc.pageContent),
        chunk_text: doc.pageContent,
        FileName: file.name
    }));

    return await pc.index("chatbot").documents.upsert({
        documents
    });
};
