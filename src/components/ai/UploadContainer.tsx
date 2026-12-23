'use client'

import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import React, {useCallback} from "react";
import {useDropzone} from "react-dropzone";

type Props = {}

const UploadContainer = (props: Props) => {

    // Mutations
    const mutation = useMutation({

        mutationFn: (file:File) => {
            const formData = new FormData();
            formData.append('file', file);
            return axios.post('/api/upload', formData)
        },
    
    onSuccess: () => {
      // Invalidate and refetch
    //  queryClient.invalidateQueries({ queryKey: ['todos'] })
    },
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
    <div className="h-[calc(100%-2rem)] rounded-xl border border-dashed border-gray-300 bg-gray-50/50 flex items-center justify-center text-sm text-gray-400 cursor-pointer"> 
        <p>点击上传或拖动文件到此</p>
    </div>}

    </div>
  );
}

export default UploadContainer