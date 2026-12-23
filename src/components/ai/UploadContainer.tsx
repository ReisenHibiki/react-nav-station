'use client'

import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import React, {useCallback} from "react";
import {useDropzone} from "react-dropzone";
import { useRouter } from "next/navigation";

type Props = {}

const UploadContainer = (props: Props) => {
  const router = useRouter();

    // Mutations
    const mutation = useMutation({

        mutationFn: (file:File) => {
            const formData = new FormData();
            formData.append('file', file);
            return axios.post('/api/upload', formData)
        },
    
    onSuccess: () => {
      alert("文件上传成功");
      router.refresh();
      // Invalidate and refetch
    //  queryClient.invalidateQueries({ queryKey: ['todos'] })
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 403) {
          alert("仅管理员可以上传文件");
        } else if (error.response?.status === 401) {
          alert("请先登录");
        } else {
          alert(error.response?.data?.message || "文件上传失败");
        }
      }
    }
  })


  const onDrop = useCallback((acceptedFiles: File[]) => {
    // Do something with the files
    mutation.mutate(acceptedFiles[0])
  }, []);
  const {getRootProps, getInputProps, isDragActive} = useDropzone({onDrop});

  return (
    <div {...getRootProps()}>
      <input {...getInputProps()} />
      {isDragActive ? <p>拖动文件到此 ...</p> :           
    <div className="h-[10dvh] rounded-xl border border-dashed border-gray-300 bg-gray-100 flex items-center justify-center text-sm text-gray-400 cursor-pointer"> 
        <p>仅管理员可上传文件</p>
    </div>}

    </div>
  );
}

export default UploadContainer