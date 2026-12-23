import {NextRequest, NextResponse} from "next/server";
import { WebPDFLoader } from "@langchain/community/document_loaders/web/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Document } from "@langchain/core/documents";
import { pc } from "@/lib/pinecone/pinecone";
import { Md5 } from 'ts-md5'

export async function POST(req: NextRequest) {
    try { 

  const formData = await req.formData();
  const file = formData.get("file") as File;

// Validate file
if (!(file instanceof File) || file.type !== "application/pdf") {
    return NextResponse.json(
        { error: "Invalid PDF file" },
        { status: 400 }
    );
}
console.log(file.name)


// 1. 分割成docs
const buffer = await file.arrayBuffer()
// Create a Blob from the buffer
const blob = new Blob([buffer], { type: "application/pdf" });

const loader = new WebPDFLoader(blob, {
    // required params = ...
    // optional params = ...
});

const docs = await loader.load()
// 2. split docs
const splitDocs = await Promise.all(docs.map(doc => splitDoc(doc)))

// 3. 上传到向量库
const res = await Promise.all(splitDocs.map(chunk => embedChunks(chunk, file)))


return NextResponse.json({ message: 'File uploaded successfully' })
} catch(error) {
    console.error("PDF upload failed:", error);

    return NextResponse.json(
        { error: "Failed to process PDF" },
        { status: 500 })
    }
}


const splitDoc = async (doc: Document ) => {
    const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500, // target chunk size (characters)
    chunkOverlap: 50, // overlap between adjacent chunks (characters)
    });
    const texts = await splitter.splitDocuments([doc]);
    return texts
}

const embedChunks = async (chunks: Document[], file: File) => {
    const documents = chunks.map(doc => ({
        _id: Md5.hashStr(doc.pageContent),
        chunk_text: doc.pageContent,
        FileName: file.name,
    }));

    return await pc.index('chatbot').documents.upsert({
        documents
    });
};