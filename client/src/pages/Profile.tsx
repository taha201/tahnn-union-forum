import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { getLoginUrl } from "@/const";

const roleConfig = {
  commander: { name: "القائد الأعظم", icon: "👑", color: "from-red-600 to-red-800" },
  general: { name: "جنرال", icon: "⚔️", color: "from-orange-600 to-orange-800" },
  diplomat: { name: "دبلوماسي", icon: "🤝", color: "from-blue-600 to-blue-800" },
  moderator: { name: "مشرف", icon: "🛡️", color: "from-purple-600 to-purple-800" },
  deputy: { name: "نائب", icon: "📋", color: "from-green-600 to-green-800" },
  elder: { name: "شيخ", icon: "🧙", color: "from-yellow-600 to-yellow-800" },
  member: { name: "عضو", icon: "⚡", color: "from-slate-600 to-slate-800" },
};

export default function Profile() {
  const { user, isAuthenticated } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    bio: user?.bio || "",
    avatar: user?.avatar || "",
  });

  const updateProfileMutation = trpc.users.updateProfile.useMutation();

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Card className="p-8 text-center border-red-900 bg-slate-800">
          <h1 className="text-2xl font-bold text-red-500 mb-4">الملف الشخصي</h1>
          <p className="text-slate-300 mb-6">يجب تسجيل الدخول للوصول إلى ملفك الشخصي</p>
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

  const config = roleConfig[user.unionRole as keyof typeof roleConfig];

  const handleSave = async () => {
    try {
      await updateProfileMutation.mutateAsync({
        name: formData.name || undefined,
        bio: formData.bio || undefined,
        avatar: formData.avatar || undefined,
      });
      setEditMode(false);
    } catch (error) {
      console.error("Failed to update profile:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-red-500 mb-2">👤 ملفي الشخصي</h1>
          <p className="text-slate-400">عرض وتعديل معلومات حسابك</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <Card className={`bg-gradient-to-br ${config.color} border-2 border-opacity-50 p-8 text-center`}>
              <div className="text-6xl mb-4">{config.icon}</div>
              <h2 className="text-2xl font-bold text-white mb-2">{user.name}</h2>
              <p className="text-slate-200 mb-4">{config.name}</p>
              
              <div className="space-y-3 text-sm text-slate-200 mt-6 pt-6 border-t border-white border-opacity-20">
                <div>
                  <span className="font-semibold">البريد الإلكتروني:</span>
                  <div className="text-xs text-slate-300 mt-1">{user.email}</div>
                </div>
                
                {user.joinedAt && (
                  <div>
                    <span className="font-semibold">تاريخ الانضمام:</span>
                    <div className="text-xs text-slate-300 mt-1">
                      {new Date(user.joinedAt).toLocaleDateString("ar-SA")}
                    </div>
                  </div>
                )}

                {user.lastSignedIn && (
                  <div>
                    <span className="font-semibold">آخر دخول:</span>
                    <div className="text-xs text-slate-300 mt-1">
                      {new Date(user.lastSignedIn).toLocaleDateString("ar-SA")}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Edit Form */}
          <div className="lg:col-span-2">
            <Card className="border-red-900 bg-slate-950 p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-red-500">معلومات الحساب</h3>
                <Button
                  onClick={() => {
                    if (editMode) {
                      setFormData({
                        name: user.name || "",
                        bio: user.bio || "",
                        avatar: user.avatar || "",
                      });
                    }
                    setEditMode(!editMode);
                  }}
                  variant={editMode ? "outline" : "default"}
                  className={editMode ? "border-red-600 text-red-500" : "bg-red-600 hover:bg-red-700"}
                >
                  {editMode ? "إلغاء" : "تعديل"}
                </Button>
              </div>

              {editMode ? (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-2">
                      الاسم
                    </label>
                    <Input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500"
                      placeholder="أدخل اسمك"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-2">
                      السيرة الذاتية
                    </label>
                    <textarea
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-slate-100 placeholder-slate-500"
                      placeholder="اكتب نبذة عنك..."
                      rows={4}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-2">
                      رابط الصورة الشخصية
                    </label>
                    <Input
                      type="url"
                      value={formData.avatar}
                      onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                      className="bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500"
                      placeholder="https://example.com/avatar.jpg"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      onClick={handleSave}
                      disabled={updateProfileMutation.isPending}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {updateProfileMutation.isPending ? (
                        <Loader2 className="animate-spin mr-2" size={16} />
                      ) : null}
                      حفظ التغييرات
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-400 mb-2">
                      الاسم
                    </label>
                    <p className="text-slate-100 text-lg">{user.name}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-400 mb-2">
                      السيرة الذاتية
                    </label>
                    {user.bio ? (
                      <p className="text-slate-300">{user.bio}</p>
                    ) : (
                      <p className="text-slate-500 italic">لم تضف سيرة ذاتية بعد</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-400 mb-2">
                      الرتبة
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{config.icon}</span>
                      <span className="text-slate-100">{config.name}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-400 mb-2">
                      طريقة الدخول
                    </label>
                    <p className="text-slate-300">{user.loginMethod || "Manus OAuth"}</p>
                  </div>
                </div>
              )}
            </Card>

            {/* Account Info */}
            <Card className="border-slate-700 bg-slate-950 p-8 mt-8">
              <h3 className="text-xl font-bold text-red-500 mb-6">معلومات الحساب</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-slate-700">
                  <span className="text-slate-400">معرف المستخدم</span>
                  <span className="text-slate-100 font-mono">{user.id}</span>
                </div>

                <div className="flex justify-between items-center pb-4 border-b border-slate-700">
                  <span className="text-slate-400">معرف OpenID</span>
                  <span className="text-slate-100 font-mono text-sm">{user.openId.substring(0, 20)}...</span>
                </div>

                <div className="flex justify-between items-center pb-4 border-b border-slate-700">
                  <span className="text-slate-400">دور النظام</span>
                  <span className={`font-semibold ${user.role === "admin" ? "text-yellow-400" : "text-slate-300"}`}>
                    {user.role === "admin" ? "مسؤول" : "مستخدم عادي"}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-400">تاريخ الإنشاء</span>
                  <span className="text-slate-100">
                    {new Date(user.createdAt).toLocaleDateString("ar-SA")}
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

