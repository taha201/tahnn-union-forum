import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Copy, Check, Search } from "lucide-react";

interface CodeFile {
  name: string;
  category: "database" | "backend" | "frontend" | "components";
  language: string;
  code: string;
  description: string;
}

const codeFiles: CodeFile[] = [
  {
    name: "mediaFiles Table",
    category: "database",
    language: "sql",
    description: "جدول تخزين الملفات المرفوعة (صور، فيديوهات، مستندات)",
    code: `export const mediaFiles = mysqlTable("mediaFiles", {
  id: int("id").autoincrement().primaryKey(),
  topicId: int("topicId"),
  replyId: int("replyId"),
  uploadedBy: int("uploadedBy").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileUrl: varchar("fileUrl", { length: 500 }).notNull(),
  fileKey: varchar("fileKey", { length: 500 }).notNull(),
  mimeType: varchar("mimeType", { length: 100 }),
  fileSize: int("fileSize"),
  mediaType: mysqlEnum("mediaType", ["image", "video", "document"]).default("image").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});`,
  },
  {
    name: "Media Upload Procedure",
    category: "backend",
    language: "typescript",
    description: "إجراء tRPC لرفع الملفات الجديدة",
    code: `upload: protectedProcedure
  .input(z.object({
    topicId: z.number().optional(),
    replyId: z.number().optional(),
    fileUrl: z.string().url(),
    fileKey: z.string(),
    fileName: z.string(),
    mimeType: z.string().optional(),
    fileSize: z.number().optional(),
    mediaType: z.enum(["image", "video", "document"]),
  }))
  .mutation(async ({ input, ctx }) => {
    return await addMediaFile({
      topicId: input.topicId,
      replyId: input.replyId,
      uploadedBy: ctx.user.id,
      fileUrl: input.fileUrl,
      fileKey: input.fileKey,
      fileName: input.fileName,
      mimeType: input.mimeType,
      fileSize: input.fileSize,
      mediaType: input.mediaType,
    });
  }),`,
  },
  {
    name: "MediaUploader Component",
    category: "components",
    language: "typescript",
    description: "مكون React لرفع الملفات مع معاينة",
    code: `const handleUpload = async () => {
  if (!selectedFile) return;
  
  setIsUploading(true);
  try {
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
      fileKey: \`media/\${Date.now()}-\${selectedFile.name}\`,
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
};`,
  },
  {
    name: "MediaGallery Component",
    category: "components",
    language: "typescript",
    description: "مكون لعرض الملفات المرفوعة في شبكة",
    code: `export default function MediaGallery({ topicId, replyId }: MediaGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const { data: media, isLoading } = trpc.media.getByTopic.useQuery(
    { topicId: topicId || 0 },
    { enabled: !!topicId }
  );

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
            {/* File preview based on type */}
          </div>
        ))}
      </div>
    </div>
  );
}`,
  },
  {
    name: "Forum Integration",
    category: "frontend",
    language: "typescript",
    description: "تكامل مكونات الملفات في صفحة المنتدى",
    code: `{/* Media Gallery */}
<div className="mt-6 pt-6 border-t border-slate-700">
  <MediaGallery topicId={selectedTopicId || undefined} />
</div>

{/* Reply Form */}
<Card className="border-red-900 bg-slate-950 p-6">
  <h3 className="text-lg font-bold text-red-500 mb-4">أضف رد</h3>
  <textarea
    value={replyContent}
    onChange={(e) => setReplyContent(e.target.value)}
    placeholder="اكتب ردك هنا..."
    className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-slate-100 placeholder-slate-500 mb-4"
    rows={4}
  />
  
  {/* Media Uploader */}
  <div className="mb-4">
    <MediaUploader replyId={selectedTopicId || undefined} />
  </div>
</Card>`,
  },
  {
    name: "Database Helper Functions",
    category: "backend",
    language: "typescript",
    description: "دوال مساعدة للتعامل مع الملفات في قاعدة البيانات",
    code: `export async function getMediaByTopicId(topicId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(mediaFiles)
    .where(eq(mediaFiles.topicId, topicId))
    .orderBy(desc(mediaFiles.createdAt));
}

export async function addMediaFile(data: {
  topicId?: number;
  replyId?: number;
  uploadedBy: number;
  fileName: string;
  fileUrl: string;
  fileKey: string;
  mimeType?: string;
  fileSize?: number;
  mediaType: 'image' | 'video' | 'document';
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(mediaFiles).values(data);
}`,
  },
];

