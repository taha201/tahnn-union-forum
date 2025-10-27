import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Loader2, MessageSquare, Plus } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { getLoginUrl } from "@/const";
import MediaUploader from "@/components/MediaUploader";
import MediaGallery from "@/components/MediaGallery";

export default function Forum() {
  const { user, isAuthenticated } = useAuth();
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [showNewTopicForm, setShowNewTopicForm] = useState(false);
  const [newTopicData, setNewTopicData] = useState({ title: "", content: "" });
  const [replyContent, setReplyContent] = useState("");

  const { data: categories } = trpc.forum.getCategories.useQuery();
  const { data: topics } = trpc.forum.getTopics.useQuery(
    { categoryId: selectedCategoryId || undefined },
    { enabled: !!selectedCategoryId }
  );
  const { data: currentTopic } = trpc.forum.getTopic.useQuery(
    { id: selectedTopicId || 0 },
    { enabled: !!selectedTopicId }
  );
  const { data: replies } = trpc.forum.getReplies.useQuery(
    { topicId: selectedTopicId || 0 },
    { enabled: !!selectedTopicId }
  );
  const { data: allUsers } = trpc.users.getAll.useQuery();

  const createTopicMutation = trpc.forum.createTopic.useMutation();
  const createReplyMutation = trpc.forum.createReply.useMutation();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Card className="p-8 text-center border-red-900 bg-slate-800">
          <h1 className="text-2xl font-bold text-red-500 mb-4">منتدى الاتحاد</h1>
          <p className="text-slate-300 mb-6">يجب تسجيل الدخول للوصول إلى المنتدى</p>
          <Button 
            onClick={() => window.location.href = getLoginUrl()}
            className="bg-red-600 hover:bg-red-700"
          >
            تسجيل الدخول
          </Button>
        </Card>
      </div>
    );
  }

  const handleCreateTopic = async () => {
    if (!selectedCategoryId || !newTopicData.title || !newTopicData.content) return;

    try {
      await createTopicMutation.mutateAsync({
        categoryId: selectedCategoryId,
        title: newTopicData.title,
        content: newTopicData.content,
      });
      setNewTopicData({ title: "", content: "" });
      setShowNewTopicForm(false);
    } catch (error) {
      console.error("Failed to create topic:", error);
    }
  };

  const handleCreateReply = async () => {
    if (!selectedTopicId || !replyContent.trim()) return;

    try {
      await createReplyMutation.mutateAsync({
        topicId: selectedTopicId,
        content: replyContent,
      });
      setReplyContent("");
    } catch (error) {
      console.error("Failed to create reply:", error);
    }
  };

  const getAuthorInfo = (userId: number) => {
    return allUsers?.find(u => u.id === userId);
  };

  // Set default category
  if (categories && categories.length > 0 && !selectedCategoryId) {
    setSelectedCategoryId(categories[0].id);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-red-500 mb-2">منتدى اتحاد طحن</h1>
          <p className="text-slate-400">مركز النقاش والتواصل بين أعضاء الاتحاد</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Categories Sidebar */}
          <div className="lg:col-span-1">
            <Card className="border-red-900 bg-slate-950 p-0">
              <div className="p-4 border-b border-red-900">
                <h2 className="text-lg font-bold text-red-500">الأقسام</h2>
              </div>
              <div className="p-2 space-y-2">
                {categories?.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategoryId(cat.id);
                      setSelectedTopicId(null);
                    }}
                    className={`w-full text-left p-3 rounded border transition-all text-sm ${
                      selectedCategoryId === cat.id
                        ? "bg-red-900 border-red-600 text-white"
                        : "border-slate-700 hover:border-red-600 hover:bg-slate-800"
                    }`}
                  >
                    <div className="font-semibold">{cat.name}</div>
                    {cat.description && (
                      <div className="text-xs text-slate-400 mt-1">{cat.description}</div>
                    )}
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {selectedTopicId ? (
              // Topic View
              <>
                <Button
                  onClick={() => setSelectedTopicId(null)}
                  variant="outline"
                  className="border-red-900 text-red-500 hover:bg-red-900"
                >
                  ← العودة إلى المواضيع
                </Button>

                {currentTopic && (
                  <Card className="border-red-900 bg-slate-950 p-6">
                    <h2 className="text-2xl font-bold text-red-500 mb-2">{currentTopic.title}</h2>
                    <div className="flex items-center gap-4 text-sm text-slate-400 mb-4">
                      <span>{getAuthorInfo(currentTopic.authorId)?.name}</span>
                      <span>{new Date(currentTopic.createdAt).toLocaleDateString("ar-SA")}</span>
                      <span>👁️ {currentTopic.views} عرض</span>
                    </div>
                    <div className="prose prose-invert max-w-none mb-6">
                      <p className="text-slate-300">{currentTopic.content}</p>
                    </div>

                    {/* Media Gallery */}
                    <div className="mt-6 pt-6 border-t border-slate-700">
                      <MediaGallery topicId={selectedTopicId || undefined} />
                    </div>
                  </Card>
                )}

                {/* Replies */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-red-500">الردود</h3>
                  {replies?.map((reply) => {
                    const replyAuthor = getAuthorInfo(reply.authorId);
                    return (
                      <Card key={reply.id} className="border-slate-700 bg-slate-900 p-4">
                        <div className="flex items-center gap-4 mb-3">
                          <div>
                            <div className="font-semibold text-slate-100">{replyAuthor?.name}</div>
                            <div className="text-xs text-slate-500">
                              {new Date(reply.createdAt).toLocaleDateString("ar-SA")}
                            </div>
                          </div>
                        </div>
                        <p className="text-slate-300">{reply.content}</p>
                      </Card>
                    );
                  })}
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
                  <Button
                    onClick={handleCreateReply}
                    disabled={!replyContent.trim() || createReplyMutation.isPending}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {createReplyMutation.isPending ? (
                      <Loader2 className="animate-spin mr-2" size={16} />
                    ) : (
                      <MessageSquare size={16} className="mr-2" />
                    )}
                    إرسال الرد
                  </Button>
                </Card>
              </>
            ) : (
              // Topics List
              <>
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-red-500">المواضيع</h2>
                  <Button
                    onClick={() => setShowNewTopicForm(!showNewTopicForm)}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    <Plus size={16} className="mr-2" />
                    موضوع جديد
                  </Button>
                </div>

                {showNewTopicForm && (
                  <Card className="border-red-900 bg-slate-950 p-6">
                    <h3 className="text-lg font-bold text-red-500 mb-4">إنشاء موضوع جديد</h3>
                    <Input
                      type="text"
                      placeholder="عنوان الموضوع"
                      value={newTopicData.title}
                      onChange={(e) => setNewTopicData({ ...newTopicData, title: e.target.value })}
                      className="bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500 mb-4"
                    />
                    <textarea
                      placeholder="محتوى الموضوع"
                      value={newTopicData.content}
                      onChange={(e) => setNewTopicData({ ...newTopicData, content: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-slate-100 placeholder-slate-500 mb-4"
                      rows={6}
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={handleCreateTopic}
                        disabled={!newTopicData.title || !newTopicData.content || createTopicMutation.isPending}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        {createTopicMutation.isPending ? (
                          <Loader2 className="animate-spin mr-2" size={16} />
                        ) : (
                          <Plus size={16} className="mr-2" />
                        )}
                        إنشاء الموضوع
                      </Button>
                      <Button
                        onClick={() => setShowNewTopicForm(false)}
                        variant="outline"
                        className="border-slate-700"
                      >
                        إلغاء
                      </Button>
                    </div>
                  </Card>
                )}

                {/* Topics Grid */}
                <div className="space-y-4">
                  {topics?.map((topic) => {
                    const author = getAuthorInfo(topic.authorId);
                    return (
                      <Card
                        key={topic.id}
                        onClick={() => setSelectedTopicId(topic.id)}
                        className="border-slate-700 bg-slate-900 p-4 cursor-pointer hover:border-red-600 transition-all"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-red-500 hover:text-red-400">
                              {topic.title}
                            </h3>
                            <div className="flex items-center gap-4 text-sm text-slate-400 mt-2">
                              <span>{author?.name}</span>
                              <span>{new Date(topic.createdAt).toLocaleDateString("ar-SA")}</span>
                            </div>
                          </div>
                          <div className="text-right text-slate-400">
                            <div className="flex items-center gap-1">
                              <MessageSquare size={16} />
                              <span>ردود</span>
                            </div>
                            <div className="text-sm">👁️ {topic.views}</div>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

