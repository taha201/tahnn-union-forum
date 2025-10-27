import { trpc } from "@/lib/trpc";
import { Loader2, FileText, Play } from "lucide-react";
import { useState } from "react";

interface MediaGalleryProps {
  topicId?: number;
  replyId?: number;
}

export default function MediaGallery({ topicId, replyId }: MediaGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const { data: media, isLoading } = trpc.media.getByTopic.useQuery(
    { topicId: topicId || 0 },
    { enabled: !!topicId }
  );

  const { data: replyMedia, isLoading: replyLoading } = trpc.media.getByReply.useQuery(
    { replyId: replyId || 0 },
    { enabled: !!replyId }
  );

  const files = topicId ? media : replyMedia;
  const loading = topicId ? isLoading : replyLoading;

  if (loading) {
    return (
      <div className="flex justify-center py-4">
        <Loader2 className="animate-spin text-red-500" size={24} />
      </div>
    );
  }

  if (!files || files.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <h4 className="font-semibold text-slate-300">الملفات المرفوعة</h4>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {files.map((file) => (
          <div
            key={file.id}
            className="group relative bg-slate-800 rounded-lg overflow-hidden border border-slate-700 hover:border-red-500 transition-colors"
          >
            {file.mediaType === "image" ? (
              <div
                className="cursor-pointer"
                onClick={() => setSelectedImage(file.fileUrl)}
              >
                <img
                  src={file.fileUrl}
                  alt={file.fileName}
                  className="w-full h-32 object-cover group-hover:opacity-75 transition-opacity"
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/50">
                  <span className="text-white text-sm">عرض</span>
                </div>
              </div>
            ) : file.mediaType === "video" ? (
              <div className="w-full h-32 bg-slate-900 flex items-center justify-center">
                <a
                  href={file.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 hover:text-red-500 transition-colors"
                >
                  <Play size={32} className="text-red-500" />
                  <span className="text-xs text-center text-slate-300">فيديو</span>
                </a>
              </div>
            ) : (
              <div className="w-full h-32 bg-slate-900 flex items-center justify-center">
                <a
                  href={file.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 hover:text-red-500 transition-colors"
                >
                  <FileText size={32} className="text-blue-500" />
                  <span className="text-xs text-center text-slate-300">مستند</span>
                </a>
              </div>
            )}

            <div className="p-2 bg-slate-900 text-xs text-slate-400">
              <p className="truncate" title={file.fileName}>
                {file.fileName}
              </p>
              {file.fileSize && (
                <p className="text-slate-500">
                  {(file.fileSize / 1024 / 1024).toFixed(2)} MB
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="max-w-4xl max-h-[90vh] relative">
            <img
              src={selectedImage}
              alt="Full size"
              className="max-w-full max-h-[90vh] object-contain"
            />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white rounded-full p-2"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