const categoryConfig = {
  database: { name: "قاعدة البيانات", color: "from-blue-600 to-blue-800", icon: "🗄️" },
  backend: { name: "Backend", color: "from-green-600 to-green-800", icon: "⚙️" },
  frontend: { name: "Frontend", color: "from-purple-600 to-purple-800", icon: "🎨" },
  components: { name: "المكونات", color: "from-orange-600 to-orange-800", icon: "🧩" },
};

export default function CodeShowcase() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredFiles = useMemo(() => {
    return codeFiles.filter((file) => {
      const matchesCategory = !selectedCategory || file.category === selectedCategory;
      const matchesSearch =
        file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        file.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        file.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-red-500 mb-2">💻 عرض الكود</h1>
          <p className="text-slate-400">استعرض كود المشروع مع تلوين وبحث متقدم</p>
        </div>

        {/* Search and Filter */}
        <Card className="border-red-900 bg-slate-950 p-6 mb-8">
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute right-3 top-3 text-slate-500" size={20} />
              <Input
                type="text"
                placeholder="ابحث عن كود..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500 pr-10"
              />
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-2 rounded text-sm font-semibold transition-all ${
                  selectedCategory === null
                    ? "bg-red-600 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                الكل
              </button>
              {Object.entries(categoryConfig).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => setSelectedCategory(key)}
                  className={`px-4 py-2 rounded text-sm font-semibold transition-all ${
                    selectedCategory === key
                      ? "bg-red-600 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {config.icon} {config.name}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Code Files */}
        <div className="space-y-6">
          {filteredFiles.length > 0 ? (
            filteredFiles.map((file, index) => {
              const config = categoryConfig[file.category as keyof typeof categoryConfig];
              const fileId = `${file.category}-${index}`;
              return (
                <Card
                  key={fileId}
                  className="border-slate-700 bg-slate-900 overflow-hidden"
                >
                  {/* Header */}
                  <div className={`bg-gradient-to-r ${config.color} p-4`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold text-white">{file.name}</h3>
                        <p className="text-sm text-slate-200 mt-1">{file.description}</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-block bg-black/30 px-3 py-1 rounded text-sm font-mono">
                          {file.language}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Code */}
                  <div className="relative">
                    <pre className="p-6 overflow-x-auto bg-slate-950 text-slate-300 text-sm leading-relaxed">
                      <code>{file.code}</code>
                    </pre>

                    {/* Copy Button */}
                    <button
                      onClick={() => handleCopy(file.code, fileId)}
                      className="absolute top-4 left-4 bg-red-600 hover:bg-red-700 text-white p-2 rounded transition-all"
                      title="نسخ الكود"
                    >
                      {copiedId === fileId ? (
                        <Check size={20} />
                      ) : (
                        <Copy size={20} />
                      )}
                    </button>
                  </div>
                </Card>
              );
            })
          ) : (
            <div className="text-center py-12">
              <p className="text-slate-400 text-lg">لم يتم العثور على نتائج</p>
            </div>
          )}
        </div>

        {/* Statistics */}
        <div className="mt-12 pt-8 border-t border-red-900">
          <h2 className="text-2xl font-bold text-red-500 mb-6">إحصائيات الكود</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border-slate-700 bg-slate-950 p-6 text-center">
              <div className="text-3xl font-bold text-red-500">{codeFiles.length}</div>
              <div className="text-slate-400 text-sm mt-2">إجمالي الملفات</div>
            </Card>
            {Object.entries(categoryConfig).map(([key, config]) => {
              const count = codeFiles.filter(f => f.category === key).length;
              return (
                <Card key={key} className="border-slate-700 bg-slate-950 p-6 text-center">
                  <div className="text-3xl font-bold text-slate-100">{count}</div>
                  <div className="text-slate-400 text-sm mt-2">{config.name}</div>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

