"use client";

import {
  ChangeEvent,
  DragEvent,
  useRef,
  useState,
} from "react";

import {
  Download,
  FileText,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";

import {
  useRouter,
} from "next/navigation";

import type {
  ResourceFile,
} from "@/lib/types";
import {
  RESOURCE_FILE_TYPES,
  type ResourceFileType,
} from "@/lib/resource-constants";

interface ResourceFileUploadProps {
  resourceSlug: string;
  file?: ResourceFile;
  files?: ResourceFile[];
  disabled?: boolean;
}

type Message = {
  type: "success" | "error";
  text: string;
};

function formatFileSize(
  bytes: number
): string {
  if (!Number.isFinite(bytes)) {
    return "Unknown size";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const kilobytes =
    bytes / 1024;

  if (kilobytes < 1024) {
    return `${kilobytes.toFixed(1)} KB`;
  }

  const megabytes =
    kilobytes / 1024;

  return `${megabytes.toFixed(1)} MB`;
}

function getResponseMessage(
  body: unknown,
  fallback: string
): string {
  if (
    typeof body !== "object" ||
    body === null
  ) {
    return fallback;
  }

  if (
    "message" in body &&
    typeof body.message ===
      "string"
  ) {
    return body.message;
  }

  if (
    "error" in body &&
    typeof body.error ===
      "string"
  ) {
    return body.error;
  }

  if (
    "error" in body &&
    typeof body.error ===
      "object" &&
    body.error !== null &&
    "message" in body.error &&
    typeof body.error.message ===
      "string"
  ) {
    return body.error.message;
  }

  return fallback;
}

export default function ResourceFileUpload({
  resourceSlug,
  file,
  files = [],
  disabled = false,
}: ResourceFileUploadProps) {
  const router =
    useRouter();

  const inputRef =
    useRef<HTMLInputElement | null>(
      null
    );

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [fileType, setFileType] =
    useState<ResourceFileType | "">(file?.fileType ?? files[0]?.fileType ?? "");

  const [dragging, setDragging] =
    useState(false);

  const [uploading, setUploading] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [message, setMessage] =
    useState<Message | null>(null);

  const attachments = [
    ...(file ? [file] : []),
    ...files,
  ];

  function chooseFile(
    nextFile?: File
  ) {
    if (!nextFile) {
      return;
    }

    if (!fileType) {
      setMessage({
        type: "error",
        text: "Select a file type before choosing a file.",
      });
      return;
    }

    setSelectedFile(nextFile);
    setMessage(null);
  }

  function handleFileChange(
    event:
      ChangeEvent<HTMLInputElement>
  ) {
    chooseFile(
      event.target.files?.[0]
    );
  }

  function handleDrop(
    event:
      DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();

    setDragging(false);

    if (disabled) {
      return;
    }

    chooseFile(
      event.dataTransfer
        .files?.[0]
    );
  }

  async function uploadFile() {
    if (!selectedFile) {
      setMessage({
        type: "error",
        text:
          "Select a file before uploading.",
      });

      return;
    }

    setUploading(true);
    setMessage(null);

    try {
      const formData =
        new FormData();

      formData.append(
        "file",
        selectedFile
      );
      formData.append("fileType", fileType);

      const response =
        await fetch(
          `/api/resources/${resourceSlug}/file`,
          {
            method: "POST",
            body: formData,
          }
        );

      const body =
        (await response
          .json()
          .catch(() => null)) as unknown;

      if (!response.ok) {
        setMessage({
          type: "error",
          text:
            getResponseMessage(
              body,
              "File upload failed."
            ),
        });

        return;
      }

      setMessage({
        type: "success",
        text:
          getResponseMessage(
            body,
            "File uploaded successfully."
          ),
      });

      setSelectedFile(null);

      if (inputRef.current) {
        inputRef.current.value =
          "";
      }

      router.refresh();
    } catch (error) {
      console.error(
        "Upload error:",
        error
      );

      setMessage({
        type: "error",
        text:
          "A network error occurred during upload.",
      });
    } finally {
      setUploading(false);
    }
  }

  async function removeFile(key: string) {
    if (
      !window.confirm(
        "Remove this file from the resource?"
      )
    ) {
      return;
    }

    setDeleting(true);
    setMessage(null);

    try {
      const response =
        await fetch(
          `/api/resources/${resourceSlug}/file?key=${encodeURIComponent(key)}`,
          {
            method: "DELETE",
          }
        );

      const body =
        (await response
          .json()
          .catch(() => null)) as unknown;

      if (!response.ok) {
        setMessage({
          type: "error",
          text:
            getResponseMessage(
              body,
              "Failed to remove the file."
            ),
        });

        return;
      }

      setMessage({
        type: "success",
        text:
          getResponseMessage(
            body,
            "File removed successfully."
          ),
      });

      router.refresh();
    } catch (error) {
      console.error(
        "Delete file error:",
        error
      );

      setMessage({
        type: "error",
        text:
          "A network error occurred while removing the file.",
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div>
        <h2 className="text-sm font-bold text-gray-900">
          Resource Files
        </h2>

        <p className="mt-1 text-xs text-gray-500">
          Upload one or more files associated with this resource.
        </p>
      </div>

      {message && (
        <div
          role="alert"
          className={`mt-4 rounded-lg border px-4 py-3 text-sm ${
            message.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {attachments.map((attachment) => (
        <div
          key={attachment.key}
          className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-gray-600 shadow-sm">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p
                className="truncate text-sm font-semibold text-gray-900"
                title={attachment.originalName}
              >
                {attachment.originalName}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {formatFileSize(attachment.size)}
                {" · "}
                {attachment.fileType || "Unspecified file type"}
                {" · "}
                {attachment.mimeType}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Stored using{" "}
                {attachment.storageDriver === "s3" ? "S3 / MinIO" : "local storage"}
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              //href={attachment.url}
              href={`/api/resources/${resourceSlug}/file?key=${encodeURIComponent(attachment.key)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              <Download className="h-4 w-4" />
              Open File
            </a>
            {!disabled && (
              <button
                type="button"
                onClick={() => removeFile(attachment.key)}
                disabled={deleting || uploading}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                Remove
              </button>
            )}
          </div>
        </div>
      ))}

      {!disabled && (
        <>
          <div className="mt-4">
            <label htmlFor="resource-file-type" className="mb-1 block text-xs font-semibold text-gray-600">
              File Type *
            </label>
            <select
              id="resource-file-type"
              required
              value={fileType}
              onChange={(event) => {
                setFileType(event.target.value as ResourceFileType | "");
                setSelectedFile(null);
                setMessage(null);
              }}
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-800"
              disabled={uploading || deleting}
            >
              <option value="">Select file type before upload</option>
              {RESOURCE_FILE_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div
            onDragEnter={(
              event
            ) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragOver={(
              event
            ) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() =>
              setDragging(false)
            }
            onDrop={handleDrop}
            className={`mt-4 rounded-xl border-2 border-dashed p-6 text-center transition ${
            !fileType
              ? "border-gray-200 bg-gray-100 opacity-60"
              : dragging
              ? "border-primary-400 bg-primary-50"
              : "border-gray-200 bg-gray-50"
            }`}
          >
            <UploadCloud className="mx-auto h-8 w-8 text-gray-400" />

            <p className="mt-3 text-sm font-semibold text-gray-700">
              Drag and drop a file here
            </p>

            <p className="mt-1 text-xs text-gray-500">
              PDF, Word, Excel, PowerPoint, CSV, text, images, audio or video
            </p>

            <button
              type="button"
              onClick={() =>
                inputRef.current
                  ?.click()
              }
              disabled={
                !fileType ||
                uploading ||
                deleting
              }
              className="mt-4 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              Choose File
            </button>

            <input
              ref={inputRef}
              type="file"
              className="hidden"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.jpg,.jpeg,.png,.webp,.mp3,.wav,.ogg,.m4a,.aac,.mp4,.webm,.mov,.avi,.mpeg,.mpg"
              disabled={!fileType || uploading || deleting}
              onChange={
                handleFileChange
              }
            />
          </div>

          {selectedFile && (
            <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50 p-3">
              <p className="text-xs font-semibold text-blue-700">
                Selected File
              </p>

              <p className="mt-1 truncate text-sm text-blue-900">
                {selectedFile.name}
              </p>

              <p className="mt-1 text-xs text-blue-600">
                {formatFileSize(
                  selectedFile.size
                )}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={uploadFile}
                  disabled={
                    !fileType ||
                    uploading ||
                    deleting
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UploadCloud className="h-4 w-4" />
                  )}

                  {uploading
                    ? "Uploading…"
                    : "Add File"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(
                      null
                    );

                    if (
                      inputRef.current
                    ) {
                      inputRef.current.value =
                        "";
                    }
                  }}
                  disabled={uploading}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {disabled && attachments.length === 0 && (
        <div className="mt-4 rounded-lg bg-gray-50 px-4 py-5 text-center">
          <p className="text-sm text-gray-500">
            No file has been attached to this
            resource.
          </p>
        </div>
      )}
    </section>
  );
}