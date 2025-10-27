import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, MessageSquare, Users, FileText, Sword, Shield, LogOut } from "lucide-react";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const { data: stats } = trpc.union.getHierarchy.useQuery();
  const logoutMutation = trpc.auth.logout.useMutation();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    logout();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Loader2 className="animate-spin text-red-500" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      {/* Navigation */}
      <nav className="border-b border-red-900 bg-slate-950 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {APP_LOGO && <img src={APP_LOGO} alt="Logo" className="h-10 w-10" />}
            <h1 className="text-2xl font-bold text-red-500">⚔️ {APP_TITLE}</h1>
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated && user ? (
              <>
                <div className="text-right">
                  <div className="text-sm font-semibold text-slate-100">{user.name}</div>
                  <div className="text-xs text-slate-400">
                    {user.unionRole === "commander" && "القائد الأعظم"}
                    {user.unionRole === "general" && "جنرال"}
                    {user.unionRole === "diplomat" && "دبلوماسي"}
                    {user.unionRole === "moderator" && "مشرف"}
                    {user.unionRole === "deputy" && "نائب"}
                    {user.unionRole === "elder" && "شيخ"}
                    {user.unionRole === "member" && "عضو"}
                  </div>
                </div>
                <Button
                  onClick={handleLogout}
                  disabled={logoutMutation.isPending}
                  variant="outline"
                  className="border-red-600 text-red-500 hover:bg-red-900"
                >
                  {logoutMutation.isPending ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : (
                    <LogOut size={16} className="mr-2" />
                  )}
                  تسجيل الخروج
                </Button>
              </>
            ) : (
              <Button
                onClick={() => window.location.href = getLoginUrl()}
                className="bg-red-600 hover:bg-red-700"
              >
                تسجيل الدخول
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4 text-center border-b border-red-900">
        <div className="container mx-auto">
          <h1 className="text-6xl font-bold text-red-500 mb-4 drop-shadow-lg">
            ⚔️ منتدى اتحاد طحن ⚔️
          </h1>
          <p className="text-2xl text-slate-300 mb-2">لعبة الفاتحون</p>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            مركز القيادة والتنسيق والتواصل بين أعضاء الاتحاد العظيم
          </p>
        </div>
      </section>

      {isAuthenticated && user ? (
        <>
          {/* Stats Section */}
          <section className="py-12 px-4 border-b border-red-900">
            <div className="container mx-auto">
              <h2 className="text-3xl font-bold text-red-500 mb-8 text-center">إحصائيات الاتحاد</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="border-red-900 bg-slate-950 p-6 text-center">
                  <div className="text-3xl font-bold text-red-500">
                    {stats ? Object.values(stats).flat().length : 0}
                  </div>
                  <div className="text-slate-400 text-sm mt-2">إجمالي الأعضاء</div>
                </Card>
                <Card className="border-orange-900 bg-slate-950 p-6 text-center">
                  <div className="text-3xl font-bold text-orange-500">
                    {stats?.general?.length || 0}
                  </div>
                  <div className="text-slate-400 text-sm mt-2">الجنرالات</div>
                </Card>
                <Card className="border-blue-900 bg-slate-950 p-6 text-center">
                  <div className="text-3xl font-bold text-blue-500">
                    {stats?.diplomat?.length || 0}
                  </div>
                  <div className="text-slate-400 text-sm mt-2">الدبلوماسيون</div>
                </Card>
                <Card className="border-purple-900 bg-slate-950 p-6 text-center">
                  <div className="text-3xl font-bold text-purple-500">
                    {stats?.moderator?.length || 0}
                  </div>
                  <div className="text-slate-400 text-sm mt-2">المشرفون</div>
                </Card>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section className="py-16 px-4">
            <div className="container mx-auto">
              <h2 className="text-3xl font-bold text-red-500 mb-12 text-center">المميزات الرئيسية</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Forum Card */}
                <Link href="/forum">
                  <a className="block">
                    <Card className="border-2 border-slate-700 bg-slate-950 p-8 hover:border-red-600 hover:shadow-lg transition-all cursor-pointer h-full">
                      <div className="text-5xl mb-4">📋</div>
                      <h3 className="text-2xl font-bold text-red-500 mb-3">المنتدى</h3>
                      <p className="text-slate-400 mb-6">
                        منتدى متكامل للنقاشات والحوارات بين أعضاء الاتحاد
                      </p>
                      <Button className="w-full bg-red-600 hover:bg-red-700">
                        الدخول للمنتدى
                      </Button>
                    </Card>
                  </a>
                </Link>

                {/* Chat Card */}
                <Link href="/chat">
                  <a className="block">
                    <Card className="border-2 border-slate-700 bg-slate-950 p-8 hover:border-red-600 hover:shadow-lg transition-all cursor-pointer h-full">
                      <div className="text-5xl mb-4">💬</div>
                      <h3 className="text-2xl font-bold text-red-500 mb-3">الشات المباشر</h3>
                      <p className="text-slate-400 mb-6">
                        شات فوري مع غرف متخصصة للقادة والمشرفين
                      </p>
                      <Button className="w-full bg-red-600 hover:bg-red-700">
                        فتح الشات
                      </Button>
                    </Card>
                  </a>
                </Link>

                {/* Reports Card */}
                <Link href="/reports">
                  <a className="block">
                    <Card className="border-2 border-slate-700 bg-slate-950 p-8 hover:border-red-600 hover:shadow-lg transition-all cursor-pointer h-full">
                      <div className="text-5xl mb-4">📊</div>
                      <h3 className="text-2xl font-bold text-red-500 mb-3">التقارير</h3>
                      <p className="text-slate-400 mb-6">
                        تقارير استراتيجية وإعلانات من قيادة الاتحاد
                      </p>
                      <Button className="w-full bg-red-600 hover:bg-red-700">
                        عرض التقارير
                      </Button>
                    </Card>
                  </a>
                </Link>

                {/* Union Structure Card */}
                <Link href="/union">
                  <a className="block">
                    <Card className="border-2 border-slate-700 bg-slate-950 p-8 hover:border-red-600 hover:shadow-lg transition-all cursor-pointer h-full">
                      <div className="text-5xl mb-4">⚔️</div>
                      <h3 className="text-2xl font-bold text-red-500 mb-3">هيكل الاتحاد</h3>
                      <p className="text-slate-400 mb-6">
                        عرض الهيكل التنظيمي والرتب والتحالفات
                      </p>
                      <Button className="w-full bg-red-600 hover:bg-red-700">
                        عرض الهيكل
                      </Button>
                    </Card>
                  </a>
                </Link>

                {/* Members Card */}
                <Link href="/members">
                  <a className="block">
                    <Card className="border-2 border-slate-700 bg-slate-950 p-8 hover:border-red-600 hover:shadow-lg transition-all cursor-pointer h-full">
                      <div className="text-5xl mb-4">👥</div>
                      <h3 className="text-2xl font-bold text-red-500 mb-3">الأعضاء</h3>
                      <p className="text-slate-400 mb-6">
                        قائمة بجميع أعضاء الاتحاد ومعلوماتهم
                      </p>
                      <Button className="w-full bg-red-600 hover:bg-red-700">
                        عرض الأعضاء
                      </Button>
                    </Card>
                  </a>
                </Link>

                {/* Profile Card */}
                <Link href="/profile">
                  <a className="block">
                    <Card className="border-2 border-slate-700 bg-slate-950 p-8 hover:border-red-600 hover:shadow-lg transition-all cursor-pointer h-full">
                      <div className="text-5xl mb-4">👤</div>
                      <h3 className="text-2xl font-bold text-red-500 mb-3">ملفي الشخصي</h3>
                      <p className="text-slate-400 mb-6">
                        عرض وتعديل معلومات ملفك الشخصي
                      </p>
                      <Button className="w-full bg-red-600 hover:bg-red-700">
                        عرض الملف
                      </Button>
                    </Card>
                  </a>
                </Link>

                {/* Code Showcase Card */}
                <Link href="/code">
                  <a className="block">
                    <Card className="border-2 border-slate-700 bg-slate-950 p-8 hover:border-red-600 hover:shadow-lg transition-all cursor-pointer h-full">
                      <div className="text-5xl mb-4">💻</div>
                      <h3 className="text-2xl font-bold text-red-500 mb-3">عرض الكود</h3>
                      <p className="text-slate-400 mb-6">
                        استعرض كود المشروع مع تلوين وبحث متقدم
                      </p>
                      <Button className="w-full bg-red-600 hover:bg-red-700">
                        عرض الكود
                      </Button>
                    </Card>
                  </a>
                </Link>
              </div>
            </div>
          </section>
        </>
      ) : (
        /* Not Authenticated */
        <section className="py-16 px-4">
          <div className="container mx-auto text-center">
            <Card className="border-2 border-red-900 bg-slate-950 p-12 max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold text-red-500 mb-4">أهلا وسهلا بك</h2>
              <p className="text-slate-300 mb-8 text-lg">
                انضم إلى اتحاد طحن واستمتع بجميع المميزات والخدمات
              </p>
              <Button
                onClick={() => window.location.href = getLoginUrl()}
                className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 text-lg"
              >
                تسجيل الدخول الآن
              </Button>
            </Card>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-red-900 bg-slate-950 py-8 px-4 text-center text-slate-400">
        <div className="container mx-auto">
          <p>© 2025 منتدى اتحاد طحن - جميع الحقوق محفوظة</p>
          <p className="text-sm mt-2">لعبة الفاتحون - The Conquerors</p>
        </div>
      </footer>
    </div>
  );
}

