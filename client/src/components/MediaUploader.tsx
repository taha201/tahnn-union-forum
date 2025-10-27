import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Upload, X } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface MediaUploaderProps {
  topicId?: number;
  replyId?: number;
  onUploadSuccess?: () => void;
}

export default function MediaUploader({ topicId, replyId, onUploadSuccess }: MediaUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const uploadMutation = trpc.media.upload.useMutation();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      alert("حجم الملف كبير جداً (الحد الأقصى 50 ميجابايت)");
      return;
    }

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "video/mp4",
      "video/webm",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("نوع الملف غير مدعوم");
      return;
    }

    setSelectedFile(file);

    // Create preview for images
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    try {
      // In a real app, you would upload to S3 first
      // For now, we'll use a placeholder URL
      const fileUrl = URL.createObjectURL(selectedFile);
      const mediaType = selectedFile.type.startsWith("image/")
        ? "image"
        : selectedFile.type.startsWith("video/")
        ? "video"
        : "document";

      await uploadMutation.mutateAsync({
        topicId,
        replyId,
        fileUrl,
        fileKey: `media/${Date.now()}-${selectedFile.name}`,
        fileName: selectedFile.name,
        mimeType: selectedFile.type,
        fileSize: selectedFile.size,
        mediaType,
      });

      setSelectedFile(null);
      setPreview(null);
      onUploadSuccess?.();
    } catch (error) {
      console.error("Upload failed:", error);
      alert("فشل رفع الملف");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4 p-4 bg-slate-800 rounded-lg border border-slate-700">
      <div className="flex items-center gap-2">
        <Upload size={20} className="text-red-500" />
        <h3 className="font-semibold text-slate-100">رفع صور أو فيديوهات</h3>
      </div>

      {!selectedFile ? (
        <label className="block">
          <div className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center cursor-pointer hover:border-red-500 transition-colors">
            <Input
              type="file"
              onChange={handleFileSelect}
              accept="image/*,video/*,.pdf,.doc,.docx"
              className="hidden"
            />
            <div className="text-slate-400">
              <p className="font-semibold mb-2">اضغط لاختيار ملف أو اسحبه هنا</p>
              <p className="text-sm">الصور والفيديوهات والمستندات (الحد الأقصى 50 ميجابايت)</p>
            </div>
          </div>
        </label>
      ) : (
        <div className="space-y-4">
          {preview && (
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="w-full max-h-64 object-cover rounded-lg"
              />
            </div>
          )}

          <div className="bg-slate-700 p-3 rounded-lg">
            <p className="text-sm text-slate-300">
              <span className="font-semibold">الملف:</span> {selectedFile.name}
            </p>
            <p className="text-sm text-slate-400 mt-1">
              <span className="font-semibold">الحجم:</span> {(selectedFile.size / 1024 / 1024).toFixed(2)} ميجابايت
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleUpload}
              disabled={isUploading || uploadMutation.isPending}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {isUploading || uploadMutation.isPending ? (
                <Loader2 className="animate-spin mr-2" size={16} />
              ) : (
                <Upload size={16} className="mr-2" />
              )}
              رفع الملف
            </Button>

            <Button
              onClick={() => {
                setSelectedFile(null);
                setPreview(null);
              }}
              disabled={isUploading}
              variant="outline"
              className="border-slate-600"
            >
              <X size={16} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

