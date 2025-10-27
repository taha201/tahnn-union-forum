import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Loader2, Plus, Eye } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { getLoginUrl } from "@/const";

type ReportType = "war" | "alliance" | "economy" | "strategy" | "announcement";

const reportTypeLabels: Record<ReportType, string> = {
  war: "تقرير حرب",
  alliance: "تقرير تحالف",
  economy: "تقرير اقتصادي",
  strategy: "تقرير استراتيجي",
  announcement: "إعلان",
};

const reportTypeColors: Record<ReportType, string> = {
  war: "bg-red-900 border-red-600",
  alliance: "bg-blue-900 border-blue-600",
  economy: "bg-green-900 border-green-600",
  strategy: "bg-purple-900 border-purple-600",
  announcement: "bg-yellow-900 border-yellow-600",
};

export default function Reports() {
  const { user, isAuthenticated } = useAuth();
  const [selectedReportId, setSelectedReportId] = useState<number | null>(null);
  const [showNewReportForm, setShowNewReportForm] = useState(false);
  const [newReportData, setNewReportData] = useState({
    title: "",
    content: "",
    type: "announcement" as ReportType,
  });

  const { data: reports } = trpc.reports.getAll.useQuery({ limit: 50 });
  const { data: currentReport } = trpc.reports.getById.useQuery(
    { id: selectedReportId || 0 },
    { enabled: !!selectedReportId }
  );
  const { data: allUsers } = trpc.users.getAll.useQuery();

  const createReportMutation = trpc.reports.create.useMutation();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Card className="p-8 text-center border-red-900 bg-slate-800">
          <h1 className="text-2xl font-bold text-red-500 mb-4">التقارير</h1>
          <p className="text-slate-300 mb-6">يجب تسجيل الدخول للوصول إلى التقارير</p>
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

  const handleCreateReport = async () => {
    if (!newReportData.title || !newReportData.content) return;

    try {
      await createReportMutation.mutateAsync({
        title: newReportData.title,
        content: newReportData.content,
        type: newReportData.type,
      });
      setNewReportData({ title: "", content: "", type: "announcement" });
      setShowNewReportForm(false);
    } catch (error) {
      console.error("Failed to create report:", error);
    }
  };

  const getAuthorInfo = (userId: number) => {
    return allUsers?.find(u => u.id === userId);
  };

  const canCreateReport = ["commander", "general"].includes(user?.unionRole || "");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-red-500 mb-2">التقارير والإعلانات</h1>
          <p className="text-slate-400">آخر التقارير والإعلانات من قيادة الاتحاد</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="border-red-900 bg-slate-950 p-6 sticky top-4">
              <h2 className="text-lg font-bold text-red-500 mb-4">الفلاتر</h2>
              
              {canCreateReport && (
                <Button
                  onClick={() => setShowNewReportForm(!showNewReportForm)}
                  className="w-full bg-red-600 hover:bg-red-700 mb-6"
                >
                  <Plus size={16} className="mr-2" />
                  تقرير جديد
                </Button>
              )}

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-300 mb-3">نوع التقرير</h3>
                {Object.entries(reportTypeLabels).map(([type, label]) => (
                  <label key={type} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded" />
                    <span className="text-sm text-slate-300">{label}</span>
                  </label>
                ))}
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {showNewReportForm && canCreateReport && (
              <Card className="border-red-900 bg-slate-950 p-6">
                <h3 className="text-lg font-bold text-red-500 mb-4">إنشاء تقرير جديد</h3>
                <Input
                  type="text"
                  placeholder="عنوان التقرير"
                  value={newReportData.title}
                  onChange={(e) => setNewReportData({ ...newReportData, title: e.target.value })}
                  className="bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500 mb-4"
                />
                <select
                  value={newReportData.type}
                  onChange={(e) => setNewReportData({ ...newReportData, type: e.target.value as ReportType })}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-slate-100 mb-4"
                >
                  {Object.entries(reportTypeLabels).map(([type, label]) => (
                    <option key={type} value={type}>{label}</option>
                  ))}
                </select>
                <textarea
                  placeholder="محتوى التقرير"
                  value={newReportData.content}
                  onChange={(e) => setNewReportData({ ...newReportData, content: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-slate-100 placeholder-slate-500 mb-4"
                  rows={8}
                />
                <div className="flex gap-2">
                  <Button
                    onClick={handleCreateReport}
                    disabled={!newReportData.title || !newReportData.content || createReportMutation.isPending}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {createReportMutation.isPending ? (
                      <Loader2 className="animate-spin mr-2" size={16} />
                    ) : (
                      <Plus size={16} className="mr-2" />
                    )}
                    نشر التقرير
                  </Button>
                  <Button
                    onClick={() => setShowNewReportForm(false)}
                    variant="outline"
                    className="border-slate-700"
                  >
                    إلغاء
                  </Button>
                </div>
              </Card>
            )}

            {selectedReportId ? (
              // Report Detail View
              <>
                <Button
                  onClick={() => setSelectedReportId(null)}
                  variant="outline"
                  className="border-red-900 text-red-500 hover:bg-red-900"
                >
                  ← العودة إلى التقارير
                </Button>

                {currentReport && (
                  <Card className={`border-2 p-6 ${reportTypeColors[currentReport.type as ReportType]}`}>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <span className="text-xs font-semibold text-yellow-300 bg-slate-800 px-3 py-1 rounded">
                          {reportTypeLabels[currentReport.type as ReportType]}
                        </span>
                        <h2 className="text-3xl font-bold text-white mt-3 mb-2">{currentReport.title}</h2>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-sm text-slate-300">
                          <Eye size={16} />
                          <span>{currentReport.views} عرض</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-slate-300 mb-6 pb-6 border-b border-slate-700">
                      <span className="font-semibold">{getAuthorInfo(currentReport.authorId)?.name}</span>
                      <span>{new Date(currentReport.createdAt).toLocaleDateString("ar-SA")}</span>
                      <span className="text-xs bg-slate-800 px-2 py-1 rounded">
                        {getAuthorInfo(currentReport.authorId)?.unionRole}
                      </span>
                    </div>

                    <div className="prose prose-invert max-w-none">
                      <p className="text-slate-100 leading-relaxed whitespace-pre-wrap">{currentReport.content}</p>
                    </div>
                  </Card>
                )}
              </>
            ) : (
              // Reports List
              <div className="space-y-4">
                {reports?.map((report) => {
                  const author = getAuthorInfo(report.authorId);
                  return (
                    <Card
                      key={report.id}
                      onClick={() => setSelectedReportId(report.id)}
                      className={`border-2 p-4 cursor-pointer hover:shadow-lg transition-all ${reportTypeColors[report.type as ReportType]}`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-semibold text-yellow-300 bg-slate-800 px-2 py-1 rounded">
                              {reportTypeLabels[report.type as ReportType]}
                            </span>
                            {report.isPinned && (
                              <span className="text-xs font-semibold text-red-300">📌 مثبت</span>
                            )}
                          </div>
                          <h3 className="text-lg font-bold text-white hover:text-yellow-300">
                            {report.title}
                          </h3>
                          <div className="flex items-center gap-4 text-sm text-slate-300 mt-2">
                            <span className="font-semibold">{author?.name}</span>
                            <span>{new Date(report.createdAt).toLocaleDateString("ar-SA")}</span>
                            <span className="text-xs">⚔️ {author?.unionRole}</span>
                          </div>
                        </div>
                        <div className="text-right text-slate-300">
                          <div className="flex items-center gap-1">
                            <Eye size={16} />
                            <span>{report.views}</span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

